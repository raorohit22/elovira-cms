# Elovira Enterprise Application Layout Engine — Architecture Audit & Redesign Plan

**Status:** Phases 0–4 Implemented & Verified  
**Scope:** `apps/web` application shell, navigation renderers, preference persistence, design tokens/CSS runtime, layout preview assets, and page workspace containers (`full-width` compatibility).

---

## 1. Existing Architecture Inventory

Elovira's current frontend shell renders a shared layout wrapper across authenticated routes with role/permission-filtered navigation sourced from `NAVIGATION_REGISTRY` (`apps/web/src/config/navigation.ts`) via `filterNavigationSections()` (`apps/web/src/lib/navigation-filter.ts`).

| Area | Primary File(s) | Current Responsibility |
| --- | --- | --- |
| Application Shell | `apps/web/src/components/layout/AppLayout.tsx` | Sets root `data-*` attributes, computes main workspace `ml` offsets, mounts `<Sidebar />`, `<Header />`, `<HorizontalNav />`, `<main>`, footer, and Fast Lock overlay. |
| Vertical / Drawer Nav | `apps/web/src/components/layout/Sidebar.tsx`, `SidebarNavItem.tsx` | Renders desktop fixed `<aside>` and mobile `<Sheet>` drawer; handles mini collapse and recursive `NavItem` tree with local `useState` expansion. |
| Global Header | `apps/web/src/components/layout/Header.tsx` | Sticky top bar (`h-[var(--topbar-height)]`), sidebar/drawer trigger, global search trigger, branch selector, locale switcher, Fast Lock trigger, notification & profile menus. |
| Horizontal Nav | `apps/web/src/components/layout/HorizontalNav.tsx` | Sticky `h-11` top dropdown navigation bar when `layoutMode === 'horizontal'`. |
| Layout Store | `apps/web/src/store/layout.ts` | Zustand persisted store (`elovira-theme-storage`) holding visual tokens, `layoutMode`, plus transient `sidebarCollapsed` and `sidebarHovered` booleans. |
| CSS Runtime & Pre-render | `apps/web/src/lib/appearance-runtime.ts`, `hooks/useAppearanceRuntime.ts`, `main.tsx`, `index.html`, `index.css` | Applies DOM attributes pre-render, watches OS media queries, synchronizes multi-tab storage events, hydrates IAM `metadata.appearancePreferences` and org defaults. |
| Layout Preview & Settings | `apps/web/src/features/settings/constants/appearance-presets.ts`, `LayoutInterfaceSection.tsx`, `AppearanceSettingsView.tsx`, `OrgAppearanceDefaultsSection.tsx`, `assets/img/theme/*.svg` | Exposes 5 `LAYOUT_OPTIONS` cards (`default`, `mini`, `hidden`, `full-width`, `horizontal`), density, border radius, personal save/reset, and org defaults. |

---

## 2. Critical Defects Discovered

### Defect A — `hidden` Mode ("Hidden Drawer") Is Broken on Desktop (`>= lg`) and Conflates Collapse with Drawer State
1. **Unreachable Desktop Drawer:** `Sidebar.tsx` renders desktop `<aside>` only when `(!isHidden || sidebarHovered)` (no hover edge strip exists), while the `<SheetContent>` slide-over drawer is explicitly hidden on desktop via `className="lg:hidden ..."` (`Sidebar.tsx:102, 122`).
2. **Broken Header Trigger & Blank 276px Margin:** When `layoutMode === 'hidden'`, clicking Header's toggle sets `sidebarCollapsed = true`. `Header.tsx:138-140` then hides the toggle button (`layoutMode === "hidden" && sidebarCollapsed ? "hidden" : ...`), and `AppLayout.tsx:149-151` shifts `<div className="flex flex-1 ...">` right by `lg:ml-[var(--sidenav-width)]` (`276px`) — producing an empty blank left gutter on desktop with neither a visible sidebar nor an open drawer.
3. **Shared State Bug Across Breakpoints:** A single boolean `sidebarCollapsed` is simultaneously used for desktop mini toggle and mobile Sheet open state (`Sidebar.tsx:95, 115`), causing mobile drawer opens/closes to affect desktop mini state and vice versa.

