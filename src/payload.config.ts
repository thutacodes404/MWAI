import { postgresAdapter } from "@payloadcms/db-postgres";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { Pages } from "./collections/Pages";
import { Users } from "./collections/Users";
import { canPreviewCmsPage } from "./lib/cms-preview-access";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const payloadSecret = process.env.PAYLOAD_SECRET
  || (process.env.NODE_ENV === "production" ? "" : "local-development-only-secret-change-before-production");

if (process.env.NODE_ENV === "production" && payloadSecret.length < 32) {
  throw new Error("Set PAYLOAD_SECRET to a unique secret of at least 32 characters before production.");
}

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: "light",
    livePreview: {
      collections: ["pages"],
      openByDefault: true,
      breakpoints: [
        { label: "Desktop", name: "desktop", width: 1440, height: 900 },
        { label: "Tablet", name: "tablet", width: 768, height: 1024 },
        { label: "Mobile", name: "mobile", width: 390, height: 844 }
      ],
      url: ({ data, req }) => {
        if (!canPreviewCmsPage(req.user)) return null;

        const path = typeof data.path === "string" ? data.path : "/";
        const id = typeof data.id === "string" || typeof data.id === "number" ? String(data.id) : "";
        const documentQuery = id ? `&doc=${encodeURIComponent(id)}` : "";
        return `/preview?path=${encodeURIComponent(path)}${documentQuery}`;
      }
    },
    meta: {
      titleSuffix: " — Myanmar World Telecom"
    },
    components: {
      graphics: {
        Icon: "/components/AdminBranding#AdminIcon",
        Logo: "/components/AdminBranding#AdminLogo"
      },
      views: {
        dashboard: {
          Component: "/components/AdminDashboard"
        },
        enquiries: {
          Component: "/components/AdminEnquiriesView",
          path: "/enquiries",
          exact: true
        }
      }
    },
    importMap: {
      baseDir: path.resolve(dirname)
    }
  },
  collections: [Users, Pages],
  secret: payloadSecret,
  serverURL: process.env.SITE_URL,
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL
    },
    push: false
  }),
  graphQL: {
    disable: true
  },
  telemetry: false,
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts")
  }
});
