import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import config from "@payload-config";
import { getPayload } from "payload";
import { CmsLivePreview } from "@/components/CmsLivePreview";
import { canPreviewCmsPage } from "@/lib/cms-preview-access";
import { getPage, type SitePage } from "@/lib/content";

type Props = {
  searchParams: Promise<{ doc?: string | string[]; path?: string | string[] }>;
};

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Private CMS Preview — Myanmar World Telecom",
  robots: { index: false, follow: false }
};

function isPagePath(value: string): boolean {
  return /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(value);
}

function createFallbackPage(path: string): SitePage {
  const id = path.slice(1).replaceAll("/", "-") || "preview";
  return {
    id,
    path,
    template: "H",
    title: "Page preview",
    seoTitle: "Private preview — Myanmar World Telecom",
    description: "A private preview of unpublished website content.",
    canonicalOverride: null,
    headline: "Page preview",
    intro: "Edit this page in the CMS to see your changes here.",
    maturity: "staged-for-review",
    keyCapabilities: [],
    faqs: [],
    cardPaths: [],
    relatedPaths: [],
    primaryCta: "Contact our team",
    secondaryCta: "Explore more",
    releaseState: "staged"
  };
}

function getRequestOrigin(requestHeaders: Headers): string {
  if (process.env.SITE_URL) return new URL(process.env.SITE_URL).origin;
  const host = requestHeaders.get("x-forwarded-host")?.split(",")[0]?.trim()
    || requestHeaders.get("host")
    || "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim()
    || (process.env.NODE_ENV === "production" ? "https" : "http");
  return new URL(`${protocol}://${host}`).origin;
}

export default async function CmsPreviewPage({ searchParams }: Props) {
  const params = await searchParams;
  const requestedPath = typeof params.path === "string" ? params.path : "/";
  const path = isPagePath(requestedPath) ? requestedPath : "/";
  const doc = typeof params.doc === "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(params.doc)
    ? params.doc
    : undefined;
  const requestHeaders = await headers();
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: requestHeaders });
  if (!canPreviewCmsPage(user)) notFound();

  const result = await payload.find({
    collection: "pages",
    where: doc
      ? { id: { equals: /^\d+$/.test(doc) ? Number(doc) : doc } }
      : { path: { equals: path } },
    limit: 1,
    depth: 0,
    overrideAccess: true
  });
  const initialDocument = result.docs[0];
  const fallbackPage = getPage(path) ?? createFallbackPage(path);
  const initialData: Record<string, unknown> = initialDocument ? { ...initialDocument } : {};

  return (
    <CmsLivePreview
      fallbackPage={fallbackPage}
      initialData={initialData}
      serverURL={getRequestOrigin(requestHeaders)}
    />
  );
}
