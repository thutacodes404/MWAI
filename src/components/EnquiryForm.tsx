"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { enquirySchema, type EnquiryReceipt } from "@/lib/enquiry";
import { getPage } from "@/lib/content";

type FormValues = {
  company: string;
  industry: string;
  name: string;
  jobTitle: string;
  workEmail: string;
  phone: string;
  preferredContact: "email" | "phone";
  serviceInterest: string;
  requirement: string;
  sourcePage: string;
};

const emptyValues: FormValues = {
  company: "", industry: "", name: "", jobTitle: "", workEmail: "", phone: "",
  preferredContact: "email", serviceInterest: "general", requirement: "", sourcePage: "/about/contact-us"
};

const interestOptions = [
  ["general", "General enquiry"],
  ["industry", "Industry use case"],
  ["capability", "Engineering capability"],
  ["resource", "Resource or demonstration"],
  ["solutions-enterprise-ai", "Enterprise AI"],
  ["solutions-data-engineering-analytics", "Data Engineering & Analytics"],
  ["solutions-cloud-data-centre", "Cloud & Data Centre"],
  ["solutions-enterprise-connectivity", "Enterprise Connectivity"],
  ["solutions-managed-it-security", "Managed IT & Security"],
  ["solutions-business-continuity", "Business Continuity"],
  ["products-world-enterprise-ai", "World Enterprise AI"],
  ["products-world-knowledge-ai", "World Knowledge AI"],
  ["products-world-bizserver", "World BizServer"],
  ["products-co-location-plus", "Co-Location Plus"],
  ["products-web-host-pro", "Web-Host Pro"],
  ["products-virtual-it-department", "Virtual IT Department"]
];

const industryOptions = [
  ["banking", "Banking & financial services"], ["telecommunications", "Telecommunications"],
  ["education", "Education"], ["healthcare", "Healthcare"], ["manufacturing", "Manufacturing"],
  ["retail", "Retail & distribution"], ["public-sector", "Public sector"], ["sme", "SME"], ["other", "Other"]
];

