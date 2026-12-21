import type { MetadataRoute } from "next";
import { getPublicContentPaths } from "@/lib/cms-public";
import { getSiteBaseUrl } from "@/lib/release";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const publishedPaths = await getPublicContentPaths();
  const canIndexContent = process.env.NODE_ENV === "production" && publishedPaths.length > 0;
  const siteUrl = canIndexContent ? getSiteBaseUrl() : undefined;
  const sitemap = siteUrl ? new URL("/sitemap.xml", siteUrl).toString() : undefined;

  return {
    rules: canIndexContent
      ? { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/staff/"] }
      : { userAgent: "*", disallow: "/" },
    ...(sitemap ? { sitemap } : {})
  };
}
