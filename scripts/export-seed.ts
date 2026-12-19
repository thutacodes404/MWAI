import { mkdir, writeFile } from "node:fs/promises";
import { pages, routeManifest } from "../src/lib/content";
import { toCmsRecord, validatePageImport } from "../src/lib/cms-model";

async function main() {
  const outputDirectory = new URL("../content/seed/", import.meta.url);
  await mkdir(outputDirectory, { recursive: true });

  const records = validatePageImport(pages.map(toCmsRecord));
  await writeFile(new URL("pages.json", outputDirectory), `${JSON.stringify(records, null, 2)}\n`);
  await writeFile(new URL("route-manifest.json", outputDirectory), `${JSON.stringify(routeManifest, null, 2)}\n`);
  console.log(`Exported ${records.length} staged CMS records and route manifest.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
