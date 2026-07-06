"use client";

import * as React from "react";
import {
  ArrowLeft,
  Sparkles,
  Undo,
  Redo,
  Save,
  Printer,
  ChevronDown,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  Wand2,
  FileCode,
  Layout,
  Settings,
  Eye,
  Edit3,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { generateSummary, rewriteBulletPoint, recommendSkills } from "@/lib/ai";
import { getResume, saveResume, createResumeAction } from "@/app/actions";

// --- INTERFACES ---
interface PersonalInfo {
  name: string;
  title: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  website: string;
  address: string;
  summary: string;
}

interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface EducationItem {
  id: string;
  school: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa: string;
}

interface ProjectItem {
  id: string;
  name: string;
  role: string;
  tech: string;
  link: string;
  description: string;
}

interface ResumeData {
  personal: PersonalInfo;
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  skills: string[];
  certifications: string[];
  themeColor: string;
  fontFamily: "sans" | "serif" | "mono";
  fontSize: "sm" | "md" | "lg";
  spacing: "compact" | "normal" | "loose";
  layoutType: "single" | "split" | "executive";
}

interface ResumeBuilderProps {
  id: string;
}

const DEFAULT_RESUME_DATA: ResumeData = {
  personal: {
    name: "Alex Rivera",
    title: "Senior Full Stack Engineer",
    email: "alex.dev@google.com",
    phone: "+1 (555) 382-9012",
    linkedin: "linkedin.com/in/alex-rivera",
    github: "github.com/alexrivera",
    website: "alexrivera.dev",
    address: "San Francisco, CA",
    summary: "Innovative Full Stack Engineer with 5+ years of experience building high-performance SaaS applications. Proficient in React, Next.js, and Node.js. Accomplished at reducing backend latencies by 30% and leading agile development squads."
  },
  experience: [
    {
      id: "exp-1",
      company: "Google",
      role: "Software Engineer",
      location: "Mountain View, CA",
      startDate: "2024",
      endDate: "Present",
      description: "Spearheaded frontend optimization initiatives, leading to a 25% increase in site core web vitals speed. Designed highly scalable microservices supporting 10M+ daily active sessions using Node.js and Redis caching layers."
    },
    {
      id: "exp-2",
      company: "Stripe",
      role: "Frontend Developer",
      location: "San Francisco, CA",
      startDate: "2021",
      endDate: "2023",
      description: "Collaborated on billing dashboard integrations, improving layout load times by 40% with smart chunk splitting. Authored robust unit and E2E test suites achieving 92% coverage across global payment modules."
    }
  ],
  education: [
    {
      id: "edu-1",
      school: "Stanford University",
      degree: "B.S. in Computer Science",
      location: "Stanford, CA",
      startDate: "2017",
      endDate: "2021",
      gpa: "3.85 / 4.00"
    }
  ],
  projects: [
    {
      id: "proj-1",
      name: "CloudScale Analytics",
      role: "Lead Creator",
      tech: "Next.js, Tailwind, Redis, Prisma",
      link: "github.com/alexrivera/cloudscale",
      description: "Designed a real-time cluster health monitoring portal. Deployed serverless edge functions to query cluster loads, supporting over 2,000 active concurrent developer users."
    }
  ],
  skills: ["React", "TypeScript", "Node.js", "Next.js", "PostgreSQL", "Redis", "Git", "Tailwind CSS", "Docker"],
  certifications: ["AWS Solutions Architect Associate", "Google Cloud Professional Engineer"],
  themeColor: "#2563eb", // Tailwind Blue 600
  fontFamily: "sans",
  fontSize: "md",
  spacing: "normal",
  layoutType: "single"
};

export function ResumeBuilderClient({ id }: ResumeBuilderProps) {
  const [data, setData] = React.useState<ResumeData>(DEFAULT_RESUME_DATA);
  const [isSaving, setIsSaving] = React.useState(false);
  const [aiLoading, setAiLoading] = React.useState<string | null>(null);

  // History stacks for Undo / Redo
  const [undoStack, setUndoStack] = React.useState<ResumeData[]>([]);
  const [redoStack, setRedoStack] = React.useState<ResumeData[]>([]);

  // Local storage & database state load
  React.useEffect(() => {
    if (id === "new") {
      const newId = `resume-${Date.now()}`;
      createResumeAction(newId, "Untitled Resume").then(() => {
        window.location.replace(`/builder/${newId}`);
      });
      return;
    }

    async function loadData() {
      try {
        const dbData = await getResume(id);
        if (dbData) {
          setData(dbData);
          return;
        }
      } catch (e) {
        console.error("Failed to load from DB:", e);
      }

      const saved = localStorage.getItem(`resume_data_${id}`);
      if (saved) {
        try {
          setData(JSON.parse(saved));
        } catch (e) {
          // Fallback
        }
      }
    }
    loadData();
  }, [id]);

  // History State Push Helper
  const pushToHistory = (prevData: ResumeData) => {
    setUndoStack((prev) => [...prev.slice(-20), prevData]); // limit to 20 steps
    setRedoStack([]);
  };

  const updateData = (updater: (prev: ResumeData) => ResumeData) => {
    setData((prev) => {
      const next = updater(prev);
      pushToHistory(prev);
      return next;
    });
  };

  // Autosave simulation to both localStorage & Neon/DB
  React.useEffect(() => {
    setIsSaving(true);
    const handler = setTimeout(async () => {
      // 1. Local backup
      localStorage.setItem(`resume_data_${id}`, JSON.stringify(data));
      
      // 2. Server save
      try {
        await saveResume(id, data.personal.name || "Untitled Resume", data);
      } catch (e) {
        console.error("Autosave database failure:", e);
      }
      
      setIsSaving(false);
    }, 1500);
    return () => clearTimeout(handler);
  }, [data, id]);

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((curr) => curr.slice(0, -1));
    setRedoStack((curr) => [...curr, data]);
    if (prev) setData(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((curr) => curr.slice(0, -1));
    setUndoStack((curr) => [...curr, data]);
    if (next) setData(next);
  };

  // --- ACTIONS ---
  const handlePersonalChange = (field: keyof PersonalInfo, value: string) => {
    updateData((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: value }
    }));
  };

  const handleAIRewriteSummary = async () => {
    setAiLoading("summary");
    try {
      const summary = await generateSummary(data.personal.title, "Professional", data.skills);
      handlePersonalChange("summary", summary);
    } catch (e) {
      console.error(e);
    } finally {
      setAiLoading(null);
    }
  };

  const handleAIImproveBullet = async (expId: string, index: number) => {
    setAiLoading(`exp-${expId}`);
    try {
      const currentText = data.experience[index]?.description || "";
      const rewritten = await rewriteBulletPoint(currentText, "Make it sound more executive and add metrics");
      updateData((prev) => {
        const nextExp = [...prev.experience];
        const item = nextExp[index];
        if (item) {
          nextExp[index] = { ...item, description: rewritten };
        }
        return { ...prev, experience: nextExp };
      });
    } catch (e) {
      console.error(e);
    } finally {
      setAiLoading(null);
    }
  };

  const handleAddExperience = () => {
    updateData((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id: `exp-${Date.now()}`,
          company: "New Company",
          role: "Role",
          location: "Location",
          startDate: "Start Date",
          endDate: "End Date",
          description: "Responsible for developing systems..."
        }
      ]
    }));
  };

  const handleRemoveExperience = (expId: string) => {
    updateData((prev) => ({
      ...prev,
      experience: prev.experience.filter((e) => e.id !== expId)
    }));
  };

  const handleExperienceChange = (index: number, field: keyof ExperienceItem, value: string) => {
    updateData((prev) => {
      const nextExp = [...prev.experience];
      const item = nextExp[index];
      if (item) {
        nextExp[index] = { ...item, [field]: value };
      }
      return { ...prev, experience: nextExp };
    });
  };

  // Native HTML5 Drag and Drop for reordering Experience
  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDropExperience = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndex = parseInt(e.dataTransfer.getData("text/plain"));
    if (isNaN(sourceIndex) || sourceIndex === targetIndex) return;

    updateData((prev) => {
      const nextExp = [...prev.experience];
      const [removed] = nextExp.splice(sourceIndex, 1);
      if (removed) {
        nextExp.splice(targetIndex, 0, removed);
      }
      return { ...prev, experience: nextExp };
    });
  };

  const handleAddSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed || data.skills.includes(trimmed)) return;
    updateData((prev) => ({
      ...prev,
      skills: [...prev.skills, trimmed]
    }));
  };

  const handleRemoveSkill = (skill: string) => {
    updateData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill)
    }));
  };

  const handleAISuggestSkills = async () => {
    setAiLoading("skills");
    try {
      const suggested = await recommendSkills(data.personal.title, data.skills);
      updateData((prev) => ({
        ...prev,
        skills: [...prev.skills, ...suggested.slice(0, 3)]
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setAiLoading(null);
    }
  };

  const handleAddProject = () => {
    updateData((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          id: `proj-${Date.now()}`,
          name: "Project Name",
          role: "Developer",
          tech: "React, Node.js",
          link: "github.com",
          description: "Developed and launched..."
        }
      ]
    }));
  };

  const handleRemoveProject = (projId: string) => {
    updateData((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projId)
    }));
  };

  const handleProjectChange = (index: number, field: keyof ProjectItem, value: string) => {
    updateData((prev) => {
      const nextProjs = [...prev.projects];
      const item = nextProjs[index];
      if (item) {
        nextProjs[index] = { ...item, [field]: value };
      }
      return { ...prev, projects: nextProjs };
    });
  };
  
  const handleAddEducation = () => {
    updateData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}`,
          school: "New School/University",
          degree: "Degree / Program",
          location: "Location",
          startDate: "Start Date",
          endDate: "End Date",
          gpa: ""
        }
      ]
    }));
  };

  const handleRemoveEducation = (eduId: string) => {
    updateData((prev) => ({
      ...prev,
      education: prev.education.filter((e) => e.id !== eduId)
    }));
  };

  const handleEducationChange = (index: number, field: keyof EducationItem, value: string) => {
    updateData((prev) => {
      const nextEdu = [...prev.education];
      const item = nextEdu[index];
      if (item) {
        nextEdu[index] = { ...item, [field]: value };
      }
      return { ...prev, education: nextEdu };
    });
  };

  const handleDragStartEdu = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData("text/plain/edu", index.toString());
  };

  const handleDropEducation = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndexStr = e.dataTransfer.getData("text/plain/edu");
    if (!sourceIndexStr) return;
    const sourceIndex = parseInt(sourceIndexStr);
    if (isNaN(sourceIndex) || sourceIndex === targetIndex) return;

    updateData((prev) => {
      const nextEdu = [...prev.education];
      const [removed] = nextEdu.splice(sourceIndex, 1);
      if (removed) {
        nextEdu.splice(targetIndex, 0, removed);
      }
      return { ...prev, education: nextEdu };
    });
  };

  const handleAddCertification = (cert: string) => {
    const trimmed = cert.trim();
    if (!trimmed || (data.certifications || []).includes(trimmed)) return;
    updateData((prev) => ({
      ...prev,
      certifications: [...(prev.certifications || []), trimmed]
    }));
  };

  const handleRemoveCertification = (cert: string) => {
    updateData((prev) => ({
      ...prev,
      certifications: (prev.certifications || []).filter((c) => c !== cert)
    }));
  };

  const handleCertificationChange = (index: number, value: string) => {
    updateData((prev) => {
      const nextCerts = [...(prev.certifications || [])];
      if (nextCerts[index] !== undefined) {
        nextCerts[index] = value;
      }
      return { ...prev, certifications: nextCerts };
    });
  };

  const handlePrint = () => {
    window.print();
  };

  if (id === "new") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[500px] gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-600 border-t-transparent" />
        <span className="text-sm text-zinc-500 font-semibold">Creating workspace...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 w-full relative">
      
      {/* 1. TOP BUILDER TOOLBAR */}
      <div className="no-print h-14 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-black px-4 flex items-center justify-between z-10 sticky top-16">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => (window.location.href = "/dashboard")} className="rounded-lg h-9">
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Back
          </Button>
          <div className="flex items-center gap-1 text-xs">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">{data.personal.name || "Untitled Resume"}</span>
            <span className="text-zinc-400">/ Editor</span>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5">
            <Button variant="ghost" size="sm" onClick={handleUndo} disabled={undoStack.length === 0} className="h-7 w-7 p-0 rounded-md">
              <Undo className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleRedo} disabled={redoStack.length === 0} className="h-7 w-7 p-0 rounded-md">
              <Redo className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            {isSaving ? (
              <span className="flex items-center gap-1 animate-pulse"><Save className="h-3 w-3" /> Autosaving...</span>
            ) : (
              <span className="flex items-center gap-1"><CheckCircle className="h-3 w-3 text-emerald-500" /> Saved</span>
            )}
          </div>

          <Button onClick={handlePrint} size="sm" className="bg-violet-600 hover:bg-violet-700 text-white rounded-lg gap-1.5 font-semibold text-xs h-9">
            <Printer className="h-3.5 w-3.5" />
            <span>Export PDF / Print</span>
          </Button>
        </div>
      </div>

      {/* 2. SPLIT WORKSPACE */}
      <div className="flex flex-1 overflow-hidden relative min-h-[calc(100vh-120px)]">
        
        {/* LEFT PANEL: EDITOR */}
        <div className="no-print w-full lg:w-1/2 p-6 overflow-y-auto border-r border-zinc-200 dark:border-zinc-800 flex flex-col gap-6">
          
          {/* Quick styling bar */}
          <Card className="p-4 border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40 rounded-xl space-y-4">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
              <Layout className="h-3.5 w-3.5" /> Page Layout & Typography
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-zinc-400">Template Structure</span>
                <select
                  value={data.layoutType}
                  onChange={(e) => updateData((prev) => ({ ...prev, layoutType: e.target.value as any }))}
                  className="w-full text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded p-1.5 outline-none cursor-pointer"
                >
                  <option value="single">Single Column</option>
                  <option value="split">Two Column</option>
                  <option value="executive">Centered Executive</option>
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-zinc-400">Font Family</span>
                <select
                  value={data.fontFamily}
                  onChange={(e) => updateData((prev) => ({ ...prev, fontFamily: e.target.value as any }))}
                  className="w-full text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded p-1.5 outline-none cursor-pointer"
                >
                  <option value="sans">Geist Sans (Modern)</option>
                  <option value="serif">Merriweather (Classic)</option>
                  <option value="mono">Geist Mono (Tech)</option>
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-zinc-400">Font Size</span>
                <select
                  value={data.fontSize}
                  onChange={(e) => updateData((prev) => ({ ...prev, fontSize: e.target.value as any }))}
                  className="w-full text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded p-1.5 outline-none cursor-pointer"
                >
                  <option value="sm">Small</option>
                  <option value="md">Medium</option>
                  <option value="lg">Large</option>
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-zinc-400">Spacing</span>
                <select
                  value={data.spacing}
                  onChange={(e) => updateData((prev) => ({ ...prev, spacing: e.target.value as any }))}
                  className="w-full text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded p-1.5 outline-none cursor-pointer"
                >
                  <option value="compact">Compact</option>
                  <option value="normal">Normal</option>
                  <option value="loose">Loose</option>
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-zinc-400">Theme Color</span>
                <input
                  type="color"
                  value={data.themeColor}
                  onChange={(e) => updateData((prev) => ({ ...prev, themeColor: e.target.value }))}
                  className="w-full h-8 cursor-pointer rounded border border-zinc-200 dark:border-zinc-800 p-0.5"
                />
              </div>
            </div>
          </Card>

          {/* Accordion Panels for Resume Sections */}
          <Accordion type="single" defaultValue="personal" collapsible className="space-y-4">
            
            {/* Section 1: Personal Info */}
            <AccordionItem value="personal" className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/20 rounded-xl px-4">
              <AccordionTrigger className="text-sm font-bold text-zinc-800 dark:text-zinc-200 hover:no-underline">
                Personal Information
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-2 pb-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Full Name</span>
                    <Input
                      value={data.personal.name}
                      onChange={(e) => handlePersonalChange("name", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Job Title</span>
                    <Input
                      value={data.personal.title}
                      onChange={(e) => handlePersonalChange("title", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Email</span>
                    <Input
                      value={data.personal.email}
                      onChange={(e) => handlePersonalChange("email", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Phone</span>
                    <Input
                      value={data.personal.phone}
                      onChange={(e) => handlePersonalChange("phone", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">LinkedIn Link</span>
                    <Input
                      value={data.personal.linkedin}
                      onChange={(e) => handlePersonalChange("linkedin", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">GitHub Link</span>
                    <Input
                      value={data.personal.github}
                      onChange={(e) => handlePersonalChange("github", e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Professional Summary</span>
                  <div className="relative">
                    <Textarea
                      value={data.personal.summary}
                      onChange={(e) => handlePersonalChange("summary", e.target.value)}
                      className="h-28 pr-12 resize-none"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleAIRewriteSummary}
                      disabled={aiLoading === "summary"}
                      className="absolute bottom-2.5 right-2.5 h-8 bg-zinc-950 text-white dark:bg-white dark:text-black hover:opacity-90 rounded-md font-semibold text-[10px] gap-1 px-2.5 shadow-sm"
                    >
                      <Sparkles className="h-3 w-3 text-violet-400 fill-violet-400" />
                      <span>{aiLoading === "summary" ? "Rewriting..." : "AI Summary"}</span>
                    </Button>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Section 2: Experience */}
            <AccordionItem value="experience" className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/20 rounded-xl px-4">
              <AccordionTrigger className="text-sm font-bold text-zinc-800 dark:text-zinc-200 hover:no-underline">
                Work Experience
              </AccordionTrigger>
              <AccordionContent className="space-y-6 pt-2 pb-4">
                <div className="space-y-4">
                  {data.experience.map((exp, idx) => (
                    <Card
                      key={exp.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDropExperience(e, idx)}
                      className="p-4 border-zinc-200 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/10 rounded-xl space-y-4 cursor-move hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors relative group"
                    >
                      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveExperience(exp.id)}
                          className="h-7 w-7 p-0 text-zinc-400 hover:text-red-500 rounded"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">Company</span>
                          <Input
                            value={exp.company}
                            onChange={(e) => handleExperienceChange(idx, "company", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">Role</span>
                          <Input
                            value={exp.role}
                            onChange={(e) => handleExperienceChange(idx, "role", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">Start Date</span>
                          <Input
                            value={exp.startDate}
                            onChange={(e) => handleExperienceChange(idx, "startDate", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">End Date</span>
                          <Input
                            value={exp.endDate}
                            onChange={(e) => handleExperienceChange(idx, "endDate", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">Location</span>
                          <Input
                            value={exp.location}
                            onChange={(e) => handleExperienceChange(idx, "location", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>

                      <div className="space-y-1 relative">
                        <span className="text-[9px] uppercase font-bold text-zinc-400">Description</span>
                        <Textarea
                          value={exp.description}
                          onChange={(e) => handleExperienceChange(idx, "description", e.target.value)}
                          className="h-20 text-xs pr-12 resize-none"
                        />
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleAIImproveBullet(exp.id, idx)}
                          disabled={aiLoading === `exp-${exp.id}`}
                          className="absolute bottom-2.5 right-2.5 h-7 bg-zinc-950 text-white dark:bg-white dark:text-black rounded px-2 text-[9px] font-semibold flex items-center gap-1 shadow"
                        >
                          <Wand2 className="h-2.5 w-2.5 text-violet-400 fill-violet-400" />
                          <span>{aiLoading === `exp-${exp.id}` ? "Optimizing..." : "AI Improve"}</span>
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>

                <Button onClick={handleAddExperience} size="sm" variant="outline" className="w-full text-xs rounded-xl h-9 gap-1">
                  <Plus className="h-3.5 w-3.5" /> Add Experience
                </Button>
              </AccordionContent>
            </AccordionItem>

            {/* Section 3: Skills */}
            <AccordionItem value="skills" className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/20 rounded-xl px-4">
              <AccordionTrigger className="text-sm font-bold text-zinc-800 dark:text-zinc-200 hover:no-underline">
                Skills / Keywords
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-2 pb-4">
                <div className="flex flex-wrap gap-2">
                  {data.skills.map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="rounded-full px-2.5 py-1 text-xs gap-1 items-center"
                    >
                      <span>{skill}</span>
                      <button
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-zinc-400 hover:text-red-500 font-bold text-xs"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Input
                    id="new-skill-input"
                    placeholder="Add manual skill (e.g. Docker)"
                    className="h-9"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleAddSkill((e.target as HTMLInputElement).value);
                        (e.target as HTMLInputElement).value = "";
                      }
                    }}
                  />
                  <Button
                    onClick={() => {
                      const input = document.getElementById("new-skill-input") as HTMLInputElement;
                      if (input) {
                        handleAddSkill(input.value);
                        input.value = "";
                      }
                    }}
                    size="sm"
                    className="h-9 font-semibold"
                  >
                    Add
                  </Button>
                </div>

                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-900">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">AI Recommendation Dashboard</span>
                    <Button
                      size="sm"
                      onClick={handleAISuggestSkills}
                      disabled={aiLoading === "skills"}
                      className="h-7 bg-violet-600 text-white rounded text-[10px] font-semibold gap-1 px-2"
                    >
                      <Sparkles className="h-3 w-3 fill-white" />
                      <span>{aiLoading === "skills" ? "Recommending..." : "Suggest Missing Skills"}</span>
                    </Button>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-normal">
                    AI matches your active job titles with global recruiting indexes to add necessary keyword nodes.
                  </p>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Section 4: Projects */}
            <AccordionItem value="projects" className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/20 rounded-xl px-4">
              <AccordionTrigger className="text-sm font-bold text-zinc-800 dark:text-zinc-200 hover:no-underline">
                Projects
              </AccordionTrigger>
              <AccordionContent className="space-y-6 pt-2 pb-4">
                <div className="space-y-4">
                  {data.projects.map((proj, idx) => (
                    <Card
                      key={proj.id}
                      className="p-4 border-zinc-200 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/10 rounded-xl space-y-4 relative group"
                    >
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveProject(proj.id)}
                          className="h-7 w-7 p-0 text-zinc-400 hover:text-red-500 rounded"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">Project Name</span>
                          <Input
                            value={proj.name}
                            onChange={(e) => handleProjectChange(idx, "name", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">Tech Stack</span>
                          <Input
                            value={proj.tech}
                            onChange={(e) => handleProjectChange(idx, "tech", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">Project Link</span>
                          <Input
                            value={proj.link}
                            onChange={(e) => handleProjectChange(idx, "link", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">Your Role</span>
                          <Input
                            value={proj.role}
                            onChange={(e) => handleProjectChange(idx, "role", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9px] uppercase font-bold text-zinc-400">Description</span>
                        <Textarea
                          value={proj.description}
                          onChange={(e) => handleProjectChange(idx, "description", e.target.value)}
                          className="h-16 text-xs resize-none"
                        />
                      </div>
                    </Card>
                  ))}
                </div>

                <Button onClick={handleAddProject} size="sm" variant="outline" className="w-full text-xs rounded-xl h-9 gap-1">
                  <Plus className="h-3.5 w-3.5" /> Add Project
                </Button>
              </AccordionContent>
            </AccordionItem>

            {/* Section 5: Education */}
            <AccordionItem value="education" className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/20 rounded-xl px-4">
              <AccordionTrigger className="text-sm font-bold text-zinc-800 dark:text-zinc-200 hover:no-underline">
                Education
              </AccordionTrigger>
              <AccordionContent className="space-y-6 pt-2 pb-4">
                <div className="space-y-4">
                  {data.education.map((edu, idx) => (
                    <Card
                      key={edu.id}
                      draggable
                      onDragStart={(e) => handleDragStartEdu(e, idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDropEducation(e, idx)}
                      className="p-4 border-zinc-200 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/10 rounded-xl space-y-4 cursor-move hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors relative group"
                    >
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveEducation(edu.id)}
                          className="h-7 w-7 p-0 text-zinc-400 hover:text-red-500 rounded"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">School / University</span>
                          <Input
                            value={edu.school}
                            onChange={(e) => handleEducationChange(idx, "school", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">Degree / Program</span>
                          <Input
                            value={edu.degree}
                            onChange={(e) => handleEducationChange(idx, "degree", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">Start Date</span>
                          <Input
                            value={edu.startDate}
                            onChange={(e) => handleEducationChange(idx, "startDate", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">End Date</span>
                          <Input
                            value={edu.endDate}
                            onChange={(e) => handleEducationChange(idx, "endDate", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-zinc-400">GPA</span>
                          <Input
                            value={edu.gpa}
                            onChange={(e) => handleEducationChange(idx, "gpa", e.target.value)}
                            className="h-8 text-xs"
                            placeholder="e.g. 3.8 / 4.0"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9px] uppercase font-bold text-zinc-400">Location</span>
                        <Input
                          value={edu.location}
                          onChange={(e) => handleEducationChange(idx, "location", e.target.value)}
                          className="h-8 text-xs"
                        />
                      </div>
                    </Card>
                  ))}
                </div>

                <Button onClick={handleAddEducation} size="sm" variant="outline" className="w-full text-xs rounded-xl h-9 gap-1">
                  <Plus className="h-3.5 w-3.5" /> Add Education
                </Button>
              </AccordionContent>
            </AccordionItem>

            {/* Section 6: Certifications */}
            <AccordionItem value="certifications" className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/20 rounded-xl px-4">
              <AccordionTrigger className="text-sm font-bold text-zinc-800 dark:text-zinc-200 hover:no-underline">
                Certifications
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-2 pb-4">
                <div className="flex flex-wrap gap-2">
                  {(data.certifications || []).map((cert, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="rounded-full px-2.5 py-1 text-xs gap-1 items-center"
                    >
                      <Input
                        value={cert}
                        onChange={(e) => handleCertificationChange(idx, e.target.value)}
                        className="bg-transparent border-none p-0 h-auto focus-visible:ring-0 w-auto min-w-[120px] text-xs font-medium text-zinc-800 dark:text-zinc-200"
                      />
                      <button
                        onClick={() => handleRemoveCertification(cert)}
                        className="text-zinc-400 hover:text-red-500 font-bold text-xs"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Input
                    id="new-cert-input"
                    placeholder="Add manual certification (e.g. AWS Associate)"
                    className="h-9 text-xs"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleAddCertification((e.target as HTMLInputElement).value);
                        (e.target as HTMLInputElement).value = "";
                      }
                    }}
                  />
                  <Button
                    onClick={() => {
                      const input = document.getElementById("new-cert-input") as HTMLInputElement;
                      if (input) {
                        handleAddCertification(input.value);
                        input.value = "";
                      }
                    }}
                    size="sm"
                    className="h-9 font-semibold text-xs"
                  >
                    Add
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* RIGHT PANEL: LIVE PREVIEW CONTAINER */}
        <div className="w-full lg:w-1/2 bg-zinc-100 dark:bg-zinc-950 overflow-y-auto p-8 flex justify-center items-start print-reset relative">
          
          {/* Outer Sheet boundary with specific dimensions mimicking A4 pages */}
          <div
            id="resume-printable-sheet"
            className="w-full max-w-[210mm] border border-zinc-200/50 dark:border-zinc-800/80 bg-white dark:bg-black text-black dark:text-zinc-200 shadow-xl overflow-hidden print-full-width rounded-lg aspect-[1/1.414]"
            style={{
              fontFamily: data.fontFamily === "serif" ? "Georgia, serif" : data.fontFamily === "mono" ? "Courier New, monospace" : "var(--font-sans), sans-serif",
              fontSize: data.fontSize === "sm" ? "12px" : data.fontSize === "lg" ? "16px" : "14px",
              padding: data.spacing === "compact" ? "14mm" : data.spacing === "loose" ? "24mm" : "18mm",
            }}
          >
            {data.layoutType === "split" ? (
              <div className="grid grid-cols-12 gap-6 h-full items-stretch">
                {/* Left Sidebar (Col-span 4) */}
                <div className="col-span-4 border-r border-zinc-200 dark:border-zinc-800 pr-5 flex flex-col gap-6 text-[11px]">
                  {/* Name and Target Role */}
                  <div>
                    <h1 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-tight font-sans">
                      {data.personal.name || "Full Name"}
                    </h1>
                    <p className="text-[10px] font-bold tracking-wide mt-1 uppercase" style={{ color: data.themeColor }}>
                      {data.personal.title || "Target Professional Role"}
                    </p>
                  </div>
                  
                  {/* Contact Info */}
                  <div className="space-y-1.5 font-mono text-[9px] text-zinc-500 border-t border-zinc-100 dark:border-zinc-900 pt-3">
                    {data.personal.email && <div className="truncate">{data.personal.email}</div>}
                    {data.personal.phone && <div>{data.personal.phone}</div>}
                    {data.personal.address && <div>{data.personal.address}</div>}
                    {data.personal.website && <div className="truncate text-zinc-600">{data.personal.website}</div>}
                    {data.personal.linkedin && <div className="truncate text-zinc-600">{data.personal.linkedin}</div>}
                  </div>

                  {/* Skills catalog */}
                  {data.skills.length > 0 && (
                    <div className="space-y-2 border-t border-zinc-100 dark:border-zinc-900 pt-3">
                      <h3 className="text-[10px] uppercase font-extrabold tracking-wider" style={{ color: data.themeColor }}>
                        Skills & Tools
                      </h3>
                      <div className="flex flex-wrap gap-1">
                        {data.skills.map((s) => (
                          <Badge key={s} variant="secondary" className="rounded-sm px-1.5 py-0.5 text-[9px] font-semibold border-zinc-200/50">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Education section */}
                  {data.education.length > 0 && (
                    <div className="space-y-2.5 border-t border-zinc-100 dark:border-zinc-900 pt-3">
                      <h3 className="text-[10px] uppercase font-extrabold tracking-wider" style={{ color: data.themeColor }}>
                        Education
                      </h3>
                      <div className="space-y-3">
                        {data.education.map((edu) => (
                          <div key={edu.id} className="space-y-0.5">
                            <div className="font-bold text-zinc-800 dark:text-zinc-100 leading-tight">{edu.school}</div>
                            <div className="text-zinc-500 text-[10px]">{edu.degree}</div>
                            <div className="text-[9px] text-zinc-400 font-mono">{edu.startDate} – {edu.endDate}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Certifications section */}
                  {data.certifications && data.certifications.length > 0 && (
                    <div className="space-y-2.5 border-t border-zinc-100 dark:border-zinc-900 pt-3">
                      <h3 className="text-[10px] uppercase font-extrabold tracking-wider" style={{ color: data.themeColor }}>
                        Certifications
                      </h3>
                      <div className="flex flex-col gap-1 text-[9px] text-zinc-500">
                        {data.certifications.map((cert) => (
                          <div key={cert} className="truncate">• {cert}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Main Column (Col-span 8) */}
                <div className="col-span-8 pl-1 space-y-6">
                  {/* Summary paragraph */}
                  {data.personal.summary && (
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans pb-3 border-b border-zinc-100 dark:border-zinc-900">
                      {data.personal.summary}
                    </p>
                  )}

                  {/* Experience list */}
                  {data.experience.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-extrabold tracking-wider" style={{ color: data.themeColor }}>
                        Work Experience
                      </h3>
                      <div className="space-y-4">
                        {data.experience.map((exp) => (
                          <div key={exp.id}>
                            <div className="flex justify-between items-baseline font-bold text-xs text-zinc-800 dark:text-zinc-100">
                              <span>{exp.role} at {exp.company}</span>
                              <span className="font-normal text-[9px] text-zinc-500 font-mono shrink-0">
                                {exp.startDate} – {exp.endDate}
                              </span>
                            </div>
                            <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed whitespace-pre-wrap font-sans">
                              {exp.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Projects section */}
                  {data.projects.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-extrabold tracking-wider" style={{ color: data.themeColor }}>
                        Key Projects
                      </h3>
                      <div className="space-y-4">
                        {data.projects.map((proj) => (
                          <div key={proj.id}>
                            <div className="flex justify-between items-baseline font-bold text-xs text-zinc-800 dark:text-zinc-100">
                              <span>{proj.name} ({proj.tech})</span>
                              {proj.link && <span className="font-normal text-[9px] text-zinc-500 font-mono shrink-0">{proj.link}</span>}
                            </div>
                            <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed font-sans">
                              {proj.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : data.layoutType === "executive" ? (
              // Centered Executive Render
              <div className="space-y-6">
                <div className="text-center pb-5 mb-5 border-b-2" style={{ borderColor: data.themeColor }}>
                  <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-tight font-serif">
                    {data.personal.name || "Full Name"}
                  </h1>
                  <p className="text-sm font-bold tracking-widest mt-1.5 uppercase font-serif" style={{ color: data.themeColor }}>
                    {data.personal.title || "Target Professional Role"}
                  </p>
                  
                  {/* Inline Centered Contacts */}
                  <div className="flex flex-wrap justify-center gap-3 text-[10px] text-zinc-500 mt-3 font-mono">
                    {data.personal.email && <span>{data.personal.email}</span>}
                    {data.personal.phone && <span>• {data.personal.phone}</span>}
                    {data.personal.address && <span>• {data.personal.address}</span>}
                    {data.personal.website && <span className="text-zinc-600">• {data.personal.website}</span>}
                    {data.personal.linkedin && <span className="text-zinc-600">• {data.personal.linkedin}</span>}
                  </div>

                  {/* Summary paragraph */}
                  {data.personal.summary && (
                    <p className="text-[11.5px] text-zinc-600 dark:text-zinc-300 mt-4 leading-relaxed font-serif italic text-center max-w-2xl mx-auto">
                      "{data.personal.summary}"
                    </p>
                  )}
                </div>

                <div className="space-y-6">
                  {/* Experience list */}
                  {data.experience.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-extrabold tracking-wider border-b border-zinc-200 pb-1 text-center" style={{ color: data.themeColor }}>
                        Work Experience
                      </h3>
                      <div className="space-y-4">
                        {data.experience.map((exp) => (
                          <div key={exp.id}>
                            <div className="flex justify-between items-baseline font-bold text-xs text-zinc-800 dark:text-zinc-100">
                              <span>{exp.role} — {exp.company}</span>
                              <span className="font-normal text-[10px] text-zinc-500 font-mono">
                                {exp.startDate} – {exp.endDate} | {exp.location}
                              </span>
                            </div>
                            <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed whitespace-pre-wrap font-sans">
                              {exp.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Skills catalog */}
                  {data.skills.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs uppercase font-extrabold tracking-wider border-b border-zinc-200 pb-1 text-center" style={{ color: data.themeColor }}>
                        Skills & Tools
                      </h3>
                      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-zinc-700 dark:text-zinc-300 font-medium">
                        {data.skills.map((s, i) => (
                          <span key={s}>
                            {s}{i < data.skills.length - 1 ? "   •" : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Projects section */}
                  {data.projects.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-extrabold tracking-wider border-b border-zinc-200 pb-1 text-center" style={{ color: data.themeColor }}>
                        Key Projects
                      </h3>
                      <div className="space-y-4">
                        {data.projects.map((proj) => (
                          <div key={proj.id}>
                            <div className="flex justify-between items-baseline font-bold text-xs text-zinc-800 dark:text-zinc-100">
                              <span>{proj.name} ({proj.tech})</span>
                              {proj.link && <span className="font-normal text-[10px] text-zinc-500 font-mono">{proj.link}</span>}
                            </div>
                            <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed font-sans">
                              {proj.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Education section */}
                  {data.education.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-extrabold tracking-wider border-b border-zinc-200 pb-1 text-center" style={{ color: data.themeColor }}>
                        Education
                      </h3>
                      <div className="space-y-2">
                        {data.education.map((edu) => (
                          <div key={edu.id} className="flex justify-between items-baseline text-xs">
                            <div>
                              <span className="font-bold text-zinc-800 dark:text-zinc-100">{edu.school}</span>
                              <span className="mx-1 text-zinc-300">—</span>
                              <span className="text-zinc-600 dark:text-zinc-400">{edu.degree}</span>
                            </div>
                            <span className="text-[10px] text-zinc-500 font-mono">{edu.startDate} – {edu.endDate}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Certifications section */}
                  {data.certifications && data.certifications.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-extrabold tracking-wider border-b border-zinc-200 pb-1 text-center" style={{ color: data.themeColor }}>
                        Certifications
                      </h3>
                      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-zinc-700 dark:text-zinc-300 font-medium">
                        {data.certifications.map((cert, i) => (
                          <span key={cert}>
                            {cert}{i < data.certifications.length - 1 ? "   •" : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              // Standard Single Column Render
              <>
                <div className="border-b-2 pb-5 mb-5" style={{ borderColor: data.themeColor }}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-tight font-sans">
                        {data.personal.name || "Full Name"}
                      </h1>
                      <p className="text-sm font-semibold tracking-wide mt-1 font-sans" style={{ color: data.themeColor }}>
                        {data.personal.title || "Target Professional Role"}
                      </p>
                    </div>
                    
                    <div className="text-right text-[10px] text-zinc-500 space-y-0.5 font-mono">
                      {data.personal.email && <div>{data.personal.email}</div>}
                      {data.personal.phone && <div>{data.personal.phone}</div>}
                      {data.personal.address && <div>{data.personal.address}</div>}
                      {data.personal.website && <div className="text-zinc-600">{data.personal.website}</div>}
                      {data.personal.linkedin && <div className="text-zinc-600">{data.personal.linkedin}</div>}
                    </div>
                  </div>

                  {data.personal.summary && (
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-4 leading-relaxed font-sans">
                      {data.personal.summary}
                    </p>
                  )}
                </div>

                <div className="space-y-6">
                  {data.experience.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-extrabold tracking-wider border-b border-zinc-200 pb-1" style={{ color: data.themeColor }}>
                        Work Experience
                      </h3>
                      <div className="space-y-4">
                        {data.experience.map((exp) => (
                          <div key={exp.id}>
                            <div className="flex justify-between items-baseline font-bold text-xs text-zinc-800 dark:text-zinc-100">
                              <div>
                                <span>{exp.role}</span>
                                <span className="font-normal text-zinc-400 mx-1.5">at</span>
                                <span>{exp.company}</span>
                              </div>
                              <span className="font-normal text-[10px] text-zinc-500 font-mono">
                                {exp.startDate} – {exp.endDate} | {exp.location}
                              </span>
                            </div>
                            <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed whitespace-pre-wrap font-sans">
                              {exp.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.skills.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs uppercase font-extrabold tracking-wider border-b border-zinc-200 pb-1" style={{ color: data.themeColor }}>
                        Technical Skills & Tools
                      </h3>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-zinc-700 dark:text-zinc-300 font-medium">
                        {data.skills.map((s, i) => (
                          <span key={s}>
                            {s}{i < data.skills.length - 1 ? "  •" : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.projects.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-extrabold tracking-wider border-b border-zinc-200 pb-1" style={{ color: data.themeColor }}>
                        Key Projects
                      </h3>
                      <div className="space-y-4">
                        {data.projects.map((proj) => (
                          <div key={proj.id}>
                            <div className="flex justify-between items-baseline font-bold text-xs text-zinc-800 dark:text-zinc-100">
                              <div>
                                <span>{proj.name}</span>
                                <span className="font-normal text-zinc-400 mx-1.5">|</span>
                                <span className="font-normal text-[10px] text-zinc-500 font-mono">{proj.tech}</span>
                              </div>
                              {proj.link && <span className="font-normal text-[10px] text-zinc-500 font-mono">{proj.link}</span>}
                            </div>
                            <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed font-sans">
                              {proj.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.education.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs uppercase font-extrabold tracking-wider border-b border-zinc-200 pb-1" style={{ color: data.themeColor }}>
                        Education
                      </h3>
                      <div className="space-y-3">
                        {data.education.map((edu) => (
                          <div key={edu.id} className="flex justify-between items-baseline text-xs">
                            <div>
                              <span className="font-bold text-zinc-800 dark:text-zinc-100">{edu.school}</span>
                              <span className="mx-1 text-zinc-300">—</span>
                              <span className="text-zinc-600 dark:text-zinc-400">{edu.degree}</span>
                            </div>
                            <span className="text-[10px] text-zinc-500 font-mono">{edu.startDate} – {edu.endDate}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Certifications section */}
                  {data.certifications && data.certifications.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs uppercase font-extrabold tracking-wider border-b border-zinc-200 pb-1" style={{ color: data.themeColor }}>
                        Certifications
                      </h3>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-zinc-700 dark:text-zinc-300 font-medium">
                        {data.certifications.map((cert, i) => (
                          <span key={cert}>
                            {cert}{i < data.certifications.length - 1 ? "  •" : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 3. PRINT STYLESHEET EMULATION CSS */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          /* Hide everything except the printable resume sheet */
          body * {
            visibility: hidden;
          }
          
          /* Target the specific container and all of its descendants */
          #resume-printable-sheet,
          #resume-printable-sheet * {
            visibility: visible;
          }

          #resume-printable-sheet {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            max-width: 100% !important;
            border: none !important;
            box-shadow: none !important;
            padding: 16mm !important;
            margin: 0 !important;
          }

          /* General browser page setup for print */
          @page {
            size: A4;
            margin: 0mm;
          }
        }
      `}} />
    </div>
  );
}
