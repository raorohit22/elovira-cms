# Unified Permission-Driven Navigation Architecture (Implemented)

## 1. Design Principles

1. **Single Centralized Registry (`NAVIGATION_REGISTRY` in `apps/web/src/config/navigation.ts`):**
   Composes `CLINICAL_NAVIGATION_SECTIONS` and `ADMIN_NAVIGATION_SECTIONS` identically across both vertical (`Sidebar.tsx`) and horizontal (`HorizontalNav.tsx`) layouts.
2. **Permission-First Visibility (Zero Hardcoded Role Allowlists):**
   Workstation navigation items (`/nurse-dashboard`, `/receptionist-dashboard`, `nursing_ops`, `/receptionist-payments`, `/`) resolve strictly via effective permissions (`clinic:vitals:read`, `clinic:appointments:write & clinic:queue:write`, `clinic:invoices:read`, `clinic:dashboard:read | tenancy:read`). Custom dynamically created roles (e.g., `Senior Nurse`, `Clinic Coordinator`) automatically see every sidebar section and link authorized by their granted or inherited permissions without code edits.
3. **Fail-Closed Recursive Filtering (`apps/web/src/lib/navigation-filter.ts`):**
   - Evaluates items via centralized `apps/web/src/lib/permissions.ts` (`hasPermission`, `hasAnyPermission`, `hasAllPermissions`), automatically short-circuiting explicit `DENY` overrides (`deniedPermissions`) and matching canonical dot (`domain.resource.action`) <-> legacy colon (`domain:resource:action`) permissions cleanly.
   - Items with no `accessPolicy: 'authenticated'` and empty `requiredPermissions` fail closed.
   - Empty parent submenus and empty top-level sections collapse cleanly.
4. **Synced Multi-Tenant & Branch Header Context (`Header.tsx` & `store/auth.ts`):**
   - Displays Tenant Switcher when `availableTenants.length > 1` (clearing branch context and reloading branding/dictionary on switch).
   - Filters Branch Switcher options strictly to `user.allowedBranches` (omitting `"All Branches"` when user is branch-scoped) and sends `X-Branch-Id` automatically on API calls (`apps/web/src/lib/api-client.ts`).
5. **Dynamic Landing Route Resolution (`resolveDefaultLandingRoute`):**
   Evaluates `user.landingRoute` first (ensuring authorized destination), then system role defaults, then authorized portal fallbacks, preventing redirect loops or hardcoded role lock-ins.