### Defect B — `full-width` Mode ("Full Width") Wrongly Eliminates Navigation Instead of Maximizing Workspace Width
1. **Incorrect Mode Semantics:** `Sidebar.tsx:102` sets `!isFullWidth` on the desktop `<aside>`, hiding the persistent navigation completely in `full-width` mode and falling back to the broken desktop trigger (`Header.tsx:140`).
2. **Hardcoded `max-w-*` Container Bottlenecks:** `AppLayout.tsx:157` renders `<main className="flex-1 p-4 ...">` without workspace width semantics, while major operational/form views hardcode centered `max-w-3xl` / `max-w-4xl` / `max-w-5xl` wrappers that prevent edge-to-edge workspace rendering in `full-width` mode:
   - `apps/web/src/routes/clinic/doctors/add-doctor.tsx:55` (`max-w-5xl mx-auto`)
   - `apps/web/src/routes/clinic/doctors/edit-doctor.tsx:90` (`max-w-5xl mx-auto`)
   - `apps/web/src/features/doctor-portal/schedule/components/DoctorSchedulePlanner.tsx:90` (`max-w-5xl mx-auto`)
   - `apps/web/src/features/patients/components/PatientRegistrationForm.tsx:151` (`max-w-4xl mx-auto`)
   - `apps/web/src/features/receptionist-portal/appointments/components/ReceptionistNewAppointmentForm.tsx:107` (`max-w-4xl mx-auto`)
   - `apps/web/src/features/receptionist-portal/queue/components/ReceptionistGenerateTokenForm.tsx:69` (`max-w-3xl mx-auto`)
   - `apps/web/src/features/email/components/EmailDetailView.tsx:60` (`max-w-4xl mx-auto`)
   - `apps/web/src/features/settings/components/clear-cache/ClearCacheSettingsView.tsx:79` (`max-w-3xl`)
   - `apps/web/src/features/settings/components/cronjob/CronjobSettingsView.tsx:98` (`max-w-4xl`)
   - `apps/web/src/features/settings/components/storage/StorageSettingsView.tsx:129` (`max-w-4xl`)
   - `apps/web/src/features/settings/components/system-update/SystemUpdateView.tsx:77` (`max-w-4xl`)

### Defect C — `mini` Mode Causes Layout Shift on Hover & Drops Nested Navigation / Accessibility
1. **Viewport Reflow on Hover:** Hovering the mini rail triggers `setSidebarHovered(true)` (`Sidebar.tsx:41`), which simultaneously expands `<aside>` width (`70px -> 276px`) AND changes `<AppLayout>` workspace margin (`lg:ml-[var(--sidenav-width-sm)] -> lg:ml-[var(--sidenav-width)]` at `AppLayout.tsx:152-154`), shifting tables, calendars, and cards horizontally whenever the pointer crosses the rail.
2. **Unreachable Nested Children & Missing Accessible Tooltips/Flyouts:** `SidebarNavItem.tsx:58` skips child lists whenever `isMini` (`isOpen && !isMini`). Keyboard users or pointer users with hover-expand disabled have no flyout popover to reach nested clinic modules, and items only use native browser `title` attributes instead of accessible tooltips.
3. **Ephemeral Group Accordion State:** Group expansion uses local component `useState` without persisted open group tracking or accordion vs multi-expand configuration.

### Defect D — `horizontal` Mode Overflows Fixed Bar, Drops Badges, and Lacks Keyboard Accessibility
1. **Fixed Height + Wrapping Conflict:** `HorizontalNav.tsx:218` enforces `h-11` (`44px`) alongside `flex-wrap`, causing wide administrative roles (`13+` section/item entries) to wrap onto a second line below the sticky bar border and visually clip or overlap content. There is no overflow `"More"` menu measurement.
2. **Zero Keyboard Navigation / Missing ARIA:** `HorizontalHeadingItem` and `FlyoutSubmenuItem` rely solely on `onMouseEnter` / `onMouseLeave`. There are no `Enter` / `Space` / `ArrowLeft` / `ArrowRight` / `ArrowDown` / `Escape` keyboard handlers, no `aria-expanded` / `aria-haspopup` / `role="menu"` semantics, no viewport edge collision flipping for nested submenus, and no cleanup of `closeTimer` on unmount in `FlyoutSubmenuItem`.
3. **Badge Parity Omitted:** Unlike vertical `SidebarNavItem.tsx`, `HorizontalNav.tsx` omits `item.badge`.

