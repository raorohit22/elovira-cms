/**
 * Primary Application Component & TanStack Router Provider
 *
 * Configures and mounts the client-side router instance using the generated route tree.
 * Declares TypeScript module augmentation for `@tanstack/react-router` to guarantee
 * full compile-time type safety across all navigational hooks (`useNavigate`, `useRouter`, `Link`).
 *
 * @module App
 */

import { RouterProvider, createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';

/**
 * Global TanStack Router instance initialized with the compiled route hierarchy.
 */
const router = createRouter({ routeTree });

/**
 * Type-safe module augmentation registering the router instance with the TanStack Router framework.
 */
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

/**
 * Root React application component rendering the active route view within the shell.
 */
function App() {
  return (
    <RouterProvider router={router} />
  );
}

export default App;
