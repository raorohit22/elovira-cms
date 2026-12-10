# Unified Permission-Driven Navigation Architecture

## 1. Current Navigation Audit Findings (`apps/web`)

Inspection of `apps/web/src/config/navigation.ts`, `Sidebar.tsx`, `HorizontalNav.tsx`, `Header.tsx`, and `ProfileDropdown.tsx` revealed four architectural flaws:

1. **Default-Allow Sidebar Filter (`Sidebar.tsx:212-227`):**
   `filterNavItemsByUser` executes `if (!required || hasUserPermission(user, required)) return item;`. Because `PREFIX_PERMISSIONS` (`route-permissions.ts`) leaves 165 routes unmapped, unmapped items—including Admin Settings, HRM, CMS, Blogs, Calls, Coming Soon, Error Pages, and Authentication demo pages—are shown to EVERY logged-in user!
2. **Six Fragmented URL-Switched Sidebars:**
   `Sidebar.tsx:243-258` selects among `SIDEBAR_NAVIGATION`, `DOCTOR_SIDEBAR_NAVIGATION`, `PATIENT_SIDEBAR_NAVIGATION`, `PHARMACIST_SIDEBAR_NAVIGATION`, `NURSE_SIDEBAR_NAVIGATION`, and `RECEPTIONIST_SIDEBAR_NAVIGATION` based on `location.pathname` (`isDoctorRoute`, etc.) rather than user permissions. Clicking any shared clinical URL swaps sidebars or loses portal context; all 5 portal sidebars also render an unconditional `<Link to="/">Admin -></Link>` button (`Sidebar.tsx:406-480`).
3. **Unfiltered `HorizontalNav.tsx`:**
   `HorizontalNav.tsx:425-497` reads the raw arrays without calling any permission filter, exposing all admin/demo/portal links in horizontal layout mode!
4. **Hardcoded Topbar Shortcuts & Profile Links:**
   - `Header.tsx:171` renders `"AI Assistance" -> /patient-ai-assistant` for all users (even Doctors/Pharmacists/Lab Techs/Admins).
   - `ProfileDropdown.tsx:40-66` selects profile links by URL prefix (`isDoctorRoute`), always renders `"Transactions"` (`/finance-accounts/transactions`), and navigates to `/login-basic` on logout.

---

## 2. Target Navigation Architecture

1. **Single Centralized Registry (`NAVIGATION_REGISTRY: NavSection[]`):**
   Every navigation group and leaf item declares explicit metadata:
   ```ts
   export type NavAccessPolicy = 'permissions' | 'authenticated' | 'public';

   export interface NavItem {
     id: string;
     title: string;
     path?: string;
     icon?: LucideIcon;
     badge?: string;
     accessPolicy?: NavAccessPolicy; // defaults to 'permissions' -> deny if no requiredPermissions
     requiredPermissions?: string[];
     permissionMode?: 'all' | 'any';  // defaults to 'all'
     requiredRoles?: string[];        // ONLY for role-workstation disambiguation (e.g. Nurse vs Doctor)
     excludeRoles?: string[];
     children?: NavItem[];
   }
   ```
2. **Fail-Closed Recursive Filtering (`filterNavigationSections(sections, user)`):**
   - Evaluates leaf items via `evaluateNavAccess(item, user)` using centralized `src/lib/permissions.ts`.
   - Items without `accessPolicy: 'authenticated'` AND without non-empty `requiredPermissions` are rejected by default (Zero Default-Allow!).
   - Parent items recursively filter `children` and are dropped if zero children remain.
   - Top-level sections are dropped if zero child groups/items remain.
3. **Consistent Rendering Across All Shell Modes:**
   - Both `Sidebar.tsx` (vertical / mini / hover-expand) and `HorizontalNav.tsx` consume `useMemo(() => filterNavigationSections(NAVIGATION_REGISTRY, user), [user])`.
   - Zero role-specific navigation trees (`DOCTOR_SIDEBAR_NAVIGATION`, etc.) and zero URL-prefix sidebar switching (`isDoctorRoute`, etc.) remain.
   - Header `"AI Assistance"` button is wrapped in `<PermissionGate permission="clinic:portal:read">` (and self-service Calendar/Settings buttons map safely by permission).
   - Profile dropdown adapts from `user` permissions/landing route cleanly and logs out to `/login-cover`.