### Defect E — Preview Asset Defects & Limited Enterprise Customization
1. **Duplicate / Incorrect Preview Asset:** `appearance-presets.ts:36` reuses `full-width.svg` for `'hidden'` instead of a dedicated slide-over drawer preview (`hidden.svg`).
2. **Legacy Brand Color in SVG:** `horizontal.svg:21` uses `#2E37A4` rather than Elovira's `#2563EB` primary palette.
3. **Missing Layout Customization Granularity:** Only `layoutMode`, `contentDensity`, and `borderRadius` exist; enterprise controls for sidebar width, compact rail width, mini hover-expand toggle, sticky header toggle, workspace max-width (`fullWidthWorkspace`), nav group behavior (`accordion` vs `multi` + remember open groups), nav item density, icon/badge visibility, and keyboard shortcut (`Alt+B` / `Cmd+Shift+B`) are absent.

---

## 3. Layout Behaviour & Responsive Breakpoint Matrix

### A. Current vs Target Desktop Behaviour (`>= lg` / `>= 1024px`)

| Layout Mode | Current Behaviour (Observed) | Target Enterprise Behaviour |
| --- | --- | --- |
| `default` (Expanded Sidebar) | Fixed left sidebar (`276px`), collapses via mobile/shared toggle into mini rail | Persistent expanded sidebar (`sidebarWidth`, default `276px`, configurable `240–320px`); optional temporary collapse toggle to rail without corrupting drawer state; independent scrollable nav with sticky header; workspace seamlessly sits beside sidebar. |
| `mini` (Collapsed Rail) | `70px` rail; hover causes viewport-wide layout shift (`70px <-> 276px`); child groups hidden & unreachable via click/keyboard | Compact icon rail (`compactSidebarWidth`, default `70px`, configurable `64–84px`); accessible click/keyboard/hover flyout popovers for nested submenus + accessible tooltips for leaf items; optional hover overlay expansion (`position: fixed` over workspace with zero layout shift — workspace margin stays `compactSidebarWidth`). |
| `hidden` (Hidden Drawer) | **Broken on desktop:** blank 276px margin when toggled; Sheet hidden with `lg:hidden`; trigger hides itself | **Zero permanent sidebar (`ml-0`)**; Header drawer trigger always visible across all viewports; clicking opens accessible focus-managed Slide-Over Drawer (`Sheet`) with backdrop blur, `Escape` / outside-click / navigation-select close, and focus restoration to the trigger button. |
| `full-width` (Full Width) | **Misimplemented:** removes desktop sidebar completely | **Maximizes main workspace width** (`data-full-width="true"`, edge-to-edge workspace padding and overrides `max-w-*` inner page caps via `.elovira-page-container` / `[data-full-width="true"]` rules) while preserving persistent navigation sidebar (and allowing user collapse to mini rail or hidden drawer cleanly). |
| `horizontal` (Horizontal Bar) | `h-11` wrapping top bar; hover-only menus; missing badges; overflows/clips wide admin nav | Single-row sticky desktop bar (`>= lg`) beneath Header with dynamic width measurement (`ResizeObserver`) collapsing overflowing items into an accessible `"More"` dropdown menu; full keyboard navigation (`Enter`, `Space`, `Arrows`, `Escape`), viewport-safe flyouts, badge parity, and IAM permission parity. |

### B. Responsive Breakpoint Matrix

| Viewport Breakpoint | `default` | `mini` | `hidden` | `full-width` | `horizontal` |
| --- | --- | --- | --- | --- | --- |
| Mobile (`< 768px`) | Slide-over Drawer (`Sheet`), `ml-0` | Slide-over Drawer (`Sheet`), `ml-0` | Slide-over Drawer (`Sheet`), `ml-0` | Slide-over Drawer (`Sheet`), `ml-0`, edge-to-edge workspace | Slide-over Drawer (`Sheet`), `ml-0` |
| Tablet (`768px–1023px`) | Slide-over Drawer (`Sheet`), `ml-0` | Slide-over Drawer (`Sheet`), `ml-0` | Slide-over Drawer (`Sheet`), `ml-0` | Slide-over Drawer (`Sheet`), `ml-0`, edge-to-edge workspace | Slide-over Drawer (`Sheet`), `ml-0` |
| Desktop (`>= 1024px`) | Persistent Sidebar (`sidebarWidth`) | Icon Rail (`compactSidebarWidth`) + Flyouts / Overlay Expand | Header Trigger + Desktop Slide-Over Drawer (`Sheet`), `ml-0` | Persistent Sidebar (collapsible to Rail) + Edge-to-Edge Workspace | Single-Row Overflow-Aware Top Bar (`HorizontalNav`) + Dropdowns |

