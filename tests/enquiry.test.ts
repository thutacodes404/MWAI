import { describe, expect, it } from "vitest";
import { enquirySchema } from "@/lib/enquiry";

const validEnquiry = {
  company: "Example Co",
  industry: "education",
  name: "Example User",
  jobTitle: "",
  workEmail: "example@example.com",
  phone: "",
  preferredContact: "email",
  serviceInterest: "solutions-enterprise-ai",
  requirement: "Evaluate a private knowledge assistant.",
  sourcePage: "/solutions/enterprise-ai"
};

describe("enquiry validation", () => {
  it("accepts the approved minimal business enquiry shape", () => {
    expect(enquirySchema.safeParse(validEnquiry).success).toBe(true);
  });

  it("requires the selected contact channel and a sufficiently detailed requirement", () => {
    const missingEmail = enquirySchema.safeParse({ ...validEnquiry, workEmail: "" });
    const shortRequirement = enquirySchema.safeParse({ ...validEnquiry, requirement: "Too short" });
    expect(missingEmail.success).toBe(false);
    expect(shortRequirement.success).toBe(false);
  });

  it("validates phone preference and rejects unknown fields or non-site source paths", () => {
    expect(enquirySchema.safeParse({ ...validEnquiry, preferredContact: "phone", phone: "" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...validEnquiry, password: "not-allowed" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...validEnquiry, sourcePage: "https://example.com" }).success).toBe(false);
  });
});
