import fs from "fs";
import path from "path";

const DB_FILE = path.join(process.cwd(), "lib", "db-mock.json");

// Define structure of local database store
interface DbStore {
  users: any[];
  subscriptions: any[];
  resumes: any[];
  applications: any[];
  activityLogs: any[];
  bookmarks: any[];
}

const DEFAULT_DB: DbStore = {
  users: [
    {
      id: "demo-candidate-123",
      email: "alex.dev@google.com",
      name: "Alex Rivera",
      role: "CANDIDATE",
      passwordHash: "salt_mock:hash_mock",
      mfaEnabled: false,
    },
    {
      id: "demo-recruiter-456",
      email: "jane@hirecorp.com",
      name: "Jane Recruiting",
      role: "RECRUITER",
      passwordHash: "salt_mock:hash_mock",
      mfaEnabled: false,
    },
    {
      id: "demo-admin-789",
      email: "admin@resumify.ai",
      name: "Admin Director",
      role: "ADMIN",
      passwordHash: "salt_mock:hash_mock",
      mfaEnabled: false,
    }
  ],
  subscriptions: [
    {
      id: "sub-1",
      userId: "demo-candidate-123",
      stripeCustomerId: "cus_mock_alex",
      stripeSubscriptionId: "sub_mock_alex_pro",
      stripePriceId: "price_mock_pro_monthly",
      status: "active",
      tier: "PRO",
    },
    {
      id: "sub-2",
      userId: "demo-recruiter-456",
      stripeCustomerId: "cus_mock_jane",
      stripeSubscriptionId: "sub_mock_jane_ent",
      stripePriceId: "price_mock_ent_monthly",
      status: "active",
      tier: "ENTERPRISE",
    }
  ],
  resumes: [
    {
      id: "resume-1",
      userId: "demo-candidate-123",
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
    },
    {
      id: "resume-2",
      userId: "demo-candidate-123",
      title: "React Developer Portfolio",
      templateId: "developer",
      isPublic: false,
      atsScore: 78,
      themeColor: "#10b981",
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
  ],
  applications: [
    {
      id: "app-1",
      userId: "demo-candidate-123",
      jobTitle: "Senior Frontend Engineer",
      company: "Vercel",
      location: "Remote, US",
      status: "INTERVIEW",
      notes: "First technical round scheduled for next Monday. Study Next.js compiler architectures.",
      date: "Jul 01, 2026",
    },
    {
      id: "app-2",
      userId: "demo-candidate-123",
      jobTitle: "Staff React Architect",
      company: "Stripe",
      location: "San Francisco, CA",
      status: "APPLIED",
      notes: "Applied via employee referral. Waiting on recruiter callback.",
      date: "Jun 28, 2026",
    },
    {
      id: "app-3",
      userId: "demo-candidate-123",
      jobTitle: "Frontend Architect",
      company: "Airbnb",
      location: "Hybrid, NYC",
      status: "OFFER",
      notes: "Offered received! Negotiating base salary levels.",
      date: "Jun 15, 2026",
    },
    {
      id: "app-4",
      userId: "demo-candidate-123",
      jobTitle: "Lead Web Developer",
      company: "Meta",
      location: "Menlo Park, CA",
      status: "REJECTED",
      notes: "Passed systemic rounds, but they closed the headcount for the team.",
      date: "Jun 10, 2026",
    }
  ],
  activityLogs: [],
  bookmarks: []
};

// Low-level IO helpers
function readDb(): DbStore {
  try {
    if (!fs.existsSync(DB_FILE)) {
      // Ensure parent directory exists
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2));
      return DEFAULT_DB;
    }
    const content = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(content);
  } catch (e) {
    return DEFAULT_DB;
  }
}

function writeDb(store: DbStore) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2));
  } catch (e) {
    console.error("Database mock write failed:", e);
  }
}

