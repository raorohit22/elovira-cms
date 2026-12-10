# Theme Demo & Unnecessary Page Cleanup Report

## 1. Classification of Non-Production / Template Navigation & Pages

### A. Broken Navigation Links Already Missing Backing Routes (10 paths in `navigation.ts`)
- `Calls` submenu (`navigation.ts:49-55`): `/voice-call`, `/video-call`, `/outgoing-call`, `/incoming-call`, `/call-history`
- Theme Showcase `Applications` (`navigation.ts:71-73`): `/applications/file-manager`, `/applications/social-feed`, `/applications/search-list`
- Theme `Pages` (`navigation.ts:274, 277`): `/starter`, `/timeline`

### B. Pure Theme Showcase Navigation Groups & Pages to Remove
1. **Sidebar Navigation Groups to Remove Completely:**
   - **`Authentication` group (`navigation.ts:289-337`)**: 19 links to `/login-cover`, `/login-illustration`, `/login-basic`, `/register-*`, `/forgot-password-*`, `/reset-password-*`, `/email-verification-*`, `/two-step-verification-*`, `/lock-screen`. Authenticated clinic users should never see login/registration showcase menus inside their application sidebar!
   - **`Error Pages` menu group (`navigation.ts:338-341`)**: `/error-404`, `/error-500` menu entries removed from sidebar (the underlying `/error-404`, `/error-500`, new `/error-403` error boundaries & views REMAIN active for HTTP/routing error handling!).
   - **Theme Demo `Pages` (`navigation.ts:272-283`)**: Remove `Starter`, `Gallery`, `Timeline`, `Pricing`, `Coming Soon`, `Under Maintenance`. Keep `Profile` -> self-service account menu and keep legal docs (`Privacy Policy`, `Terms & Conditions`) accessible where needed without demo clutter.
   - **Unconnected/Demo `Applications` showcase entries**: Remove `Calls`, `File Manager`, `Social Feed`, `Search Result`, duplicate `Invoices` under Applications (`redirects.ts` redirects `/applications/invoices` to `/invoices` or gates cleanly).
2. **Route & Showcase Component Files to Remove (`apps/web/src/routes/`):**
   - Delete `routes/coming-soon/`, `routes/under-maintenance/`, `routes/gallery/`, `routes/pricing/` (plus check & keep CMS hooks only if used by real CMS routes; verify zero dangling imports across codebase before deletion!).
   - Clean out redundant `-illustration` showcase auth variants ONLY if unused; keep canonical auth routes (`/login-cover`, `/login-basic`, `/register-cover`, `/forgot-password-cover`, `/reset-password-cover`, `/email-verification-cover`, `/two-step-verification-cover`, `/lock-screen`) and `Error403View` / `Error404View` / `Error500View` + `RouteErrorFallback`.

---

## 2. Preserved Infrastructure (DO NOT REMOVE)

- **403 Forbidden Handling:** New `Error403View` + `/error-403` route + `ProtectedRoute` forbidden fallback with landing CTA.
- **404 Not Found Handling:** `routes/error-404/` + `Error404View` + catch-all `*` fallback in router.
- **500 & Route Error Boundary:** `routes/error-500/` + `Error500View` + `RouteErrorFallback`.
- **Standalone Public Kiosk & Lobby TV Display:** `/kiosk` and `/queue-display` remain standalone unauthenticated display routes.
- **Reusable UI Library (`@elovira/ui`) & Shared Components:** Preserved 100%.
