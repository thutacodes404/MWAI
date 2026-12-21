const previewRoles = ["admin", "editor", "technical-reviewer", "publisher", "lead-handler"];

export function canPreviewCmsPage(user: unknown): boolean {
  if (typeof user !== "object" || user === null || !("role" in user)) return false;
  return typeof user.role === "string" && previewRoles.includes(user.role);
}
