/**
 * Clinic Doctor List Alias Route
 *
 * Route endpoint (`/clinic/doctors/doctors-list`):
 * - Redirects directly to `/clinic/doctors?view=list` to preserve classic URL compatibility
 *   with the original Preclinic theme (`doctors-list.html`).
 *
 * @module routes/clinic/doctors/doctors-list
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/clinic/doctors/doctors-list")({
  beforeLoad: () => {
    throw redirect({
      to: "/clinic/doctors",
      search: { view: "list" },
    });
  },
  component: () => null,
});
export default Route;
