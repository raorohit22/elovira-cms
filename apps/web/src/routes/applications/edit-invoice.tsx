/**
 * Edit Invoice Legacy Redirect Route
 *
 * Route endpoint (`/applications/edit-invoice`):
 * - Redirects directly to `/applications/invoices/edit-invoice`.
 *
 * @module routes/applications/edit-invoice
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/applications/edit-invoice")({
  beforeLoad: () => {
    throw redirect({
      to: "/applications/invoices/edit-invoice",
    });
  },
  component: () => null,
});

export default Route;
