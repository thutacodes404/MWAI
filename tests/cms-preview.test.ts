import { describe, expect, it } from "vitest";
import { getPage } from "@/lib/content";
import { cmsPreviewToSitePage } from "@/lib/cms-preview";
import { canPreviewCmsPage } from "@/lib/cms-preview-access";

describe("CMS live preview mapping", () => {
  it("allows only authenticated CMS workflow roles to access private previews", () => {
    expect(canPreviewCmsPage({ role: "editor" })).toBe(true);
    expect(canPreviewCmsPage({ role: "lead-handler" })).toBe(true);
    expect(canPreviewCmsPage(null)).toBe(false);
    expect(canPreviewCmsPage({ role: "visitor" })).toBe(false);
  });

  it("renders unsaved Payload changes as staged site content", () => {
    const fallback = getPage("/about/contact-us");
    if (!fallback) throw new Error("Contact page fixture is missing.");

    const preview = cmsPreviewToSitePage({
      contentId: "about-contact-us",
      path: "/about/contact-us",
      template: "A",
      title: "Preview title",
      status: "draft",
      blocks: {
        hero: {
          headline: "Preview headline",
          intro: "Preview introduction",
          primaryCta: "Talk to our team",
          secondaryCta: "Explore services"
        },
        capabilities: [{ text: "Preview capability" }],
        faqs: []
      },
      seo: {
        seoTitle: "Preview SEO title",
        description: "Preview SEO description",
        canonicalOverride: null
      },
      readiness: { serviceStatus: "corporate-review" },
      cardPaths: [],
      relatedPaths: []
    }, fallback);

    expect(preview.title).toBe("Preview title");
    expect(preview.headline).toBe("Preview headline");
    expect(preview.keyCapabilities).toEqual(["Preview capability"]);
    expect(preview.releaseState).toBe("staged");
  });
});
