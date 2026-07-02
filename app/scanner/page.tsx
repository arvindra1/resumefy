"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Briefcase,
  Layers,
  ArrowUpRight,
  Copy,
  Check,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { analyzeATSScore } from "@/lib/ai";

export default function ScannerPage() {
  const [jdText, setJdText] = React.useState(
    "Senior React Developer\nSkills Required: React 19, Next.js 16, TypeScript, Tailwind CSS, Redis cache systems, PostgreSQL, Docker, AWS deployments, CI/CD pipeline automation."
  );
  
  const [resumeText, setResumeText] = React.useState(
    "Alex Rivera\nSenior Full Stack Engineer\nEmail: alex.dev@google.com\n\nExperience:\n- Built responsive web pages using React and Next.js.\n- Managed databases using PostgreSQL.\n- Wrote clear types with TypeScript.\n- Handled basic Git repositories."
  );

  const [isLoading, setIsLoading] = React.useState(false);
  const [report, setReport] = React.useState<any | null>(null);
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null);

  const handleScan = async () => {
    setIsLoading(true);
    try {
      const res = await analyzeATSScore(resumeText, jdText);
      setReport(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full flex-1">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <Calculator className="h-6 w-6 text-violet-500" />
          <span>ATS Resume Grader & Role Matcher</span>
        </h1>
        <p className="text-xs text-zinc-500 mt-1">
          Scan your resume text against any job description. Identify keyword gaps, formatting leaks, and optimize your scoring.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* INPUT PANEL (Left - 7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/40 rounded-2xl space-y-5">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Target Job Description</span>
                <span className="text-[10px] text-zinc-400">Pasted JD text matches skills</span>
              </div>
              <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                className="w-full h-32 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 focus:border-zinc-400 dark:focus:border-zinc-700 rounded-xl p-3 text-sm outline-none text-zinc-700 dark:text-zinc-300 resize-none font-sans"
                placeholder="Paste the complete job posting text here..."
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Your Resume Content</span>
                <span className="text-[10px] text-zinc-400">Copy paste editor markdown/text</span>
              </div>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                className="w-full h-64 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 focus:border-zinc-400 dark:focus:border-zinc-700 rounded-xl p-3 text-xs outline-none text-zinc-700 dark:text-zinc-300 resize-none font-mono"
                placeholder="Paste your current resume text here..."
              />
            </div>

            <Button
              onClick={handleScan}
              disabled={isLoading}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-semibold gap-2"
            >
              {isLoading ? (
                <>
                  <Sparkles className="h-4 w-4 animate-spin text-white" />
                  <span>Scanning & Analysing...</span>
                </>
              ) : (
                <>
                  <Calculator className="h-4 w-4 text-white" />
                  <span>Generate Match Report</span>
                </>
              )}
            </Button>
          </Card>
        </div>

        {/* RESULTS REPORT PANEL (Right - 5 cols) */}
        <div className="lg:col-span-5">
          {report ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Main Score Panel */}
              <Card className="p-6 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-4">Optimization Results</h3>
                  
                  <div className="flex items-center gap-6">
                    {/* Big score circle */}
                    <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-4 border-zinc-100 dark:border-zinc-900 bg-zinc-50 dark:bg-black">
                      <div
                        className="absolute inset-0 rounded-full border-4 border-violet-500 transition-all duration-300"
                        style={{ clipPath: `polygon(0 0, 100% 0, 100% ${report.atsScore}%, 0 ${report.atsScore}%)` }}
                      />
                      <div className="flex flex-col items-center">
                        <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">{report.atsScore}</span>
                        <span className="text-[9px] uppercase tracking-wider text-zinc-400">Match %</span>
                      </div>
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-500">Interview Probability:</span>
                        <span className="font-semibold text-emerald-500">{report.interviewProbability}%</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-500">Formatting Strength:</span>
                        <span className="font-semibold">{report.formattingScore}%</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-500">Keyword Density:</span>
                        <span className="font-semibold">{report.keywordMatchScore}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Score meters grid */}
                <div className="grid grid-cols-2 gap-4 border-t border-zinc-100 dark:border-zinc-900 pt-4 text-xs">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-400">
                      <span>Content Quality</span>
                      <span>{report.contentScore}%</span>
                    </div>
                    <Progress value={report.contentScore} className="h-1" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-400">
                      <span>Readability Index</span>
                      <span>{report.readabilityScore}%</span>
                    </div>
                    <Progress value={report.readabilityScore} className="h-1" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-400">
                      <span>Action Verbs</span>
                      <span>{report.impactScore}%</span>
                    </div>
                    <Progress value={report.impactScore} className="h-1" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-400">
                      <span>Professionalism</span>
                      <span>{report.professionalismScore}%</span>
                    </div>
                    <Progress value={report.professionalismScore} className="h-1" />
                  </div>
                </div>
              </Card>

              {/* Keyword gaps list */}
              <Card className="p-6 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide">Competency Keyword Gaps</h4>
                
                <div className="space-y-3.5">
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-zinc-400 font-semibold block">Matched Keywords ({report.matchedKeywords.length})</span>
                    <div className="flex flex-wrap gap-1.5">
                      {report.matchedKeywords.map((kw: string) => (
                        <Badge key={kw} variant="secondary" className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40 text-[10px] px-2 py-0.5 rounded font-mono">
                          {kw}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] text-zinc-400 font-semibold block">Missing Keywords ({report.missingKeywords.length})</span>
                    <div className="flex flex-wrap gap-1.5">
                      {report.missingKeywords.map((kw: string) => (
                        <Badge key={kw} variant="secondary" className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40 text-[10px] px-2 py-0.5 rounded font-mono">
                          {kw}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              {/* AI Recommendations */}
              <Card className="p-6 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide">Actionable Improvements</h4>
                <ul className="space-y-3">
                  {report.recommendations.map((rec: string, i: number) => (
                    <li key={i} className="flex gap-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                      <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              {/* AI Tailored bullets */}
              <Card className="p-6 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide">Suggested Experience Bullet Points</h4>
                <p className="text-[10px] text-zinc-400 leading-normal">
                  Copy and insert these customized, high-scoring bullet nodes directly into your job experiences.
                </p>
                <div className="space-y-3">
                  {report.suggestedBulletPoints.map((bullet: string, idx: number) => (
                    <div key={idx} className="p-3 border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-black/20 rounded-xl flex items-start justify-between gap-3 group">
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {bullet}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(bullet, idx)}
                        className="h-7 w-7 p-0 shrink-0 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                      >
                        {copiedIndex === idx ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>

            </motion.div>
          ) : (
            <Card className="p-8 border-dashed border-2 border-zinc-200 dark:border-zinc-900 bg-zinc-50/20 dark:bg-black/10 rounded-2xl text-center flex flex-col items-center justify-center min-h-[350px]">
              <div className="h-12 w-12 bg-zinc-100 dark:bg-zinc-900 rounded-full flex items-center justify-center text-zinc-500 mb-4">
                <Calculator className="h-6 w-6" />
              </div>
              <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">No Report Generated Yet</h4>
              <p className="text-xs text-zinc-500 max-w-[240px] mt-1.5 leading-normal">
                Paste your resume content and job description, then click "Generate Match Report" above to trigger grading.
              </p>
            </Card>
          )}
        </div>

      </div>
    </div>
  );
}
