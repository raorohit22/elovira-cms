# Package Boundaries & Dependency Rules

## 1. Directed Dependency Graph

Strict acyclic dependency flow is enforced across all frontend layers:

```text
@elovira/design-tokens   (Zero runtime deps: pure CSS custom properties + TS constants)
         │
         ▼
@elovira/ui              (Generic React primitives + Radix UI + Lucide + CVA + tw-merge)
         │
         ▼
@elovira/web             (Layouts, Router, API Hooks, Zustand Stores, Clinical Features, Charts, DataTable)
```

## 2. Boundary Rules

1. **`@elovira/design-tokens` MUST NOT depend on UI packages or app code.** No React imports, no Tailwind utilities tied to components, no clinic domain vocabulary.
2. **`@elovira/ui` MUST NOT depend on `@elovira/web` or any domain backend/store package.**
   - Forbidden inside `packages/ui`: `@/*`, `apps/web/*`, `@elovira/contracts`, `react-router`, `@tanstack/*`, `zustand`, `echarts-for-react`.
   - Shared UI accepts generic callbacks, slots (`children`, `asChild`), and serializable props only.
3. **`@elovira/web` consumes ONLY public entrypoints.**
   - Import shared UI primitives, `DataTable`, and charts directly from `@elovira/ui` (or `@elovira/ui/data-table`, `@elovira/ui/charts` when targeting a subsystem).
   - Import stylesheet tokens from `@elovira/design-tokens/styles` and `@elovira/ui/charts.css`.
   - Deep imports into internal package source files (e.g., `@elovira/ui/src/...`, `../../packages/ui/src/...`) and legacy local paths (`@/components/ui/*`, `@/components/charts*`) are forbidden by ESLint.
4. **External `cn` package banned.** All class merging flows through `cn()` exported by `@elovira/ui` (which wraps `clsx` + `tailwind-merge`). Direct `import { cn } from "cn"` is prohibited.
5. **Legacy Local UI/Charts Folders Removed.** `apps/web/src/components/ui/` and `apps/web/src/components/charts/` no longer exist; `apps/web/src/components/` holds strictly `common/`, `layout/`, and `dashboard/`.

## 3. Package Export Contracts

### `@elovira/design-tokens` (`packages/design-tokens/package.json`)
- `"."`: Typed TS constants (`spacing`, `radius`, `statusTone`, `statusVariantByLabel`)
- `"./styles"`: Compiled/bundled `@theme` + light/dark/brand CSS entrypoint (`./src/index.css`)
- `"./colors.css"`, `"./typography.css"`, `"./spacing.css"`, `"./radius.css"`, `"./shadows.css"`, `"./themes/light.css"`, `"./themes/dark.css"`: Granular opt-in stylesheets

### `@elovira/ui` (`packages/ui/package.json`)
- `"."`: Main barrel exporting `cn`, `formatTimestamp`, and all shared primitive/composed components + prop/variant types
- `"./styles"`: Optional convenience passthrough if a consumer wants base UI CSS tokens

## 4. Tooling & ESLint Enforcement

Boundary rules are enforced statically via:
1. **`apps/web/eslint.config.js`**: `no-restricted-imports` forbids:
   - `"cn"` (npm package lacking `tailwind-merge`)
   - `"next-themes"` (incompatible with Elovira `useLayoutStore` `.dark` toggling)
   - Relative/deep imports crossing into `packages/*/src/*` (`../../packages/*`, `@elovira/ui/src/*`, `@elovira/design-tokens/src/*`)
2. **`packages/ui/eslint.config.js` & `packages/ui/tsconfig.json`**: Scopes `packages/ui` TypeScript compilation without `@/*` app alias resolution—any accidental app import fails `tsc --noEmit` immediately.
3. **Workspace Validation (`pnpm -r typecheck` & `pnpm --filter @elovira/ui test`)**: Prevents circular dependencies or hidden app coupling from reaching main.
