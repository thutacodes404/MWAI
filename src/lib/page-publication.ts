import { APIError } from "payload";
import { isPublicationChecklistComplete } from "@/lib/cms-model";
import { getPublicationChecklistItems } from "@/lib/publication-checklist";

type PageStatusChange = {
  role: unknown;
  operation: "create" | "update";
  currentStatus: string;
  nextStatus: string;
  checklist: unknown;
};

export function validatePageStatusChange({
  role,
  operation,
  currentStatus,
  nextStatus,
  checklist
}: PageStatusChange): void {
  if (role === "admin") return;

  const isPublishing = nextStatus === "published"
    && (operation === "create" || currentStatus !== "published");

  if (role === "technical-reviewer" && nextStatus !== currentStatus) {
    throw new APIError("Technical reviewers cannot change publication status.", 403);
  }
  if (role === "lead-handler" && nextStatus !== currentStatus) {
    throw new APIError("BD lead handlers cannot change publication status.", 403);
  }
  if (role === "editor" && nextStatus !== currentStatus && nextStatus === "published") {
    throw new APIError("Editors cannot publish pages.", 403);
  }
  if (role === "editor" && !["draft", "review"].includes(nextStatus)) {
    throw new APIError("Editors can only edit draft or review pages.", 403);
  }

  if (!isPublishing) return;

  if (role !== "publisher" && role !== "admin") {
    throw new APIError("Only publishers and administrators can publish pages.", 403);
  }
  if (operation === "update" && currentStatus !== "review") {
    throw new APIError("Move the page to review before publishing it.", 400);
  }
  if (!isPublicationChecklistComplete(checklist)) {
    const incompleteCount = getPublicationChecklistItems(checklist).filter((item) => !item.complete).length;
    const message = incompleteCount > 0
      ? `Publishing blocked: ${incompleteCount} checklist item${incompleteCount === 1 ? "" : "s"} need attention. See the highlighted checklist for details.`
      : "Publishing blocked: fix the invalid SEO or release-readiness fields highlighted in the form.";
    throw new APIError(message, 400);
  }
}
