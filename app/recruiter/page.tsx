"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Users,
  Search,
  SlidersHorizontal,
  Bookmark,
  BookmarkCheck,
  Mail,
  Download,
  CheckCircle,
  ExternalLink,
  ChevronRight,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface CandidateProfile {
  id: string;
  name: string;
  title: string;
  location: string;
  atsScore: number;
  skills: string[];
  summary: string;
  email: string;
}

const DEFAULT_CANDIDATES: CandidateProfile[] = [
  {
    id: "cand-1",
    name: "Alex Rivera",
    title: "Senior Full Stack Engineer",
    location: "San Francisco, CA (Open to Remote)",
    atsScore: 92,
    skills: ["React", "TypeScript", "Node.js", "Next.js", "PostgreSQL", "Redis", "Docker", "AWS"],
    summary: "Innovative Full Stack Architect with 5+ years of experience building scalable SaaS products. Accomplished in backend query optimization and low-latency API engineering.",
    email: "alex.dev@google.com"
  },
  {
    id: "cand-2",
    name: "Sarah Jenkins",
    title: "Lead Product Designer",
    location: "New York, NY (Hybrid)",
    atsScore: 85,
    skills: ["Figma", "Design Systems", "UI/UX", "CSS Grid", "Tailwind CSS", "Framer Motion", "React"],
    summary: "Detail-oriented Product Designer creating high-fidelity interactive interfaces. Specialized in Vercel-like dark mode designs and complex dashboards.",
    email: "sarah@vercel.com"
  },
  {
    id: "cand-3",
    name: "Marcus Chen",
    title: "Senior Developer Advocate",
    location: "London, UK (Remote)",
    atsScore: 78,
    skills: ["Developer Experience", "APIs", "Technical Writing", "JavaScript", "Stripe API", "Go", "Git"],
    summary: "Community-driven engineer translating complex backend architectures into accessible documentation, sdk wrappers, and sample application frameworks.",
    email: "marcus@stripe.com"
  }
];

