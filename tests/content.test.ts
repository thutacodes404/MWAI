import { describe, expect, it } from "vitest";
import { getPage, navigation, pages, routeManifest } from "@/lib/content";

describe("website route registry", () => {
  it("maps all 41 approved content destinations to the required templates", () => {
    expect(pages).toHaveLength(41);
    expect(pages.reduce<Record<string, number>>((counts, page) => {
      counts[page.template] = (counts[page.template] ?? 0) + 1;
      return counts;
    }, {})).toEqual({ H: 1, L: 6, S: 6, P: 6, I: 8, C: 6, R: 3, A: 5 });
    expect(new Set(pages.map((page) => page.path)).size).toBe(41);
  });

  it("has unique SEO fields and a valid template record for every route", () => {
    expect(routeManifest).toHaveLength(41);
    expect(routeManifest.every((route) => route.metadataComplete)).toBe(true);
    expect(new Set(pages.map((page) => page.seoTitle)).size).toBe(41);
    expect(pages.every((page) => page.description.length >= 30 && page.description.length <= 180)).toBe(true);
  });

  it("keeps all six menu groups and all 34 child links connected to real pages", () => {
    expect(navigation).toHaveLength(6);
    expect(navigation.reduce((count, group) => count + group.children.length, 0)).toBe(34);
    for (const group of navigation) {
      expect(getPage(group.path)?.template).toBe("L");
      for (const child of group.children) expect(getPage(child.path)).toBeDefined();
    }
  });

  it("returns no page for an unmapped route", () => {
    expect(getPage("/solutions/not-a-real-offer")).toBeUndefined();
  });
});
