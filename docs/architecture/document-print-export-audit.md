# Elovira — Enterprise Document, Print & Export Engine Audit (Phase 0)

**Product Context:** Elovira is an on-premises / vendor-hosted **Clinic Management Software (CMS)** product (no SaaS subscription billing).
**Audit Scope:** Complete static and architectural inspection across `apps/api`, `apps/web`, `packages/ui`, `packages/design-tokens`, `packages/contracts`, `packages/shared-types`, database migrations (`001`–`100`), seeders, and Docker build configuration (`apps/api/Dockerfile`).

---

## 1. Current Implementation Inventory

### 1.1 Monorepo & Package Topology
- **Package Manager / Build:** `pnpm@11.20.0`, `node >= 20`, workspaces `apps/*` and `packages/*` (`pnpm-workspace.yaml`, `package.json`).
- **Backend (`apps/api`):** NestJS modular monolith backed by PostgreSQL 17 with Row-Level Security (`app.current_tenant_id`), Redis 7 (`ioredis@^5.4.1`), multi-stage Docker runtime built on `node:24-alpine` (`apps/api/Dockerfile`).
- **Frontend (`apps/web`):** React `^19.2.8`, React Router `^8.5.3`, TanStack Query `^5.104.1`, Zustand `^5.0.15`, `@elovira/ui`, `@elovira/design-tokens`, `lucide-react`, `echarts`, `sonner`, `zod`, `react-hook-form`.
- **Shared Packages:**
  - `packages/ui` (`@elovira/ui`): 32+ Radix/shadcn-patterned UI primitives, `DataTable` (`grid-export.ts`, `data-table-toolbar.tsx`), ECharts wrappers (`./charts`), `Modal`, `Sheet`, `Tabs`, `Select`, `RadioGroup`, `Switch`, `FormField`, `Skeleton`, `Spinner`, `EmptyState`, `ConfirmDialog`.
  - `packages/design-tokens` (`@elovira/design-tokens`): Tailwind v4 CSS tokens and Glass/Light/Dark themes.
  - `packages/contracts` (`@elovira/contracts`): Cross-boundary API contracts (`auth`, `tenant`, `health`, `pagination`, `clinic`, `unified-dashboard`).

### 1.2 Backend Document, PDF, Excel, CSV, Reporting & Support Modules

