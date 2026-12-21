import { notFound } from "next/navigation";
import { isContentPathPublic, isContentPathIndexable } from "@/lib/release";

export const metadata = {
  title: "Privacy Notice – Myanmar World Telecom",
  description: "Privacy notice publication status for Myanmar World Telecom.",
  robots: { index: isContentPathIndexable("/privacy"), follow: true }
};

export default function PrivacyPage() {
  if (!isContentPathPublic("/privacy")) notFound();
  return (
    <section className="legal-page wrap">
      <span className="eyebrow">Legal information</span>
      <h1>Privacy Notice</h1>
      <div className="legal-placeholder">
        <span className="status-tag">Awaiting legal approval</span>
        <h2>This notice is not yet approved.</h2>
        <p>The Privacy Notice, data retention rules and enquiry handling policy require review by the authorised company owner before publication. This placeholder is not a privacy policy or legal advice.</p>
        <p>Until an approved notice is available, do not submit personal, confidential or sensitive information through this site.</p>
      </div>
    </section>
  );
}
