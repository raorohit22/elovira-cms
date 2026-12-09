# Component Development Standards

## 1. Where Should a New Component Live?

Use this decision tree before creating any component file:

```text
Is it domain-agnostic (could work identically in an e-commerce, billing, or SaaS admin app)?
 ├── YES ──► Does it depend on React Router, Zustand stores, or heavy data-viz?
 │            ├── YES ──► apps/web/src/components/common/ (App-specific shared component)
 │            └── NO  ──► packages/ui/src/components/<name>/ (@elovira/ui shared library)
 └── NO (Mentions Patient, Doctor, Encounter, Invoice, Appointment, Vitals, Pharmacy...)
          ├── Used across 2+ portals/features? ──► apps/web/src/components/common/ or domain panel
          └── Belongs to 1 clinical workflow?  ──► apps/web/src/features/<feature>/components/
```

## 2. Authoring Rules for `@elovira/ui` Components

1. **One folder per component:** `packages/ui/src/components/<kebab-name>/<kebab-name>.tsx` plus explicit re-export in `packages/ui/src/index.ts`.
2. **Never import app code:** Zero imports from `@/*`, `@tanstack/*`, `zustand`, `apps/web`, or API contracts.
3. **Class merging:** Always use `cn` from `../../utils/cn`. Never install or import the external `"cn"` npm package.
4. **Icons:** Always use `lucide-react`. Never emit raw `<i className="ti ...">` font icons.
5. **Accessibility by default:**
   - Interactive overlays (dialogs, modals, dropdowns, popovers, tooltips, selects, sheets, accordions, tabs, switches, checkboxes) MUST build on `radix-ui` primitives.
   - Maintain keyboard navigation, `aria-*` semantics, focus rings (`focus-visible:ring-ring/50 focus-visible:ring-[3px]`), and screen reader labels (`<span className="sr-only">Close</span>`).
6. **File & Function discipline:** Keep component files concise (under 300 lines), split helpers cleanly, avoid `any`, and document non-obvious architectural behavior.

## 3. Authoring Rules for Application Components (`apps/web`)

1. **Consume shared UI first:** Import primitives (`Button`, `Badge`, `StatusBadge`, `Modal`, `Dialog`, `Input`, `Card`, `Avatar`), `DataTable`, and `Charts` directly from `@elovira/ui`. Never create files under `apps/web/src/components/ui/` or `charts/`.
2. **Separate presentation from data fetching:** Feature views/hooks own API queries (`@/lib/hooks/*`); UI components take typed props and callbacks.
3. **No inline duplicate helpers:** If two feature tables need a status badge, map domain statuses onto `@elovira/ui`'s `StatusBadge` rather than writing a private local pill function.

## 4. Required Testing for `@elovira/ui`

Every new or modified component in `@elovira/ui` must include unit checks covering:
- Deterministic variant/class resolution and custom `className` override merging (`cn`).
- Semantic state attributes (`data-slot`, `data-variant`, `disabled`, `aria-invalid`, `role`).
- SSR / HTML output structure and accessible labeling.
- Dark mode / token compatibility (no hardcoded white/slate overrides where semantic tokens belong).
