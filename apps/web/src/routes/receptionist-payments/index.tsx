/**
 * @file index.tsx
 * @description Receptionist Payments route matching receptionist-payments.html.
 *
 * @module routes/receptionist-payments/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistPaymentsList } from "@/features/receptionist-portal/payments/components/ReceptionistPaymentsList";

export const Route = createFileRoute("/receptionist-payments/")({
  component: ReceptionistPaymentsPage,
});

function ReceptionistPaymentsPage() {
  return <ReceptionistPaymentsList />;
}
