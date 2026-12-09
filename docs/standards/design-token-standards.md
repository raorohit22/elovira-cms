# Design Token Standards

## 1. Single Source of Truth

All foundational visual tokens reside in **`packages/design-tokens` (`@elovira/design-tokens`)**.
Applications MUST NOT redefine primitive palettes, surface variables, or brand color overrides locally.

## 2. Semantic Token Hierarchy

Always reach for **semantic tokens** before primitive hex/scale classes:

| Intent | Use Semantic Class / Token | Avoid |
|---|---|---|
| Page background | `bg-background text-foreground` | `bg-white dark:bg-slate-950 text-slate-900` |
| Card / panel / modal | `bg-card text-card-foreground border-border` | `bg-white dark:bg-slate-900 border-slate-200` |
| Popover / dropdown | `bg-popover text-popover-foreground border-border` | Hardcoded slate backgrounds |
| Muted text / caption | `text-muted-foreground` | `text-slate-500 dark:text-slate-400` |
| Subtle surface fill | `bg-muted` | `bg-slate-100 dark:bg-slate-800` |
| Primary action | `bg-primary text-primary-foreground hover:bg-primary/90` | Hardcoded `#2e37a4` |
| Destructive action | `bg-destructive text-destructive-foreground` | `bg-rose-600 text-white` |
| Status: Success | `text-success bg-success-subtle border-success/25` | `text-[#10b981] bg-emerald-50` |
| Status: Warning | `text-warning bg-warning-subtle border-warning/25` | `text-amber-600 bg-amber-50` |
| Status: Danger | `text-danger bg-danger-subtle border-danger/25` | `text-[#ef4444] bg-rose-50` |
| Status: Info | `text-info bg-info-subtle border-info/25` | `text-sky-600 bg-sky-50` |
| Form border / ring | `border-input focus-visible:border-ring focus-visible:ring-ring/50` | `border-slate-200` |

## 3. Light Mode, Dark Mode & Multi-Brand Support

- Light defaults live in `packages/design-tokens/src/themes/light.css`.
- Dark mode overrides activate via `@custom-variant dark` matching `.dark` or `[data-bs-theme="dark"]` (`packages/design-tokens/src/themes/dark.css`).
- Brand accent switches use `[data-color="secondary|orange|teal|purple|indigo|info"]` overriding `--color-primary`, `--color-primary-hover`, and `--color-primary-transparent`.
- Every component MUST work cleanly under **both light and dark themes** and **all brand accents** without manual hex checks.

## 4. Chart & Visualization Tokens

Charts (Apache ECharts) run inside `<svg>` / `<canvas>` and read CSS variables via `resolveChartTokens()` in `apps/web/src/components/charts/tokens.ts`. Never embed static light-only hex arrays when semantic tokens (`--chart-categorical-*`, `--color-primary`, `--color-success`, `--color-danger`, `--color-muted-foreground`) can be read dynamically.

## 5. TypeScript Token Consumption

Use `@elovira/design-tokens` typed exports (`spacing`, `radius`, `statusTone`, `resolveStatusTone`) when programmatic CSS values, status mappings, or chart token defaults are required.
