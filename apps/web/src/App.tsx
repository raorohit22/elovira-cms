/**
 * Primary Application Component & React Router Provider
 *
 * Mounts the React Router `RouterProvider` backed by the code-split `router`
 * configured in `@/router`.
 *
 * @module App
 */

import { RouterProvider } from "react-router/dom";
import { router } from "./router";

/**
 * Root React application component rendering the active route view within the shell.
 */
function App() {
  return <RouterProvider router={router} />;
}

export default App;
