"use client";

import { useAuth, useSelection } from "@payloadcms/ui";
import { useState } from "react";
import styles from "./AdminPageBulkStatus.module.css";

const statuses = [
  { label: "Draft", value: "draft" },
  { label: "Review", value: "review" },
  { label: "Published", value: "published" },
  { label: "Archived", value: "archived" }
] as const;

type AdminUser = { role?: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export default function AdminPageBulkStatus() {
  const { user } = useAuth<AdminUser>();
  const { count, getQueryParams } = useSelection();
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (user?.role !== "admin") return null;

  async function applyStatus() {
    if (!status || count === 0 || isSubmitting) return;

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch(`/api/pages/bulk-status${getQueryParams()}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const message = isRecord(result) && typeof result.message === "string"
          ? result.message
          : `Status update failed with HTTP ${response.status}.`;
        throw new Error(message);
      }

      if (!isRecord(result) || typeof result.updated !== "number") {
        throw new Error("The status update returned an invalid response.");
      }

      window.location.reload();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not update the selected pages.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className={styles.panel} aria-label="Bulk page status">
      <div>
        <strong>Change status for selected pages</strong>
        <p>
          {count} selected. Administrators can apply any status without completing review assignments or the publication checklist.
        </p>
      </div>
      <label className={styles.statusField}>
        <span className={styles.visuallyHidden}>Status</span>
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Choose a status</option>
          {statuses.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
      <button
        className={styles.applyButton}
        type="button"
        disabled={!status || count === 0 || isSubmitting}
        onClick={applyStatus}
      >
        {isSubmitting ? "Applying…" : "Apply status"}
      </button>
      {error && <p className={styles.error} role="alert">{error}</p>}
    </section>
  );
}
