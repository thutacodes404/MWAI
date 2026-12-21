import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Pool } from "pg";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL before running database migrations.");

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const migrations = [
      ["infra/migrations/001_enquiries.sql", "enquiry storage"],
      ["infra/migrations/002_users_display_name.sql", "legacy CMS user names"]
    ] as const;

    for (const [file, label] of migrations) {
      await pool.query(readFileSync(resolve(file), "utf8"));
      console.log(`Applied ${label} migration.`);
    }
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
