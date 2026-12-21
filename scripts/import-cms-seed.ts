import { readFile } from "node:fs/promises";
import nextEnv from "@next/env";
import { getPayload } from "payload";
import { validatePageImport } from "../src/lib/cms-model";

nextEnv.loadEnvConfig(process.cwd());

const records = validatePageImport(
  JSON.parse(await readFile(new URL("../content/seed/pages.json", import.meta.url), "utf8"))
);
const { default: config } = await import("../src/payload.config.js");
const payload = await getPayload({ config });

try {
  let created = 0;
  for (const record of records) {
    const existing = await payload.find({
      collection: "pages",
      where: { contentId: { equals: record.contentId } },
      limit: 1,
      depth: 0,
      overrideAccess: true
    });

    if (existing.totalDocs > 0) continue;

    await payload.create({
      collection: "pages",
      data: {
        contentId: record.contentId,
        path: record.path,
        parentPath: record.parentPath,
        template: record.template,
        title: record.title,
        status: record.status,
        blocks: {
          ...record.blocks,
          capabilities: record.blocks.capabilities.map((text) => ({ text }))
        },
        seo: record.seo,
        readiness: {
          ...record.readiness,
          evidenceRefs: record.readiness.evidenceRefs.map((reference) => ({ reference }))
        },
        cardPaths: record.cardPaths.map((path) => ({ path })),
        relatedPaths: record.relatedPaths.map((path) => ({ path }))
      },
      overrideAccess: true
    });
    created += 1;
  }

  console.log(`Imported ${created} new draft CMS pages; existing pages were left unchanged.`);
} finally {
  await payload.destroy();
}
