import nextEnv from "@next/env";
import { getPayload } from "payload";

nextEnv.loadEnvConfig(process.cwd());

const email = process.env.CMS_ADMIN_EMAIL?.trim();
const password = process.env.CMS_ADMIN_PASSWORD;
const displayName = process.env.CMS_ADMIN_NAME?.trim();

if (!email || !password || !displayName) {
  throw new Error("Set CMS_ADMIN_NAME, CMS_ADMIN_EMAIL, and CMS_ADMIN_PASSWORD in the local environment.");
}

const { default: config } = await import("../src/payload.config.js");
const payload = await getPayload({ config });

try {
  const existingUsers = await payload.find({
    collection: "users",
    limit: 1,
    depth: 0,
    overrideAccess: true
  });

  if (existingUsers.totalDocs > 0) {
    throw new Error("A CMS user already exists; use the admin panel to manage accounts.");
  }

  await payload.create({
    collection: "users",
    data: { displayName, email, password, role: "admin" },
    overrideAccess: true
  });

  console.log("Created the initial CMS administrator.");
} finally {
  await payload.destroy();
}
