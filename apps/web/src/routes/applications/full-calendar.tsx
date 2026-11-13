/**
 * Full Calendar Legacy Redirect Route
 *
 * Route endpoint (`/applications/full-calendar`):
 * - Redirects directly to `/applications/calendar`.
 *
 * @module routes/applications/full-calendar
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/applications/full-calendar")({
  beforeLoad: () => {
    throw redirect({
      to: "/applications/calendar",
    });
  },
  component: () => null,
});

export default Route;
