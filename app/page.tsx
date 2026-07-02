"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Calculator,
  ArrowRight,
  CheckCircle,
  Clock,
  Download,
  Share2,
  Lock,
  ChevronRight,
  Star,
  Zap,
  Briefcase,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { analyzeResumeText } from "@/lib/ats";

export default function LandingPage() {
  const [billingPeriod, setBillingPeriod] = React.useState<"monthly" | "yearly">("monthly");
  
  // ATS Simulator State
  const [jdInput, setJdInput] = React.useState(
    "We are seeking a senior Frontend Developer proficient in React, TypeScript, Tailwind CSS, and Next.js, with experience setting up CI/CD pipelines and Redis caching."
  );
  const [resumeInput, setResumeInput] = React.useState(
    "Alex Rivera\nSoftware Engineer\nEmail: alex.dev@google.com\n\nExperience:\n- Developed responsive web interfaces using React and Javascript.\n- Managed styling frameworks like Tailwind CSS.\n- Handled version control using Git."
  );
  
  const atsResult = React.useMemo(() => {
    return analyzeResumeText(resumeInput, jdInput);
  }, [resumeInput, jdInput]);

  return (
    <div className="relative w-full overflow-hidden bg-black text-zinc-100 min-h-screen">
      
      {/* Dynamic Glow Orbs Background */}
      <div className="absolute top-[-10%] left-[-20%] w-[600px] h-[600px] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-fuchsia-600/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[10%] w-[700px] h-[700px] rounded-full bg-emerald-600/5 blur-[150px] pointer-events-none" />

      {/* 1. HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-4 pt-20 pb-16 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-3.5 py-1 text-xs text-zinc-400 mb-8 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-violet-400 animate-spin-slow" />
            <span>Introducing Resumify AI 2.0</span>
          </div>

          {/* Heading */}
          <h1 className="max-w-4xl text-5xl font-extrabold tracking-tight sm:text-7xl leading-tight bg-gradient-to-b from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
            Build the Resume That Lands Your Dream Job. <span className="bg-gradient-to-r from-violet-400 to-fuchsia-500 bg-clip-text text-transparent">Powered by AI.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-400 leading-relaxed">
            Stop guessing what Applicant Tracking Systems want. Design modern, pixel-perfect, ATS-friendly resumes graded in real-time by expert AI models.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-wrap gap-4 justify-center">
            <Button
              onClick={() => (window.location.href = "/dashboard")}
              size="lg"
              className="bg-white text-black hover:bg-zinc-200 font-semibold rounded-full px-8 gap-2 group transition-all"
            >
              <span>Build Resume for Free</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              onClick={() => (window.location.href = "/scanner")}
              size="lg"
              variant="outline"
              className="border-zinc-800 bg-zinc-950/40 text-zinc-300 hover:bg-zinc-900 rounded-full px-8 gap-2"
            >
              <Calculator className="h-4 w-4 text-violet-400" />
              <span>Scan Existing Resume</span>
            </Button>
          </div>
        </motion.div>
      </section>

      {/* 2. REAL-TIME INTERACTIVE ATS DEMO */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="border border-zinc-800 bg-zinc-950/60 rounded-3xl overflow-hidden backdrop-blur-md shadow-2xl"
        >
          {/* Header */}
          <div className="border-b border-zinc-800 px-6 py-4 bg-zinc-950/90 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="flex h-3 w-3 rounded-full bg-red-500" />
              <span className="flex h-3 w-3 rounded-full bg-yellow-500" />
              <span className="flex h-3 w-3 rounded-full bg-green-500" />
              <span className="ml-2 text-xs font-semibold tracking-wider text-zinc-500 uppercase">
                ATS Optimizer & Job Matcher Demo
              </span>
            </div>
            <div className="inline-flex items-center gap-1 text-xs text-emerald-400 bg-emerald-950/50 border border-emerald-900/60 rounded-full px-2.5 py-0.5">
              <Zap className="h-3 w-3 fill-emerald-400" />
              <span>Grader Synced</span>
            </div>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-zinc-800">
            {/* Left: Input Areas */}
            <div className="lg:col-span-7 p-6 flex flex-col gap-6">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-2 uppercase tracking-wide">
                  Target Job Description
                </label>
                <textarea
                  value={jdInput}
                  onChange={(e) => setJdInput(e.target.value)}
                  className="w-full h-24 bg-black/40 border border-zinc-800 focus:border-zinc-700 rounded-xl p-3 text-sm focus:outline-none text-zinc-300 resize-none font-sans"
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                    Your Resume Snippet
                  </label>
                  <span className="text-[10px] text-zinc-500 font-mono">Dynamic grading on edit</span>
                </div>
                <textarea
                  value={resumeInput}
                  onChange={(e) => setResumeInput(e.target.value)}
                  className="w-full h-40 bg-black/40 border border-zinc-800 focus:border-zinc-700 rounded-xl p-3 text-sm focus:outline-none text-zinc-300 font-mono resize-none"
                />
              </div>
            </div>

            {/* Right: Results Dashboard */}
            <div className="lg:col-span-5 p-6 bg-zinc-950/30 flex flex-col justify-between gap-6">
              <div>
                <h4 className="text-sm font-bold text-zinc-300 mb-4">ATS Compatibility Grading</h4>
                <div className="flex items-center gap-6">
                  {/* Circle Score */}
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-4 border-zinc-800 bg-black/50">
                    <div
                      className="absolute inset-0 rounded-full border-4 border-violet-500 transition-all duration-300"
                      style={{ clipPath: `polygon(0 0, 100% 0, 100% ${atsResult.atsScore}%, 0 ${atsResult.atsScore}%)` }}
                    />
                    <div className="flex flex-col items-center">
                      <span className="text-3xl font-extrabold text-white">{atsResult.atsScore}</span>
                      <span className="text-[9px] uppercase tracking-wider text-zinc-500">Score</span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-400">Keyword Match Rate:</span>
                      <span className="font-semibold text-white">{atsResult.keywordMatchScore}%</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-400">Content Formatting:</span>
                      <span className="font-semibold text-white">{atsResult.formattingScore}%</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-400">Section Flow:</span>
                      <span className="font-semibold text-white">{atsResult.contentScore}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recommendations Box */}
              <div className="border border-zinc-800 bg-black/30 rounded-xl p-4">
                <span className="text-xs font-semibold text-violet-400 block mb-2">Priority AI Improvement:</span>
                <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                  {atsResult.recommendations[0]}
                </p>
              </div>

              {/* Match Details */}
              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-zinc-500">Matched Key Terms:</span>
                  {atsResult.matchedKeywords.slice(0, 3).map((kw) => (
                    <span key={kw} className="bg-emerald-950/40 text-emerald-400 border border-emerald-900/60 rounded px-1.5 py-0.5 font-mono text-[10px]">
                      {kw}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-zinc-500">Missing Key Terms:</span>
                  {atsResult.missingKeywords.slice(0, 3).map((kw) => (
                    <span key={kw} className="bg-red-950/40 text-red-400 border border-red-900/60 rounded px-1.5 py-0.5 font-mono text-[10px]">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 3. PREMIUM TEMPLATES SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-zinc-900">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold sm:text-5xl">Professional templates vetted by hiring leaders</h2>
          <p className="mt-4 text-zinc-400">Choose from 100+ meticulously optimized templates built to pass scanner algorithms and impress recruiters.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { name: "The Executive", desc: "Classic corporate design ideal for business directors, finance leaders, and managers.", type: "Executive" },
            { name: "Minimal Modernist", desc: "Clean layout emphasizing whitespace, modern typography, and structured rows.", type: "Modern" },
            { name: "The Developer Framework", desc: "A double-column layout engineered specifically to showcase technical architectures.", type: "Developer" },
          ].map((item, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -8 }}
              className="border border-zinc-800/80 bg-zinc-950/40 rounded-2xl overflow-hidden hover:border-zinc-700 transition-colors flex flex-col h-full"
            >
              {/* Dummy Template Image Mock */}
              <div className="aspect-[4/5] bg-zinc-900/70 p-6 flex flex-col justify-between border-b border-zinc-800/80 relative group">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Button onClick={() => (window.location.href = `/dashboard?template=${item.type.toLowerCase()}`)} size="sm" className="bg-white text-black font-semibold rounded-full gap-1">
                    <span>Use Template</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
                <div className="w-full bg-black/60 rounded border border-zinc-800 p-3 space-y-2">
                  <div className="h-2 w-1/3 bg-zinc-700 rounded" />
                  <div className="h-2 w-1/2 bg-zinc-800 rounded" />
                  <hr className="border-zinc-800" />
                  <div className="space-y-1">
                    <div className="h-1 bg-zinc-800 rounded w-full" />
                    <div className="h-1 bg-zinc-800 rounded w-5/6" />
                    <div className="h-1 bg-zinc-800 rounded w-4/5" />
                  </div>
                </div>
                <div className="w-full bg-zinc-950 border border-zinc-800 rounded p-2.5 flex items-center justify-between text-[9px] text-zinc-500 font-mono">
                  <span>Accent Primary</span>
                  <div className="flex gap-1">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    <span className="h-2 w-2 rounded-full bg-violet-500" />
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  </div>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-lg font-bold text-white mb-2">{item.name}</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-4">{item.desc}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-semibold text-violet-400 bg-violet-950/40 border border-violet-900/50 px-2 py-0.5 rounded-full">
                    {item.type}
                  </span>
                  <span className="text-[10px] uppercase font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-900/50 px-2 py-0.5 rounded-full">
                    100% ATS Ready
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. FEATURES GRID */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-zinc-900">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold sm:text-5xl leading-tight">State-of-the-Art features built for elite job seekers.</h2>
            <p className="mt-4 text-zinc-400">Everything you need to write, test, optimize, track, and deploy your resume like a professional candidate.</p>
            
            <div className="mt-8 space-y-4">
              {[
                { title: "One-Click AI Rewrite Engine", desc: "Instantly rephrase bullets with action words, fix grammar, and frame career gaps dynamically." },
                { title: "Application Kanban Pipeline", desc: "Track every role from application to interviews, offers, and counter-negotiations." },
                { title: "Live Shared Links for Recruiters", desc: "Generate secure web view links. Let recruiters check your resume, portfolio, and code works directly." },
              ].map((f, i) => (
                <div key={i} className="flex gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-white text-sm">{f.title}</h5>
                    <p className="text-xs text-zinc-400 leading-relaxed mt-0.5">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              { icon: Sparkles, title: "Contextual AI Assist", desc: "Suggests missing hard skills based on targets." },
              { icon: Calculator, title: "ATS Scan Reports", desc: "Generates deep compatibility reports for any JD." },
              { icon: Share2, title: "Auto-Portfolio Builder", desc: "Builds a public portfolio web portal automatically." },
              { icon: Lock, title: "GDPR Compliant", desc: "Fully secure database and user control over privacy data." },
            ].map((box, idx) => (
              <Card key={idx} className="border-zinc-800 bg-zinc-950/40 p-5 rounded-2xl flex flex-col justify-between hover:border-zinc-700 transition-colors">
                <box.icon className="h-8 w-8 text-violet-400 mb-6" />
                <div>
                  <h4 className="font-bold text-sm text-zinc-200 mb-1">{box.title}</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">{box.desc}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PRICING SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-zinc-900">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl font-bold sm:text-5xl">Transparent, value-driven pricing</h2>
          <p className="mt-4 text-zinc-400">Unlock your job-search capabilities. Shift from passive candidate to highly sought talent.</p>

          {/* Monthly/Yearly toggle */}
          <div className="inline-flex items-center gap-2 mt-8 border border-zinc-800 bg-zinc-950 p-1.5 rounded-full">
            <button
              onClick={() => setBillingPeriod("monthly")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${billingPeriod === "monthly" ? "bg-white text-black" : "text-zinc-400 hover:text-white"}`}
            >
              Monthly billing
            </button>
            <button
              onClick={() => setBillingPeriod("yearly")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${billingPeriod === "yearly" ? "bg-white text-black" : "text-zinc-400 hover:text-white"}`}
            >
              Yearly billing <span className="text-[10px] text-violet-400 font-bold ml-0.5">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: "Free Access",
              price: "0",
              desc: "Test the waters. Design one basic resume and run standard ATS score checks.",
              features: ["1 Resume Workspace", "Basic Editor layout", "3 ATS scans / month", "Text PDF export only"]
            },
            {
              name: "Pro Pack",
              price: billingPeriod === "monthly" ? "19" : "15",
              desc: "For active candidates seeking an interview-ready competitive advantage.",
              features: ["Unlimited resumes & cover letters", "All 100+ Premium Templates", "Unlimited AI Writes & Skills advice", "Pixel-perfect PDF & DOCX export", "Application Kanban Tracker", "Public Portfolio website generator"],
              popular: true
            },
            {
              name: "Enterprise Tier",
              price: billingPeriod === "monthly" ? "49" : "39",
              desc: "Dedicated suite for teams, resume critiques, recruiters, or specialized consulting.",
              features: ["Includes all Pro benefits", "Recruiter search engine & bookmarker", "Team workspace collaboration", "Dedicated API keys for bulk AI scoring", "Priority server support responses", "Custom domain portfolio hosting"]
            }
          ].map((tier, idx) => (
            <Card
              key={idx}
              className={`border-zinc-800 bg-zinc-950/40 p-6 rounded-2xl relative flex flex-col justify-between h-full ${tier.popular ? "border-2 border-violet-500" : ""}`}
            >
              {tier.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-violet-600 text-white text-[10px] font-extrabold uppercase px-3 py-0.5 rounded-full tracking-wider">
                  Recommended Choice
                </span>
              )}
              <div>
                <h4 className="text-xl font-bold text-white mb-2">{tier.name}</h4>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-extrabold text-white">${tier.price}</span>
                  <span className="text-xs text-zinc-500">/{billingPeriod === "monthly" ? "mo" : "mo, billed yearly"}</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed mb-6 border-b border-zinc-900 pb-6">{tier.desc}</p>
                
                <ul className="space-y-3.5 mb-8">
                  {tier.features.map((f, i) => (
                    <li key={i} className="flex gap-2.5 text-xs text-zinc-300">
                      <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                onClick={() => (window.location.href = "/dashboard")}
                className={`w-full rounded-full font-semibold ${tier.popular ? "bg-violet-600 hover:bg-violet-700 text-white" : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"}`}
              >
                Get Started
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* 6. TESTIMONIALS SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-zinc-900">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold sm:text-5xl">Endorsed by successful professionals</h2>
          <p className="mt-4 text-zinc-400">Read how engineering leaders, product designers, and marketers secured offers at elite corporations.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { quote: "Resumify's real-time ATS optimization is like having a private career consultant in my browser. I boosted my response rate from 5% to 40% and landed an offer at Google.", author: "Alex Rivera", role: "Senior Frontend Engineer at Google" },
            { quote: "The portfolio auto-generation saved me days. I sent a single link to hiring managers and got multiple interview requests within 48 hours. Excellent Notion-like interface.", author: "Sarah Jenkins", role: "Product Designer at Vercel" },
            { quote: "I was making a career transition into tech. The AI missing skills recommendation helped me re-align my engineering experience and immediately catch recruiter attention.", author: "Marcus Chen", role: "Developer Advocate at Stripe" }
          ].map((t, idx) => (
            <Card key={idx} className="border-zinc-800 bg-zinc-950/40 p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex gap-1 mb-4 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed italic">"{t.quote}"</p>
              </div>
              <div className="flex items-center gap-3 mt-6 pt-6 border-t border-zinc-900">
                <div className="h-8 w-8 rounded-full bg-violet-600 text-white flex items-center justify-center font-bold text-xs">
                  {t.author.charAt(0)}
                </div>
                <div>
                  <h5 className="font-bold text-white text-xs">{t.author}</h5>
                  <p className="text-[10px] text-zinc-500">{t.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 7. FAQ ACCORDION */}
      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8 border-t border-zinc-900">
        <h2 className="text-3xl font-bold sm:text-5xl text-center mb-12">Frequently Asked Questions</h2>
        
        <Accordion type="single" collapsible className="space-y-4">
          <AccordionItem value="faq-1" className="border border-zinc-800 bg-zinc-950/40 rounded-xl px-5">
            <AccordionTrigger className="text-zinc-200 hover:text-white text-sm font-semibold py-4 cursor-pointer hover:no-underline">
              How does the ATS Scanner grading work?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-zinc-400 leading-relaxed pb-4">
              Our ATS Grader implements standardized parsing logic mimicking high-tier candidate checkers. It scans your resume sections, cross-checks them against job descriptions, rates your action verbs density, checks email accessibility, and displays a complete breakdown of keyword gaps.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="faq-2" className="border border-zinc-800 bg-zinc-950/40 rounded-xl px-5">
            <AccordionTrigger className="text-zinc-200 hover:text-white text-sm font-semibold py-4 cursor-pointer hover:no-underline">
              Can I export my resume to DOCX or print it?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-zinc-400 leading-relaxed pb-4">
              Yes. You can export as a print-ready vector PDF directly from the browser window or compile it as a Microsoft Word DOCX file with optimized structural tables to ensure correct rendering.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="faq-3" className="border border-zinc-800 bg-zinc-950/40 rounded-xl px-5">
            <AccordionTrigger className="text-zinc-200 hover:text-white text-sm font-semibold py-4 cursor-pointer hover:no-underline">
              Is my resume and career information secure?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-zinc-400 leading-relaxed pb-4">
              Yes. We are completely GDPR compliant. Your resumes are encrypted in transit and in storage, and you maintain complete control. You can delete your account or download your entire dataset instantly at any time.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* 8. MINI BLOG TEASER */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-6 mb-12">
          <div>
            <h2 className="text-3xl font-bold sm:text-5xl">Career advice & guides</h2>
            <p className="mt-2 text-zinc-400 text-sm">Read the latest insights from recruiting leads on how to pass application hurdles.</p>
          </div>
          <Button variant="ghost" className="text-violet-400 hover:text-violet-300 gap-1 text-xs">
            <span>Read all articles</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: "Passing the ATS in 2026: The Ultimate Guide", date: "July 2, 2026", cat: "Resume Strategy", time: "6 min read" },
            { title: "Structuring experience bullet points using XYZ formulas", date: "June 28, 2026", cat: "Writing Tips", time: "4 min read" },
            { title: "How to explain a career gap or transition with AI", date: "June 15, 2026", cat: "Interviews", time: "8 min read" }
          ].map((blog, idx) => (
            <Card key={idx} className="border-zinc-800 bg-zinc-950/40 p-5 rounded-2xl flex flex-col justify-between hover:border-zinc-700 transition-all cursor-pointer">
              <div>
                <span className="text-[10px] uppercase font-bold text-violet-400 tracking-wider block mb-2">{blog.cat}</span>
                <h4 className="text-sm font-bold text-white hover:text-violet-300 transition-colors mb-3 leading-snug">{blog.title}</h4>
              </div>
              <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-4">
                <span>{blog.date}</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {blog.time}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 9. PREMIUM FOOTER */}
      <footer className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 border-t border-zinc-900 bg-black text-zinc-500 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div>
            <span className="text-sm font-bold text-white block mb-4">Resumify.AI</span>
            <p className="leading-relaxed pr-6">Empowering candidates to bypass standard application filters and build professional, career-defining resumes in minutes.</p>
          </div>
          <div>
            <span className="text-sm font-bold text-white block mb-4">Features</span>
            <ul className="space-y-2.5">
              <li><a href="/dashboard" className="hover:text-white transition-colors">Resume Creator</a></li>
              <li><a href="/scanner" className="hover:text-white transition-colors">ATS Scanner</a></li>
              <li><a href="/dashboard?tab=applications" className="hover:text-white transition-colors">Application Tracker</a></li>
              <li><a href="/recruiter" className="hover:text-white transition-colors">Recruiter View</a></li>
            </ul>
          </div>
          <div>
            <span className="text-sm font-bold text-white block mb-4">Resources</span>
            <ul className="space-y-2.5">
              <li><a href="#" className="hover:text-white transition-colors">API Docs</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Security Audit</a></li>
              <li><a href="#" className="hover:text-white transition-colors">GDPR Deletion</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>
          <div>
            <span className="text-sm font-bold text-white block mb-4">Contact & Support</span>
            <ul className="space-y-2.5">
              <li><a href="#" className="hover:text-white transition-colors">Help Desk</a></li>
              <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
              <li><a href="mailto:support@resumify.ai" className="hover:text-white transition-colors">support@resumify.ai</a></li>
              <li><span className="text-violet-400 font-semibold bg-violet-950/20 px-2 py-0.5 rounded-full border border-violet-900/40 text-[9px] uppercase">Service Online</span></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-zinc-950">
          <p>© 2026 Resumify.AI Inc. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
            <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
