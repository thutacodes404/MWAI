import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Pool } from "pg";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL before running database migrations.");

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const migration = readFileSync(resolve("infra/migrations/001_enquiries.sql"), "utf8");
    await pool.query(migration);
    console.log("Applied enquiry storage migration.");
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
