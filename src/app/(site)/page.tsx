import { ContentPage } from "@/components/ContentPage";
import { getPublicContentPage } from "@/lib/cms-public";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function Home() {
  const page = await getPublicContentPage("/");
  if (!page) notFound();
  return <ContentPage page={page} />;
}
