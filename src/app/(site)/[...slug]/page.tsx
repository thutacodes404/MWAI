import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/ContentPage";
import { getPublicContentPage } from "@/lib/cms-public";
import { isCmsPublicReadEnabled } from "@/lib/cms-public";
import { getPublishedContentPaths, isContentPathIndexable } from "@/lib/release";

type Props = { params: Promise<{ slug: string[] }> };

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const path = `/${slug.join("/")}`;
  const page = await getPublicContentPage(path);
  if (!page) return {};
  return {
    title: page.seoTitle,
    description: page.description,
    alternates: { canonical: page.canonicalOverride ?? page.path },
    robots: {
      index: isCmsPublicReadEnabled()
        ? process.env.NODE_ENV === "production"
        : isContentPathIndexable(path),
      follow: true
    },
    openGraph: {
      title: page.seoTitle,
      description: page.description,
      url: page.path,
      type: "website"
    }
  };
}

export default async function RoutePage({ params }: Props) {
  const { slug } = await params;
  const path = `/${slug.join("/")}`;
  const page = await getPublicContentPage(path);
  if (!page) notFound();
  return <ContentPage page={page} />;
}
