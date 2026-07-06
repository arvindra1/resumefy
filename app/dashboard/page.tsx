"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Plus,
  FileText,
  TrendingUp,
  Download,
  Eye,
  Calendar,
  Sparkles,
  Layers,
  ArrowUpRight,
  Briefcase,
  AlertCircle,
  CheckCircle,
  Building,
  MapPin,
  Trash2,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  listResumes,
  listApplications,
  createResumeAction,
  deleteResumeAction,
  createApplicationAction,
  moveApplicationAction,
  deleteApplicationAction,
} from "@/app/actions";

interface ResumeItem {
  id: string;
  title: string;
  template: string;
  atsScore: number;
  views: number;
  downloads: number;
  lastUpdated: string;
}

interface ApplicationItem {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  status: "APPLIED" | "INTERVIEW" | "OFFER" | "REJECTED";
  date: string;
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams?.get("tab") || "resumes";
  const [activeTab, setActiveTab] = React.useState(tabParam);

  React.useEffect(() => {
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);
  const [resumes, setResumes] = React.useState<ResumeItem[]>([]);
  const [applications, setApplications] = React.useState<ApplicationItem[]>([]);
  
  // Modal for new application input
  const [showAddApp, setShowAddApp] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState("");
  const [newCompany, setNewCompany] = React.useState("");
  const [newLocation, setNewLocation] = React.useState("");

  // Load and setup initial data from database with localStorage fallbacks
  React.useEffect(() => {
    async function loadInitialData() {
      // 1. Load resumes
      try {
        const dbResumes = await listResumes();
        if (dbResumes && dbResumes.length > 0) {
          setResumes(dbResumes);
        } else {
          // Fallback to local storage or defaults
          const savedResumes = localStorage.getItem("saas_resumes");
          if (savedResumes) {
            setResumes(JSON.parse(savedResumes));
          } else {
            const defaultResumes: ResumeItem[] = [
              {
                id: "resume-1",
                title: "Principal Software Architect",
                template: "Modern Executive",
                atsScore: 92,
                views: 45,
                downloads: 12,
                lastUpdated: "2 hours ago",
              },
              {
                id: "resume-2",
                title: "React Developer Portfolio",
                template: "Developer Framework",
                atsScore: 78,
                views: 18,
                downloads: 3,
                lastUpdated: "3 days ago",
              },
            ];
            setResumes(defaultResumes);
            localStorage.setItem("saas_resumes", JSON.stringify(defaultResumes));
          }
        }
      } catch (e) {
        console.error("Dashboard resumes load error:", e);
      }

      // 2. Load applications
      try {
        const dbApps = await listApplications();
        if (dbApps && dbApps.length > 0) {
          setApplications(dbApps);
        } else {
          // Fallback to local storage or defaults
          const savedApps = localStorage.getItem("saas_applications");
          if (savedApps) {
            setApplications(JSON.parse(savedApps));
          } else {
            const defaultApps: ApplicationItem[] = [
              {
                id: "app-1",
                jobTitle: "Senior Frontend Engineer",
                company: "Vercel",
                location: "Remote, US",
                status: "INTERVIEW",
                date: "Jul 01, 2026",
              },
              {
                id: "app-2",
                jobTitle: "Staff React Architect",
                company: "Stripe",
                location: "San Francisco, CA",
                status: "APPLIED",
                date: "Jun 28, 2026",
              },
              {
                id: "app-3",
                jobTitle: "Frontend Architect",
                company: "Airbnb",
                location: "Hybrid, NYC",
                status: "OFFER",
                date: "Jun 15, 2026",
              },
              {
                id: "app-4",
                jobTitle: "Lead Web Developer",
                company: "Meta",
                location: "Menlo Park, CA",
                status: "REJECTED",
                date: "Jun 10, 2026",
              },
            ];
            setApplications(defaultApps);
            localStorage.setItem("saas_applications", JSON.stringify(defaultApps));
          }
        }
      } catch (e) {
        console.error("Dashboard applications load error:", e);
      }
    }

    loadInitialData();
  }, []);

  const createNewResume = async () => {
    const newId = `resume-${Date.now()}`;
    const newItem: ResumeItem = {
      id: newId,
      title: "Untitled Resume",
      template: "Classic Single",
      atsScore: 0,
      views: 0,
      downloads: 0,
      lastUpdated: "Just now",
    };

    try {
      await createResumeAction(newId, "Untitled Resume");
    } catch (e) {
      console.error("Failed to create resume in DB:", e);
    }

    const updated = [newItem, ...resumes];
    localStorage.setItem("saas_resumes", JSON.stringify(updated));
    setResumes(updated);
    
    // Redirect to builder
    window.location.href = `/builder/${newId}`;
  };

  const deleteResume = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteResumeAction(id);
    } catch (e) {
      console.error("Failed to delete resume in DB:", e);
    }

