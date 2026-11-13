/**
 * Kanban View Legacy Redirect Route
 *
 * Route endpoint (`/applications/kanban-view`):
 * - Redirects directly to `/applications/kanban`.
 *
 * @module routes/applications/kanban-view
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/applications/kanban-view")({
  beforeLoad: () => {
    throw redirect({
      to: "/applications/kanban",
    });
  },
  component: () => null,
});

export default Route;
