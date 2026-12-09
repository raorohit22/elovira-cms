# Design System Architecture (`@elovira/design-tokens`)

## 1. Design Goals

- Establish **one single source of truth** for visual tokens across CSS (Tailwind CSS v4) and TypeScript (`spacing`, `statusTone`).
- Preserve Elovira's existing visual identity (`#2e37a4` indigo-blue primary brand, `#00d3c7` teal secondary brand, Geist Sans typography, multi-accent theme customizer, light/dark modes).
- Decouple generic visual foundations from application-specific shell variables (`--sidebar-bg`, `--topbar-bg`, `--chart-*`).

## 2. Five-Layer Token Pipeline

```text
Layer A: Primitives (@elovira/design-tokens)
   Colors (#2e37a4, gray-100..900), Typography (Geist), Radius, Spacing, Shadows
         │
         ▼
Layer B: Semantic Roles (@elovira/design-tokens)
   --color-primary, --color-background, --color-card, --color-border,
   --color-success/-subtle, --color-warning/-subtle, --color-danger/-subtle, --color-info/-subtle
         │
         ▼
Layer C: Dynamic Modes & Brand Variants (@elovira/design-tokens)
   themes/light.css, themes/dark.css (.dark / [data-bs-theme="dark"]), [data-color="..."]
         │
         ▼
Layer D: Shared UI Consumption (@elovira/ui)
   Semantic Tailwind tokens (bg-card, text-foreground, border-input, bg-destructive, focus-visible:ring-ring)
         │
         ▼
Layer E: Application Chrome & Charts (apps/web/src/index.css + charts.css)
   Shell dims (--sidenav-width, --topbar-height), [data-sidebar], [data-topbar], --chart-*
```

## 3. Package Layout (`packages/design-tokens`)

| File | Responsibility |
|---|---|
| `src/colors.css` | Core brand & status primitive hex colors (`--color-primary-base`, `--color-gray-100..900`) and semantic aliases (`--color-primary`, `--color-success`, `--color-danger`, etc.) |
| `src/typography.css` | Font stack (`--font-sans: "Geist", sans-serif`) and responsive typography scale (`--text-xs` through `--text-3xl`) |
| `src/spacing.css` | Base spacing constants and consistent container gutter primitives |
| `src/radius.css` | Primitive radii (`--radius-xs` .. `--radius-xl`) and shadcn default `--radius` |
| `src/shadows.css` | Reusable semantic shadow tokens (`--shadow-card`, `--shadow-popover`, `--shadow-modal`) |
| `src/themes/light.css` | Default light mode surface/text/border/status subtle tokens (`:root`) |
| `src/themes/dark.css` | Dark mode overrides (`@custom-variant dark`, `.dark`, `[data-bs-theme="dark"]`) + `[data-color]` dynamic accent overrides |
| `src/index.css` | Single CSS entrypoint importing primitives, Tailwind v4 `@theme` declarations, light defaults, and dark/brand overrides |
| `src/tokens.ts` | Typed TypeScript exports (`spacing`, `radius`, `statusTone`) used by `@elovira/ui` and `apps/web` without duplicating raw color logic |

## 4. Tailwind CSS v4 Integration

Elovira uses Tailwind CSS v4 via `@tailwindcss/vite`. In Tailwind v4, `@theme` directives inside imported CSS sheets register design tokens directly as utility classes (`bg-primary`, `text-card-foreground`, `rounded-md`, `border-input`, `text-success`).

Because `@elovira/ui` components reside in `packages/ui/src` (outside `apps/web/src`), `apps/web/src/index.css` explicitly registers:

```css
@import "tailwindcss";
@import "@elovira/design-tokens/styles";
@source "../../../packages/ui/src";
```

This guarantees that Tailwind CSS v4 compiles every utility referenced inside `@elovira/ui` without shipping duplicate CSS rules.

## 5. Application Shell Isolation

Tokens strictly scoped to the clinic application chrome stay in `apps/web/src/index.css`:
- Sidebar dimensions (`--sidenav-width`, `--sidenav-width-sm`) and theme attribute selectors (`[data-sidebar="sidebar3"]`, `[data-sidebar^="gradientsidebar"]`)
- Topbar height (`--topbar-height`) and attribute selectors (`[data-topbar="topbar2"]`, `[data-topbar^="gradienttopbar"]`)
- Scrollbar utilities (`.custom-scrollbar`) and modal keyframe transitions (`.animate-modal-slide`, `.animate-dialog-overlay`)
- Chart color tokens (`packages/ui/src/components/charts/charts.css`, imported at `@elovira/ui/charts.css`) resolved dynamically at runtime via `resolveChartTokens()`