// PRISMA MOCK CLIENT
export const prisma = {
  user: {
    findUnique: async (args: { where: { id?: string; email?: string }; include?: any }) => {
      const db = readDb();
      const user = db.users.find(
        (u) =>
          (args.where.id && u.id === args.where.id) ||
          (args.where.email && u.email === args.where.email)
      );
      if (user && args.include?.subscription) {
        user.subscription = db.subscriptions.find((s) => s.userId === user.id) || null;
      }
      return user || null;
    },
    findFirst: async (args: { where: { role?: string } }) => {
      const db = readDb();
      const user = db.users.find((u) => u.role === args.where.role);
      return user || null;
    },
    create: async (args: { data: any }) => {
      const db = readDb();
      const newUser = { id: `u-${Date.now()}`, ...args.data };
      db.users.push(newUser);
      writeDb(db);
      return newUser;
    },
    update: async (args: { where: { id: string }; data: any }) => {
      const db = readDb();
      const index = db.users.findIndex((u) => u.id === args.where.id);
      if (index !== -1) {
        db.users[index] = { ...db.users[index], ...args.data };
        writeDb(db);
        return db.users[index];
      }
      return null;
    },
    deleteMany: async (args?: any) => {
      const db = readDb();
      db.users = [];
      writeDb(db);
      return { count: 0 };
    }
  },
  subscription: {
    findUnique: async (args: { where: { userId: string } }) => {
      const db = readDb();
      const sub = db.subscriptions.find((s) => s.userId === args.where.userId);
      return sub || null;
    },
    create: async (args: { data: any }) => {
      const db = readDb();
      const newSub = { id: `sub-${Date.now()}`, ...args.data };
      db.subscriptions.push(newSub);
      writeDb(db);
      return newSub;
    },
    deleteMany: async (args?: any) => {
      const db = readDb();
      db.subscriptions = [];
      writeDb(db);
      return { count: 0 };
    }
  },
  resume: {
    findUnique: async (args: { where: { id: string } }) => {
      const db = readDb();
      const resume = db.resumes.find((r) => r.id === args.where.id);
      return resume || null;
    },
    findFirst: async (args?: any) => {
      const db = readDb();
      return db.resumes[0] || null;
    },
    findMany: async (args?: any) => {
      const db = readDb();
      if (args?.where?.userId) {
        return db.resumes.filter((r) => r.userId === args.where.userId);
      }
      return db.resumes;
    },
    create: async (args: { data: any }) => {
      const db = readDb();
      const newResume = { id: args.data.id || `resume-${Date.now()}`, ...args.data };
      db.resumes.push(newResume);
      writeDb(db);
      return newResume;
    },
    update: async (args: { where: { id: string }; data: any }) => {
      const db = readDb();
      const index = db.resumes.findIndex((r) => r.id === args.where.id);
      if (index !== -1) {
        db.resumes[index] = { ...db.resumes[index], ...args.data };
        writeDb(db);
        return db.resumes[index];
      }
      return null;
    },
    upsert: async (args: { where: { id: string }; update: any; create: any }) => {
      const db = readDb();
      const index = db.resumes.findIndex((r) => r.id === args.where.id);
      if (index !== -1) {
        db.resumes[index] = { ...db.resumes[index], ...args.update };
        writeDb(db);
        return db.resumes[index];
      } else {
        const newResume = { id: args.where.id, ...args.create };
        db.resumes.push(newResume);
        writeDb(db);
        return newResume;
      }
    },
    delete: async (args: { where: { id: string } }) => {
      const db = readDb();
      const filtered = db.resumes.filter((r) => r.id !== args.where.id);
      db.resumes = filtered;
      writeDb(db);
      return { id: args.where.id };
    },
    deleteMany: async (args?: any) => {
      const db = readDb();
      db.resumes = [];
      writeDb(db);
      return { count: 0 };
    }
  },
  application: {
    findMany: async (args?: any) => {
      const db = readDb();
      if (args?.where?.userId) {
        return db.applications.filter((a) => a.userId === args.where.userId);
      }
      return db.applications;
    },
    create: async (args: { data: any }) => {
      const db = readDb();
      const newApp = { id: `app-${Date.now()}`, ...args.data };
      db.applications.push(newApp);
      writeDb(db);
      return newApp;
    },
    update: async (args: { where: { id: string }; data: any }) => {
      const db = readDb();
      const index = db.applications.findIndex((a) => a.id === args.where.id);
      if (index !== -1) {
        db.applications[index] = { ...db.applications[index], ...args.data };
        writeDb(db);
        return db.applications[index];
      }
      return null;
    },
    delete: async (args: { where: { id: string } }) => {
      const db = readDb();
      const filtered = db.applications.filter((a) => a.id !== args.where.id);
      db.applications = filtered;
      writeDb(db);
      return { id: args.where.id };
    },
    deleteMany: async (args?: any) => {
      const db = readDb();
      db.applications = [];
      writeDb(db);
      return { count: 0 };
    }
  },
  activityLog: {
    create: async (args: { data: any }) => {
      const db = readDb();
      const newLog = { id: `log-${Date.now()}`, ...args.data };
      db.activityLogs.push(newLog);
      writeDb(db);
      return newLog;
    },
    deleteMany: async (args?: any) => {
      const db = readDb();
      db.activityLogs = [];
      writeDb(db);
      return { count: 0 };
    }
  },
  recruiterBookmark: {
    create: async (args: { data: any }) => {
      const db = readDb();
      const newBookmark = { id: `bmark-${Date.now()}`, ...args.data };
      db.bookmarks.push(newBookmark);
      writeDb(db);
      return newBookmark;
    },
    deleteMany: async (args?: any) => {
      const db = readDb();
      db.bookmarks = [];
      writeDb(db);
      return { count: 0 };
    }
  },
  $disconnect: async () => {
    // Mock disconnect
  }
};
