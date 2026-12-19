'use client';

import { DownloadSimple } from '@phosphor-icons/react/dist/ssr/DownloadSimple';
import { trackChecklistDownload } from '@/lib/analytics/events';

export function ChecklistDownload() {
  return <a className="inline-link" href="/downloads/lab-handoff-checklist.pdf" download onClick={trackChecklistDownload}>
    Download the lab handoff checklist (PDF)<DownloadSimple size={17} aria-hidden="true" />
  </a>;
}