type FormStatus = "idle" | "pending" | "success" | "error";

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (character) => {
    const random = Math.floor(Math.random() * 16);
    const value = character === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

export function EnquiryForm() {
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [receipt, setReceipt] = useState<EnquiryReceipt | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const errorSummary = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const interest = searchParams.get("interest");
    const source = searchParams.get("source");
    const sourcePage = source && getPage(source) ? source : "/about/contact-us";
    setValues((current) => ({
      ...current,
      sourcePage,
      serviceInterest: interestOptions.some(([value]) => value === interest)
        ? interest!
        : current.serviceInterest
    }));
  }, []);

  useEffect(() => {
    if (status === "error") errorSummary.current?.focus();
  }, [status, errors]);

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setReceipt(null);
    const validation = enquirySchema.safeParse(values);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of validation.error.issues) {
        const key = String(issue.path[0] ?? "form");
        fieldErrors[key] ??= issue.message;
      }
      setErrors(fieldErrors);
      setMessage("Please complete the required fields and check your contact details.");
      setStatus("error");
      return;
    }

    setErrors({});
    setStatus("pending");
    const key = idempotencyKey || createIdempotencyKey();
    setIdempotencyKey(key);
    try {
      const response = await fetch("/api/v1/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": key },
        body: JSON.stringify(validation.data)
      });
      const result = await response.json() as { message?: string; errors?: Record<string, string[]> } & Partial<EnquiryReceipt>;
      if (response.status === 201 && result.enquiryId && result.status === "received") {
        setReceipt({ enquiryId: result.enquiryId, status: "received" });
        setStatus("success");
        setIdempotencyKey("");
        return;
      }
      if (response.status === 422 && result.errors) {
        const fieldErrors: Record<string, string> = {};
        for (const [field, messages] of Object.entries(result.errors)) {
          if (messages?.[0]) fieldErrors[field] = messages[0];
        }
        setErrors(fieldErrors);
        setMessage("Please complete the required fields and check your contact details.");
      } else {
        setMessage(result.message ?? "We could not submit your enquiry. Please try again later.");
      }
      setStatus("error");
    } catch {
      setMessage("We could not submit your enquiry. Please check your connection and try again.");
      setStatus("error");
    }
  }

  return (
    <div className="form-panel">
      <div className="form-intro">
        <span className="eyebrow">Start a conversation</span>
        <h2>Request an Executive Technology Review</h2>
        <p>Tell us what your organisation needs. We will help identify an appropriate next step based on your requirements and the solution options available.</p>
      </div>
      {status === "success" && receipt ? (
        <div className="form-success" role="status" aria-live="polite">
          <span className="success-icon" aria-hidden="true">✓</span>
          <h3>Thank you for contacting Myanmar World.</h3>
          <p>Your enquiry has been received. Our team will review it and direct it to the appropriate specialist.</p>
          <p className="receipt-id">Reference: {receipt.enquiryId}</p>
          <a className="text-link" href="/solutions">Explore our solutions <span aria-hidden="true">→</span></a>
        </div>
      ) : (
        <form className="enquiry-form" onSubmit={submit} noValidate aria-busy={status === "pending"}>
          {status === "error" && (
            <div className="error-summary" role="alert" tabIndex={-1} ref={errorSummary}>
              <strong>{message}</strong>
              {Object.keys(errors).length > 0 && <span>Review the fields marked below.</span>}
            </div>
          )}
          <div className="form-grid">
            <Field label="Company / organisation" name="company" required error={errors.company}>
              <input id="company" name="company" autoComplete="organization" value={values.company} onChange={(event) => update("company", event.target.value)} aria-invalid={Boolean(errors.company)} aria-describedby={errors.company ? "company-error" : undefined} required maxLength={120} />
            </Field>
            <Field label="Industry" name="industry" required error={errors.industry}>
              <select id="industry" name="industry" value={values.industry} onChange={(event) => update("industry", event.target.value)} aria-invalid={Boolean(errors.industry)} aria-describedby={errors.industry ? "industry-error" : undefined} required>
                <option value="">Select an industry</option>
                {industryOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </select>
            </Field>
            <Field label="Name" name="name" required error={errors.name}>
              <input id="name" name="name" autoComplete="name" value={values.name} onChange={(event) => update("name", event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} required maxLength={100} />
            </Field>
            <Field label="Job title" name="jobTitle" error={errors.jobTitle}>
              <input id="jobTitle" name="jobTitle" autoComplete="organization-title" value={values.jobTitle} onChange={(event) => update("jobTitle", event.target.value)} aria-invalid={Boolean(errors.jobTitle)} aria-describedby={errors.jobTitle ? "jobTitle-error" : undefined} maxLength={100} />
            </Field>
            <Field label="Work email" name="workEmail" required={values.preferredContact === "email"} error={errors.workEmail}>
              <input id="workEmail" name="workEmail" type="email" autoComplete="email" value={values.workEmail} onChange={(event) => update("workEmail", event.target.value)} aria-invalid={Boolean(errors.workEmail)} aria-describedby={errors.workEmail ? "workEmail-error" : undefined} required={values.preferredContact === "email"} maxLength={254} />
            </Field>
            <Field label="Phone" name="phone" required={values.preferredContact === "phone"} error={errors.phone}>
              <input id="phone" name="phone" type="tel" autoComplete="tel" value={values.phone} onChange={(event) => update("phone", event.target.value)} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "phone-error" : undefined} required={values.preferredContact === "phone"} maxLength={40} />
            </Field>
            <Field label="Preferred contact method" name="preferredContact" required error={errors.preferredContact}>
              <select id="preferredContact" name="preferredContact" value={values.preferredContact} onChange={(event) => update("preferredContact", event.target.value as FormValues["preferredContact"])} aria-invalid={Boolean(errors.preferredContact)} aria-describedby={errors.preferredContact ? "preferredContact-error" : undefined} required>
                <option value="email">Email</option>
                <option value="phone">Phone</option>
              </select>
            </Field>
            <Field label="Service interest" name="serviceInterest" required error={errors.serviceInterest}>
              <select id="serviceInterest" name="serviceInterest" value={values.serviceInterest} onChange={(event) => update("serviceInterest", event.target.value)} aria-invalid={Boolean(errors.serviceInterest)} aria-describedby={errors.serviceInterest ? "serviceInterest-error" : undefined} required>
                {interestOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </select>
            </Field>
            <Field label="Business requirement" name="requirement" required error={errors.requirement} className="form-field-wide" hint="Briefly describe what you would like to discuss.">
              <textarea id="requirement" name="requirement" rows={4} value={values.requirement} onChange={(event) => update("requirement", event.target.value)} aria-invalid={Boolean(errors.requirement)} aria-describedby={errors.requirement ? "requirement-error" : "requirement-hint"} required minLength={10} maxLength={1500} />
            </Field>
          </div>
          <p className="privacy-caution">Please do not include passwords, confidential documents, personal customer information or sensitive system details. The Privacy Notice is awaiting approval; avoid submitting personal information until it is published.</p>
          <button className="button form-submit" type="submit" disabled={status === "pending"}>
            {status === "pending" ? <><span className="spinner" aria-hidden="true" /> Sending enquiry…</> : <>Submit Your Enquiry <span aria-hidden="true">→</span></>}
          </button>
          <p className="form-note">Your enquiry is confirmed only after the website has durably stored it.</p>
        </form>
      )}
    </div>
  );
}

export function Field({
  label, name, required, error, hint, className = "", children
}: {
  label: string;
  name: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={name}>{label}{required && <span className="required-mark"> *</span>}{!required && <span className="optional-mark"> (optional)</span>}</label>
      {children}
      {hint && !error && <span id={`${name}-hint`} className="field-hint">{hint}</span>}
      {error && <span id={`${name}-error`} className="field-error">{error}</span>}
    </div>
  );
}
