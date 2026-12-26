# Elovira Proprietary Animated Icon System — Audit, Design Language & Architecture

> **Jira Tracking:** [ELV-79](https://iamrao22.atlassian.net/browse/ELV-79)
> **Package Location:** `@elovira/ui` (`packages/ui/src/components/icons`)
> **Visual Inspiration:** Semi-flat animated healthcare vector style (original bespoke geometry inspired by — never copied, downloaded, or traced from — Flaticon Healthcare Animated icons)

---

## 1. Phase 1 — Audited Real Elovira Icon Inventory

All entries below map strictly to real modules, routes, navigation items, and dashboard views verified across:
- `apps/web/src/config/module-registry-core.ts` & `apps/web/src/config/module-registry.ts` (20 registered modules)
- `apps/web/src/config/navigation-sections-clinical.ts` & `apps/web/src/config/navigation-sections-admin.ts`
- `apps/web/src/features/dashboard-command/constants/dashboard-catalog.ts` (10 views, 22 widget links)
- `apps/web/src/routes/kiosk/index.tsx`, `apps/web/src/routes/queue-display/index.tsx`, and `apps/web/src/components/layout/Header.tsx`

### 1.1 Clinical Core (Batch 1 Priority Highlighted)

| Icon Key | Batch | Verified Codebase Modules / Menus / Routes | Contextual Hover Animation |
|---|---|---|---|
| `patients` | **Batch 1** | `registrations` module, `clinic_patients` (`Patients`), `nurse_patients` (`/clinic/patients`, `/nurse-patients`) | Intake badge lifts smoothly + heartbeat pulse node activates on chart badge |
| `doctors` | **Batch 1** | `clinic_practitioners` (`Doctors Directory`), `opd` module (`/clinic/doctors`, `/doctors-appointments`) | Stethoscope tubing sways subtly + chest-piece bell glint pulses |
| `appointments` | **Batch 1** | `scheduling` module, `clinic_appointments`, `doc_appts` (`/receptionist-appointments`, `/doctors-appointments`) | Clock hand sweeps cleanly + top calendar confirmation check draws via `stroke-dashoffset` |
| `encounters` | **Batch 1** | `clin_assess`, `clin_cds` (`/clinical/assessments`, `/clinical/insights`) | Live ECG waveform draws across clipboard chart + active clinical status indicator pulses |
| `prescriptions` | **Batch 1** | `doc_rx` (`My Prescriptions`), `/doctors-prescriptions` | Floating dual-tone capsule lifts cleanly above Rx pad + dosage lines draw sequentially |
| `medical_records` | **Batch 1** | `patient-docs` module, `documents_printing` (`/document-templates-settings`, `/export-history-settings`) | Stacked medical dossier pages fan upward sequentially + medical cross badge stabilizes |
| `masters` | **Batch 1** | `masters` module (`/masters`, 37 consolidated reference catalogs) | Three-tier enterprise data plates elevate in staggered rhythm + top governance node pulses |
| `vitals` | Batch 2 | `nurse_vitals` (`/nurse-heart-rate`, `/nurse-blood-pressure`, `/nurse-oxygen-level`) | Monitor trace draws + systolic wave beats gently |
| `telehealth` | Batch 2 | `telehealth` (`/online-consultations`) | Camera lens ring pulses + live signal arc draws |
| `health_checkup` | Batch 2 | `health-checkup` module, `clinic_packages`, `clin_camps`, `clin_diabetes` | Preventive shield crest expands + wellness leaf tilts |

### 1.2 Healthcare Operations

| Icon Key | Batch | Verified Codebase Modules / Menus / Routes | Contextual Hover Animation |
|---|---|---|---|
| `queue` | Batch 2 | `clinic_queue` (`/receptionist-queue-live`, `/nurse-queue-live`, `/queue-display`) | Token cards step forward in ordered queue sequence |
| `kiosk` | Batch 2 | `/kiosk` standalone patient check-in kiosk | Ticket strip emerges smoothly from kiosk terminal slot |
| `duty_roster` | Batch 2 | `duty-roster` module, `docs_sched`, `doc_schedule`, `cset_hrs` | Shift clock ticks & roster badge slides smoothly |
| `services` | Batch 2 | `ops_services` (`/clinic/services`) | Medical cross gear rotates smoothly + checklist tick draws |
| `branches` | Batch 2 | `ops_locations` (`/clinic/locations`, header branch scope) | Clinic map pin floats + roof cross subtly brightens |

### 1.3 Pharmacy & Diagnostics

| Icon Key | Batch | Verified Codebase Modules / Menus / Routes | Contextual Hover Animation |
|---|---|---|---|
| `pharmacy` | Batch 2 | `pharmacy` module, `pharm_meds`, `pharm_orders` (`/pharmacy/medicines`, `/pharmacist-orders`) | Mortar/bottle accent gently floats & capsule highlights |
| `inventory` | Batch 2 | `inventory` module, `pharm_stock`, `pharm_expiry`, `pharm_xfer` | Inventory cartons lift cleanly with stock-level bar sweep |
| `purchase` | Batch 2 | `purchase` module, `pharm_po`, `pharm_sup` | Procurement order card tilts & receipt tick draws |
| `lab` | Batch 2 | `laboratory` module, `lab_group` (`/clinical/lab-tests`, `/clinical/lab-reports`) | Flask liquid gently waves & microscope turret tilts subtly |
| `radiology` | Batch 2 | `radiology` module, `radiology_ris` (`/clinical/imaging-radiology`) | Diagnostic scan beam sweeps vertically across X-ray plate |

### 1.4 Finance & Assets

| Icon Key | Batch | Verified Codebase Modules / Menus / Routes | Contextual Hover Animation |
|---|---|---|---|
| `billing` | Batch 3 | `billing` module, `fin_invoices`, `inv_rec_pay` (`/invoices`) | Invoice summary lines draw + tax seal badge pops smoothly |
| `payments` | Batch 3 | `fin_payments`, `fset_bank` (`/finance-accounts/payments`) | Payment card slides cleanly + settled badge lights |
| `accounts` | Batch 3 | `accounts` module, `fin_txns`, `fin_income` (`/finance-accounts/transactions`, `/income`) | Upward ledger trend stroke draws + ledger bar rises |
| `expenses` | Batch 3 | `fin_expenses` (`/expenses`) | Receipt slips upward slightly + deduction needle nudges |
| `insurance_claims` | Batch 3 | `fin_claims` (`/insurance-claims`) | Coverage shield + claim approval stroke draws |
| `assets` | Batch 3 | `assets` module, `ops_assets` (`/clinic/assets`) | Biomedical monitor screen draws live telemetry bar |

### 1.5 Administration, Workforce & Platform

| Icon Key | Batch | Verified Codebase Modules / Menus / Routes | Contextual Hover Animation |
|---|---|---|---|
| `employees` | Batch 3 | `employee` module, `hrm_staff` (`/hrm/staffs`) | Foreground staff card elevates + team member badge offsets |
| `payroll` | Batch 3 | `hr-payroll` module, `hrm_att`, `hrm_leaves`, `hrm_pay` | Compensation badge tilts & status seal draws |
| `users` | Batch 3 | `iam_users` (`/users`) | Primary user crest lifts + access key ring shines |
| `roles` | Batch 3 | `iam_roles` (`/roles-and-permissions`) | Permission shield check draws + RBAC node illuminates |
| `security` | Batch 3 | `logs` module, `iam_security_group`, `iam_simulator` (`/security/overview`, `/security/ip-access-control`) | Radar shield sweep rotates + verified lock node pulses |
| `setup` | Batch 3 | `setup` module, `website_settings`, `clinic_settings`, `system_settings` | Twin precision gears counter-rotate cleanly |
| `appearance` | Batch 3 | `acc_appearance` (`/appearance-settings`) | Palette swatches fan smoothly around brush nib |
| `notifications` | Batch 3 | `acc_notif_center` (`/notifications`), `Header` bell trigger | Bell swings cleanly around crown pivot + clapper trails + badge pulses |
| `reports` | Batch 3 | `mis-reports` module, `reports_group` (`/appointment-report`, `/profit-and-loss`) | Bar columns stagger upward + trend stroke draws |
| `support` | Batch 3 | `support_group` (`/announcements`, `/tickets`) | Broadcast wave rings expand outward softly |
| `dashboard` | Batch 3 | `dash_overview` (`/`) | Active quadrant card lifts + metric pulse draws |

### 1.6 Masters Submenu Domain Icons (13 Bespoke Icons — Total 50 Icons)

Added alongside the unified `ELV-82` integration so every child item within all 7 Masters categories (`Geographic`, `Healthcare`, `Clinical`, `Medical Catalog`, `Laboratory`, `Financial`, `Services`) displays a unique domain-specific animated icon with zero repeated sibling icons:

| Icon Key | Category | Verified Masters Entries | Contextual Hover Animation |
|---|---|---|---|
| `globe` | Geographic | `countries` (`/masters/geographic/countries`) | Meridian arcs tilt & latitude band illuminates |
| `regions` | Geographic | `states`, `districts` (`/masters/geographic/*`) | Folded regional map crest lifts + pin pulses |
| `cities` | Geographic | `cities`, `pincodes` (`/masters/geographic/*`) | Skyline towers stagger upward + window lights activate |
| `specialties` | Healthcare | `specialties` (`/masters/healthcare/specialties`) | Ribbon star crest elevates + center seal shines |
| `qualifications` | Healthcare | `qualifications` (`/masters/healthcare/qualifications`) | Mortarboard cap lifts + tassel pendulums gently |
| `allergens` | Clinical | `allergens` (`/masters/clinical/allergens`) | Hazard warning shield pulses + alert emblem draws |
| `procedures` | Clinical | `procedures` (`/masters/clinical/procedures`) | Surgical scalpel blade sweeps smoothly |
| `blood_groups` | Clinical | `blood-groups` (`/masters/clinical/blood-groups`) | Blood droplet floats softly + positive cross highlights |
| `uoms` | Medical Catalog | `uoms` (`/masters/medical-catalog/uoms`) | Precision graduation tick marks draw + beaker fluid steadies |
| `routes` | Medical Catalog | `routes` (`/masters/medical-catalog/routes`) | Directional infusion pathway draws + waypoint pulses |
| `specimens` | Laboratory | `specimens` (`/masters/laboratory/specimens`) | Sealed test-tube cap tilts + sample meniscus waves |
| `taxes` | Financial | `tax-categories` (`/masters/financial/tax-categories`) | Ledger receipt lifts + percentage slash draws |
| `tags` | Services / Misc | `service-categories`, `cancellation-reasons` | Twin dual-tone catalog tags fan softly apart |

---

## 2. Elovira Original Icon Design Language

### 2.1 Geometric & Stroke Standards
- **Canonical Artboard:** `viewBox="0 0 32 32"` using an inner `28x28` safe drawing zone (`2px` bleed margin on every edge so hover lift/scale animations never clip inside the SVG viewport).
- **Primary Stroke Weight:** `1.75px` (`strokeWidth="1.75"`), `strokeLinecap="round"`, `strokeLinejoin="round"` for clean structural outlines; `1.4px` for subtle secondary details (rulers, pill seams, chart grid lines).
- **Layered Semi-Flat Structure (3 Visual Planes):**
  1. **Base Surface Layer:** Soft tinted geometric shape (`--elv-icon-surface` / `--elv-icon-surface-indigo`) providing immediate silhouette recognition even at `22–24px`.
  2. **Brand Focal Fill Layer:** Purposeful two-stop linear gradient in **Royal Blue (`#3b82f6` -> `#2563eb`)** paired with **Indigo (`#6366f1` -> `#4f46e5`)** or restrained clinical Teal (`#14b8a6` -> `#0d9488`). All `<linearGradient>` IDs are generated via React `useId()` so multiple concurrent instances never collide across light/dark surfaces or sidebar/drawer portals.
  3. **Precision Line & Motion Accent Layer:** Crisp outlined elements (`--elv-icon-ink`) and an animated focal element (ECG stroke draw, clock hand sweep, capsule lift, folder fan, stacked plate elevation).

### 2.2 Color Tokens & Theme Adaptation
CSS variables defined in `packages/ui/src/components/icons/icons.css` bind explicitly on both `:root, .light, [data-theme="light"], [data-bs-theme="light"]` and `.dark, [data-bs-theme="dark"], [data-theme="dark"]` so every icon stays high-contrast across app themes and nested containers:

| Token | Light Surface Value | Dark Surface Value | Role |
|---|---|---|---|
| `--elv-icon-blue-start` / `end` | `#3b82f6` → `#2563eb` | `#60a5fa` → `#2563eb` | Royal Blue primary fill gradient |
| `--elv-icon-indigo-start` / `end` | `#6366f1` → `#4f46e5` | `#818cf8` → `#4f46e5` | Indigo secondary fill gradient |
| `--elv-icon-teal-start` / `end` | `#14b8a6` → `#0d9488` | `#2dd4bf` → `#0d9488` | Supporting clinical badge/pulse gradient |
| `--elv-icon-ink` | `#1e3a8a` | `#bfdbfe` | Structural vector outlines (high-contrast on both surfaces) |
| `--elv-icon-stroke-blue/indigo/teal` | `#2563eb` / `#4f46e5` / `#0d9488` | `#60a5fa` / `#a5b4fc` / `#2dd4bf` | Crisp internal strokes over `--elv-icon-paper` cards |
| `--elv-icon-surface` / `surface-indigo` | `#dbeafe` / `#e0e7ff` | `#1e2d5c` / `#26235c` | Soft tinted card/backdrop surfaces |
| `--elv-icon-paper` | `#ffffff` | `#131c3d` | Card/coat/sheet fill surface (never used for glyphs over gradients) |
| `--elv-icon-cutout-border` | `#ffffff` | `#0c0d27` | Negative-space halo ring separating floating badges from cards |
| `--elv-icon-on-accent` | `#ffffff` | `#ffffff` | Glyphs & strokes drawn inside Royal Blue / Indigo / Teal fills |
| `--elv-icon-accent-glow` | `#99f6e4` | `#5eead4` | High-luminance indicator dot over Royal Blue fills |

### 2.3 Dimension Presets

| Preset (`sizeVariant`) | Pixel Size | Target Context |
|---|---|---|
| `sidebar` *(default)* | `24px` (`22–26px` range) | Sidebar navigation rows, mini rail, horizontal bar |
| `shortcut` | `36px` (`32–44px` range) | Dashboard quick-launch widgets & command cards |
| `module` | `48px` (`40–56px` range) | Header `ModulesDrawer` tiles & hub cards |

### 2.4 Motion & Accessibility Contract
1. **Static by Default:** With default `animationMode="hover"`, icons remain completely calm and still at rest inside navigation bars — avoiding visual fatigue.
2. **Contextual Playback Triggers:** Animations trigger ONLY via GPU-composited properties (`transform`, `opacity`, `stroke-dashoffset`) when:
   - the icon itself or a parent interactive container (`.group:hover`, `a:hover`, `button:hover`, `:focus-visible`, `[data-nav-item]:hover`) is hovered/focused/pressed (`:active`), OR
   - `active={true}` (`data-active="true"`) subtly emphasizes the active indicator node, OR
   - `animationMode="always"` is explicitly enabled (e.g., dev preview showcase).
3. **Reduced Motion Guarantee:** All keyframes and transitions halt immediately when `reducedMotion={true}`, OS `@media (prefers-reduced-motion: reduce)`, or `html[data-motion="reduced"]` is active.
4. **Screen-Reader Hygiene:** Decorative icons render `aria-hidden="true"` by default; passing `title="..."` promotes `role="img"` + `<title>` cleanly.

---

## 3. Shared Reusable Icon Architecture (`@elovira/ui/icons`)

```
packages/ui/src/components/icons/
├── index.ts                      # Public barrel export (via @elovira/ui and @elovira/ui/icons)
├── icons.css                     # Isolated Light/Dark SVG tokens + trigger + reduced-motion rules
├── icons-keyframes.css           # GPU-composited keyframes & part animation classes
├── icon-types.ts                 # Batch1/2/3/MasterDomain/EloviraIconKey (50 total)
├── icon-primitives.tsx           # EloviraSvgCanvas, useIconDefIds(), EloviraBrandDefs
├── icon-catalog.ts               # Complete 50-icon metadata catalog
├── icon-registry.tsx             # ELOVIRA_ANIMATED_ICON_REGISTRY + <AnimatedIcon name={...} />
├── batch1/                       # 7 core clinical & MDM icons
├── batch2/                       # 13 diagnostics, pharmacy, nursing & operations icons
├── batch3/                       # 17 finance, workforce, IAM governance & platform icons
├── masters/                      # 13 distinct Masters submenu domain icons
└── modules/                      # 29 bespoke module & nested submenu icons (79 total)
```

---

## 4. Phased Delivery & Jira Traceability

| Phase | Ticket | Scope | Status |
|---|---|---|---|
| **Phases 1–4** | **ELV-79** | Audit, Design Language, `@elovira/ui/icons` Primitives, **Batch 1 (7 Icons)** & Dev-Only `/__dev/icons` Preview Gallery | **Implemented & Verified** |
| **Phase 6A** | **ELV-80** | **Batch 2 (13 Icons):** `vitals`, `telehealth`, `health_checkup`, `queue`, `kiosk`, `duty_roster`, `services`, `branches`, `pharmacy`, `inventory`, `purchase`, `lab`, `radiology` | **Implemented & Verified** |
| **Phase 6B** | **ELV-81** | **Batch 3 (17 Icons):** Finance, Workforce/HRM, IAM/Security, Settings, Appearance, Notifications, Reports, Support & Dashboard Actions | **Implemented & Verified** |
| **Phase 5 & Modules** | **ELV-82 / ELV-83** | **Production Rollout (79 Icons Total):** Zero-duplicate animated SVG icons across all 20 modules, nested sidebar accordions, flyouts, `ModulesDrawer`, `MastersOverviewHub`, `MastersDrawer`, `Header`, `NotificationDropdown` & `dashboard-command` | **Implemented & Verified** |
