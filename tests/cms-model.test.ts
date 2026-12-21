import { describe, expect, it } from "vitest";
import { canPublish, isPublicationChecklistComplete, toCmsRecord, validatePageImport } from "@/lib/cms-model";
import { pages } from "@/lib/content";
import { getPublicationChecklistItems } from "@/lib/publication-checklist";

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

  it("lists incomplete publication requirements in actionable terms", () => {
    const source = toCmsRecord(pages[1]);
    const incomplete = getPublicationChecklistItems({
      seo: source.seo,
      readiness: source.readiness
    }).filter((item) => !item.complete);

    expect(incomplete.map((item) => item.key)).toContain("seo.index");
    expect(incomplete.map((item) => item.key)).toContain("readiness.contentOwnerUser");
    expect(incomplete.map((item) => item.key)).toContain("readiness.imageryPermission");
  });

  it("allows publication only after every content, technical, commercial, SEO and release check", () => {
    const source = toCmsRecord(pages[1]);
    const reviewed = {
      ...source,
      status: "review" as const,
      readiness: {
        ...source.readiness,
        evidenceRefs: ["approved-evidence-record"],
        contentOwner: "Content owner",
        technicalOwner: "Technical reviewer",
        technicalReviewer: "Technical reviewer",
        bdReviewer: "Business development reviewer",
        commercialApproval: true,
        imageryPermission: "not-required" as const,
        seoComplete: true,
        crmTestResult: "not-required" as const,
        issueOwner: "Release owner",
        publisherApproval: true,
        reviewedAt: "2026-12-19T00:00:00.000Z",
        signedOffAt: "2026-12-19T00:00:00.000Z"
      },
      seo: { ...source.seo, index: true }
    };
    expect(canPublish(reviewed)).toBe(true);
    expect(isPublicationChecklistComplete({
      seo: { ...reviewed.seo, canonicalOverride: "" },
      readiness: {
        ...reviewed.readiness,
        evidenceRefs: [{ reference: "approved-evidence-record" }]
      }
    })).toBe(true);
    expect(isPublicationChecklistComplete({
      seo: reviewed.seo,
      readiness: {
        ...reviewed.readiness,
        contentOwner: "Unassigned",
        technicalOwner: "Unassigned",
        technicalReviewer: "Unassigned",
        bdReviewer: "Unassigned",
        issueOwner: "Unassigned",
        contentOwnerUser: 12,
        technicalOwnerUser: 13,
        technicalReviewerUser: 13,
        bdReviewerUser: 14,
        issueOwnerUser: 15
      }
    })).toBe(true);
    expect(canPublish({ ...reviewed, readiness: { ...reviewed.readiness, commercialApproval: false } })).toBe(false);
    expect(canPublish({ ...reviewed, readiness: { ...reviewed.readiness, crmTestResult: "pending" } })).toBe(false);
    expect(canPublish({ ...reviewed, readiness: { ...reviewed.readiness, signedOffAt: null } })).toBe(false);
    expect(validatePageImport([{ ...reviewed, status: "published" }])).toHaveLength(1);
    expect(() => validatePageImport([{
      ...reviewed,
      status: "published",
      readiness: { ...reviewed.readiness, publisherApproval: false }
    }])).toThrow(/publication evidence or approval/i);
  });
});
