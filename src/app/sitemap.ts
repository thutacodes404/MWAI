import type { MetadataRoute } from "next";
import { getPublicContentPaths, isCmsPublicReadEnabled } from "@/lib/cms-public";
import { getPage } from "@/lib/content";
import { getSiteBaseUrl } from "@/lib/release";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.NODE_ENV !== "production") return [];

  const siteUrl = getSiteBaseUrl();
  if (!siteUrl) return [];
  const publishedPaths = await getPublicContentPaths();
  return publishedPaths.flatMap((path) => {
    const page = isCmsPublicReadEnabled() ? undefined : getPage(path);
    if (!isCmsPublicReadEnabled() && !page) return [];
    return [{
      url: new URL(path, siteUrl).toString(),
      changeFrequency: "monthly",
      priority: path === "/" ? 1 : 0.7
    }];
  });
}
