"use client";

import { useFormFields } from "@payloadcms/ui";
import { getPublicationChecklistItems } from "@/lib/publication-checklist";
import styles from "./PublicationReadinessNotice.module.css";

export function PublicationReadinessNotice() {
  const status = useFormFields(([fields]) => fields.status?.value);
  const seoTitle = useFormFields(([fields]) => fields["seo.seoTitle"]?.value);
  const seoDescription = useFormFields(([fields]) => fields["seo.description"]?.value);
  const canonicalOverride = useFormFields(([fields]) => fields["seo.canonicalOverride"]?.value);
  const index = useFormFields(([fields]) => fields["seo.index"]?.value);
  const language = useFormFields(([fields]) => fields["seo.language"]?.value);
  const serviceStatus = useFormFields(([fields]) => fields["readiness.serviceStatus"]?.value);
  const contentOwner = useFormFields(([fields]) => fields["readiness.contentOwner"]?.value);
  const contentOwnerUser = useFormFields(([fields]) => fields["readiness.contentOwnerUser"]?.value);
  const technicalOwner = useFormFields(([fields]) => fields["readiness.technicalOwner"]?.value);
  const technicalOwnerUser = useFormFields(([fields]) => fields["readiness.technicalOwnerUser"]?.value);
  const technicalReviewer = useFormFields(([fields]) => fields["readiness.technicalReviewer"]?.value);
  const technicalReviewerUser = useFormFields(([fields]) => fields["readiness.technicalReviewerUser"]?.value);
  const bdReviewer = useFormFields(([fields]) => fields["readiness.bdReviewer"]?.value);
  const bdReviewerUser = useFormFields(([fields]) => fields["readiness.bdReviewerUser"]?.value);
  const issueOwner = useFormFields(([fields]) => fields["readiness.issueOwner"]?.value);
  const issueOwnerUser = useFormFields(([fields]) => fields["readiness.issueOwnerUser"]?.value);
  const commercialApproval = useFormFields(([fields]) => fields["readiness.commercialApproval"]?.value);
  const publisherApproval = useFormFields(([fields]) => fields["readiness.publisherApproval"]?.value);
  const evidenceRefs = useFormFields(([fields]) => fields["readiness.evidenceRefs"]?.value);
  const imageryPermission = useFormFields(([fields]) => fields["readiness.imageryPermission"]?.value);
  const seoComplete = useFormFields(([fields]) => fields["readiness.seoComplete"]?.value);
  const ctaDestination = useFormFields(([fields]) => fields["readiness.ctaDestination"]?.value);
  const crmTestResult = useFormFields(([fields]) => fields["readiness.crmTestResult"]?.value);
  const reviewedAt = useFormFields(([fields]) => fields["readiness.reviewedAt"]?.value);
  const signedOffAt = useFormFields(([fields]) => fields["readiness.signedOffAt"]?.value);

  const checklist = getPublicationChecklistItems({
    seo: { seoTitle, description: seoDescription, canonicalOverride, index, language },
    readiness: {
      serviceStatus,
      contentOwner,
      contentOwnerUser,
      technicalOwner,
      technicalOwnerUser,
      technicalReviewer,
      technicalReviewerUser,
      bdReviewer,
      bdReviewerUser,
      issueOwner,
      issueOwnerUser,
      commercialApproval,
      publisherApproval,
      evidenceRefs,
      imageryPermission,
      seoComplete,
      ctaDestination,
      crmTestResult,
      reviewedAt,
      signedOffAt
    }
  });
  const incomplete = checklist.filter((item) => !item.complete);
  const statusNeedsReview = status !== "review" && status !== "published";
  const isReady = incomplete.length === 0 && !statusNeedsReview;

  return (
    <section
      className={`${styles.notice} ${isReady ? styles.ready : styles.incomplete}`}
      aria-live="polite"
      role="status"
    >
      <div className={styles.heading}>
        <span className={styles.badge}>{isReady ? "READY" : "ACTION REQUIRED"}</span>
        <div>
          <h3>{isReady ? "Publication checklist complete" : "Complete these items before publishing"}</h3>
          <p>
            {isReady
              ? "All SEO and release-readiness checks are complete."
              : `${incomplete.length + Number(statusNeedsReview)} item${incomplete.length + Number(statusNeedsReview) === 1 ? "" : "s"} still need attention.`}
          </p>
        </div>
      </div>
      {!isReady && (
        <ul className={styles.items}>
          {statusNeedsReview && <li>Move the page status to Review before publishing.</li>}
          {incomplete.map((item) => <li key={item.key}>{item.label}</li>)}
        </ul>
      )}
    </section>
  );
}
