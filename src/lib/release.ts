import seedRecords from "../../content/seed/pages.json";
import { pages } from "@/lib/content";
import { isPublicationReady, toCmsRecord, validatePageImport, type CmsPageRecord } from "@/lib/cms-model";
import type { SitePage } from "@/lib/content";

function matchesCurrentContent(record: CmsPageRecord, page: SitePage): boolean {
  const expected = toCmsRecord(page);
  return record.contentId === expected.contentId
    && record.path === expected.path
    && record.template === expected.template
    && record.title === expected.title
    && JSON.stringify(record.blocks) === JSON.stringify(expected.blocks)
    && record.seo.seoTitle === expected.seo.seoTitle
    && record.seo.description === expected.seo.description
    && JSON.stringify(record.cardPaths) === JSON.stringify(expected.cardPaths)
    && JSON.stringify(record.relatedPaths) === JSON.stringify(expected.relatedPaths);
}

export function getApprovedContentPaths(records: unknown, currentPages: SitePage[]): string[] {
  const validatedRecords = validatePageImport(records);
  const pagesByPath = new Map(currentPages.map((page) => [page.path, page]));
  const approvedRecords = validatedRecords.filter((record) => record.status === "published");

  for (const record of approvedRecords) {
    const page = pagesByPath.get(record.path);
    if (!page || !isPublicationReady(record) || !matchesCurrentContent(record, page)) {
      throw new Error(`Published CMS record ${record.path} is not approved against the current site content.`);
    }
  }

  return approvedRecords.map((record) => record.path);
}

export function resolvePublishedContentPaths(
  nodeEnvironment: string | undefined,
  configuredPaths: string | undefined,
  knownPaths: string[]
): string[] {
  if (nodeEnvironment !== "production") return [];
  if (!configuredPaths?.trim()) return [];

  const paths = configuredPaths.split(",").map((path) => path.trim());
  if (paths.some((path) => path.length === 0)) {
    throw new Error("PUBLISHED_CONTENT_PATHS contains an empty route.");
  }
  if (new Set(paths).size !== paths.length) {
    throw new Error("PUBLISHED_CONTENT_PATHS contains duplicate routes.");
  }

  const knownPathSet = new Set(knownPaths);
  const unknownPaths = paths.filter((path) => !knownPathSet.has(path));
  if (unknownPaths.length > 0) {
    throw new Error(`PUBLISHED_CONTENT_PATHS contains routes without an approved publication record: ${unknownPaths.join(", ")}.`);
  }

  return paths;
}

export function getPublishedContentPaths(): string[] {
  const approvedPaths = getApprovedContentPaths(seedRecords, pages);
  return resolvePublishedContentPaths(
    process.env.NODE_ENV,
    process.env.PUBLISHED_CONTENT_PATHS,
    approvedPaths
  );
}

export function resolveSiteBaseUrl(
  nodeEnvironment: string | undefined,
  configuredUrl: string | undefined,
  hasPublishedContent: boolean
): URL | undefined {
  if (!configuredUrl?.trim()) {
    if (nodeEnvironment === "production" && hasPublishedContent) {
      throw new Error("SITE_URL is required when publishing production content.");
    }
    return undefined;
  }

  let siteUrl: URL;
  try {
    siteUrl = new URL(configuredUrl);
  } catch {
    throw new Error("SITE_URL must be a valid absolute URL.");
  }

  if (!["http:", "https:"].includes(siteUrl.protocol)
    || siteUrl.username
    || siteUrl.password
    || siteUrl.pathname !== "/"
    || siteUrl.search
    || siteUrl.hash) {
    throw new Error("SITE_URL must be an HTTP(S) origin without credentials, path, query, or fragment.");
  }
  if (nodeEnvironment === "production" && hasPublishedContent && siteUrl.protocol !== "https:") {
    throw new Error("SITE_URL must use HTTPS when publishing production content.");
  }

  return siteUrl;
}

export function getSiteBaseUrl(): URL | undefined {
  const cmsPublicReadEnabled = process.env.CMS_PUBLIC_READ_ENABLED === "true";
  const hasPublishedContent = cmsPublicReadEnabled
    ? Boolean(process.env.PUBLISHED_CONTENT_PATHS?.trim())
    : getPublishedContentPaths().length > 0;
  return resolveSiteBaseUrl(
    process.env.NODE_ENV,
    process.env.SITE_URL,
    hasPublishedContent
  );
}

export function isContentPathPublic(path: string): boolean {
  if (process.env.CMS_PUBLIC_READ_ENABLED === "true") return process.env.NODE_ENV !== "production";
  if (process.env.NODE_ENV !== "production") return true;
  return getPublishedContentPaths().includes(path);
}

export function isContentPathIndexable(path: string): boolean {
  if (process.env.CMS_PUBLIC_READ_ENABLED === "true") return false;
  return process.env.NODE_ENV === "production" && getPublishedContentPaths().includes(path);
}
