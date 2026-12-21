type ReadinessEditTrackingArgs = {
  data: unknown;
  original: unknown;
  user: unknown;
  editorName?: string;
};

const trackedAssignments = [
  ["technicalOwnerUser", "technicalOwnerLastEditedBy"],
  ["technicalReviewerUser", "technicalReviewerLastEditedBy"],
  ["bdReviewerUser", "bdReviewerLastEditedBy"]
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function relationshipId(value: unknown): string | number | undefined {
  if (typeof value === "string" || typeof value === "number") return value;
  if (!isRecord(value)) return undefined;
  if ("id" in value) return relationshipId(value.id);
  if ("value" in value) return relationshipId(value.value);
  return undefined;
}

function sameId(left: string | number | undefined, right: string | number | undefined): boolean {
  return left !== undefined && right !== undefined && String(left) === String(right);
}

export function trackReadinessEditors({
  data,
  original,
  user,
  editorName
}: ReadinessEditTrackingArgs): Record<string, unknown> | undefined {
  if (!isRecord(data)) return undefined;

  const originalReadiness = isRecord(original) ? original : {};
  const currentUserId = relationshipId(user);
  const nextReadiness = { ...data };

  for (const [assignmentField, editorField] of trackedAssignments) {
    const assignedUser = assignmentField in data
      ? relationshipId(data[assignmentField])
      : relationshipId(originalReadiness[assignmentField]);
    const originalAssignedUser = relationshipId(originalReadiness[assignmentField]);
    const assignmentChanged = assignedUser !== originalAssignedUser
      && !sameId(assignedUser, originalAssignedUser);

    if (assignmentChanged) {
      nextReadiness[editorField] = sameId(assignedUser, currentUserId) ? editorName ?? "" : "";
    } else if (editorName && sameId(assignedUser, currentUserId)) {
      nextReadiness[editorField] = editorName;
    } else if (typeof originalReadiness[editorField] === "string") {
      nextReadiness[editorField] = originalReadiness[editorField];
    } else {
      delete nextReadiness[editorField];
    }
  }

  return nextReadiness;
}
