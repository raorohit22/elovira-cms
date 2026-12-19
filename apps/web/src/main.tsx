/**
 * Client-Side DOM Mount Point & Runtime Bootstrap
 *
 * Mounts the React application root within `<div id="root">`, initializes
 * global stylesheet tokens (`index.css`), wraps execution in `StrictMode`
 * for development side-effect auditing, QueryClientProvider for data fetching,
 * and attaches `GlobalTooltip` overlay support.
 *
 * @module main
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@elovira/ui";
import { queryClient } from "./lib/query-client";
import App from "./App";
import "./index.css";
import { GlobalTooltip } from "./components/common/GlobalTooltip";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <GlobalTooltip />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  </StrictMode>,
);
