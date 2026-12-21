import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Field } from "@/components/EnquiryForm";
import { ContentPage } from "@/components/ContentPage";
import { getPage, pages } from "@/lib/content";

describe("accessibility and responsive requirements", () => {
  it("renders a persistent visible label, required indication and linked inline error", () => {
    const html = renderToStaticMarkup(
      <Field label="Work email" name="workEmail" required error="Enter a valid work email address.">
        <input id="workEmail" aria-invalid="true" aria-describedby="workEmail-error" />
      </Field>
    );
    expect(html).toContain('for="workEmail"');
    expect(html).toContain("Work email");
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('id="workEmail-error"');
    expect(html).toContain("Enter a valid work email address.");
  });

  it("renders a representative detail route with maturity, FAQs and a real enquiry path", () => {
    const page = getPage("/solutions/enterprise-ai");
    expect(page).toBeDefined();
    const html = renderToStaticMarkup(<ContentPage page={page!} />);
    expect(html).toContain("<h1>Your business knowledge, powered by AI</h1>");
    expect(html).toContain("Demo-led; availability to confirm");
    expect(html).toContain("Frequently asked questions");
    expect(html).toContain("/about/contact-us?interest=solutions-enterprise-ai");
  });

  it("renders every registered destination through its reusable template", () => {
    for (const page of pages) {
      const html = renderToStaticMarkup(<ContentPage page={page} />);
      expect(html, page.path).toContain("<h1");
    }
  });

  it("includes mobile widths down to 320px, visible keyboard focus and reduced-motion handling", () => {
    const css = readFileSync(resolve("src/app/(site)/globals.css"), "utf8");
    expect(css).toContain(":focus-visible");
    expect(css).toContain("@media (max-width: 760px)");
    expect(css).toContain("@media (max-width: 520px)");
    expect(css).toContain("@media (max-width: 360px)");
    expect(css).toContain("min-width: 320px");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });
});
