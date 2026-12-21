type DataRecord = Record<string, unknown>;

export type PublicationChecklistItem = {
  key: string;
  label: string;
  complete: boolean;
};

const serviceStatuses = [
  "staged-for-review",
  "demo-led",
  "pilot",
  "assessment",
  "consultative",
  "developing",
  "research-prototype",
  "evidence-led",
  "editorial",
  "corporate-review"
];

function isRecord(value: unknown): value is DataRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function record(value: unknown): DataRecord {
  return isRecord(value) ? value : {};
}

function assigned(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0 && value !== "Unassigned";
}

function hasAssignedUser(value: unknown): boolean {
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return Number.isFinite(value);
  if (!isRecord(value)) return false;
  if ("id" in value) return hasAssignedUser(value.id);
  if ("value" in value) return hasAssignedUser(value.value);
  return false;
}

function validDateTime(value: unknown): boolean {
  return typeof value === "string"
    && /^\d{4}-\d{2}-\d{2}T/.test(value)
    && !Number.isNaN(Date.parse(value));
}

function validCanonicalUrl(value: unknown): boolean {
  if (value === null || value === undefined || (typeof value === "string" && !value.trim())) return true;
  if (typeof value !== "string") return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

function validCtaDestination(value: unknown): boolean {
  if (typeof value !== "string" || !value.trim()) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function evidenceReferenceCount(value: unknown): number {
  if (Array.isArray(value)) return value.length;
  return typeof value === "number" ? value : 0;
}

function normalizeEvidenceReferences(value: unknown): unknown {
  if (!Array.isArray(value)) return value;
  return value.map((item) => {
    if (typeof item === "string") return item;
    return isRecord(item) ? item.reference : item;
  });
}

export function normalizePublicationChecklistInput(input: unknown): unknown {
  if (!isRecord(input)) return input;

  const seo = record(input.seo);
  const readiness = record(input.readiness);
  const canonicalOverride = seo.canonicalOverride;

  return {
    ...input,
    seo: {
      ...seo,
      canonicalOverride: typeof canonicalOverride === "string" && !canonicalOverride.trim()
        ? null
        : canonicalOverride ?? null
    },
    readiness: {
      ...readiness,
      evidenceRefs: normalizeEvidenceReferences(readiness.evidenceRefs),
      reviewedAt: readiness.reviewedAt ?? null,
      reviewDueAt: readiness.reviewDueAt ?? null,
      signedOffAt: readiness.signedOffAt ?? null
    }
  };
}

export function getPublicationChecklistItems(input: unknown): PublicationChecklistItem[] {
  const normalized = normalizePublicationChecklistInput(input);
  const root = record(normalized);
  const seo = record(root.seo);
  const readiness = record(root.readiness);
  const seoTitle = seo.seoTitle;
  const seoDescription = seo.description;

  return [
    { key: "seo.seoTitle", label: "SEO title must be 5–70 characters", complete: typeof seoTitle === "string" && seoTitle.length >= 5 && seoTitle.length <= 70 },
    { key: "seo.description", label: "SEO description must be 30–180 characters", complete: typeof seoDescription === "string" && seoDescription.length >= 30 && seoDescription.length <= 180 },
    { key: "seo.canonicalOverride", label: "Correct the canonical URL or leave it blank", complete: validCanonicalUrl(seo.canonicalOverride) },
    { key: "seo.index", label: "Enable search engine indexing", complete: seo.index === true },
    { key: "seo.language", label: "Set the SEO language to English (en)", complete: seo.language === "en" },
    { key: "readiness.serviceStatus", label: "Choose a service maturity/status", complete: typeof readiness.serviceStatus === "string" && serviceStatuses.includes(readiness.serviceStatus) },
    { key: "readiness.contentOwnerUser", label: "Assign a content owner", complete: assigned(readiness.contentOwner) || hasAssignedUser(readiness.contentOwnerUser) },
    { key: "readiness.technicalOwnerUser", label: "Assign a technical owner", complete: assigned(readiness.technicalOwner) || hasAssignedUser(readiness.technicalOwnerUser) },
    { key: "readiness.technicalReviewerUser", label: "Assign a technical reviewer", complete: assigned(readiness.technicalReviewer) || hasAssignedUser(readiness.technicalReviewerUser) },
    { key: "readiness.bdReviewerUser", label: "Assign a BD reviewer", complete: assigned(readiness.bdReviewer) || hasAssignedUser(readiness.bdReviewerUser) },
    { key: "readiness.issueOwnerUser", label: "Assign an issue owner", complete: assigned(readiness.issueOwner) || hasAssignedUser(readiness.issueOwnerUser) },
    { key: "readiness.commercialApproval", label: "Confirm commercial approval", complete: readiness.commercialApproval === true },
    { key: "readiness.publisherApproval", label: "Confirm publisher approval", complete: readiness.publisherApproval === true },
    { key: "readiness.evidenceRefs", label: "Add at least one evidence reference", complete: evidenceReferenceCount(readiness.evidenceRefs) > 0 },
    { key: "readiness.imageryPermission", label: "Approve imagery or mark it not required", complete: readiness.imageryPermission === "approved" || readiness.imageryPermission === "not-required" },
    { key: "readiness.seoComplete", label: "Mark the SEO review complete", complete: readiness.seoComplete === true },
    { key: "readiness.ctaDestination", label: "Enter a valid CTA destination", complete: validCtaDestination(readiness.ctaDestination) },
    { key: "readiness.crmTestResult", label: "Set the CRM test to passed or not required", complete: readiness.crmTestResult === "passed" || readiness.crmTestResult === "not-required" },
    { key: "readiness.reviewedAt", label: "Record the review date", complete: validDateTime(readiness.reviewedAt) },
    { key: "readiness.signedOffAt", label: "Record the publisher sign-off date", complete: validDateTime(readiness.signedOffAt) }
  ];
}
