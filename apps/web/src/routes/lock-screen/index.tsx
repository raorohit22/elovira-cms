/**
 * @file index.tsx
 * @description Authentication - Lock Screen route orchestrator matching lock-screen.html.
 *
 * @module routes/lock-screen/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { LockScreenView } from "@/features/auth/components/LockScreenView";

export const Route = createFileRoute("/lock-screen/")({
  component: LockScreenPage,
});

function LockScreenPage() {
  return <LockScreenView />;
}
