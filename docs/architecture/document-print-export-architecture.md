# Elovira — Enterprise Document, Print & Export Engine Architecture & Completion Report

**Status:** Implemented & Verified Across `@elovira/contracts`, `@elovira/ui`, `@elovira/api`, `@elovira/web`  
**Scope:** Phases 0–12 (Centralized Document Engine, Template Designer, Advanced Paper Sizes, Print Preview Manager, PDF Generation, ExcelJS & Hardened CSV Exports, Document Type Registry, Reusable Document Branding, Settings -> Documents & Printing, IAM + Audit Integration, Performance & Async Queue Worker, Automated Test Suite)

---

## 1. Architecture Summary

```text
@elovira/contracts (documents.ts)
        │
        ▼
apps/api/src/modules/documents/
├── engine/
│   ├── paper-size.service.ts           (A0-A6, Letter/Legal/Exec/Tabloid, 58/80mm thermal, labels, CR80, mm/cm/in/pt/px + printable bounds validation)
│   ├── template-ast.helper.ts          (Zero-eval lexer, AST parser, prototype-pollution guard, HTML sanitizer)
│   ├── template-compiler.service.ts    (Safe {{var}}, nested dot paths, {{#if}}/{{#unless}}, {{#each}}, formatCurrency/formatDate/formatNumber)
│   ├── layout-composer.service.ts      (Branding + @page CSS + RTL/LTR + QR verification + Watermark + Signatures/Stamp)
│   ├── playwright-pdf.adapter.ts       (Primary HTML-to-PDF adapter with SSRF network-request abort & browser reuse)
│   ├── pdfkit-pdf.adapter.ts           (Structured fast-path & fallback PDF engine with multi-page table header repetition)
│   ├── pdf-lib-processor.helper.ts     (Metadata, Page X of Y stamping, watermarks, PDF buffer merge)
│   ├── pdf-generator.service.ts        (Strategy orchestrator: Playwright -> PDFKit fallback -> pdf-lib post-processing)
│   ├── excel-exporter.service.ts       (ExcelJS styled multi-sheet workbooks, Freeze Panes, AutoFilter, SUM/AVG/COUNT formulas, streaming WorkbookWriter >= 2500 rows)
│   ├── csv-exporter.service.ts         (Streaming RFC 4180 + OWASP formula-injection escaping + BOM + custom delimiter)
│   ├── field-redactor.helper.ts        (Enforces DB `field_permissions` before export serialization)
│   └── content-disposition.helper.ts   (RFC 5987 UTF-8 filename sanitization across all binary download controllers)
├── registry/
│   ├── document-type-registry.service.ts (Extensible catalog + searchable placeholder definitions + RBAC requirements)
│   └── default-templates.seed.ts         (Built-in Clinical Invoice, 80mm Receipt, A5 Rx, A4 Lab Report, 58mm Queue Slip, Patient Summary, Landscape Table Report)
├── services/
│   ├── document-templates.service.ts   (PostgreSQL-backed CRUD, cloning, status lifecycle, default assignment, immutable versioning & rollback)
│   ├── document-branding.service.ts    (Clinic printable branding profile & Print/PDF/Export engine settings)
│   ├── document-export-jobs.service.ts (Sync fast-path + JobQueueService async worker `documents.generate_export` + FileStorageService encrypted artifacts + TTL cleanup + activity logs)
│   └── document-audit.helper.ts        (PHI-safe AuditService telemetry)
└── controllers/ (documents.controller.ts, document-branding.controller.ts, document-exports.controller.ts)
        │
        ▼
packages/ui + apps/web/src/features/documents/
├── @elovira/ui (`grid-export.ts`, `data-table-toolbar.tsx`, `data-table.tsx`)
├── @media print + @page stylesheet (`apps/web/src/index.css`)
├── `PrintPreviewDialog.tsx` (Page-by-page preview, zoom, fit-width/page, margins/page-breaks, paper presets, copies, Print/PDF/Excel/CSV actions)
├── `ExportConfiguratorModal.tsx` (Column pick & reorder, custom headers, date range, CSV/XLSX options, saved presets)
├── `QuickDatasetExportMenu.tsx` (Reusable dropdown replacing fake toast stubs)
└── Settings -> Documents & Printing (7 dedicated views + `TemplateEditorModal` with searchable placeholder catalog & version history)
```

---

## 2. Database Migration & Security

- **Migration:** `apps/api/src/infrastructure/database/migrations/101_enterprise_document_print_export_engine.sql`
  - Extended `document_templates` (`document_type`, `category`, `version`, `status`, `is_default`, `is_system`, `paper_config`, `custom_css`, `blocks_schema`, `watermark_text`, `locale_code`).
  - Added `document_template_versions`, `document_paper_presets`, `document_branding_profiles`, `document_export_presets`, and `document_activity_logs` with strict PostgreSQL RLS (`app.current_tenant_id` / `app.bypass_rls`) and `app_user` runtime grants.
- **IAM Permissions Added (`permission-catalog.ts`, `permission-aliases.ts`, `permission-matrix-catalog.ts`, `system-roles.ts`, `apps/web/src/lib/permissions.ts`):**
  - Canonical & legacy dual tokens: `documents.document.read|generate|write|print|download|export|submit|cancel|amend`, `documents.template.read|create|update|delete`, `documents.settings.read|update`, `documents.audit.read`, plus missing `files:*`, `reporting:*`, `jobs:*`.
  - Scoped across `Admin`, `Doctor`, `Nurse`, `Receptionist`, `Pharmacist`, `Lab Technician`.
- **Additional Fixes Discovered During Phase 0:**
  - `S3StorageAdapter`: implemented complete AWS Signature Version 4 (`AWS4-HMAC-SHA256`) signing headers (`Authorization`, `x-amz-content-sha256`, `x-amz-date`).
  - `FileStorageService`: added `deleteFile` lifecycle method used by expired artifact retention cleanup.
  - `PreparedReportsService` & `ReportingService`: removed fake `12500`-row static parquet simulation and in-memory-only read bugs; wired DB hydration + ExcelJS snapshot generation.
  - `BillingService`, `PrescriptionsService`, `LaboratoryService`, `ReportExportService`, `SecurityCenterController`: unified onto the central document/PDF/CSV/Excel engine with full PostgreSQL lookups, PHI-safe auditing, and RFC 5987 `Content-Disposition` sanitization.
  - `SignatureModal.tsx`: fixed un-wired `<Input type="file" />` handler to persist signature image data URLs cleanly.
  - `apps/web` workflows: replaced `window.print()`, plain-text `.pdf` blobs, hardcoded `invoicesList[0]` payment PDF downloads, manual unescaped CSV strings, and 8 toast-only export stubs across invoices, payments, prescriptions, lab reports, queue token generation, patient summary, HRM attendance/payslips, doctor portal, and pharmacy portal.
