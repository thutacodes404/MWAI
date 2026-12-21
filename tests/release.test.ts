import seedRecords from "../content/seed/pages.json";
import { describe, expect, it } from "vitest";
import { toCmsRecord } from "@/lib/cms-model";
import { pages } from "@/lib/content";
import { getApprovedContentPaths, resolvePublishedContentPaths, resolveSiteBaseUrl } from "@/lib/release";

const knownPaths = ["/", "/solutions/enterprise-ai"];

describe("production content release allowlist", () => {
  it("keeps all content unpublished by default in production", () => {
    expect(resolvePublishedContentPaths("production", undefined, knownPaths)).toEqual([]);
    expect(resolvePublishedContentPaths("production", " ", knownPaths)).toEqual([]);
  });

  it("does not apply the production allowlist during development", () => {
    expect(resolvePublishedContentPaths("development", "/not-a-route", knownPaths)).toEqual([]);
  });

  it("accepts only known, unique routes", () => {
    expect(resolvePublishedContentPaths("production", "/,/solutions/enterprise-ai", knownPaths))
      .toEqual(["/", "/solutions/enterprise-ai"]);
    expect(() => resolvePublishedContentPaths("production", "/,/unknown", knownPaths))
      .toThrow("PUBLISHED_CONTENT_PATHS contains routes without an approved publication record");
    expect(() => resolvePublishedContentPaths("production", "/,/", knownPaths))
      .toThrow("PUBLISHED_CONTENT_PATHS contains duplicate routes");
    expect(() => resolvePublishedContentPaths("production", "/,", knownPaths))
      .toThrow("PUBLISHED_CONTENT_PATHS contains an empty route");
  });

  it("requires a secure canonical origin when production content is published", () => {
    expect(resolveSiteBaseUrl("production", "https://example.com", true)?.origin)
      .toBe("https://example.com");
    expect(() => resolveSiteBaseUrl("production", undefined, true))
      .toThrow("SITE_URL is required");
    expect(() => resolveSiteBaseUrl("production", "http://example.com", true))
      .toThrow("SITE_URL must use HTTPS");
    expect(() => resolveSiteBaseUrl("production", "https://example.com/subpath", true))
      .toThrow("SITE_URL must be an HTTP(S) origin");
    expect(resolveSiteBaseUrl("development", "http://localhost:3000", false)?.origin)
      .toBe("http://localhost:3000");
  });

  it("only releases a CMS record after all approval checks and matching the current page source", () => {
    const page = pages.find((candidate) => candidate.path === "/solutions/enterprise-ai")!;
    const source = toCmsRecord(page);
    const approved = {
      ...source,
      status: "published" as const,
      seo: { ...source.seo, index: true },
      readiness: {
        ...source.readiness,
        contentOwner: "Content owner",
        technicalOwner: "Technical owner",
        technicalReviewer: "Technical reviewer",
        bdReviewer: "BD reviewer",
        evidenceRefs: ["evidence-record"],
        commercialApproval: true,
        imageryPermission: "not-required" as const,
        seoComplete: true,
        crmTestResult: "not-required" as const,
        issueOwner: "Issue owner",
        publisherApproval: true,
        reviewedAt: "2026-12-19T00:00:00.000Z",
        signedOffAt: "2026-12-19T00:00:00.000Z"
      }
    };

    expect(getApprovedContentPaths([approved], [page])).toEqual([page.path]);
    expect(() => getApprovedContentPaths([{ ...approved, readiness: { ...approved.readiness, publisherApproval: false } }], [page]))
      .toThrow(/publication evidence or approval/i);
    expect(() => getApprovedContentPaths([{
      ...approved,
      blocks: { ...approved.blocks, hero: { ...approved.blocks.hero, headline: "Outdated CMS headline" } }
    }], [page])).toThrow(/not approved against the current site content/i);
  });

  it("keeps the generated seed export unpublished until its approval fields are completed", () => {
    expect(getApprovedContentPaths(seedRecords, pages)).toEqual([]);
  });
});