| Area | Existing Files & Symbols | Current Behavior | Critical Gaps |
|---|---|---|---|
| **Core Documents** | `apps/api/src/modules/documents/` (`DocumentsController`, `DocumentsService`, `LedgerController`, `LedgerService`) | `POST /documents/templates`, `GET /documents/templates`, `POST /documents/templates/:code/render`. Persists insert-only into `document_templates`; reads strictly from in-memory `Map` (`this.templates`). Regex replaces flat `{{key}}` and `{{#each key}}...{{/each}}`. | `listTemplates` & `renderDocument` never hydrate from PostgreSQL; `ON CONFLICT (id)` mismatches `uq_doc_templates_code UNIQUE (tenant_id, code)` causing silent swallowed errors; no XSS HTML escaping; no conditional `{{#if}}`, nested dot-paths, formatters, partials, versioning, or PDF output; no branding/paper/localization awareness. |
| **Clinic Documents** | `apps/api/src/apps/clinic/modules/documents/` (`DocumentsController`, `DocumentsService`) | Handles encrypted file attachments (`cln_documents`, `FileStorageService`, `assertPatientDocumentAccess` IDOR check). Hardcodes `CLINICAL_RX`, `CLINICAL_LAB_REPORT`, `CLINICAL_INVOICE` in `ensureClinicalTemplates` & `renderClinicalDocument`. | `renderClinicalDocument` has no controller endpoint; template definitions are duplicated inside `prescriptions.service.ts`, `laboratory.service.ts`, and `billing.service.ts`; Rx/Lab render helpers only read memory stores, failing for PostgreSQL-backed records. |
| **PDF Generation** | `apps/api/src/apps/clinic/modules/billing/billing-integration.helper.ts` (`buildInvoicePdfBuffer`); `apps/api/src/apps/clinic/modules/reports/report-export.service.ts` (`ReportExportService.renderPdf`) | Uses `pdfkit@^0.16.0`. `GET /clinic/invoices/:id/pdf` renders flat bullet-list A4 PDF; `GET /clinic/reports/export` renders pipe-delimited rows. | Hardcoded `"Elovira Clinical Management System"` & `$` currency; `renderPdf` hard-truncates at **200 rows**; zero logo/branding/signature/QR integration; no repeated headers/footers, page X of Y, custom paper sizes, thermal 58mm/80mm receipts, or Unicode/Indic/RTL font embedding (default Helvetica Latin-1 only). |
| **Excel Export** | `apps/api/src/apps/clinic/modules/reports/report-export.service.ts` (`ReportExportService.renderXlsx`) | Uses `exceljs@^4.4.0` for 6 fixed report types (`profit-loss`, `income`, `expense`, `appointments`, `patients`, `trial-balance`). | Single worksheet only; no column widths, row heights, borders, fills, number/currency/date formats, freeze panes, auto-filters, summary rows, Excel formulas, column selection/reordering, date/branch filters, or streaming `WorkbookWriter`. |
| **CSV Export** | 3 isolated backend sites (`ReportExportService.renderCsv`, `SecurityCenterController.exportSecurityAudit`, `DataExchangeService.exportToCsv`) + 1 frontend (`packages/ui/src/components/data-table/grid-export.ts`) | Basic comma/quote escaping; `grid-export.ts` adds UTF-8 BOM `\uFEFF`. | **No CSV formula-injection neutralization** (`=`, `+`, `-`, `@`, `\t`, `\r`) anywhere; `data-exchange.service.ts` uses `\n` and is unexposed; no configurable delimiter/date/number formats or column projection; `grid-export.ts` fails on nested dot-path `accessorFn` columns. |
| **Reporting & Async Queue** | `modules/reporting/reporting.service.ts`, `modules/reporting/services/prepared-reports.service.ts`, `modules/jobs/job-queue.service.ts` | `PreparedReportsService` pretends to enqueue reports; `JobQueueService` implements PostgreSQL `queued_jobs` (`FOR UPDATE SKIP LOCKED`) with DLQ. | `ReportingService` lists/executes only from memory; `PreparedReportsService` runs synchronously and hardcodes `simulatedRowCount = 12500` & fake `s3://reports/...parquet`; **zero production services call `jobQueueService.registerWorker(...)`**. |
| **Files & Storage** | `apps/api/src/modules/files/` (`FileStorageService`, `LocalStorageAdapter`, `S3StorageAdapter`, `content-validator.ts`) | Stores AES-256-GCM encrypted buffers + SHA-256 hashes in `file_records`. Supports jpeg, png, webp, pdf, dicom, json, csv, txt, xlsx. | `S3StorageAdapter.dispatchS3Request` omits actual AWS SigV4 signing headers; no presigned/HMAC expiring URLs; no delete/TTL cleanup API; `Content-Disposition` headers interpolate filenames without RFC 5987 sanitization across 6 controllers. |
| **Branding & Settings** | `modules/branding/branding.service.ts` (`tenant_brand_configs`), `settings-seeder.service.ts` (`app.invoice_settings`, `app.invoice_templates`, `app.signatures`), migration `074` (`his_hospital_branding`, `his_custom_clinical_templates`) | Stores web theme tokens, invoice prefs, signature metadata in DB; `074` tables are completely unused. | Disconnected from all document/PDF rendering; `SignatureModal` file input has no `onChange` so signature images never persist. |
| **Localization** | `modules/localization/localization.service.ts` (`locales`, `translation_entries`, `currency_definitions`, `tenant_localization_settings`) | Persists locale, RTL flag, date/time/number format, currency definitions. | `formatCurrency` reads only memory map & ignores `numberFormat`; zero date/time/timezone formatters; never invoked by document/report exporters. |
| **IAM Permissions** | `modules/iam/constants/` (`permission-catalog.ts`, `permission-aliases.ts`, `permission-matrix-catalog.ts`, `system-roles.ts`) | Covers `clinical.document.*`, `billing.invoice.*`, `reports.analytics.read`, `organization.branding.*`, `organization.settings.*`. `patients.patient.export` exists unmapped. | Controllers use `@RequirePermissions('documents:read' \| 'documents:write' \| 'documents:submit' \| 'documents:cancel' \| 'documents:amend' \| 'reporting:*' \| 'files:*' \| 'data-exchange:*' \| 'jobs:*')`, **none of which exist in IAM catalogs or `Admin` role** (implicitly blocked for non-SuperAdmin). |
| **Audit Logging** | `modules/audit/audit.service.ts` (`audit_logs`) & `hash-chain.service.ts` (`audit_hash_chain`) | Persists redacted field-diff audit logs with `requestId`, `ipAddress`, `userAgent`. | **Zero audit calls** on document template edits, PDF downloads, clinical attachment uploads/downloads, security CSV exports, or report exports. |

