/**
 * @file index.tsx
 * @description Receptionist Payments route matching receptionist-payments.html.
 *
 * @module routes/receptionist-payments/index
 */

import { ReceptionistPaymentsList } from "@/features/receptionist-portal/payments/components/ReceptionistPaymentsList";

export default function ReceptionistPaymentsPage() {
  return <ReceptionistPaymentsList />;
}
