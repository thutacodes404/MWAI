"use client";

import { useLivePreview } from "@payloadcms/live-preview-react";
import { ContentPage } from "@/components/ContentPage";
import { cmsPreviewToSitePage } from "@/lib/cms-preview";
import type { SitePage } from "@/lib/content";
import styles from "./CmsLivePreview.module.css";

type Props = {
  fallbackPage: SitePage;
  initialData: Record<string, unknown>;
  serverURL: string;
};

export function CmsLivePreview({ fallbackPage, initialData, serverURL }: Props) {
  const { data } = useLivePreview({
    initialData,
    serverURL,
    depth: 0
  });
  const page = cmsPreviewToSitePage(data, fallbackPage);

  return (
    <>
      <div className={styles.notice}>
        <span className={styles.dot} aria-hidden="true" />
        Private preview — your changes are not published
      </div>
      <ContentPage page={page} />
    </>
  );
}
