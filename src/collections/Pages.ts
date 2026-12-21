import type { CollectionConfig, Endpoint, Where } from "payload";
import { validatePageStatusChange } from "@/lib/page-publication";
import { trackReadinessEditors } from "@/lib/page-edit-tracking";

const contentRoles = ["admin", "editor", "publisher"] as const;
const workflowRoles = ["admin", "editor", "technical-reviewer", "publisher", "lead-handler"] as const;

function hasRole(user: unknown, roles: readonly string[]): boolean {
  if (typeof user !== "object" || user === null || !("role" in user)) return false;
  return typeof user.role === "string" && roles.includes(user.role);
}

function canEditContent({ req }: { req: { user?: unknown } }): boolean {
  return hasRole(req.user, contentRoles);
}

function canEditReview({ req }: { req: { user?: unknown } }): boolean {
  return hasRole(req.user, ["admin", "technical-reviewer", "publisher", "lead-handler"]);
}

function canEditTechnicalReview({ req }: { req: { user?: unknown } }): boolean {
  return hasRole(req.user, ["admin", "technical-reviewer", "publisher"]);
}

function canEditBusinessReview({ req }: { req: { user?: unknown } }): boolean {
  return hasRole(req.user, ["admin", "lead-handler", "publisher"]);
}

function getEditorName(user: unknown): string | undefined {
  if (typeof user !== "object" || user === null) return undefined;
  if ("displayName" in user && typeof user.displayName === "string" && user.displayName.trim()) {
    return user.displayName.trim();
  }
  if ("email" in user && typeof user.email === "string" && user.email.trim()) {
    return user.email.trim();
  }
  return undefined;
}

function mergeGroup(
  original: unknown,
  update: unknown
): Record<string, unknown> {
  const originalGroup = typeof original === "object" && original !== null ? original : {};
  const updateGroup = typeof update === "object" && update !== null ? update : {};
  return { ...originalGroup, ...updateGroup };
}

