import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

// Native password hash logic duplicating lib/auth.ts for CLI standalone compatibility
function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString("hex");
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      resolve(`${salt}:${derivedKey.toString("hex")}`);
    });
  });
}

async function main() {
  console.log("Starting database seeding...");

  // 1. Clean existing records to prevent unique constraints during re-seeding
  await prisma.recruiterBookmark.deleteMany({});
  await prisma.activityLog.deleteMany({});
  await prisma.application.deleteMany({});
  await prisma.subscription.deleteMany({});
  await prisma.resume.deleteMany({});
  await prisma.user.deleteMany({});

  console.log("Cleaned existing database records.");

  // 2. Generate Hashed Passwords
  const commonHash = await hashPassword("password123");

  // 3. Create Demo Users
  const candidate = await prisma.user.create({
    data: {
      email: "alex.dev@google.com",
      name: "Alex Rivera",
      passwordHash: commonHash,
      role: "CANDIDATE",
      mfaEnabled: false,
    },
  });

  const recruiter = await prisma.user.create({
    data: {
      email: "jane@hirecorp.com",
      name: "Jane Recruiting",
      passwordHash: commonHash,
      role: "RECRUITER",
      mfaEnabled: false,
    },
  });

  const admin = await prisma.user.create({
    data: {
      email: "admin@resumify.ai",
      name: "Admin Director",
      passwordHash: commonHash,
      role: "ADMIN",
      mfaEnabled: false,
    },
  });

  console.log("Created users:", {
    candidate: candidate.email,
    recruiter: recruiter.email,
    admin: admin.email,
  });

  // 4. Create Subscriptions
  await prisma.subscription.create({
    data: {
      userId: candidate.id,
      stripeCustomerId: "cus_mock_alex",
      stripeSubscriptionId: "sub_mock_alex_pro",
      stripePriceId: "price_mock_pro_monthly",
      status: "active",
      tier: "PRO",
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days out
    },
  });

  await prisma.subscription.create({
    data: {
      userId: recruiter.id,
      stripeCustomerId: "cus_mock_jane",
      stripeSubscriptionId: "sub_mock_jane_ent",
      stripePriceId: "price_mock_ent_monthly",
      status: "active",
      tier: "ENTERPRISE",
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  console.log("Created customer subscriptions.");

  // 5. Create Resumes with structured JSON
  const resume1 = await prisma.resume.create({
    data: {
      userId: candidate.id,
      title: "Principal Software Architect",
      templateId: "executive",
      isPublic: true,
      atsScore: 92,
      themeColor: "#2563eb",
      fontFamily: "sans",
      fontSize: "md",
      spacing: "normal",
      views: 45,
      downloads: 12,
      content: {
        personal: {
          name: "Alex Rivera",
          title: "Principal Software Architect",
          email: "alex.dev@google.com",
          phone: "+1 (555) 382-9012",
          linkedin: "linkedin.com/in/alex-rivera",
          github: "github.com/alexrivera",
          website: "alexrivera.dev",
          address: "San Francisco, CA",
          summary: "Innovative Full Stack Architect with over 6 years of experience building high-performance SaaS applications and leading technical squads. Expert in Node.js architectures, React microfrontends, and optimized Redis caching pipelines."
        },
        experience: [
          {
            id: "exp-seed-1",
            company: "Google",
            role: "Principal Engineer",
            location: "Mountain View, CA",
            startDate: "2024",
            endDate: "Present",
            description: "Spearheaded frontend optimization initiatives, leading to a 25% increase in site core web vitals speed. Designed highly scalable microservices supporting 10M+ daily active sessions using Node.js and Redis caching layers."
          },
          {
            id: "exp-seed-2",
            company: "Stripe",
            role: "Senior React Architect",
            location: "San Francisco, CA",
            startDate: "2021",
            endDate: "2023",
            description: "Collaborated on billing dashboard integrations, improving layout load times by 40% with smart chunk splitting. Authored robust unit and E2E test suites achieving 92% coverage across global payment modules."
          }
        ],
        education: [
          {
            id: "edu-seed-1",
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
            id: "proj-seed-1",
            name: "CloudScale Analytics",
            role: "Lead Creator",
            tech: "Next.js, Tailwind, Redis, Prisma",
            link: "github.com/alexrivera/cloudscale",
            description: "Designed a real-time cluster health monitoring portal. Deployed serverless edge functions to query cluster loads, supporting over 2,000 active concurrent developer users."
          }
        ],
        skills: ["React", "TypeScript", "Node.js", "Next.js", "PostgreSQL", "Redis", "Git", "Tailwind CSS", "Docker"],
        certifications: ["AWS Solutions Architect Associate", "Google Cloud Professional Engineer"]
      }
    }
  });

  const resume2 = await prisma.resume.create({
    data: {
      userId: candidate.id,
      title: "React Developer Portfolio",
      templateId: "developer",
      isPublic: false,
      atsScore: 78,
      themeColor: "#10b981", // Tailwind Emerald 500
      fontFamily: "mono",
      fontSize: "sm",
      spacing: "compact",
      views: 18,
      downloads: 3,
      content: {
        personal: {
          name: "Alex Rivera",
          title: "React Specialist",
          email: "alex.dev@google.com",
          phone: "+1 (555) 382-9012",
          linkedin: "linkedin.com/in/alex-rivera",
          github: "github.com/alexrivera",
          website: "alexrivera.dev",
          address: "San Francisco, CA",
          summary: "React-focused engineer with a passion for pixel-perfect design system implementations, performance profiling, and beautiful fluid layouts."
        },
        experience: [
          {
            id: "exp-seed-3",
            company: "Stripe",
            role: "Frontend Developer",
            location: "San Francisco, CA",
            startDate: "2021",
            endDate: "2023",
            description: "Constructed payment integration modals and built internal dashboard interfaces. Handled CSS-in-JS transitions and responsive grids."
          }
        ],
        education: [
          {
            id: "edu-seed-2",
            school: "Stanford University",
            degree: "B.S. in Computer Science",
            location: "Stanford, CA",
            startDate: "2017",
            endDate: "2021",
            gpa: "3.85 / 4.00"
          }
        ],
        projects: [],
        skills: ["React", "TypeScript", "HTML5", "CSS3", "Tailwind CSS", "Git"],
        certifications: []
      }
    }
  });

  console.log("Created resumes:", {
    resume1: resume1.title,
    resume2: resume2.title,
  });

  // 6. Create Job Applications for Kanban Tracking
  await prisma.application.create({
    data: {
      userId: candidate.id,
      jobTitle: "Senior Frontend Engineer",
      company: "Vercel",
      location: "Remote, US",
      status: "INTERVIEW",
      notes: "First technical round scheduled for next Monday. Study Next.js compiler architectures.",
    },
  });

  await prisma.application.create({
    data: {
      userId: candidate.id,
      jobTitle: "Staff React Architect",
      company: "Stripe",
      location: "San Francisco, CA",
      status: "APPLIED",
      notes: "Applied via employee referral. Waiting on recruiter callback.",
    },
  });

  await prisma.application.create({
    data: {
      userId: candidate.id,
      jobTitle: "Frontend Architect",
      company: "Airbnb",
      location: "Hybrid, NYC",
      status: "OFFER",
      notes: "Offered received! Negotiating base salary levels.",
    },
  });

  await prisma.application.create({
    data: {
      userId: candidate.id,
      jobTitle: "Lead Web Developer",
      company: "Meta",
      location: "Menlo Park, CA",
      status: "REJECTED",
      notes: "Passed systemic rounds, but they closed the headcount for the team.",
    },
  });

  console.log("Created candidate applications.");

  // 7. Create Activity Logs
  await prisma.activityLog.create({
    data: {
      userId: candidate.id,
      action: "CREATE_RESUME",
      details: "Created 'Principal Software Architect' resume workspace.",
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: candidate.id,
      action: "DOWNLOAD_PDF",
      details: "Downloaded PDF layout for 'Principal Software Architect'.",
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: candidate.id,
      action: "AI_REWRITE",
      details: "Invoked AI bullet rewrite for experience entry at Google.",
    },
  });

  console.log("Created activity logs.");

  // 8. Create Recruiter Bookmarks
  await prisma.recruiterBookmark.create({
    data: {
      recruiterId: recruiter.id,
      resumeId: resume1.id,
    },
  });

  console.log("Created recruiter bookmarks.");

  console.log("Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error during database seed execution:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
