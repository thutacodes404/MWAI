import { NextResponse } from "next/server";
import { enquirySchema } from "@/lib/enquiry";
import { IdempotencyConflictError, receiveEnquiry } from "@/lib/enquiry-store";
import type { EnquiryInput, EnquiryReceipt } from "@/lib/enquiry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_BODY_BYTES = 16 * 1024;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function readBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(body);
}

export async function handleEnquiryPost(
  request: Request,
  store: (input: EnquiryInput, idempotencyKey: string) => Promise<EnquiryReceipt> = receiveEnquiry,
  enabled = process.env.ENQUIRY_ENABLED === "true"
) {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return NextResponse.json({ message: "Send your enquiry as JSON." }, { status: 400 });
  }
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json({ message: "The enquiry is too large. Shorten it and try again." }, { status: 413 });
  }
  const origin = request.headers.get("origin");
  const siteUrl = process.env.SITE_URL;
  if (origin && siteUrl) {
    try {
      if (new URL(origin).origin !== new URL(siteUrl).origin) {
        return NextResponse.json({ message: "This enquiry could not be submitted." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ message: "This enquiry could not be submitted." }, { status: 403 });
    }
  }
  if (!request.body) {
    return NextResponse.json({ message: "Check the enquiry details and try again." }, { status: 400 });
  }
  const rawBody = await readBody(request);
  if (rawBody === null) {
    return NextResponse.json({ message: "The enquiry is too large or could not be read." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ message: "Check the enquiry details and try again." }, { status: 400 });
  }
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    return NextResponse.json({ message: "Please check the highlighted fields.", errors }, { status: 422 });
  }

  const idempotencyKey = request.headers.get("idempotency-key");
  if (!idempotencyKey || !uuidPattern.test(idempotencyKey)) {
    return NextResponse.json({ message: "Refresh the form and try again." }, { status: 400 });
  }
  if (!enabled) {
    return NextResponse.json(
      { message: "The enquiry service is not enabled. Your details have not been stored." },
      { status: 503, headers: { "Retry-After": "60" } }
    );
  }

  try {
    const receipt = await store(parsed.data, idempotencyKey);
    return NextResponse.json(receipt, { status: 201 });
  } catch (error) {
    if (error instanceof IdempotencyConflictError) {
      return NextResponse.json({ message: "This form submission changed. Refresh the page and submit it again." }, { status: 409 });
    }
    console.error("Enquiry receipt could not be stored.");
    return NextResponse.json(
      { message: "We could not submit your enquiry. Your details have not been confirmed as received; please try again later." },
      { status: 503, headers: { "Retry-After": "60" } }
    );
  }
}

export async function POST(request: Request) {
  return handleEnquiryPost(request);
}