const pageStatuses = ["draft", "review", "published", "archived"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isWhere(value: unknown): value is Where {
  if (!isRecord(value)) return false;
  return Object.entries(value).every(([key, condition]) => {
    if (key === "and" || key === "or") {
      return Array.isArray(condition) && condition.every(isWhere);
    }
    return isRecord(condition);
  });
}

function isPageStatus(value: unknown): value is typeof pageStatuses[number] {
  return typeof value === "string" && pageStatuses.some((status) => status === value);
}

const bulkStatusEndpoint: Endpoint = {
  path: "/bulk-status",
  method: "post",
  handler: async (req) => {
    if (!hasRole(req.user, ["admin"])) {
      return Response.json({ message: "Only administrators can change multiple page statuses." }, { status: 403 });
    }

    if (typeof req.json !== "function") {
      return Response.json({ message: "A JSON request body is required." }, { status: 400 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return Response.json({ message: "The request body must be valid JSON." }, { status: 400 });
    }

    const status = isRecord(body) ? body.status : undefined;
    const where = req.query.where;
    if (!isPageStatus(status)) {
      return Response.json({ message: "Choose a valid page status." }, { status: 400 });
    }
    if (!isWhere(where) || Object.keys(where).length === 0) {
      return Response.json({ message: "Select one or more pages before applying a status." }, { status: 400 });
    }

    const result = await req.payload.update({
      collection: "pages",
      data: { status },
      limit: 1000,
      overrideAccess: false,
      req,
      where
    });

    return Response.json({ updated: result.docs.length, status });
  }
};

export const Pages: CollectionConfig = {
  slug: "pages",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "path", "status", "updatedAt"],
    components: {
      beforeList: ["/components/AdminPageBulkStatus"]
    },
    group: "Content"
  },
  endpoints: [bulkStatusEndpoint],
  access: {
    read: ({ req }) => hasRole(req.user, workflowRoles),
    create: ({ req }) => hasRole(req.user, ["admin", "editor"]),
    update: ({ req }) => {
      if (hasRole(req.user, ["admin", "publisher"])) return true;
      if (hasRole(req.user, ["editor"])) {
        return { status: { in: ["draft", "review"] } };
      }
      if (hasRole(req.user, ["technical-reviewer", "lead-handler"])) {
        return { status: { in: ["draft", "review"] } };
      }
      return false;
    },
    delete: ({ req }) => hasRole(req.user, ["admin"])
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req, operation }) => {
        const role = req.user !== null && typeof req.user === "object" && "role" in req.user
          ? req.user.role
          : undefined;
        const currentStatus = typeof originalDoc?.status === "string" ? originalDoc.status : "draft";
        const nextStatus = typeof data.status === "string" ? data.status : currentStatus;

        validatePageStatusChange({
          role,
          operation,
          currentStatus,
          nextStatus,
          checklist: {
            seo: mergeGroup(originalDoc?.seo, data.seo),
            readiness: mergeGroup(originalDoc?.readiness, data.readiness)
          }
        });

        const editorName = getEditorName(req.user);
        const readiness = trackReadinessEditors({
          data: data.readiness,
          original: originalDoc?.readiness,
          user: req.user,
          editorName
        });

        return {
          ...data,
          ...(editorName ? { lastEditedBy: editorName } : {}),
          ...(readiness ? { readiness } : {})
        };
      }
    ]
  },
  fields: [
    {
      name: "contentId",
      type: "text",
      required: true,
      unique: true,
      access: { update: canEditContent }
    },
    {
      name: "path",
      type: "text",
      required: true,
      unique: true,
      validate: (value: unknown) => typeof value === "string" && /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(value)
        ? true
        : "Use a lowercase route path such as /services/cloud.",
      access: { update: canEditContent }
    },
    {
      name: "parentPath",
      type: "text",
      access: { update: canEditContent }
    },
    {
      name: "template",
      type: "select",
      required: true,
      options: ["H", "L", "S", "P", "I", "C", "R", "A"],
      access: { update: canEditContent }
    },
    {
      name: "title",
      type: "text",
      required: true,
      access: { update: canEditContent }
    },
    {
      name: "publicationReadinessNotice",
      type: "ui",
      admin: {
        components: {
          Field: "/components/PublicationReadinessNotice#PublicationReadinessNotice"
        },
        disableBulkEdit: true,
        disableListColumn: true
      }
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: ["draft", "review", "published", "archived"],
      admin: { disableBulkEdit: true },
      access: {
        update: ({ req }) => hasRole(req.user, ["admin", "editor", "publisher"])
      }
    },
    {
      name: "lastEditedBy",
      type: "text",
      admin: {
        position: "sidebar",
        readOnly: true,
        description: "Automatically records who last saved this page."
      }
    },
    {
      name: "blocks",
      type: "group",
      access: { update: canEditContent },
      fields: [
        {
          name: "hero",
          type: "group",
          fields: [
            { name: "headline", type: "text", required: true },
            { name: "intro", type: "textarea", required: true },
            { name: "primaryCta", type: "text", required: true },
            { name: "secondaryCta", type: "text", required: true }
          ]
        },
        { name: "capabilities", type: "array", fields: [{ name: "text", type: "text", required: true }] },
        { name: "challenge", type: "textarea" },
        { name: "overview", type: "textarea" },
        { name: "process", type: "textarea" },
        { name: "illustrative", type: "textarea" },
        {
          name: "faqs",
          type: "array",
          fields: [
            { name: "question", type: "text", required: true },
            { name: "answer", type: "textarea", required: true }
          ]
        }
      ]
    },
    {
      name: "seo",
      type: "group",
      access: { update: canEditContent },
      fields: [
        { name: "seoTitle", type: "text", required: true, maxLength: 70 },
        { name: "description", type: "textarea", required: true, maxLength: 180 },
        { name: "canonicalOverride", type: "text" },
        { name: "index", type: "checkbox", defaultValue: false },
        { name: "language", type: "text", required: true, defaultValue: "en" }
      ]
    },
    {
      name: "readiness",
      type: "group",
      access: { update: canEditReview },
      fields: [
        {
          name: "serviceStatus",
          type: "select",
          required: true,
          options: ["staged-for-review", "demo-led", "pilot", "assessment", "consultative", "developing", "research-prototype", "evidence-led", "editorial", "corporate-review"],
          access: { update: canEditTechnicalReview }
        },
        { name: "evidenceRefs", type: "array", access: { update: canEditTechnicalReview }, fields: [{ name: "reference", type: "text", required: true }] },
        { name: "contentOwner", type: "text", required: true, defaultValue: "Unassigned", access: { update: canEditTechnicalReview }, admin: { hidden: true } },
        {
          name: "contentOwnerUser",
          label: "Content Owner",
          type: "relationship",
          relationTo: "users",
          filterOptions: { role: { in: ["admin", "editor"] } },
          access: { update: canEditTechnicalReview },
          admin: { allowCreate: false, appearance: "select" }
        },
        { name: "technicalOwner", type: "text", required: true, defaultValue: "Unassigned", access: { update: canEditTechnicalReview }, admin: { hidden: true } },
        {
          name: "technicalOwnerUser",
          label: "Technical Owner",
          type: "relationship",
          relationTo: "users",
          filterOptions: { role: { in: ["admin", "technical-reviewer"] } },
          access: { update: canEditTechnicalReview },
          admin: { allowCreate: false, appearance: "select" }
        },
        {
          name: "technicalOwnerLastEditedBy",
          label: "Last edited by",
          type: "text",
          admin: { readOnly: true }
        },
        { name: "technicalReviewer", type: "text", required: true, defaultValue: "Unassigned", access: { update: canEditTechnicalReview }, admin: { hidden: true } },
        {
          name: "technicalReviewerUser",
          label: "Technical Reviewer",
          type: "relationship",
          relationTo: "users",
          filterOptions: { role: { in: ["technical-reviewer"] } },
          access: { update: canEditTechnicalReview },
          admin: { allowCreate: false, appearance: "select" }
        },
        {
          name: "technicalReviewerLastEditedBy",
          label: "Last edited by",
          type: "text",
          admin: { readOnly: true }
        },
        { name: "bdReviewer", type: "text", required: true, defaultValue: "Unassigned", access: { update: canEditBusinessReview }, admin: { hidden: true } },
        {
          name: "bdReviewerUser",
          label: "BD Reviewer",
          type: "relationship",
          relationTo: "users",
          filterOptions: { role: { in: ["admin", "lead-handler"] } },
          access: { update: canEditBusinessReview },
          admin: { allowCreate: false, appearance: "select" }
        },
        {
          name: "bdReviewerLastEditedBy",
          label: "Last edited by",
          type: "text",
          admin: { readOnly: true }
        },
        { name: "commercialApproval", type: "checkbox", defaultValue: false, access: { update: canEditBusinessReview } },
        {
          name: "imageryPermission",
          type: "select",
          required: true,
          defaultValue: "pending",
          options: ["approved", "not-required", "pending"],
          access: { update: canEditTechnicalReview }
        },
        { name: "seoComplete", type: "checkbox", defaultValue: false, access: { update: canEditTechnicalReview } },
        { name: "ctaDestination", type: "text", required: true, defaultValue: "/", access: { update: canEditBusinessReview } },
        {
          name: "crmTestResult",
          type: "select",
          required: true,
          defaultValue: "pending",
          options: ["passed", "not-required", "pending", "failed"],
          access: { update: canEditBusinessReview }
        },
        { name: "issueOwner", type: "text", required: true, defaultValue: "Unassigned", access: { update: canEditTechnicalReview }, admin: { hidden: true } },
        {
          name: "issueOwnerUser",
          label: "Issue Owner",
          type: "relationship",
          relationTo: "users",
          filterOptions: {
            role: { in: ["admin", "editor", "technical-reviewer", "publisher", "lead-handler"] }
          },
          access: { update: canEditTechnicalReview },
          admin: { allowCreate: false, appearance: "select" }
        },
        { name: "publisherApproval", type: "checkbox", defaultValue: false, access: { update: ({ req }) => hasRole(req.user, ["admin", "publisher"]) } },
        { name: "reviewedAt", type: "date", access: { update: canEditTechnicalReview } },
        { name: "reviewDueAt", type: "date", access: { update: canEditTechnicalReview } },
        { name: "signedOffAt", type: "date", access: { update: ({ req }) => hasRole(req.user, ["admin", "publisher"]) } }
      ]
    },
    {
      name: "cardPaths",
      type: "array",
      access: { update: canEditContent },
      fields: [{ name: "path", type: "text", required: true }]
    },
    {
      name: "relatedPaths",
      type: "array",
      access: { update: canEditContent },
      fields: [{ name: "path", type: "text", required: true }]
    }
  ]
};
