import { z } from "zod";
import { pages } from "@/lib/content";

export const enquirySchema = z.object({
  company: z.string().trim().min(1, "Enter your organisation name.").max(120),
  industry: z.enum(["banking", "telecommunications", "education", "healthcare", "manufacturing", "retail", "public-sector", "sme", "other"]),
  name: z.string().trim().min(1, "Enter your name.").max(100),
  jobTitle: z.string().trim().max(100).optional().default(""),
  workEmail: z.string().trim().max(254).email("Enter a valid work email address.").or(z.literal("")),
  phone: z.string().trim().max(40).optional().default(""),
  preferredContact: z.enum(["email", "phone"]),
  serviceInterest: z.string().min(1),
  requirement: z.string().trim().min(10, "Describe your requirement in at least 10 characters.").max(1500),
  sourcePage: z.string().refine((value) => pages.some((page) => page.path === value), "Choose a valid source page.")
}).strict().superRefine((value, context) => {
  if (value.preferredContact === "email" && !value.workEmail) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["workEmail"], message: "Enter the email address you prefer us to use." });
  }
  if (value.preferredContact === "phone" && !value.phone) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["phone"], message: "Enter the phone number you prefer us to use." });
  }
  if (!["email", "phone"].includes(value.preferredContact)) return;
  const allowedInterests = new Set(pages.map((page) => page.id));
  allowedInterests.add("general");
  if (!allowedInterests.has(value.serviceInterest)) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["serviceInterest"], message: "Choose an available area of interest." });
  }
  if (value.phone && !/^[+()\d.\-\s]{6,40}$/.test(value.phone)) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["phone"], message: "Enter a valid phone number." });
  }
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const enquiryReceiptSchema = z.object({
  enquiryId: z.string().uuid(),
  status: z.literal("received")
});

export type EnquiryReceipt = z.infer<typeof enquiryReceiptSchema>;
