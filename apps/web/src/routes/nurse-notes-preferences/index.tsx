/**
 * @file index.tsx
 * @description Nurse Notes Preferences route matching nurses-notes-preferences.html.
 *
 * @module routes/nurse-notes-preferences/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseSettingsLayout } from "@/features/nurse-portal/settings/components/NurseSettingsLayout";
import { NurseNotesPreferencesForm } from "@/features/nurse-portal/settings/components/NurseNotesPreferencesForm";

export const Route = createFileRoute("/nurse-notes-preferences/")({
  component: NurseNotesPreferencesPage,
});

function NurseNotesPreferencesPage() {
  return (
    <NurseSettingsLayout>
      <NurseNotesPreferencesForm />
    </NurseSettingsLayout>
  );
}
