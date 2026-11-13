/**
 * @file invoices-details.tsx
 * @description Route redirect from /invoices-details to /invoices/invoice-details.
 *
 * @module routes/invoices-details
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/invoices-details")({
  beforeLoad: () => {
    throw redirect({
      to: "/invoices/invoice-details",
    });
  },
  component: () => null,
});

export default Route;