    const updated = resumes.filter((r) => r.id !== id);
    localStorage.setItem("saas_resumes", JSON.stringify(updated));
    setResumes(updated);
  };

  const addApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newCompany) return;

    try {
      const addedApp = await createApplicationAction(newTitle, newCompany, newLocation);
      if (addedApp) {
        const updated = [addedApp, ...applications];
        setApplications(updated);
        localStorage.setItem("saas_applications", JSON.stringify(updated));
      }
    } catch (e) {
      console.error("Failed to create application tracker:", e);
    }
    
    // Reset Form
    setNewTitle("");
    setNewCompany("");
    setNewLocation("");
    setShowAddApp(false);
  };

  const moveApplication = async (id: string, status: "APPLIED" | "INTERVIEW" | "OFFER" | "REJECTED") => {
    try {
      await moveApplicationAction(id, status);
    } catch (e) {
      console.error("Failed to update application status:", e);
    }

    const updated = applications.map((app) => {
      if (app.id === id) {
        return { ...app, status };
      }
      return app;
    });
    localStorage.setItem("saas_applications", JSON.stringify(updated));
    setApplications(updated);
  };

  const deleteApplication = async (id: string) => {
    try {
      await deleteApplicationAction(id);
    } catch (e) {
      console.error("Failed to delete application tracker:", e);
    }

    const updated = applications.filter((app) => app.id !== id);
    localStorage.setItem("saas_applications", JSON.stringify(updated));
    setApplications(updated);
  };

  // Stats derivations
  const averageAts = resumes.length > 0 
    ? Math.round(resumes.reduce((acc, r) => acc + r.atsScore, 0) / resumes.length)
    : 0;
  
  const totalViews = resumes.reduce((acc, r) => acc + r.views, 0);
  const totalDownloads = resumes.reduce((acc, r) => acc + r.downloads, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full flex-1">
      {/* 1. WELCOME HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Welcome back, Alex
          </h1>
          <p className="text-xs text-zinc-500">
            Here's a snapshot of your resumes, ATS feedback, and ongoing job applications.
          </p>
        </div>
        <Button onClick={createNewResume} className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl gap-2 font-semibold">
          <Plus className="h-4 w-4" />
          <span>New Resume</span>
        </Button>
      </div>

      {/* 2. STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <Card className="p-5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wide">Average ATS Score</span>
            <span className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1 block">{averageAts}%</span>
            <div className="flex items-center gap-1.5 mt-2">
              <Progress value={averageAts} className="h-1.5 w-20" />
              <span className="text-[9px] text-emerald-500 font-semibold flex items-center">
                <TrendingUp className="h-2.5 w-2.5 mr-0.5" /> High
              </span>
            </div>
          </div>
          <div className="h-10 w-10 bg-violet-100 dark:bg-violet-950/40 rounded-xl flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-violet-600 dark:text-violet-400" />
          </div>
        </Card>

        <Card className="p-5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wide">Shared Views</span>
            <span className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1 block">{totalViews}</span>
            <span className="text-[9px] text-zinc-400 block mt-2">Across all public links</span>
          </div>
          <div className="h-10 w-10 bg-blue-100 dark:bg-blue-950/40 rounded-xl flex items-center justify-center">
            <Eye className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
        </Card>

        <Card className="p-5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wide">PDF Downloads</span>
            <span className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1 block">{totalDownloads}</span>
            <span className="text-[9px] text-zinc-400 block mt-2">Ready print layouts</span>
          </div>
          <div className="h-10 w-10 bg-emerald-100 dark:bg-emerald-950/40 rounded-xl flex items-center justify-center">
            <Download className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
        </Card>

        <Card className="p-5 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wide">Tracked Apps</span>
            <span className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1 block">{applications.length}</span>
            <span className="text-[9px] text-zinc-400 block mt-2">
              {applications.filter((a) => a.status === "INTERVIEW").length} active interviews
            </span>
          </div>
          <div className="h-10 w-10 bg-amber-100 dark:bg-amber-950/40 rounded-xl flex items-center justify-center">
            <Briefcase className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
        </Card>
      </div>

      {/* 3. TABS VIEW: RESUMES VS APPLICATIONS TRACKER VS AI SUITE */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl w-full sm:w-auto">
          <TabsTrigger value="resumes" className="rounded-lg text-xs font-semibold px-4 py-2 cursor-pointer">
            My Resumes
          </TabsTrigger>
          <TabsTrigger value="applications" className="rounded-lg text-xs font-semibold px-4 py-2 cursor-pointer">
            Application Tracker
          </TabsTrigger>
          <TabsTrigger value="suggestions" className="rounded-lg text-xs font-semibold px-4 py-2 cursor-pointer">
            AI Suggestions
          </TabsTrigger>
          <TabsTrigger value="billing" className="rounded-lg text-xs font-semibold px-4 py-2 cursor-pointer">
            Billing & Subscriptions
          </TabsTrigger>
        </TabsList>

        {/* --- TABS CONTENT: MY RESUMES --- */}
        <TabsContent value="resumes" className="space-y-6 outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resumes.map((resume) => (
              <Card
                key={resume.id}
                onClick={() => (window.location.href = `/builder/${resume.id}`)}
                className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/60 p-5 rounded-2xl cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-700 transition-colors flex flex-col justify-between h-[210px] group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] uppercase font-mono font-semibold text-zinc-400 tracking-wider">
                      {resume.template}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => deleteResume(resume.id, e)}
                      className="h-8 w-8 text-zinc-400 hover:text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-base mb-1 truncate">
                    {resume.title}
                  </h3>
                  <span className="text-[10px] text-zinc-400 block mb-4">Last edited: {resume.lastUpdated}</span>
                </div>

                <div className="border-t border-zinc-100 dark:border-zinc-900 pt-4 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Badge variant="outline" className="text-[10px] font-semibold border-zinc-200 dark:border-zinc-800">
                      ATS: {resume.atsScore}%
                    </Badge>
                  </div>
                  <span className="text-[11px] font-semibold text-violet-500 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                    Open Editor <ChevronRight className="h-3 w-3" />
                  </span>
                </div>
              </Card>
            ))}

            {/* DUMMY NEW RESUME TRIGGER CARD */}
            <Card
              onClick={createNewResume}
              className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 bg-zinc-50/50 dark:bg-black/20 p-5 rounded-2xl cursor-pointer flex flex-col items-center justify-center text-center h-[210px] transition-colors"
            >
              <div className="h-10 w-10 bg-zinc-100 dark:bg-zinc-900 rounded-full flex items-center justify-center mb-3">
                <Plus className="h-5 w-5 text-zinc-500" />
              </div>
              <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Create New Resume</h4>
              <p className="text-xs text-zinc-400 max-w-[180px] mt-1 leading-normal">
                Choose custom layouts, styles, and prompt the career AI.
              </p>
            </Card>
          </div>
        </TabsContent>

        {/* --- TABS CONTENT: APPLICATION KANBAN TRACKER --- */}
        <TabsContent value="applications" className="space-y-6 outline-none">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">Kanban Status Pipeline</h3>
            <Button onClick={() => setShowAddApp(true)} size="sm" className="bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-black rounded-lg text-xs gap-1.5 font-semibold">
              <Plus className="h-3.5 w-3.5" /> Add Job Role
            </Button>
          </div>

          {/* ADD APPLICATION POPUP DIALOG MOCK */}
          {showAddApp && (
            <Card className="p-5 border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-950 max-w-md mx-auto relative animate-in fade-in slide-in-from-bottom-2">
              <h4 className="font-bold text-sm mb-4">Add Tracked Application</h4>
              <form onSubmit={addApplication} className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Job Title *</span>
                  <Input
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Senior Backend Dev"
                    className="h-9"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Company Name *</span>
                  <Input
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="e.g. Google"
                    className="h-9"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Location</span>
                  <Input
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. New York or Remote"
                    className="h-9"
                  />
                </div>
                <div className="flex gap-2 justify-end pt-2">
                  <Button type="button" variant="ghost" onClick={() => setShowAddApp(false)} size="sm">
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" className="bg-violet-600 text-white hover:bg-violet-700">
                    Save Role
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* Kanban Columns */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {(["APPLIED", "INTERVIEW", "OFFER", "REJECTED"] as const).map((stage) => {
              const stageApps = applications.filter((app) => app.status === stage);
              return (
                <div key={stage} className="flex flex-col bg-zinc-100/50 dark:bg-zinc-950/40 rounded-2xl p-4 min-h-[300px] border border-zinc-200/40 dark:border-zinc-900/50">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200/50 dark:border-zinc-900/50">
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{stage}</span>
                    <Badge variant="secondary" className="rounded-full h-5 w-5 p-0 flex items-center justify-center text-[10px] font-bold">
                      {stageApps.length}
                    </Badge>
                  </div>

                  <div className="space-y-3 flex-1 overflow-y-auto">
                    {stageApps.map((app) => (
                      <Card key={app.id} className="p-4 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl relative group flex flex-col justify-between gap-3 shadow-sm">
                        <div>
                          <div className="flex items-start justify-between">
                            <h4 className="font-bold text-xs text-zinc-900 dark:text-zinc-100 leading-tight pr-4">
                              {app.jobTitle}
                            </h4>
                            <button
                              onClick={() => deleteApplication(app.id)}
                              className="text-zinc-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                          
                          <div className="flex items-center gap-1 mt-2 text-[10px] text-zinc-500">
                            <Building className="h-3 w-3 shrink-0" />
                            <span className="truncate font-semibold">{app.company}</span>
                          </div>
                          <div className="flex items-center gap-1 mt-1 text-[10px] text-zinc-400">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="truncate">{app.location}</span>
                          </div>
                        </div>

                        {/* Drag Simulation Controls */}
                        <div className="flex justify-between items-center pt-2 border-t border-zinc-100 dark:border-zinc-900 text-[10px]">
                          <span className="text-[9px] text-zinc-400 font-mono">{app.date}</span>
                          <select
                            value={app.status}
                            onChange={(e) => moveApplication(app.id, e.target.value as any)}
                            className="bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 rounded border border-zinc-200 dark:border-zinc-800 font-medium px-1 py-0.5 outline-none cursor-pointer text-[9px]"
                          >
                            <option value="APPLIED">Applied</option>
                            <option value="INTERVIEW">Interview</option>
                            <option value="OFFER">Offer</option>
                            <option value="REJECTED">Rejected</option>
                          </select>
                        </div>
                      </Card>
                    ))}

                    {stageApps.length === 0 && (
                      <div className="text-center py-8 border border-dashed border-zinc-200 dark:border-zinc-900 rounded-xl flex flex-col items-center justify-center">
                        <span className="text-[10px] text-zinc-400 font-medium">Empty column</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        {/* --- TABS CONTENT: AI CAREER SUGGESTIONS --- */}
        <TabsContent value="suggestions" className="space-y-6 outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl flex gap-4">
              <AlertCircle className="h-6 w-6 text-amber-500 shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Formatting Density Penalty</h4>
                  <Badge variant="outline" className="text-[9px] text-amber-500 border-amber-500/30 bg-amber-500/5">
                    Critical
                  </Badge>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed mt-1.5">
                  Your "React Developer Portfolio" resume has a paragraph in the Experience section that is 6 sentences long. Real ATS algorithms and human recruiters penalize high text densities. Shorten it to exactly 3 or 4 bullet points.
                </p>
                <Button variant="ghost" className="text-violet-500 hover:text-violet-600 gap-1 text-xs font-semibold mt-3.5 p-0 h-auto">
                  <span>Open & Fix with AI</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Button>
              </div>
            </Card>

            <Card className="p-6 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl flex gap-4">
              <Sparkles className="h-6 w-6 text-violet-500 shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Missing Core Competency Keyword</h4>
                  <Badge variant="outline" className="text-[9px] text-violet-500 border-violet-500/30 bg-violet-500/5">
                    Optimization
                  </Badge>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed mt-1.5">
                  We scanned your target applications at Stripe and Airbnb. Both mention "CI/CD" and "Kubernetes" as key preferences, which are missing from your resumes. Add these skills to increase interview match probability by up to 22%.
                </p>
                <Button variant="ghost" className="text-violet-500 hover:text-violet-600 gap-1 text-xs font-semibold mt-3.5 p-0 h-auto">
                  <span>Auto Add Suggested Skills</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Button>
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* --- TABS CONTENT: BILLING & SUBSCRIPTIONS --- */}
        <TabsContent value="billing" className="space-y-6 outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Current Plan Card */}
            <Card className="lg:col-span-2 p-6 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <Badge className="bg-violet-600 text-white hover:bg-violet-600 rounded-full text-[9px] font-bold px-2 py-0.5 uppercase mb-2">
                      Active Subscription
                    </Badge>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Pro Pack Plan</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">Billed monthly. Auto-renews on August 1, 2026.</p>
                  </div>
                  <span className="text-2xl font-extrabold text-zinc-900 dark:text-white">$15/mo</span>
                </div>
                
                <div className="border-t border-zinc-100 dark:border-zinc-900 pt-4 mt-4 space-y-3.5">
                  <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wide block">Included Plan Features</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>Unlimited Resumes & Cover Letters</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>All 100+ Premium Templates</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>Unlimited AI Writes & Advice</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>Pixel-Perfect PDF / Docx Export</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-900">
                <Button size="sm" className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold px-4">
                  Manage Subscription
                </Button>
                <Button size="sm" variant="outline" className="border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 rounded-xl text-xs font-semibold px-4">
                  Cancel Subscription
                </Button>
              </div>
            </Card>

            {/* Payment Method Card */}
            <Card className="p-6 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl flex flex-col justify-between shadow-sm">
              <div>
                <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200 mb-4">Payment Method</h4>
                <div className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-4 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-12 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded flex items-center justify-center font-bold text-xs italic text-blue-600">
                      VISA
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 block">Visa ending in 4242</span>
                      <span className="text-[10px] text-zinc-400">Expires 12/2028</span>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-bold text-zinc-400">Default</Badge>
                </div>
              </div>
              
              <Button size="sm" variant="ghost" className="w-full mt-6 text-xs text-violet-500 hover:text-violet-600 hover:bg-transparent font-semibold p-0 justify-start">
                Update payment card details
              </Button>
            </Card>
          </div>

          {/* Billing Invoice history */}
          <Card className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl overflow-hidden mt-6 shadow-sm">
            <div className="p-4 border-b border-zinc-100 dark:border-zinc-900">
              <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Invoice Billing History</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-zinc-500">
                <thead className="text-[10px] uppercase font-bold text-zinc-400 border-b border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-950">
                  <tr>
                    <th className="px-6 py-3.5">Invoice ID</th>
                    <th className="px-6 py-3.5">Date Billed</th>
                    <th className="px-6 py-3.5">Billing Period</th>
                    <th className="px-6 py-3.5">Amount Paid</th>
                    <th className="px-6 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                  {[
                    { id: "inv-2026-07", date: "Jul 1, 2026", period: "Jul 1 – Aug 1, 2026", amount: "$15.00" },
                    { id: "inv-2026-06", date: "Jun 1, 2026", period: "Jun 1 – Jul 1, 2026", amount: "$15.00" },
                    { id: "inv-2026-05", date: "May 1, 2026", period: "May 1 – Jun 1, 2026", amount: "$15.00" },
                  ].map((inv) => (
                    <tr key={inv.id} className="hover:bg-zinc-50/40 dark:hover:bg-zinc-900/10">
                      <td className="px-6 py-3 font-semibold font-mono text-zinc-950 dark:text-zinc-100">{inv.id}</td>
                      <td className="px-6 py-3">{inv.date}</td>
                      <td className="px-6 py-3 text-zinc-400">{inv.period}</td>
                      <td className="px-6 py-3 font-semibold text-zinc-950 dark:text-zinc-100">{inv.amount}</td>
                      <td className="px-6 py-3">
                        <Badge className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/10 font-bold text-[9px] rounded px-1.5 py-0.5">
                          Paid
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function Dashboard() {
  return (
    <React.Suspense fallback={
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-600 border-t-transparent" />
      </div>
    }>
      <DashboardContent />
    </React.Suspense>
  );
}
