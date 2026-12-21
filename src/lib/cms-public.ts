import config from "@payload-config";
import { getPayload } from "payload";
import { pageSchema, type SitePage } from "@/lib/content";
import { getPage } from "@/lib/content";
import { getPublishedContentPaths, isContentPathPublic, resolvePublishedContentPaths } from "@/lib/release";

type DataRecord = Record<string, unknown>;

let payloadPromise: ReturnType<typeof getPayload> | undefined;

function isRecord(value: unknown): value is DataRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function record(value: unknown, label: string): DataRecord {
  if (!isRecord(value)) throw new Error(`Published CMS page has invalid ${label} data.`);
  return value;
}

function string(value: unknown, label: string): string {
  if (typeof value !== "string") throw new Error(`Published CMS page has invalid ${label}.`);
  return value;
}

function array(value: unknown, label: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`Published CMS page has invalid ${label}.`);
  return value;
}

function cmsAllowedPaths(): string[] {
  if (process.env.NODE_ENV !== "production") return [];
  const configured = process.env.PUBLISHED_CONTENT_PATHS;
  if (!configured?.trim()) return [];

  const paths = configured.split(",").map((path) => path.trim());
  if (paths.some((path) => path.length === 0)) throw new Error("PUBLISHED_CONTENT_PATHS contains an empty route.");
  if (new Set(paths).size !== paths.length) throw new Error("PUBLISHED_CONTENT_PATHS contains duplicate routes.");
  return paths;
}

function publishedPage(input: unknown): SitePage | undefined {
  const document = record(input, "document");
  const seoRecord = record(document.seo, "SEO");
  const readinessRecord = record(document.readiness, "release-readiness");
  const blocks = record(document.blocks, "content blocks");
  const hero = record(blocks.hero, "hero");
  const evidenceRefs = array(readinessRecord.evidenceRefs, "evidence references").map((item) =>
    string(record(item, "evidence reference").reference, "evidence reference")
  );
  const seo = {
    seoTitle: seoRecord.seoTitle,
    description: seoRecord.description,
    canonicalOverride: typeof seoRecord.canonicalOverride === "string" && seoRecord.canonicalOverride.length > 0
      ? seoRecord.canonicalOverride
      : null,
    index: seoRecord.index,
    language: seoRecord.language
  };
  const readiness = {
    ...readinessRecord,
    evidenceRefs,
    reviewedAt: readinessRecord.reviewedAt ?? null,
    reviewDueAt: readinessRecord.reviewDueAt ?? null,
    signedOffAt: readinessRecord.signedOffAt ?? null
  };

  if (document.status !== "published") return undefined;

  const parsed = pageSchema.safeParse({
    id: document.contentId,
    path: document.path,
    ...(typeof document.parentPath === "string" ? { parentPath: document.parentPath } : {}),
    template: document.template,
    title: document.title,
    seoTitle: seo.seoTitle,
    description: seo.description,
    canonicalOverride: seo.canonicalOverride,
    headline: hero.headline,
    intro: hero.intro,
    maturity: readinessRecord.serviceStatus,
    keyCapabilities: array(blocks.capabilities, "capabilities").map((item) =>
      string(record(item, "capability").text, "capability")
    ),
    ...(typeof blocks.challenge === "string" ? { challenge: blocks.challenge } : {}),
    ...(typeof blocks.overview === "string" ? { overview: blocks.overview } : {}),
    ...(typeof blocks.process === "string" ? { process: blocks.process } : {}),
    ...(typeof blocks.illustrative === "string" ? { illustrative: blocks.illustrative } : {}),
    faqs: array(blocks.faqs, "FAQs").map((item) => {
      const faq = record(item, "FAQ");
      return {
        question: string(faq.question, "FAQ question"),
        answer: string(faq.answer, "FAQ answer")
      };
    }),
    cardPaths: array(document.cardPaths, "card links").map((item) =>
      string(record(item, "card link").path, "card link")
    ),
    relatedPaths: array(document.relatedPaths, "related links").map((item) =>
      string(record(item, "related link").path, "related link")
    ),
    primaryCta: hero.primaryCta,
    secondaryCta: hero.secondaryCta,
    releaseState: "staged"
  });

  if (!parsed.success) throw new Error(`Published CMS page ${String(document.path)} has invalid content fields.`);
  return parsed.data;
}

async function getPayloadInstance() {
  payloadPromise ??= getPayload({ config });
  return payloadPromise;
}

export function isCmsPublicReadEnabled(): boolean {
  return process.env.CMS_PUBLIC_READ_ENABLED === "true";
}

export async function getPublicContentPage(path: string): Promise<SitePage | undefined> {
  if (!isCmsPublicReadEnabled()) {
    return isContentPathPublic(path) ? getPage(path) : undefined;
  }
  if (process.env.NODE_ENV === "production" && !cmsAllowedPaths().includes(path)) return undefined;

  const payload = await getPayloadInstance();
  const result = await payload.find({
    collection: "pages",
    where: {
      and: [
        { path: { equals: path } },
        { status: { equals: "published" } }
      ]
    },
    limit: 1,
    depth: 0,
    overrideAccess: true
  });
  const document = result.docs[0];
  return document ? publishedPage(document) : undefined;
}

export async function getPublicContentPaths(): Promise<string[]> {
  if (!isCmsPublicReadEnabled()) {
    return getPublishedContentPaths();
  }

  const payload = await getPayloadInstance();
  const result = await payload.find({
    collection: "pages",
    where: { status: { equals: "published" } },
    limit: 1000,
    depth: 0,
    overrideAccess: true
  });
  const knownPaths = result.docs.flatMap((document) => {
    const page = publishedPage(document);
    return page ? [page.path] : [];
  });

  if (process.env.NODE_ENV !== "production") return knownPaths;
  return resolvePublishedContentPaths(process.env.NODE_ENV, process.env.PUBLISHED_CONTENT_PATHS, knownPaths);
}
