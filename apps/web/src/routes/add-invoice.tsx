/**
 * @file add-invoice.tsx
 * @description Route redirect from /add-invoice to /invoices/add-invoice.
 *
 * @module routes/add-invoice
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/add-invoice")({
  beforeLoad: () => {
    throw redirect({
      to: "/invoices/add-invoice",
    });
  },
  component: () => null,
});

export default Route;
