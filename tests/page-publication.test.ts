import { describe, expect, it } from "vitest";
import { APIError } from "payload";
import { toCmsRecord } from "@/lib/cms-model";
import { pages } from "@/lib/content";
import { validatePageStatusChange } from "@/lib/page-publication";

describe("CMS page publication workflow", () => {
  it("allows content edits to pages that are already published", () => {
    expect(() => validatePageStatusChange({
      role: "publisher",
      operation: "update",
      currentStatus: "published",
      nextStatus: "published",
      checklist: {}
    })).not.toThrow();
  });

  it("requires publishers to move a page to review before publishing", () => {
    try {
      validatePageStatusChange({
        role: "publisher",
        operation: "update",
        currentStatus: "draft",
        nextStatus: "published",
        checklist: {}
      });
      throw new Error("Expected publishing to fail.");
    } catch (error) {
      expect(error).toBeInstanceOf(APIError);
      expect(error).toMatchObject({
        status: 400,
        message: "Move the page to review before publishing it."
      });
    }
  });

  it("allows administrators to choose any status without completing the checklist", () => {
    expect(() => validatePageStatusChange({
      role: "admin",
      operation: "update",
      currentStatus: "draft",
      nextStatus: "published",
      checklist: {}
    })).not.toThrow();
  });

  it("reports an incomplete checklist as a validation error", () => {
    try {
      validatePageStatusChange({
        role: "publisher",
        operation: "update",
        currentStatus: "review",
        nextStatus: "published",
        checklist: {}
      });
      throw new Error("Expected publishing to fail.");
    } catch (error) {
      expect(error).toBeInstanceOf(APIError);
      expect(error).toMatchObject({ status: 400 });
      expect(error).toMatchObject({
        message: expect.stringMatching(/^Publishing blocked: \d+ checklist items need attention/)
      });
    }
  });

  it("accepts Payload evidence rows when the release checklist is complete", () => {
    const source = toCmsRecord(pages[1]);
    expect(() => validatePageStatusChange({
      role: "publisher",
      operation: "update",
      currentStatus: "review",
      nextStatus: "published",
      checklist: {
        seo: { ...source.seo, canonicalOverride: "", index: true },
        readiness: {
          ...source.readiness,
          evidenceRefs: [{ reference: "approved-evidence-record" }],
          contentOwner: "Content owner",
          technicalOwner: "Technical owner",
          technicalReviewer: "Technical reviewer",
          bdReviewer: "BD reviewer",
          issueOwner: "Issue owner",
          commercialApproval: true,
          imageryPermission: "not-required",
          seoComplete: true,
          crmTestResult: "not-required",
          publisherApproval: true,
          reviewedAt: "2026-12-19T00:00:00.000Z",
          signedOffAt: "2026-12-19T00:00:00.000Z"
        }
      }
    })).not.toThrow();
  });
});
