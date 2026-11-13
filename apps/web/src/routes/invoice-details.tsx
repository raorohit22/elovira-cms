/**
 * @file invoice-details.tsx
 * @description Route redirect from /invoice-details to /invoices/invoice-details.
 *
 * @module routes/invoice-details
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/invoice-details")({
  beforeLoad: () => {
    throw redirect({
      to: "/invoices/invoice-details",
    });
  },
  component: () => null,
});

export default Route;
