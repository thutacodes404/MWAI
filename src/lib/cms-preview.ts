import { maturitySchema, pageTemplateSchema, type SitePage } from "@/lib/content";

type DataRecord = Record<string, unknown>;

function isRecord(value: unknown): value is DataRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function record(value: unknown): DataRecord {
  return isRecord(value) ? value : {};
}

function string(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function stringList(value: unknown, key: string, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  return value.flatMap((item) => {
    const text = record(item)[key];
    return typeof text === "string" ? [text] : [];
  });
}

function faqList(value: unknown, fallback: SitePage["faqs"]): SitePage["faqs"] {
  if (!Array.isArray(value)) return fallback;
  return value.flatMap((item) => {
    const faq = record(item);
    if (typeof faq.question !== "string" || typeof faq.answer !== "string") return [];
    return [{ question: faq.question, answer: faq.answer }];
  });
}

export function cmsPreviewToSitePage(input: unknown, fallback: SitePage): SitePage {
  const document = record(input);
  const blocks = record(document.blocks);
  const hero = record(blocks.hero);
  const seo = record(document.seo);
  const readiness = record(document.readiness);
  const template = pageTemplateSchema.safeParse(document.template);
  const maturity = maturitySchema.safeParse(readiness.serviceStatus);

  return {
    id: string(document.contentId, fallback.id),
    path: string(document.path, fallback.path),
    ...(typeof document.parentPath === "string" ? { parentPath: document.parentPath } : {}),
    template: template.success ? template.data : fallback.template,
    title: string(document.title, fallback.title),
    seoTitle: string(seo.seoTitle, fallback.seoTitle),
    description: string(seo.description, fallback.description),
    canonicalOverride: typeof seo.canonicalOverride === "string" ? seo.canonicalOverride : null,
    headline: string(hero.headline, fallback.headline),
    intro: string(hero.intro, fallback.intro),
    maturity: maturity.success ? maturity.data : fallback.maturity,
    keyCapabilities: stringList(blocks.capabilities, "text", fallback.keyCapabilities),
    ...(typeof blocks.challenge === "string" ? { challenge: blocks.challenge } : {}),
    ...(typeof blocks.overview === "string" ? { overview: blocks.overview } : {}),
    ...(typeof blocks.process === "string" ? { process: blocks.process } : {}),
    ...(typeof blocks.illustrative === "string" ? { illustrative: blocks.illustrative } : {}),
    faqs: faqList(blocks.faqs, fallback.faqs),
    cardPaths: stringList(document.cardPaths, "path", fallback.cardPaths),
    relatedPaths: stringList(document.relatedPaths, "path", fallback.relatedPaths),
    primaryCta: string(hero.primaryCta, fallback.primaryCta),
    secondaryCta: string(hero.secondaryCta, fallback.secondaryCta),
    releaseState: "staged"
  };
}
