"use client";

import * as React from "react";
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, toast, type ToasterProps } from "sonner";

function getDocumentThemeSnapshot(): "light" | "dark" {
  if (typeof document === "undefined") return "light";
  const root = document.documentElement;
  if (
    root.classList.contains("dark") ||
    root.getAttribute("data-bs-theme") === "dark"
  ) {
    return "dark";
  }
  return "light";
}

function subscribeDocumentTheme(onStoreChange: () => void): () => void {
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") {
    return () => {};
  }
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-bs-theme"],
  });
  return () => observer.disconnect();
}

/**
 * Store-agnostic notification toaster synchronized automatically with root `.dark` / `data-bs-theme` changes
 * or explicit `theme` props.
 */
export function Toaster({ theme, ...props }: ToasterProps) {
  const observedTheme = React.useSyncExternalStore<"light" | "dark">(
    subscribeDocumentTheme,
    getDocumentThemeSnapshot,
    () => "light"
  );

  return (
    <Sonner
      theme={theme ?? observedTheme}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

export { toast };
