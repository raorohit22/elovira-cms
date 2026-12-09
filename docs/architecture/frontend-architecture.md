# Elovira Frontend Architecture & UI Audit

> Status: Complete & Verified
> Scope: `apps/web`, `packages/ui`, `packages/design-tokens`, and workspace tooling

## 1. Executive Summary

Elovira is built on a **pnpm workspace monorepo** (`pnpm@11.20.0`) with React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Radix UI primitives (`radix-ui`), `class-variance-authority`, Lucide icons, React Router 8, TanStack Query, Zustand, ECharts, and Vitest.

Prior to refactoring, all UI components (`29` shadcn components + `31` `data-table` files), ECharts visualizations (`40` files), and CSS design tokens lived inside `apps/web`, while `packages/ui` (`@elovira/ui`) held two unused seed files (`design-tokens.ts` and `ui.ts`, with zero consumers). That caused three separate `cn()` implementations, custom non-Radix portals (`Modal`), duplicate status pills, and an unmounted `next-themes` hook.

Elovira now enforces a clean three-tier architecture: `@elovira/design-tokens` -> `@elovira/ui` -> `@elovira/web`. All shared UI primitives, composed controls, `DataTable` grid engine, and `Charts` suite live inside `@elovira/ui`, and all 475 consumer files (`1,496` import statements) import directly from `@elovira/ui`.

## 2. Repository Architecture Snapshot

| Area | Current State | Ownership & Boundaries |
|---|---|---|
| **Workspace & Docker** | `pnpm-workspace.yaml` (`apps/*`, `packages/*`), `tsconfig.base.json` | `@elovira/web` consumes `@elovira/design-tokens` & `@elovira/ui`; `apps/web/Dockerfile` syncs `packages/design-tokens/package.json` |
| **`packages/design-tokens`** | Modular CSS (`colors`, `typography`, `spacing`, `radius`, `shadows`, `themes/light`, `themes/dark`) + typed `tokens.ts` | Zero UI/React dependencies; single source of truth for `@theme` and semantic tokens |
| **`packages/ui` (`@elovira/ui`)** | 29 primitives/composed UI modules + `StatusBadge` + `data-table` (31 files + 3 test suites) + `charts` (40 files + `charts.css` + 1 test suite) + 2 UI test suites | Canonical `cn()` (`clsx` + `tailwind-merge`), Radix `Modal`, Lucide pickers, `.dark` reactive `Toaster` |
| **`apps/web/src/index.css`** | Imports `@elovira/design-tokens/styles`, `@source "../../../packages/ui/src"`, `@elovira/ui/charts.css` + shell variables | Owns strictly app layout (`--sidenav-width`, `--topbar-height`, `[data-sidebar]`, `[data-topbar]`) & animations |
| **`apps/web/src/components/`** | Contains ONLY `common/` (9 files), `layout/` (5 files), and `dashboard/` (11 widgets) | Legacy `components/ui/` and `components/charts/` removed completely |
| **Testing & Linting** | `@elovira/ui` (`vitest`: 6 suites, `64/64` tests); `@elovira/web` (`vitest`: `common.test.tsx`); ESLint v10 flat config (`eslint.config.js`) | Boundary rules forbid `"cn"`, `"next-themes"`, `@/components/ui/*`, `@/components/charts*`, and deep package source imports |

## 3. Target Monorepo Architecture

```text
packages/
├── design-tokens/             # @elovira/design-tokens (Layer 0: Single source of truth)
│   └── src/
│       ├── colors.css         # Primitive palette & semantic color mapping
│       ├── typography.css     # Font family & scale tokens
│       ├── spacing.css        # Scale & layout density tokens
│       ├── radius.css         # Border radius scale
│       ├── shadows.css        # Elevation shadows
│       ├── themes/
│       │   ├── light.css      # Light theme overrides & subtle status surfaces
│       │   └── dark.css       # Dark theme overrides & [data-color] brand accents
│       ├── index.css          # Canonical @theme + theme bundle (@elovira/design-tokens/styles)
│       ├── tokens.ts          # Typed TS token constants (spacing, statusTone, resolveStatusTone)
│       └── index.ts
│
├── ui/                        # @elovira/ui (Layer 1: Generic reusable React UI library)
│   └── src/
│       ├── utils/             # Canonical cn() via clsx + tailwind-merge, formatTimestamp
│       ├── components/        # Domain-free UI components, DataTable, & ECharts suite
│       │   ├── accordion/ ... ├── tooltip/ (29 UI primitives & composed controls + status-badge + modal)
│       │   ├── data-table/    # Custom DataTable & gp-grid spreadsheet engine
│       │   └── charts/        # ECharts visualization suite + charts.css (@elovira/ui & @elovira/ui/charts.css)
│       └── index.ts           # Explicit public barrel exports
│
└── ... (config, contracts, shared-types, tooling)

apps/
└── web/                       # @elovira/web (Layer 2: Clinical application)
    └── src/
        ├── index.css          # Imports @elovira/design-tokens/styles, @elovira/ui/charts.css + shell CSS
        ├── lib/utils.ts       # Compatibility re-export of @elovira/ui cn()
        ├── components/        # Exclusively app/domain UI (zero ui/ or charts/ folders)
        │   ├── common/        # App chrome & shared patterns (PageHeader, DeleteConfirmModal, ProtectedRoute, AvatarGroup)
        │   ├── layout/        # App shell (AppLayout, Header, Sidebar, HorizontalNav, ThemeCustomizer)
        │   └── dashboard/     # Clinical dashboard domain widgets
        └── features/          # Feature-grouped clinical domains (clinical, patients, doctors, billing, portals)
```

## 4. Layer Responsibilities

1. **`@elovira/design-tokens`**: Owns all cross-app visual foundations (primitive colors, semantic tokens, light/dark themes, brand overrides, spacing, radius, shadows, typography, semantic status tones). Zero dependency on React or UI packages.
2. **`@elovira/ui`**: Owns accessible, domain-free React primitives, composed UI controls, `DataTable` grid engine, and ECharts visualization suite. Consumes `@elovira/design-tokens`, `radix-ui`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `dayjs`, `echarts`, `date-fns`, `react-day-picker`, `embla-carousel-react`, and `sonner`. Never imports `apps/web` stores, React Router, TanStack Query, or API clients.
3. **`@elovira/web`**: Owns shell layout, navigation, RBAC route guards, React Router configuration (`@/router`), API hooks (`src/lib/hooks/*`), app common patterns, and all clinical domain components.

## 5. Risk Mitigations Verified

| Risk | Mitigation |
|---|---|
| Docker `--frozen-lockfile` / `COPY packages/...` breaks on new workspace package | Added `packages/design-tokens/package.json` copy to `apps/web/Dockerfile` and synced `pnpm-lock.yaml` |
| Tailwind v4 `@source` misses utility classes inside `packages/ui` | Added `@source "../../../packages/ui/src";` in `apps/web/src/index.css` |
| Migrating `Modal` (`89` callers) to Radix `Dialog` breaks z-index or focus handling | Preserved `ModalProps` (`isOpen`, `onClose`, `title`, `showCloseIcon`, class slots) with Radix focus trap and screen-reader fallback title |
| Duplicate `Table` export name between primitive `<table>` and `DataTable` types | Kept `Table` as the React table primitive in `@elovira/ui`, exported `GridTable` in the main barrel, and kept `type Table` on `@elovira/ui/data-table` |
