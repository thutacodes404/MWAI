import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getPublishedContentPaths, getSiteBaseUrl } from "@/lib/release";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: getSiteBaseUrl(),
  title: {
    default: "Myanmar World Telecom – Enterprise AI, Data, Cloud & Connectivity",
    template: "%s"
  },
  description: "Explore enterprise AI, data engineering, cloud, connectivity and managed IT options with Myanmar World Telecom.",
  robots: {
    index: process.env.NODE_ENV === "production" && (
      process.env.CMS_PUBLIC_READ_ENABLED === "true"
        ? Boolean(process.env.PUBLISHED_CONTENT_PATHS?.trim())
        : getPublishedContentPaths().length > 0
    ),
    follow: true
  },
  applicationName: "Myanmar World Telecom",
  openGraph: {
    type: "website",
    siteName: "Myanmar World Telecom",
    locale: "en_US"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <Header />
        <main id="main-content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
