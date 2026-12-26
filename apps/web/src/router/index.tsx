import { type ComponentType } from "react";
import { createBrowserRouter, redirect, type RouteObject } from "react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import type { ModuleId } from "@/config/module-registry-types";
import { MODULE_ROOT_DEFAULTS, MODULE_ROUTE_ALIASES } from "@/config/module-routes";
import { lazyWithChunkRecovery } from "./chunk-recovery";
import { ModuleRootRedirect } from "./ModuleRootRedirect";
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

const existingPagePaths = new Set(pageRoutes.map((r) => r.path).filter(Boolean));
const lazyImporterCache = new Map<string, ComponentType>();

function getLazyPageForSource(sourceRouteKey: string): ComponentType | null {
  const cached = lazyImporterCache.get(sourceRouteKey);
  if (cached) return cached;
  const importer = pageModules[`../routes/${sourceRouteKey}.tsx`];
  if (!importer) return null;
  const LazyPage = lazyWithChunkRecovery(importer);
  lazyImporterCache.set(sourceRouteKey, LazyPage);
  return LazyPage;
}

const canonicalModuleRoutes: RouteObject[] = MODULE_ROUTE_ALIASES.flatMap<RouteObject>(
  ({ canonicalPath, sourceRouteKey }) => {
    const routePath = canonicalPath.replace(/^\//, "");
    if (existingPagePaths.has(routePath)) return [];
    existingPagePaths.add(routePath);
    const Page = getLazyPageForSource(sourceRouteKey);
    return Page ? [{ path: routePath, Component: Page }] : [];
  },
);

const moduleRootRoutes: RouteObject[] = (Object.keys(MODULE_ROOT_DEFAULTS) as ModuleId[]).flatMap<RouteObject>(
  (moduleId) => {
    if (moduleId === "masters" || existingPagePaths.has(moduleId)) return [];
    existingPagePaths.add(moduleId);
    return [{ path: moduleId, element: <ModuleRootRedirect moduleId={moduleId} /> }];
  },
);

const redirectRoutes: RouteObject[] = LEGACY_REDIRECTS.map(({ from, to }) => ({
  path: from.replace(/^\//, ""),
  loader: () => redirect(to),
}));

const fallbackImporter = pageModules["../routes/error-404/index.tsx"];
const fallbackRoutes: RouteObject[] = fallbackImporter
  ? [{ path: "*", Component: lazyWithChunkRecovery(fallbackImporter) }]
  : [];

const isDevGalleryEnabled =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEV_GALLERY === "true";

const devOnlyPreviewRoutes: RouteObject[] = isDevGalleryEnabled
  ? [
      {
        path: "/__dev/icons",
        Component: lazyWithChunkRecovery(
          () => import("@/features/design-system/components/IconGalleryDevPage"),
        ),
        ErrorBoundary: RouteErrorFallback,
      },
    ]
  : [];

export const router = createBrowserRouter([
  ...devOnlyPreviewRoutes,
  {
    path: "/",
    Component: AppLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [
      ...pageRoutes,
      ...canonicalModuleRoutes,
      ...moduleRootRoutes,
      ...redirectRoutes,
      ...fallbackRoutes,
    ],
  },
]);