### 1.3 Frontend Print, Preview, Export & Settings Inventory

- **Print CSS (`apps/web/src/index.css`, `packages/design-tokens`):** Zero `@media print`, zero `@page` rules, zero `page-break-*` / `print:` rules.
- **Direct `window.print()` Call Sites:**
  - `routes/invoices/invoice-details.tsx` & duplicate `routes/applications/invoices/invoice-details.tsx`
  - `routes/applications/invoices/index.tsx` (`handleDownload` incorrectly calls `window.print()`)
  - `routes/kiosk/index.tsx` (prints entire kiosk UI instead of structured slip)
  - `PayslipModal.tsx` (hardcodes `"October 2026"` & `"Trustcare Clinic"` inside unstyled modal)
  - `ReceptionistPrinterSettingsForm.tsx` & `PharmacistPrinterSettingsForm.tsx` (trigger raw `window.print()` on test print)
  - `routes/applications/calendar/index.tsx`, `routes/applications/notes/index.tsx`, `PrivacyPolicyView.tsx`, `TermsAndConditionsView.tsx`
- **Toast-Only Stubs & Broken Downloads:**
  - Prescriptions: `DoctorPrescriptionsList.tsx` & `PrescriptionPreviewDialog.tsx` show fake toast on Print click; `EncounterWorkspace.tsx` & `RecentPrescriptionsTable.tsx` lack print actions.
  - Lab Reports: `routes/clinical/lab-reports/index.tsx` writes plain text into a `text/plain` Blob named `*-report.pdf`; `ViewReportModal.tsx` lacks print action.
  - Payments: `routes/finance-accounts/payments/index.tsx` hardcodes `invoicesList[0].id` for invoice PDF download.
  - HRM Attendance: `routes/hrm/attendance/index.tsx` constructs manual unescaped CSV instead of using `@elovira/ui`.
  - 8 List Routes (`doctors-appointments`, `doctors-leaves`, `doctors-prescriptions`, `doctors-reviews`, `doctors-schedules`, `online-consultations`, `pharmacist-medicines`, `pharmacist-stock-management`) show fake toast-only export handlers.
  - `EmailHeaderCard.tsx` / `DetailToolbar.tsx`: unwired Print buttons; `DataTableToolbar.tsx`: unwired Import button (`<Upload />`), no export format selector (`CSV` only).
- **Existing Document-Related Settings UI:**
  - `/invoice-settings` (`InvoiceSettingsView.tsx`), `/invoice-templates-settings` (`InvoiceTemplatesView.tsx` — wireframe cards only, no create/edit/delete), `/signatures-settings` (`SignaturesTableView.tsx` + broken `SignatureModal.tsx`), `/prefixes-settings`, `/queue-token-prefix-settings`.

---

## 2. Dependency Evaluation & Compatibility Analysis

