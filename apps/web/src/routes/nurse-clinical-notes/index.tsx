/**
 * @file index.tsx
 * @description Nurse Clinical Notes route matching clinical-notes.html.
 *
 * @module routes/nurse-clinical-notes/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseClinicalNotesView } from "@/features/nurse-portal/clinical-notes/components/NurseClinicalNotesView";

export const Route = createFileRoute("/nurse-clinical-notes/")({
  component: NurseClinicalNotesPage,
});

function NurseClinicalNotesPage() {
  return <NurseClinicalNotesView />;
}
