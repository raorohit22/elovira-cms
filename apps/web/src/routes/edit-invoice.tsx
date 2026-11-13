/**
 * @file edit-invoice.tsx
 * @description Route redirect from /edit-invoice to /invoices/edit-invoice.
 *
 * @module routes/edit-invoice
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/edit-invoice")({
  beforeLoad: () => {
    throw redirect({
      to: "/invoices/edit-invoice",
    });
  },
  component: () => null,
});

export default Route;
