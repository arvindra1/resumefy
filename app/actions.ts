"use server";

import { prisma } from "@/lib/prisma";

export interface ResumeContent {
  personal: {
    name: string;
    title: string;
    email: string;
    phone: string;
    linkedin: string;
    github: string;
    website: string;
    address: string;
    summary: string;
  };
  experience: Array<{
    id: string;
    company: string;
    role: string;
    location: string;
    startDate: string;
    endDate: string;
    description: string;
  }>;
  education: Array<{
    id: string;
    school: string;
    degree: string;
    location: string;
    startDate: string;
    endDate: string;
    gpa: string;
  }>;
  projects: Array<{
    id: string;
    name: string;
    role: string;
    tech: string;
    link: string;
    description: string;
  }>;
  skills: string[];
  certifications: string[];
}

export interface ResumeDataState {
  personal: ResumeContent["personal"];
  experience: ResumeContent["experience"];
  education: ResumeContent["education"];
  projects: ResumeContent["projects"];
  skills: string[];
  certifications: string[];
  themeColor: string;
  fontFamily: "sans" | "serif" | "mono";
  fontSize: "sm" | "md" | "lg";
  spacing: "compact" | "normal" | "loose";
  layoutType: "single" | "split" | "executive";
}

// Format date relative helper
function formatLastUpdated(date: Date): string {
  const diffMs = Date.now() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} days ago`;
}

// Fetch a single resume from the database
export async function getResume(id: string): Promise<ResumeDataState | null> {
  try {
    const resume = await prisma.resume.findUnique({
      where: { id },
    });
    if (!resume) return null;

    const content = resume.content as unknown as ResumeContent;

    return {
      personal: content?.personal || {
        name: "",
        title: "",
        email: "",
        phone: "",
        linkedin: "",
        github: "",
        website: "",
        address: "",
        summary: "",
      },
      experience: content?.experience || [],
      education: content?.education || [],
      projects: content?.projects || [],
      skills: content?.skills || [],
      certifications: content?.certifications || [],
      themeColor: resume.themeColor,
      fontFamily: resume.fontFamily as any,
      fontSize: resume.fontSize as any,
      spacing: resume.spacing as any,
      layoutType: (resume.templateId as any) || "single",
    };
  } catch (error) {
    console.error("Server Action: getResume failed:", error);
    return null;
  }
}

// List all resumes for the candidate
export async function listResumes() {
  try {
    let candidate = await prisma.user.findFirst({
      where: { role: "CANDIDATE" },
    });
    if (!candidate) return [];

    const dbResumes = await prisma.resume.findMany({
      where: { userId: candidate.id },
      orderBy: { updatedAt: "desc" },
    });

    return dbResumes.map((r) => ({
      id: r.id,
      title: r.title,
      template: r.templateId === "split" ? "Developer Framework" : r.templateId === "executive" ? "Modern Executive" : "Classic Single",
      atsScore: r.atsScore || 85,
      views: r.views,
      downloads: r.downloads,
      lastUpdated: formatLastUpdated(r.updatedAt),
    }));
  } catch (error) {
    console.error("Server Action: listResumes failed:", error);
    return [];
  }
}

// Save or update a resume in the database
export async function saveResume(id: string, title: string, data: ResumeDataState): Promise<boolean> {
  try {
    let candidate = await prisma.user.findFirst({
      where: { role: "CANDIDATE" },
    });

    if (!candidate) {
      candidate = await prisma.user.create({
        data: {
          email: "alex.dev@google.com",
          name: "Alex Rivera",
          role: "CANDIDATE",
        },
      });
    }

    const contentJson: ResumeContent = {
      personal: data.personal,
      experience: data.experience,
      education: data.education,
      projects: data.projects,
      skills: data.skills,
      certifications: data.certifications,
    };

    await prisma.resume.upsert({
      where: { id },
      update: {
        title: title || data.personal.name || "Untitled Resume",
        themeColor: data.themeColor,
        fontFamily: data.fontFamily,
        fontSize: data.fontSize,
        spacing: data.spacing,
        templateId: data.layoutType, // Map layoutType structure to templateId database field
        content: contentJson as any,
      },
      create: {
        id,
        userId: candidate.id,
        title: title || data.personal.name || "Untitled Resume",
        themeColor: data.themeColor,
        fontFamily: data.fontFamily,
        fontSize: data.fontSize,
        spacing: data.spacing,
        templateId: data.layoutType,
        content: contentJson as any,
      },
    });

    return true;
  } catch (error) {
    console.error("Server Action: saveResume failed:", error);
    return false;
  }
}

// Create a blank resume entry in the database
export async function createResumeAction(id: string, title: string) {
  try {
    let candidate = await prisma.user.findFirst({
      where: { role: "CANDIDATE" },
    });
    if (!candidate) return false;

    await prisma.resume.create({
      data: {
        id,
        userId: candidate.id,
        title: title || "Untitled Resume",
        content: {
          personal: { name: "", title: "", email: "", phone: "", linkedin: "", github: "", website: "", address: "", summary: "" },
          experience: [],
          education: [],
          projects: [],
          skills: [],
          certifications: [],
        } as any,
      },
    });
    return true;
  } catch (error) {
    console.error("Server Action: createResumeAction failed:", error);
    return false;
  }
}

// Delete a resume from the database
export async function deleteResumeAction(id: string) {
  try {
    await prisma.resume.delete({
      where: { id },
    });
    return true;
  } catch (error) {
    console.error("Server Action: deleteResumeAction failed:", error);
    return false;
  }
}

// List all applications for the candidate
export async function listApplications() {
  try {
    let candidate = await prisma.user.findFirst({
      where: { role: "CANDIDATE" },
    });
    if (!candidate) return [];

    const dbApps = await prisma.application.findMany({
      where: { userId: candidate.id },
      orderBy: { appliedDate: "desc" },
    });

    return dbApps.map((a) => ({
      id: a.id,
      jobTitle: a.jobTitle,
      company: a.company,
      location: a.location || "Remote",
      status: a.status as any,
      date: new Date(a.appliedDate).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
    }));
  } catch (error) {
    console.error("Server Action: listApplications failed:", error);
    return [];
  }
}

// Create a job application tracker entry
export async function createApplicationAction(jobTitle: string, company: string, location: string) {
  try {
    let candidate = await prisma.user.findFirst({
      where: { role: "CANDIDATE" },
    });
    if (!candidate) return null;

    const newApp = await prisma.application.create({
      data: {
        userId: candidate.id,
        jobTitle,
        company,
        location: location || "Remote",
        status: "APPLIED",
      },
    });

    return {
      id: newApp.id,
      jobTitle: newApp.jobTitle,
      company: newApp.company,
      location: newApp.location || "Remote",
      status: newApp.status as any,
      date: new Date(newApp.appliedDate).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
    };
  } catch (error) {
    console.error("Server Action: createApplicationAction failed:", error);
    return null;
  }
}

// Update the status/stage of a job application in the Kanban tracker
export async function moveApplicationAction(id: string, status: "APPLIED" | "INTERVIEW" | "OFFER" | "REJECTED") {
  try {
    await prisma.application.update({
      where: { id },
      data: { status },
    });
    return true;
  } catch (error) {
    console.error("Server Action: moveApplicationAction failed:", error);
    return false;
  }
}

// Delete an application from the Kanban tracker
export async function deleteApplicationAction(id: string) {
  try {
    await prisma.application.delete({
      where: { id },
    });
    return true;
  } catch (error) {
    console.error("Server Action: deleteApplicationAction failed:", error);
    return false;
  }
}
