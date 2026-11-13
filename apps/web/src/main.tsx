/**
 * Client-Side DOM Mount Point & Runtime Bootstrap
 *
 * Mounts the React application root within `<div id="root">`, initializes
 * global stylesheet tokens (`index.css`), wraps execution in `StrictMode`
 * for development side-effect auditing, and attaches `GlobalTooltip` overlay support.
 *
 * @module main
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { GlobalTooltip } from "./components/common/GlobalTooltip";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    <GlobalTooltip />
  </StrictMode>,
);
