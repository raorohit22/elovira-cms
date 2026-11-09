# Frontend Reference Architecture Overview (`react-preclinic`)

**Document ID:** AUD-FE-001  
**Target Repository:** `C:\Users\Administrator\Downloads\preclinic theme\react-preclinic`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

`react-preclinic` serves as a comprehensive visual and layout template for healthcare administration, clinic management, and hospital operations. Built with modern web tooling (React 19, Vite 8, Tailwind CSS v4), it provides responsive dashboard layouts, rich styling tokens, and an advanced Apache ECharts data visualization subsystem. 

However, structurally, it is a client-side presentation prototype. There is no live backend API communication, no centralized data synchronization layer, and all data grids, stats cards, and rosters consume hardcoded static JSON arrays.

---

## 2. Technology Stack & Build Pipeline

| Layer | Technology | Version | Purpose in Reference |
| :--- | :--- | :--- | :--- |
| **Runtime & UI** | React | `19.2.8` | Client view layer rendering concurrent components |
| **Language** | TypeScript | `~6.0.2` | Static typing with strict null checks (`tsconfig.app.json`) |
| **Bundler & Dev Server** | Vite | `8.3.0` | Ultra-fast ESM compilation with `@tailwindcss/vite` |
| **CSS Framework** | Tailwind CSS | `4.3.3` | Modern `@theme` CSS variable tokens without JS config |
| **Component Primitives** | Radix UI | `1.7.0` | Accessible unstyled primitives (Dialog, Dropdown, Tabs) |
| **Design Variants** | CVA & clsx | `0.7.1` / `2.1.1` | Type-safe styling variants (`class-variance-authority`) |
| **Icons** | Lucide React | `1.52.0` | SVG healthcare & administrative icon set |
| **Data Visualization** | Apache ECharts | `6.1.0` | Canvas/SVG charting engine with custom CSS token ramps |
| **Calendar Engine** | FullCalendar | `6.1.21` | Day, week, month, and resource scheduling grids |
| **Client State** | Zustand | `5.0.15` | Layout, theme mode, and sidebar UI state (`layout.ts`) |

### Build & Compilation Analysis (`vite.config.ts`)
```typescript
// Path resolution and plugin pipeline verified from reference
export default defineConfig({
  plugins: [
    tanstackRouter(),
    react(),
    tailwindcss()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```
* **Strict TypeScript Configuration (`tsconfig.app.json`):**
  * Target: `es2023`, Module: `esnext`, Module Resolution: `bundler`.
  * Flags: `strict: true`, `strictNullChecks: true`, `noUnusedLocals: true`, `noUnusedParameters: true`.
  * Path Alias: `@/*` resolves directly to `./src/*`.

---

## 3. Application Layout & Shell Architecture

The persistent application frame is orchestrated by `AppLayout` (`src/components/layout/AppLayout.tsx`).

```
┌────────────────────────────────────────────────────────────────────────┐
│                                 HEADER                                 │
│  [Logo / Toggle]   [Global Search]             [Notifications] [User] │
├───────────────┬────────────────────────────────────────────────────────┤
│               │                                                        │
│               │                   <Outlet /> VIEWPORT                  │
│    SIDEBAR    │  - Page Header (Breadcrumbs, Actions)                  │
│   (Collapsible│  - Metric Cards & KPI Sparklines                       │
│    Mini/Full  │  - Interactive ECharts Grid (Weekly Appointments)      │
│    Drawer)    │  - Roster Tables (Patients, Encounters, Invoices)       │
│               │                                                        │
└───────────────┴────────────────────────────────────────────────────────┘
```

### Layout Modes Supported by `useLayoutStore`:
1. **Default (Expanded):** Fixed left navigation rail (`var(--sidenav-width): 260px`).
2. **Mini (Icon Compact):** Collapsed rail (`var(--sidenav-width-sm): 80px`), expanding on cursor hover.
3. **Hidden / Drawer:** Sidebar offloaded to slide-over sheet for mobile / compact screens.
4. **Horizontal:** Top navigation bar with multi-level dropdown menus.
5. **Dark Mode Integration:** Dynamically toggles class `.dark` on `document.documentElement` and synchronizes dataset attributes (`data-sidebar`, `data-topbar`, `data-theme`).

---

## 4. Key Architectural Observations

1. **Routing Strategy:** The reference heavily couples layout mounting to `@tanstack/react-router` via `routeTree.gen.ts`. As mandated by the engineering directive, this will be migrated to `react-router-dom` using `createBrowserRouter` or nested JSX `<Route>` elements.
2. **Data Visualization (`src/components/charts`):** A significant asset in this reference is the comprehensive ECharts component library ported from `frappe-ui`. It includes `AreaChart`, `BarChart`, `LineChart`, `DonutChart`, `FunnelChart`, `HeatmapChart`, and `CalendarHeatmapChart`, paired with `charts.css` for synchronized light/dark theme tokens. This library is enterprise-ready and will be retained.
3. **Mock State vs Backend Parity:** The existing screens render mock objects with schemas that do not match the backend's PostgreSQL database tables (`cln_*` and `his_*`). The frontend UI/UX presentation must be refactored to consume schemas established by the backend database architecture.
