import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import config from "@payload-config";
import { getPayload } from "payload";
import { listRecentEnquiries, type EnquiryAdminRecord } from "@/lib/enquiry-store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Enquiry Inbox — Myanmar World Telecom",
  robots: { index: false, follow: false }
};

function canReviewEnquiries(user: unknown): boolean {
  if (typeof user !== "object" || user === null || !("role" in user)) return false;
  return user.role === "admin" || user.role === "lead-handler";
}

function isMissingTableError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "42P01";
}

function getDeliveryLabel(status: EnquiryAdminRecord["deliveryStatus"]): string {
  switch (status) {
    case "pending":
      return "Pending";
    case "sent":
      return "Sent";
    case "retry":
      return "Retrying";
    case "failed":
      return "Failed";
    default:
      return "Not queued";
  }
}

export default async function EnquiriesPage() {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!canReviewEnquiries(user)) notFound();

  let enquiries: EnquiryAdminRecord[] = [];
  let schemaIsMissing = false;
  try {
    enquiries = await listRecentEnquiries();
  } catch (error) {
    if (!isMissingTableError(error)) throw error;
    schemaIsMissing = true;
  }

  const pendingCount = enquiries.filter((enquiry) => enquiry.deliveryStatus === "pending" || enquiry.deliveryStatus === "retry").length;
  const sentCount = enquiries.filter((enquiry) => enquiry.deliveryStatus === "sent").length;
  const failedCount = enquiries.filter((enquiry) => enquiry.deliveryStatus === "failed").length;

  return (
    <div className="enquiry-inbox-page">
      <section className="inbox-hero">
        <div className="wrap">
          <Link className="inbox-back-link" href="/admin">
            <span aria-hidden="true">←</span> CMS dashboard
          </Link>
          <span className="inbox-eyebrow">Business development · Staff workspace</span>
          <h1>Enquiry inbox</h1>
          <p>Review new business enquiries and keep track of their CRM delivery status.</p>
        </div>
      </section>

      <div className="wrap inbox-content">
        {schemaIsMissing ? (
          <section className="inbox-setup-card" role="alert">
            <span className="inbox-setup-icon" aria-hidden="true">!</span>
            <div>
              <span className="inbox-eyebrow">One-time setup</span>
              <h2>Connect the enquiry inbox</h2>
              <p>The enquiry tables are not set up in the database this app is using. Run the migration from the project directory, then refresh this page.</p>
              <code>npm run db:migrate</code>
            </div>
          </section>
        ) : (
          <>
            <section className="inbox-stats" aria-label="Enquiry delivery summary">
              <article className="inbox-stat-card">
                <span className="inbox-stat-label">Recent enquiries</span>
                <strong>{enquiries.length}</strong>
                <span className="inbox-stat-note">Latest 100 received</span>
              </article>
              <article className="inbox-stat-card">
                <span className="inbox-stat-label">Awaiting delivery</span>
                <strong>{pendingCount}</strong>
                <span className="inbox-stat-note">Pending or retrying</span>
              </article>
              <article className="inbox-stat-card">
                <span className="inbox-stat-label">Delivered</span>
                <strong>{sentCount}</strong>
                <span className="inbox-stat-note">CRM delivery complete</span>
              </article>
              <article className="inbox-stat-card">
                <span className="inbox-stat-label">Needs attention</span>
                <strong>{failedCount}</strong>
                <span className="inbox-stat-note">Failed deliveries</span>
              </article>
            </section>

            <section className="inbox-list-panel" aria-labelledby="latest-enquiries-heading">
              <div className="inbox-panel-heading">
                <div>
                  <span className="inbox-eyebrow">Customer requests</span>
                  <h2 id="latest-enquiries-heading">Latest enquiries</h2>
                  <p>Contact details and the service information submitted through the website.</p>
                </div>
                <Link className="inbox-refresh-link" href="/staff/enquiries">
                  Refresh inbox <span aria-hidden="true">↻</span>
                </Link>
              </div>

              {enquiries.length === 0 ? (
                <div className="inbox-empty-state">
                  <span className="inbox-empty-icon" aria-hidden="true">01</span>
                  <h3>No enquiries yet</h3>
                  <p>New website enquiries will appear here when they are submitted.</p>
                </div>
              ) : (
                <div className="inbox-table-wrap">
                  <table className="inbox-table">
                    <thead>
                      <tr>
                        <th scope="col">Enquiry</th>
                        <th scope="col">Company</th>
                        <th scope="col">Request</th>
                        <th scope="col">Received</th>
                        <th scope="col">CRM delivery</th>
                      </tr>
                    </thead>
                    <tbody>
                      {enquiries.map((enquiry) => (
                        <tr key={enquiry.id}>
                          <td>
                            <strong className="inbox-contact-name">{enquiry.name}</strong>
                            {enquiry.jobTitle && <span className="inbox-cell-detail">{enquiry.jobTitle}</span>}
                            {enquiry.workEmail && <a className="inbox-cell-link" href={`mailto:${enquiry.workEmail}`}>{enquiry.workEmail}</a>}
                            {enquiry.phone && <a className="inbox-cell-link" href={`tel:${enquiry.phone}`}>{enquiry.phone}</a>}
                            <span className="inbox-contact-preference">Prefers {enquiry.preferredContact}</span>
                          </td>
                          <td>
                            <strong>{enquiry.company}</strong>
                            <span className="inbox-cell-detail">{enquiry.industry}</span>
                          </td>
                          <td className="inbox-request-cell">
                            <strong>{enquiry.serviceInterest}</strong>
                            <p>{enquiry.requirement}</p>
                            <span className="inbox-cell-detail">From {enquiry.sourcePage}</span>
                          </td>
                          <td>{new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(enquiry.receivedAt)}</td>
                          <td>
                            <span className={`inbox-status inbox-status-${enquiry.deliveryStatus ?? "unavailable"}`}>
                              {getDeliveryLabel(enquiry.deliveryStatus)}
                            </span>
                            {enquiry.deliveryAttempts !== null && (
                              <span className="inbox-cell-detail">
                                {enquiry.deliveryAttempts} {enquiry.deliveryAttempts === 1 ? "attempt" : "attempts"}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
