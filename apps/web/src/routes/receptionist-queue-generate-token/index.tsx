/**
 * @file index.tsx
 * @description Receptionist Generate Token route matching receptionist-queue-generate-token.html.
 *
 * @module routes/receptionist-queue-generate-token/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistGenerateTokenForm } from "@/features/receptionist-portal/queue/components/ReceptionistGenerateTokenForm";

export const Route = createFileRoute("/receptionist-queue-generate-token/")({
  component: ReceptionistGenerateTokenPage,
});

function ReceptionistGenerateTokenPage() {
  return <ReceptionistGenerateTokenForm />;
}