export default function RecruiterPortal() {
  const [candidates] = React.useState<CandidateProfile[]>(DEFAULT_CANDIDATES);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [minScore, setMinScore] = React.useState(75);
  const [bookmarkedIds, setBookmarkedIds] = React.useState<string[]>([]);
  const [activeTab, setActiveTab] = React.useState<"search" | "shortlist">("search");

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredCandidates = React.useMemo(() => {
    return candidates.filter((c) => {
      const matchesSearch = 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesScore = c.atsScore >= minScore;

      return matchesSearch && matchesScore;
    });
  }, [candidates, searchQuery, minScore]);

  const shortlistedCandidates = React.useMemo(() => {
    return candidates.filter((c) => bookmarkedIds.includes(c.id));
  }, [candidates, bookmarkedIds]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full flex-1">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Users className="h-6 w-6 text-violet-500" />
            <span>Recruiter Portal</span>
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Search, filter, and shortlist candidate profiles based on ATS scores and skill matrices.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="inline-flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl">
          <Button
            size="sm"
            variant={activeTab === "search" ? "default" : "ghost"}
            onClick={() => setActiveTab("search")}
            className="rounded-lg text-xs"
          >
            Search Profiles
          </Button>
          <Button
            size="sm"
            variant={activeTab === "shortlist" ? "default" : "ghost"}
            onClick={() => setActiveTab("shortlist")}
            className="rounded-lg text-xs gap-1.5"
          >
            <span>Shortlist</span>
            <Badge variant="secondary" className="rounded-full px-1.5 py-0 h-4 flex items-center justify-center text-[9px] font-bold">
              {bookmarkedIds.length}
            </Badge>
          </Button>
        </div>
      </div>

      {activeTab === "search" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* SEARCH & FILTERS BAR (Left - 4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/40 rounded-2xl space-y-6">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                <Filter className="h-3.5 w-3.5" /> Search Filters
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Text Search</span>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Title, name, or skill..."
                      className="pl-9 h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-bold text-zinc-400 uppercase">
                    <span>Minimum ATS Score</span>
                    <span className="text-violet-500 font-mono text-xs">{minScore}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="95"
                    step="5"
                    value={minScore}
                    onChange={(e) => setMinScore(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-violet-600"
                  />
                  <div className="flex justify-between text-[9px] text-zinc-400 font-medium">
                    <span>Min (50%)</span>
                    <span>High Fit (95%)</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* RESULTS RASTER (Right - 8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex justify-between items-center text-xs text-zinc-400 pb-2 border-b border-zinc-100 dark:border-zinc-900">
              <span>Showing {filteredCandidates.length} matching candidate profiles</span>
              <span>Sorted by ATS match score</span>
            </div>

            <div className="space-y-4">
              {filteredCandidates.map((c) => {
                const isBookmarked = bookmarkedIds.includes(c.id);
                return (
                  <Card
                    key={c.id}
                    className="p-5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-base">{c.name}</h3>
                          <Badge variant="outline" className="text-[10px] font-semibold font-mono border-violet-500/20 text-violet-500 bg-violet-500/5">
                            ATS Score: {c.atsScore}%
                          </Badge>
                        </div>
                        <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mt-1 block">{c.title}</span>
                        <span className="text-[10px] text-zinc-400 block mt-0.5">{c.location}</span>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleBookmark(c.id)}
                        className={`h-9 w-9 p-0 rounded-xl border ${isBookmarked ? "text-violet-500 border-violet-500/20 bg-violet-500/5" : "text-zinc-400 border-zinc-200/50 dark:border-zinc-800"}`}
                      >
                        {isBookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                      </Button>
                    </div>

                    <p className="text-xs text-zinc-500 leading-relaxed font-sans border-t border-zinc-50 dark:border-zinc-900/50 pt-3">
                      {c.summary}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {c.skills.map((s) => (
                        <Badge key={s} variant="secondary" className="rounded-full px-2 py-0.5 text-[9px] font-medium">
                          {s}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex justify-between items-center border-t border-zinc-50 dark:border-zinc-900/50 pt-3 text-xs">
                      <span className="text-[10px] text-zinc-400 font-mono">Available for interviews</span>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(`mailto:${c.email}`)}
                          className="h-8 text-[10px] rounded-lg gap-1 border-zinc-200 dark:border-zinc-800 font-semibold"
                        >
                          <Mail className="h-3 w-3" /> Contact
                        </Button>
                        <Button
                          size="sm"
                          className="h-8 text-[10px] rounded-lg gap-1 font-semibold"
                        >
                          <Download className="h-3 w-3" /> Resume PDF
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}

              {filteredCandidates.length === 0 && (
                <div className="text-center py-16 border-2 border-dashed border-zinc-200 dark:border-zinc-900 rounded-2xl flex flex-col items-center justify-center">
                  <span className="text-zinc-500 text-sm font-semibold">No candidates match your filters</span>
                  <p className="text-xs text-zinc-400 mt-1 max-w-[240px]">Try lowering your minimum ATS score or query terms.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      ) : (
        /* SHORTLISTED TAB VIEW */
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="flex justify-between items-center text-xs text-zinc-400 pb-2 border-b border-zinc-100 dark:border-zinc-900">
            <span>Roster contains {shortlistedCandidates.length} bookmarked candidates</span>
          </div>

          <div className="space-y-4">
            {shortlistedCandidates.map((c) => (
              <Card
                key={c.id}
                className="p-5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-sm">{c.name}</h3>
                    <Badge className="text-[9px] font-bold font-mono">
                      ATS: {c.atsScore}%
                    </Badge>
                  </div>
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mt-0.5">{c.title}</span>
                  <span className="text-[10px] text-zinc-400 block mt-0.5">{c.location}</span>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(`mailto:${c.email}`)}
                    className="h-8 text-[10px] rounded-lg gap-1 border-zinc-200/50 dark:border-zinc-800 font-semibold"
                  >
                    <Mail className="h-3 w-3" /> Email
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleBookmark(c.id)}
                    className="h-8 text-[10px] text-red-500 hover:text-red-600 rounded-lg font-semibold"
                  >
                    Remove
                  </Button>
                </div>
              </Card>
            ))}

            {shortlistedCandidates.length === 0 && (
              <div className="text-center py-16 border-2 border-dashed border-zinc-200 dark:border-zinc-900 rounded-2xl flex flex-col items-center justify-center">
                <span className="text-zinc-500 text-sm font-semibold">Your shortlist is empty</span>
                <p className="text-xs text-zinc-400 mt-1 max-w-[240px]">Navigate back to Search and click the bookmark button on candidates.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
