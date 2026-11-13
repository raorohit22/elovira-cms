/**
 * @file index.tsx
 * @description Nurse Shift & Task Preferences route matching nurses-shift-task-preferences.html.
 *
 * @module routes/nurse-shift-task-preferences/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseSettingsLayout } from "@/features/nurse-portal/settings/components/NurseSettingsLayout";
import { NurseShiftTaskPreferencesForm } from "@/features/nurse-portal/settings/components/NurseShiftTaskPreferencesForm";

export const Route = createFileRoute("/nurse-shift-task-preferences/")({
  component: NurseShiftTaskPreferencesPage,
});

function NurseShiftTaskPreferencesPage() {
  return (
    <NurseSettingsLayout>
      <NurseShiftTaskPreferencesForm />
    </NurseSettingsLayout>
  );
}
