import "dotenv/config";
import { defineConfig } from "prisma/config";

let dbUrl = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/resume?schema=public";

// Append or force the isolated schema parameter
if (dbUrl.includes("?")) {
  const [base, query] = dbUrl.split("?");
  const params = new URLSearchParams(query);
  params.set("schema", "resume_builder");
  dbUrl = `${base}?${params.toString()}`;
} else {
  dbUrl = `${dbUrl}?schema=resume_builder`;
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "npx tsx prisma/seed.ts",
  },
  datasource: {
    url: dbUrl,
  },
});
