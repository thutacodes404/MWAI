import { createHash } from "node:crypto";
import { z } from "zod";
import { pageSchema, type SitePage } from "@/lib/content";
import { maturitySchema } from "@/lib/content";
import { getPublicationChecklistItems, normalizePublicationChecklistInput } from "@/lib/publication-checklist";

const pageBlocksSchema = z.object({
  hero: z.object({ headline: z.string().min(5), intro: z.string().min(20), primaryCta: z.string().min(3), secondaryCta: z.string().min(3) }),
  capabilities: z.array(z.string()),
  challenge: z.string().optional(),
  overview: z.string().optional(),
  process: z.string().optional(),
  illustrative: z.string().optional(),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() }))
});

export const cmsPageRecordSchema = z.object({
  id: z.string().uuid(),
  contentId: z.string().regex(/^[a-z0-9-]+$/),
  path: z.string().regex(/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/),
  parentPath: z.string().optional(),
  template: z.enum(["H", "L", "S", "P", "I", "C", "R", "A"]),
  title: z.string().min(2),
  status: z.enum(["draft", "review", "published", "archived"]),
  blocks: pageBlocksSchema,
  seo: z.object({
    seoTitle: z.string().min(5).max(70),
    description: z.string().min(30).max(180),
    canonicalOverride: z.string().url().nullable(),
    index: z.boolean(),
    language: z.literal("en")
  }),
  readiness: z.object({
    serviceStatus: maturitySchema,
    evidenceRefs: z.array(z.string()),
    contentOwner: z.string().min(1),
    technicalOwner: z.string().min(1),
    technicalReviewer: z.string().min(1),
    bdReviewer: z.string().min(1),
    commercialApproval: z.boolean(),
    imageryPermission: z.enum(["approved", "not-required", "pending"]),
    seoComplete: z.boolean(),
    ctaDestination: z.string().min(1).refine((value) => {
      if (value.startsWith("/") && !value.startsWith("//")) return true;
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    }, "CTA destination must be a site path or HTTP(S) URL."),
    crmTestResult: z.enum(["passed", "not-required", "pending", "failed"]),
    issueOwner: z.string().min(1),
    publisherApproval: z.boolean(),
    reviewedAt: z.string().datetime().nullable(),
    reviewDueAt: z.string().datetime().nullable(),
    signedOffAt: z.string().datetime().nullable()
  }),
  cardPaths: z.array(z.string()),
  relatedPaths: z.array(z.string())
});

export type CmsPageRecord = z.infer<typeof cmsPageRecordSchema>;

export function toCmsRecord(page: SitePage): CmsPageRecord {
  const hash = createHash("sha256").update(`mwd-page:${page.path}`).digest("hex").slice(0, 32).split("");
  hash[12] = "5";
  hash[16] = ((parseInt(hash[16], 16) & 0x3) | 0x8).toString(16);
  const id = `${hash.slice(0, 8).join("")}-${hash.slice(8, 12).join("")}-${hash.slice(12, 16).join("")}-${hash.slice(16, 20).join("")}-${hash.slice(20).join("")}`;
  return cmsPageRecordSchema.parse({
    id,
    contentId: page.id,
    path: page.path,
    parentPath: page.parentPath,
    template: page.template,
    title: page.title,
    status: "draft",
    blocks: {
      hero: { headline: page.headline, intro: page.intro, primaryCta: page.primaryCta, secondaryCta: page.secondaryCta },
      capabilities: page.keyCapabilities,
      challenge: page.challenge,
      overview: page.overview,
      process: page.process,
      illustrative: page.illustrative,
      faqs: page.faqs
    },
    seo: { seoTitle: page.seoTitle, description: page.description, canonicalOverride: page.canonicalOverride ?? null, index: false, language: "en" },
    readiness: {
      serviceStatus: page.maturity,
      evidenceRefs: [],
      contentOwner: "Unassigned",
      technicalOwner: "Unassigned",
      technicalReviewer: "Unassigned",
      bdReviewer: "Unassigned",
      commercialApproval: false,
      imageryPermission: "pending",
      seoComplete: false,
      ctaDestination: page.path === "/about/careers"
        ? "/about/careers#current-opportunities"
        : `/about/contact-us?interest=${encodeURIComponent(page.id)}&source=${encodeURIComponent(page.path)}`,
      crmTestResult: "pending",
      issueOwner: "Unassigned",
      publisherApproval: false,
      reviewedAt: null,
      reviewDueAt: null,
      signedOffAt: null
    },
    cardPaths: page.cardPaths,
    relatedPaths: page.relatedPaths
  });
}

export function isPublicationChecklistComplete(input: unknown): boolean {
  const normalized = normalizePublicationChecklistInput(input);
  const parsed = z.object({
    seo: cmsPageRecordSchema.shape.seo,
    readiness: cmsPageRecordSchema.shape.readiness
  }).safeParse(normalized);
  if (!parsed.success) return false;
  return getPublicationChecklistItems(normalized).every((item) => item.complete);
}

export function isPublicationReady(record: CmsPageRecord): boolean {
  return isPublicationChecklistComplete(record);
}

export function canPublish(record: CmsPageRecord): boolean {
  return record.status === "review" && isPublicationReady(record);
}

export function validatePageImport(input: unknown): CmsPageRecord[] {
  const records = z.array(cmsPageRecordSchema).min(1).parse(input);
  const paths = records.map((record) => record.path);
  if (new Set(paths).size !== paths.length) throw new Error("Page import contains duplicate paths.");
  for (const record of records) {
    if (record.status === "published" && !isPublicationReady(record)) {
      throw new Error(`Page ${record.path} is missing publication evidence or approval.`);
    }
  }
  return records;
}

export function asCmsSourcePage(input: unknown): SitePage {
  return pageSchema.parse(input);
}
