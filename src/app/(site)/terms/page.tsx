import { notFound } from "next/navigation";
import { isContentPathPublic, isContentPathIndexable } from "@/lib/release";

export const metadata = {
  title: "Terms of Use – Myanmar World Telecom",
  description: "Terms of use publication status for Myanmar World Telecom.",
  robots: { index: isContentPathIndexable("/terms"), follow: true }
};

export default function TermsPage() {
  if (!isContentPathPublic("/terms")) notFound();
  return (
    <section className="legal-page wrap">
      <span className="eyebrow">Legal information</span>
      <h1>Terms of Use</h1>
      <div className="legal-placeholder">
        <span className="status-tag">Awaiting legal approval</span>
        <h2>Terms are not yet approved.</h2>
        <p>Terms of use and the legal identity of the website operator require review and approval before publication. This placeholder does not create contractual terms.</p>
      </div>
    </section>
  );
}