---

## 4. Target Enterprise Layout Engine Architecture

```text
apps/web/src/
├── features/layout-engine/
│   ├── layout-config.ts         # Strong TypeScript schema, defaults, bounds clamping, normalization,
│   │                            # workspace container rules, and geometry/margin pure calculators
│   └── hooks/
│       └── useLayoutShortcuts.ts # Accessible keyboard shortcuts (Alt+B toggle sidebar/drawer)
├── store/
│   └── layout.ts                # Separated Persistent Preferences + Expanded Group Map + Ephemeral UI State
├── lib/
│   └── appearance-runtime.ts    # Pre-render CSS custom properties (--sidenav-width, --sidenav-width-sm,
│                                # --topbar-height, --page-gutter) & DOM data-* attribute sync
├── components/layout/
│   ├── AppLayout.tsx            # Centralized LayoutShell / LayoutRenderer coordinator
│   ├── Header.tsx               # Sticky/static enterprise topbar + clean drawer/collapse trigger
│   ├── Sidebar.tsx              # Desktop persistent/mini-overlay aside + universal accessible Drawer Sheet
│   ├── SidebarNavItem.tsx       # Vertical nav tree with persisted/accordion groups & Mini flyout popovers
│   ├── HorizontalNav.tsx        # Overflow-aware single-row desktop bar + keyboard-accessible dropdowns
│   └── WorkspaceContainer.tsx   # Adaptive workspace shell honoring full-width & content density tokens
└── assets/img/theme/
    ├── default.svg              # Updated Elovira palette (#2563EB)
    ├── mini.svg                 # Updated Elovira palette (#2563EB)
    ├── hidden.svg               # NEW: Slide-over drawer preview SVG
    ├── full-width.svg           # Updated: Persistent sidebar + edge-to-edge workspace SVG
    └── horizontal.svg           # Updated: Removed legacy #2E37A4, Elovira #2563EB palette
```

---

## 5. Phased Implementation & Verification Plan

1. **Phase 1 — Layout Configuration, Store Separation & Pre-Render Runtime:**
   - Create `features/layout-engine/layout-config.ts` with strong types, validation/fallback normalization (`normalizeLayoutPreferences`), pure geometry calculator (`resolveShellGeometry`), and bounds.
   - Refactor `store/layout.ts` separating persisted preferences (`layoutMode`, `sidebarWidth`, `compactSidebarWidth`, `miniHoverExpand`, `stickyHeader`, `fullWidthWorkspace`, `groupExpansionMode`, `rememberExpandedGroups`, `navDensity`, `showNavIcons`, `showNavBadges`, `expandedNavGroups`) from transient UI state (`drawerOpen`, `desktopSidebarCollapsed`, `sidebarHovered`).
   - Update `appearance-runtime.ts`, `useAppearanceRuntime.ts`, `index.html`, and `index.css`.
2. **Phase 2 — Fix All Five Layout Modes & Shell Components:**
   - Rebuild `AppLayout.tsx`, `Sidebar.tsx`, `SidebarNavItem.tsx` (with Radix/Popover accessible Mini flyouts & Tooltip labels, plus persisted group accordion/multi modes), `Header.tsx`, `HorizontalNav.tsx` (with `ResizeObserver` `"More"` overflow menu, full ARIA/keyboard navigation, badge support, clean timer disposal), and `WorkspaceContainer.tsx`.
   - Adapt hardcoded `max-w-*` page wrappers via `[data-full-width="true"] .elovira-form-container` or explicit class integration so `full-width` expands edge-to-edge seamlessly.
3. **Phase 3 — Preview Assets & Settings → Appearance Integration:**
   - Create `hidden.svg`, update `full-width.svg` and `horizontal.svg` (`#2563EB`), update `appearance-presets.ts` and `LayoutInterfaceSection.tsx` (Navigation & Workspace Behavior controls), and wire into `AppearanceSettingsView.tsx` (personal save/reset) cleanly.
4. **Phase 4 — Automated Tests & Full Verification Gate:**
   - Add `apps/web/src/components/layout/__tests__/layout-engine.test.tsx` + update `appearance-settings.test.tsx`.
   - Execute shared builds, `@elovira/design-tokens`, `@elovira/ui`, `@elovira/web` typecheck, lint, test, and production bundle verification after final edits.
