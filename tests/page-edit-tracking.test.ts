import { describe, expect, it } from "vitest";
import { trackReadinessEditors } from "@/lib/page-edit-tracking";

describe("CMS readiness edit tracking", () => {
  it("records the assigned user's name without changing other assignments", () => {
    const result = trackReadinessEditors({
      data: { evidenceRefs: [{ reference: "updated source" }] },
      original: {
        technicalOwnerUser: { id: "tech-1" },
        technicalOwnerLastEditedBy: "Previous editor",
        technicalReviewerUser: { id: "reviewer-1" },
        technicalReviewerLastEditedBy: "Reviewer editor",
        bdReviewerUser: { id: "bd-1" },
        bdReviewerLastEditedBy: "BD editor"
      },
      user: { id: "tech-1" },
      editorName: "Technical Owner One"
    });

    expect(result).toMatchObject({
      technicalOwnerLastEditedBy: "Technical Owner One",
      technicalReviewerLastEditedBy: "Reviewer editor",
      bdReviewerLastEditedBy: "BD editor"
    });
  });

  it("clears the editor name when an assignment changes", () => {
    const result = trackReadinessEditors({
      data: { technicalOwnerUser: { id: "tech-2" } },
      original: {
        technicalOwnerUser: { id: "tech-1" },
        technicalOwnerLastEditedBy: "Technical Owner One"
      },
      user: { id: "admin-1" },
      editorName: "Admin"
    });

    expect(result).toMatchObject({ technicalOwnerLastEditedBy: "" });
  });
});
