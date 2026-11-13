/**
 * Add Invoice Legacy Redirect Route
 *
 * Route endpoint (`/applications/add-invoice`):
 * - Redirects directly to `/applications/invoices/add-invoice`.
 *
 * @module routes/applications/add-invoice
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/applications/add-invoice")({
  beforeLoad: () => {
    throw redirect({
      to: "/applications/invoices/add-invoice",
    });
  },
  component: () => null,
});

export default Route;
