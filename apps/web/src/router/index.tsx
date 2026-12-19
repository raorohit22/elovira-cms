import { type ComponentType } from "react";
import { createBrowserRouter, redirect, type RouteObject } from "react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { lazyWithChunkRecovery } from "./chunk-recovery";
import { LEGACY_REDIRECTS } from "./redirects";
import { RouteErrorFallback } from "./RouteErrorFallback";

type RouteModule = { default: ComponentType };

const pageModules = import.meta.glob<RouteModule>("../routes/**/*.tsx");

function toRoutePath(moduleKey: string): string | null {
  const rel = moduleKey.replace(/^\.\.\/routes\//, "").replace(/\.tsx$/, "");
  if (rel === "__root" || /\.(test|spec)$/.test(rel)) {
    return null;
  }
  if (rel === "index") {
    return "";
  }
  return rel.endsWith("/index") ? rel.slice(0, -"/index".length) : rel;
}

const pageRoutes: RouteObject[] = Object.entries(pageModules).flatMap<RouteObject>(
  ([key, importer]) => {
    const routePath = toRoutePath(key);
    if (routePath === null) return [];
    const LazyPage = lazyWithChunkRecovery(importer);
    return routePath === ""
      ? [{ index: true, Component: LazyPage }]
      : [{ path: routePath, Component: LazyPage }];
  }
);

const redirectRoutes: RouteObject[] = LEGACY_REDIRECTS.map(({ from, to }) => ({
  path: from.replace(/^\//, ""),
  loader: () => redirect(to),
}));

const fallbackImporter = pageModules["../routes/error-404/index.tsx"];
const fallbackRoutes: RouteObject[] = fallbackImporter
  ? [{ path: "*", Component: lazyWithChunkRecovery(fallbackImporter) }]
  : [];

export const router = createBrowserRouter([
  {
    path: "/",
    Component: AppLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [...pageRoutes, ...redirectRoutes, ...fallbackRoutes],
  },
]);
