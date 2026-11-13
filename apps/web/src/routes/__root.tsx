/**
 * TanStack Router Root Route Configuration
 *
 * Establishes the top-level boundary of the routing hierarchy.
 * Houses the persistent `AppLayout` shell containing the header, sidebar,
 * theme customizer, and main `<Outlet />` viewport.
 *
 * @module routes/__root
 */

import { createRootRoute } from '@tanstack/react-router';
import { AppLayout } from '@/components/layout/AppLayout';

export const Route = createRootRoute({
  component: () => <AppLayout />,
});
