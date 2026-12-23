import { createHash, randomUUID } from "node:crypto";
import { Pool } from "pg";
import type { EnquiryInput, EnquiryReceipt } from "@/lib/enquiry";

let pool: Pool | undefined;

export type EnquiryAdminRecord = {
  id: string;
  company: string;
  industry: string;
  name: string;
  jobTitle: string;
  workEmail: string;
  phone: string;
  preferredContact: string;
  serviceInterest: string;
  requirement: string;
  sourcePage: string;
  receivedAt: Date;
  deliveryStatus: "pending" | "sent" | "retry" | "failed" | null;
  deliveryAttempts: number | null;
};

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Enquiry storage is not configured.");
  pool ??= new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 3_000,
    // ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: true } : undefined
    ssl: process.env.DATABASE_SSL === "true"
  ? { rejectUnauthorized: true }
  : undefined
  });
  return pool;
}

export async function listRecentEnquiries(): Promise<EnquiryAdminRecord[]> {
  const result = await getPool().query<EnquiryAdminRecord>(
    `SELECT
      e.id,
      e.company,
      e.industry,
      e.name,
      e.job_title AS "jobTitle",
      e.work_email AS "workEmail",
      e.phone,
      e.preferred_contact AS "preferredContact",
      e.service_interest AS "serviceInterest",
      e.requirement,
      e.source_page AS "sourcePage",
      e.received_at AS "receivedAt",
      j.status AS "deliveryStatus",
      j.attempts AS "deliveryAttempts"
     FROM enquiries e
     LEFT JOIN enquiry_delivery_jobs j ON j.enquiry_id = e.id
     ORDER BY e.received_at DESC
     LIMIT 100`
  );
  return result.rows;
}

export async function receiveEnquiry(input: EnquiryInput, idempotencyKey: string): Promise<EnquiryReceipt> {
  const client = await getPool().connect();
  const enquiryId = randomUUID();
  const requestHash = createHash("sha256").update(JSON.stringify(input)).digest("hex");

  try {
    await client.query("BEGIN");
    const inserted = await client.query<{ id: string }>(
      `INSERT INTO enquiries
        (id, idempotency_key, request_hash, company, industry, name, job_title, work_email, phone, preferred_contact, service_interest, requirement, source_page)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING id`,
      [
        enquiryId, idempotencyKey, requestHash, input.company, input.industry, input.name,
        input.jobTitle, input.workEmail, input.phone, input.preferredContact,
        input.serviceInterest, input.requirement, input.sourcePage
      ]
    );

    if (inserted.rowCount === 0) {
      const existing = await client.query<{ id: string; request_hash: string }>(
        "SELECT id, request_hash FROM enquiries WHERE idempotency_key = $1 FOR UPDATE",
        [idempotencyKey]
      );
      if (existing.rows[0]?.request_hash !== requestHash) {
        await client.query("ROLLBACK");
        throw new IdempotencyConflictError();
      }
      await client.query("COMMIT");
      return { enquiryId: existing.rows[0].id, status: "received" };
    }

    await client.query(
      "INSERT INTO enquiry_delivery_jobs (enquiry_id, status) VALUES ($1, 'pending')",
      [enquiryId]
    );
    await client.query("COMMIT");
    return { enquiryId, status: "received" };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export class IdempotencyConflictError extends Error {
  constructor() {
    super("Idempotency key was already used for a different request.");
    this.name = "IdempotencyConflictError";
  }
}
