/**
 * Invoice Details Legacy Redirect Route
 *
 * Route endpoint (`/applications/invoice-details`):
 * - Redirects directly to `/applications/invoices/invoice-details`.
 *
 * @module routes/applications/invoice-details
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/applications/invoice-details")({
  beforeLoad: () => {
    throw redirect({
      to: "/applications/invoices/invoice-details",
    });
  },
  component: () => null,
});

export default Route;
