# Frontend Design System & Styling Audit (`react-preclinic`)

**Document ID:** AUD-FE-004  
**Target Repository:** `C:\Users\Administrator\Downloads\preclinic theme\react-preclinic`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

The design system in `react-preclinic` is implemented using **Tailwind CSS v4** via the `@theme` directive in `src/index.css`, paired with `components.json` (shadcn/ui New York style). It provides a cohesive, clinical aesthetic with custom properties for color ramps, typography scales, border radii, and dark mode theming.

Per engineering instructions:
> **"USE SAME UI UX FROM FRONTEND, CSS AND TAILWIND, WILL CHANGE ACCORDINGLY. AND UI UX WILL BE CHANGE ACCORDING TO BACKEND SCHEMA DESIGN."**

We will retain this styling architecture, design tokens, and CSS variables, standardizing them across `@elovira/ui` and `apps/web`.

---

## 2. Design Token Architecture (`src/index.css`)

The design system uses a strict two-layer token hierarchy:

### Layer A: Primitive Tokens (Raw Palettes & Scales)
* **Font Family:** `var(--font-sans): "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
* **Type Scale:**
  * `--text-xs: 0.75rem` (12px)
  * `--text-sm: 0.875rem` (14px)
  * `--text-base: 1.0rem` (16px)
  * `--text-lg: 1.125rem` (18px)
  * `--text-xl: 1.25rem` (20px)
  * `--text-2xl: 1.5rem` (24px)
  * `--text-3xl: 1.875rem` (30px)
* **Core Brand Palettes:**
  * Primary (Healthcare Indigo): `--color-primary-base: #2e37a4`, `--color-primary-hover-base: #3c449c`, `--color-primary-alpha: #ecedf7`
  * Secondary (Clinical Cyan): `--color-secondary-base: #00d3c7`, `--color-secondary-hover-base: #17c2b9`, `--color-secondary-alpha: #e8fbfa`
* **Status Colors:**
  * Success (Positive/Confirmed): `--color-success-base: #27ae60`
  * Warning (Pending/Triage): `--color-warning-base: #e2b93b`
  * Danger / Destructive (Critical/Cancelled): `--color-danger-base: #ef1e1e`
  * Info (Notices/Updates): `--color-info-base: #2f80ed`
* **Neutral Grayscale Ramp:**
  * `--color-gray-100: #ced1d7` to `--color-gray-900: #0a1b39`
* **Border Radii Primitives:**
  * `--radius-xs: 0.125rem` (2px), `--radius-sm: 0.25rem` (4px), `--radius-md: 0.5rem` (8px), `--radius-lg: 0.75rem` (12px), `--radius-xl: 1rem` (16px)

### Layer B: Semantic Tokens (Light & Dark Theme Variables)
```css
:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: #2e37a4;
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);
  --card-foreground: oklch(0.985 0 0);
  --popover: oklch(0.205 0 0);
  --popover-foreground: oklch(0.985 0 0);
  --primary: #3c449c;
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.269 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --border: oklch(0.269 0 0);
  --input: oklch(0.269 0 0);
}
```

---

## 3. Layout Dimensions & Responsive Breakpoints

* **Bootstrap-Compatible Breakpoints:**
  * `sm`: 576px
  * `md`: 768px (Tablet portrait / compact sidebar)
  * `lg`: 992px (Desktop standard / expanded sidebar)
  * `xl`: 1200px
  * `2xl`: 1400px (High-resolution clinical displays)
* **Shell Dimensions:**
  * `--sidenav-width: 260px` (Expanded navigation)
  * `--sidenav-width-sm: 80px` (Compact icon rail)
  * `--header-height: 64px` (Top application bar)

---

## 4. Theme Customizer Architecture (`ThemeCustomizer.tsx`)

The application supports live runtime customization of:
1. **Sidebar Color Modes:** Light, Dark, Gradient Indigo, Primary.
2. **Topbar Color Modes:** White, Light Gray, Primary Brand, Dark.
3. **Primary Accent Schemes:** Indigo (`#2e37a4`), Emerald (`#27ae60`), Sapphire (`#2f80ed`), Ruby (`#ef1e1e`), Amber (`#e2b93b`).
4. **Layout Modes:** Default, Mini (Compact), Horizontal, Hidden.

These settings are stored in local storage and managed by `useLayoutStore` (`src/store/layout.ts`), which dynamically injects data attributes onto the root DOM:
```html
<div 
  data-layout="default" 
  data-sidebar="dark" 
  data-topbar="light" 
  data-color="indigo" 
  class="min-h-screen bg-background"
>
```

---

## 5. Elovira Standardization Roadmap

1. **Retain Visual Assets & CSS Variables:** Move `src/index.css`, `src/assets/css/calendar.css`, and `src/components/charts/charts.css` into `@elovira/ui/styles`.
2. **Standardize Component Props:** Maintain exact Tailwind utility conventions (`className={cn("...", className)}`).
3. **Responsive Grid Enforcement:** Standardize all dashboard views on an 8-point spatial grid using Tailwind spacing (`gap-4`, `p-6`, `space-y-6`).
