import type { CollectionConfig } from "payload";

const cmsRoles = ["admin", "editor", "technical-reviewer", "publisher", "lead-handler"] as const;

function hasRole(user: unknown, roles: readonly string[]): boolean {
  if (typeof user !== "object" || user === null || !("role" in user)) return false;
  return typeof user.role === "string" && roles.includes(user.role);
}

function userFilter(user: unknown): { id: { equals: string | number } } | false {
  if (typeof user !== "object" || user === null || !("id" in user)) return false;
  if (typeof user.id !== "string" && typeof user.id !== "number") return false;
  return { id: { equals: user.id } };
}

export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  admin: {
    useAsTitle: "displayName",
    defaultColumns: ["displayName", "email", "role", "updatedAt"]
  },
  access: {
    create: ({ req }) => hasRole(req.user, ["admin"]),
    read: ({ req }) => hasRole(req.user, cmsRoles) || userFilter(req.user),
    update: ({ req }) => hasRole(req.user, ["admin"]) || userFilter(req.user),
    delete: ({ req }) => hasRole(req.user, ["admin"])
  },
  hooks: {
    beforeRead: [
      ({ doc }) => {
        if (typeof doc.displayName === "string" && doc.displayName.trim()) return doc;
        return typeof doc.email === "string" && doc.email.trim()
          ? { ...doc, displayName: doc.email }
          : doc;
      }
    ],
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        let nextData = data;
        if (operation === "create" && !req.user) {
          const users = await req.payload.count({
            collection: "users",
            overrideAccess: true
          });
          if (users.totalDocs > 0) {
            throw new Error("Initial CMS administrator already exists.");
          }
          nextData = { ...data, role: "admin" };
        }

        const requestedName = typeof data.displayName === "string" ? data.displayName.trim() : undefined;
        const existingName = typeof originalDoc?.displayName === "string" ? originalDoc.displayName.trim() : "";
        const displayName = requestedName !== undefined ? requestedName : existingName;

        if (!displayName) return nextData;
        return { ...nextData, displayName };
      }
    ]
  },
  fields: [
    {
      name: "displayName",
      label: "Name",
      type: "text",
      required: true,
      admin: {
        description: "Enter the person's name shown in page assignments and edit attribution."
      }
    },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      options: [
        { label: "Administrator", value: "admin" },
        { label: "Editor", value: "editor" },
        { label: "Technical reviewer", value: "technical-reviewer" },
        { label: "Publisher / supervisor", value: "publisher" },
        { label: "BD lead handler", value: "lead-handler" }
      ],
      access: {
        create: ({ req }) => hasRole(req.user, ["admin"]),
        update: ({ req }) => hasRole(req.user, ["admin"])
      }
    }
  ]
};
