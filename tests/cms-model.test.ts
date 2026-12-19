import { describe, expect, it } from "vitest";
import { canPublish, toCmsRecord, validatePageImport } from "@/lib/cms-model";
import { pages } from "@/lib/content";

describe("CMS import and publication gates", () => {
  it("exports every page as a draft with indexing disabled and no invented evidence", () => {
    const records = validatePageImport(pages.map(toCmsRecord));
    expect(records).toHaveLength(41);
    expect(records.every((record) => record.status === "draft")).toBe(true);
    expect(records.every((record) => record.seo.index === false)).toBe(true);
    expect(records.every((record) => record.readiness.evidenceRefs.length === 0)).toBe(true);
    expect(records.every((record) => !canPublish(record))).toBe(true);
  });

  it("rejects duplicate paths and records published without independent evidence", () => {
    const source = toCmsRecord(pages[1]);
    expect(() => validatePageImport([source, source])).toThrow(/duplicate paths/i);
    expect(() => validatePageImport([{ ...source, status: "published" }])).toThrow(/publication evidence/i);
  });

  it("allows publication only after review, evidence, technical ownership and approval", () => {
    const source = toCmsRecord(pages[1]);
    const reviewed = {
      ...source,
      status: "review" as const,
      readiness: {
        ...source.readiness,
        evidenceRefs: ["approved-evidence-record"],
        technicalOwner: "Technical reviewer",
        commercialApproval: true,
        reviewedAt: "2026-12-19T00:00:00.000Z"
      }
    };
    expect(canPublish(reviewed)).toBe(true);
    expect(canPublish({ ...reviewed, readiness: { ...reviewed.readiness, commercialApproval: false } })).toBe(false);
  });
});