| Library | Status | Docker / Stack Compatibility | Architectural Decision |
|---|---|---|---|
| **`exceljs`** (`^4.4.0`) | **Already installed** in `apps/api` | Pure JS/TS, runs cleanly on `node:24-alpine` with zero native deps; supports both `Workbook` and streaming `WorkbookWriter`. | **Adopt as primary Excel (.xlsx) engine** in centralized `ExcelExporterService`. Do not install SheetJS/`xlsx` (known unpatched CVEs in OSS tarball). |
| **`pdfkit`** (`^0.16.0`) + **`@types/pdfkit`** | **Already installed** in `apps/api` | Pure JS, zero Alpine native dependencies, deterministic layout & fast streaming. However, lacks HTML/CSS layout engine and complex Indic/Arabic HarfBuzz shaping out of the box. | **Retain as structured fast-path/fallback PDF adapter** (e.g., unit/offline environments & lightweight thermal/barcode streams) wrapped behind `PdfRendererAdapter`. |
| **`playwright` / `playwright-core`** | Not installed | Official `playwright` Chromium downloads glibc binaries incompatible with `apps/api/Dockerfile` (`node:24-alpine` musl libc). Running Chromium in Alpine requires installing Alpine `chromium` + `nss` + `freetype` + `harfbuzz` + `font-noto` (~400 MB) + `playwright-core` pointing via `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. | **Adopt `playwright-core` + Alpine Chromium (optional/docker-enabled) behind `PlaywrightPdfAdapter`** as primary HTML/CSS-to-PDF engine when Chromium executable is configured/present, with graceful automatic fallback to structured `PdfKitPdfAdapter` when Chromium is absent (unit tests / minimal host). Gives true CSS `@page`, repeated `<thead>`, Flexbox/Grid, Unicode/Devanagari/Arabic Pango shaping, and selectable text without hard-crashing environments lacking Chrome. |
| **`pdf-lib`** | Not installed | Pure TypeScript/JS (zero native deps, ~450 KB), Node + browser compatible. | **Install minimally in `apps/api`** for PDF post-processing: stamping page numbers (`Page X of Y`), merging multi-document packets, applying text watermarks (`DRAFT`, `CONFIDENTIAL`, `COPY`), injecting PDF metadata (`title`, `author`, `subject`), and reading PDF page boxes in tests. |
| **`qrcode`** (+ `@types/qrcode`) | Not installed | Tiny zero-native-dep QR generator (`SVG` & `PNG` data URL). | **Install minimally in `apps/api`** for invoice e-invoicing QR (ZATCA / GST), prescription verification QR, and patient slip barcodes/QR without third-party network calls. |
| **`@react-pdf/renderer`** / **`react-pdf`** | Not installed | React 19 peer compatibility churn & `pdfjs-dist` worker bundling overhead; duplicates HTML template rendering already solved by safe sanitized HTML + `@page` CSS + Playwright/PDFKit. | **Do NOT install.** Avoid competing rendering pipelines in `apps/web`. Print Preview uses sandboxed paged-media `<iframe srcDoc>` (exact custom mm/in dimensions, margin overlays, zoom, fit-width/fit-page, live multi-page simulation, zero React 19 worker friction) + live backend PDF stream preview (`<iframe / object>` blob URL). |
| **`papaparse`** | Not installed | Server exports need streaming RFC 4180 serialization + **formula-injection sanitization** (`'=`, `'+`, `'-`, `'@`, `\t`, `\r`), which Papa Parse does not sanitize automatically. | **Implement zero-dependency streaming RFC 4180 + OWASP CSV-injection-hardened serializer** cleanly in `packages/ui` (`grid-export.ts` upgrade) and `apps/api` (`CsvExporterService`). Avoid unnecessary extra CSV dependency unless chunked client import parsing is added later. |

---

## 3. Target Centralized Document, Print & Export Architecture

### 3.1 Core Backend Modules (`apps/api/src/modules/documents/`)
Refactor `DocumentsModule` into a cohesive platform service layer consumed by all modules (`clinic`, `billing`, `laboratory`, `prescriptions`, `reports`, `reporting`, `security-ops`, `hrm`):

```text
apps/api/src/modules/documents/
├── documents.module.ts                  # Registers & exports core document platform services + JobQueue worker
├── documents.controller.ts              # /documents/* unified endpoints (registry, templates, render, preview, pdf, print)
├── controllers/
│   ├── document-exports.controller.ts   # /documents/exports/* (CSV/XLSX/PDF generation, presets, async jobs, history)
│   └── document-branding.controller.ts  # /documents/branding & /documents/paper-sizes & /documents/settings
├── engine/
│   ├── paper-size.service.ts            # Standard presets (A0-A6, Letter, Legal, Exec, Tabloid, 58mm/80mm, labels), unit conversion (mm/cm/in/pt/px), printable bounds validation
│   ├── template-compiler.service.ts     # AST/tokenizer safe template engine (NO eval/Function): {{var}}, nested dot-paths, HTML escaping, {{#if}}, {{#each}}, formatted helpers ({{formatDate}}, {{formatCurrency}})
│   ├── layout-composer.service.ts       # Combines Branding + PaperConfig + Locale/RTL + @page CSS + Watermark + Signature + QR into self-contained HTML
│   ├── pdf-generator.service.ts         # Strategy orchestrator: PlaywrightPdfAdapter -> PdfKitPdfAdapter fallback -> PdfLibPostProcessor (headers/footers, page N/M, metadata, watermark, merge)
│   ├── excel-exporter.service.ts        # ExcelJS multi-sheet, styles, col widths, Freeze Panes, AutoFilter, Formulas, Totals, Field-level Redaction, WorkbookWriter streaming
│   └── csv-exporter.service.ts          # Streaming RFC-4180 + OWASP formula-injection escaping, BOM, custom delimiters, column projection & formatting
├── registry/
│   ├── document-type-registry.service.ts# Extensible catalog of Elovira clinic, billing, lab, Rx, queue, patient, staff & report document types + placeholder catalogs
│   └── default-templates.seed.ts        # Deterministic built-in enterprise templates (Invoice, Thermal Receipt, Rx, Lab Report, Visit Summary, Patient Card, Queue Token, Generic Table Report)
├── services/
│   ├── document-templates.service.ts    # DB-first CRUD, versioning, cloning, preview & publish lifecycle
│   ├── document-branding.service.ts     # Merges tenant_brand_configs, document branding profile, signatures & invoice settings
│   ├── document-export-jobs.service.ts  # Sync fast-path + JobQueueService background worker + FileStorageService encrypted artifacts + retention cleanup + history logs
│   └── document-audit.helper.ts         # Records PHI-safe audit events via AuditService
└── ledger/                              # Preserves existing DocStatus 0/1/2 LedgerController + adds audit integration
```

### 3.2 Database Changes (`Migration 101_enterprise_document_print_export_engine.sql`)
All new tables include `tenant_id`, strict PostgreSQL RLS (`app.current_tenant_id` OR `app.bypass_rls = 'on'`), indexes, and `app_user` runtime grants:

1. **Alter `document_templates` (`006`):** Add `document_type VARCHAR(64)`, `category VARCHAR(32)`, `version INT NOT NULL DEFAULT 1`, `status VARCHAR(24) NOT NULL DEFAULT 'active'` (`draft | active | archived`), `is_default BOOLEAN NOT NULL DEFAULT false`, `paper_preset_id VARCHAR(64)`, `paper_config JSONB DEFAULT '{}'::jsonb`, `custom_css TEXT`, `blocks_schema JSONB DEFAULT '{}'::jsonb`, `watermark_text VARCHAR(64)`, `locale_code VARCHAR(32)`, `description TEXT`, `created_by VARCHAR(64)`, `updated_by VARCHAR(64)`.
2. **`document_template_versions`:** Immutable snapshot table `(id, template_id, tenant_id, version, content, header_template, footer_template, custom_css, paper_config, blocks_schema, created_by, created_at)` for enterprise rollback/versioning.
3. **`document_paper_presets`:** Standard & tenant-custom paper configs `(id, tenant_id, code, name, category, width_mm NUMERIC(10,2), height_mm NUMERIC(10,2), orientation VARCHAR(16), margin_top_mm, margin_bottom_mm, margin_left_mm, margin_right_mm, is_thermal BOOLEAN, is_system BOOLEAN, is_active BOOLEAN)`.
4. **`document_branding_profiles`:** Centralized printable identity `(id, tenant_id, branch_id, clinic_name, tagline, address_lines JSONB, phone, email, website, registration_number, tax_id, logo_file_id, logo_data_url, primary_color, accent_color, header_layout, footer_layout, footer_legal_text, signature_file_id, signature_label, stamp_file_id, show_qr_code, updated_at)`.
5. **`document_export_presets`:** Saved column selections, ordering, delimiter/BOM/paper defaults per user/tenant & document type.
6. **`document_activity_logs`:** Print/PDF/Export execution history & async artifact links `(id, tenant_id, actor_id, branch_id, document_type, template_id, template_version, action, format, target_entity_type, target_entity_id, row_count, status, file_id, file_name, mime_type, size_bytes, error_message, metadata_json, expires_at, created_at, completed_at)`.

### 3.3 Shared Contracts & Frontend Architecture
- **`packages/contracts/src/documents.ts`:** Canonical TypeScript DTOs/types for Paper Sizes, Template Specs, Document Types, Placeholder Metadata, Print Settings, Export Configuration, Branding Profile, and Activity History.
- **`packages/ui` Updates:**
  - Upgrade `packages/ui/src/components/data-table/grid-export.ts` with CSV formula-injection neutralization, nested accessor resolution, configurable delimiter/BOM/column selection helpers.
  - Upgrade `packages/ui/src/components/data-table/data-table-toolbar.tsx` with clean export menu (`CSV`, `Excel`, `PDF`, `Print`) + optional `onExport` override (removing dead unwired Upload button).
- **`apps/web` Architecture (`apps/web/src/features/documents/`):**
  - `@media print` & `@page` stylesheets in `apps/web/src/index.css` hiding sidebar, topbar, modals, and non-printable chrome while rendering clean paged containers.
  - **Print Preview & Print Manager Modal/Workspace (`PrintPreviewDialog`):** Accurate paged preview (mm/cm/in to CSS px scale), page-by-page navigation (`1 / N`), zoom (`50%`–`200%`, Fit Width, Fit Page), margin guides, page-break indicator, orientation switch, paper size selector (A0–A6, Letter, Legal, 58mm/80mm thermal, Custom), copies/range/header-footer/background toggles, and direct actions (`Print`, `Download PDF`, `Download Excel`, `Download CSV`, `Cancel`).
  - **Export Configurator Dialog (`ExportConfiguratorModal`):** Column checklist + drag/button reordering, custom headers, date range, CSV delimiter/BOM or XLSX summary/freeze options, reusable preset save/load, and large async job tracking.
  - **Template Designer (`DocumentTemplatesSettingsView`):** Filter by Document Type, clone/duplicate, edit header/body/footer/CSS, searchable `{{placeholder}}` catalog with one-click insert, paper & margin configurator, live sandboxed preview, version history, activate/deactivate/archive/set-default.
  - **Settings Navigation (`SettingsSidebar` + `route-policies.ts` + `navigation-sections-admin.ts`):**
    Add **`Documents & Printing`** category: Document Templates (`/document-templates-settings`), Paper Sizes (`/paper-sizes-settings`), Print Defaults (`/print-defaults-settings`), PDF Settings (`/pdf-settings`), Excel & CSV Settings (`/export-settings`), Document Branding (`/document-branding-settings`), Export History (`/export-history-settings`). Fix `SignatureModal` file-to-dataURL upload and route duplicate invoices (`/applications/invoices`) cleanly.

### 3.4 Standardized IAM Permissions (`permission-catalog.ts` + `permission-aliases.ts` + `system-roles.ts`)
Map both canonical `domain.resource.action` keys and backward-compatible `domain:resource:action` keys:
- `documents.document.read` (`documents:read`)
- `documents.document.generate` (`documents:generate` / `documents:write`)
- `documents.document.print` (`documents:print`)
- `documents.document.download` (`documents:download`)
- `documents.document.export` (`documents:export`)
- `documents.document.ledger` (`documents:submit`, `documents:cancel`, `documents:amend`)
- `documents.template.read` (`documents:templates:read`)
- `documents.template.create` (`documents:templates:create`)
- `documents.template.update` (`documents:templates:update`)
- `documents.template.delete` (`documents:templates:delete`)
- `documents.settings.read` (`documents:settings:read`)
- `documents.settings.update` (`documents:settings:update`)
- `documents.audit.read` (`documents:audit:read`)
- Plus fix missing IAM mappings for `reporting:read`/`reporting:write`, `files:read`/`files:upload`, `jobs:read`/`jobs:write`, and role allocations (`Admin` receives `documents:*`, `reporting:*`, `files:*`; `Doctor`, `Nurse`, `Receptionist`, `Pharmacist`, `Lab Technician` receive exact least-privilege `generate`/`print`/`download`/`export` scopes matching their clinical domain).

---

## 4. Phased Implementation Plan & Verification Gates

| Execution Batch | Covered Prompt Phases | Core Deliverables | Gate Verification |
|---|---|---|---|
| **Batch 1 (Foundation)** | Phases 1, 3, 10 (DB & IAM) | Dependencies (`pdf-lib`, `qrcode`), Migration `101`, `@elovira/contracts` (`documents.ts`), IAM catalog/roles/aliases update, Paper Size Engine, Safe AST Template Engine | Unit tests (paper conversion, template compiler/XSS, IAM), API `typecheck` & `lint` |
| **Batch 2 (Backend Core)** | Phases 1, 5, 6, 7, 8, 10, 11 | `PdfGeneratorService` (`PlaywrightPdfAdapter` opt-in + `PdfKit` + `PdfLib`), `ExcelExporterService` (multi-sheet/styles/formulas), `CsvExporterService` (formula-safe + BOM), `DocumentTypeRegistryService`, `DocumentBrandingService`, `DocumentExportJobsService` (`JobQueueService` worker + `FileStorageService` cleanup + `AuditService`), unified `/documents/*` controllers, Content-Disposition hardening | Unit & integration tests (PDF A4/A5/thermal/landscape/custom/pagination, XLSX formatting, CSV formula escape, RBAC/IDOR, audit events), `api` tests & build |
| **Batch 3 (Domain Wiring)** | Phases 5, 6, 7, 8 (Clinic & Reports) | Wire `BillingService`, `PrescriptionsService`, `LaboratoryService`, `ClinicDocumentsService`, `ReportExportService`, `PreparedReportsService`, `ReportingService`, `SecurityCenterController`, and `S3StorageAdapter` SigV4 fix cleanly onto the central engine (preserving all existing routes/contracts) | Clinic & billing regression specs, live DB migration verification |
| **Batch 4 (Shared UI & Preview)** | Phases 4, 6 (Frontend Core) | `@elovira/ui` CSV/DataTable export upgrade, `@media print` & `@page` CSS in `apps/web`, `PrintPreviewDialog`, `ExportConfiguratorModal`, `useDocumentActions` hooks & API client | `packages/ui` & `apps/web` `typecheck`, `lint`, Vitest unit tests |
| **Batch 5 (Designer & Settings)** | Phases 2, 8, 9 | **Settings -> Documents & Printing** (7 views: Templates Designer with placeholder catalog, Paper Sizes, Print Defaults, PDF Settings, Excel & CSV Settings, Document Branding, Export History), fix `SignatureModal` upload, wire RBAC nav & `route-policies.ts` | Web route/permission tests, `typecheck`, build |
| **Batch 6 (Module Adoption & E2E Tests)** | Phases 4, 6, 12 | Replace `window.print()` & fake toast stubs in Invoices, Payments (`invoicesList[0]` bug fix), Prescriptions, Lab Reports, Queue Slips, Patient Summary, HRM Payslip/Attendance, and 8 list views; run full Acceptance, Visual/PDF Geometry & Cross-Tenant Authorization suite | Full monorepo `typecheck`, `lint`, `build`, `api` + `web` test suites |
