# Elovira — Enterprise Master Data Management (MDM) Center: Codebase Audit & Implementation Plan

> **Phase 1 & Phase 2 Pre-Implementation Deliverable**  
> **Scope:** Full Codebase Audit, Strict Boundaries Classification, Backend & Frontend Architecture, PostgreSQL Migration Design, and Sprint-Aligned Jira Breakdown  
> **Status:** Awaiting User Approval (No runtime code modified yet; per `AGENTS.md` §2 & Prompt Section 14)

---

## Executive Summary

A full inspection of the Elovira modular monolith (`apps/api`, `apps/web`, `packages/ui`, `packages/contracts`, and `106` ordered SQL migrations) shows a **rich but fragmented** master-data landscape:

1. **Strong existing foundations** exist across domain tables (`cln_countries`, `cln_states`, `cln_cities`, `cln_specializations`, `cln_tariffs`, `cln_pharmacy_items`, `cln_lab_tests`, `his_service_packages`, `his_healthcare_suppliers`, `hr_departments`, `hr_designations`, `currency_definitions`, `cat_uoms`) and generic lookup infrastructure (`reference_tables` / `reference_items` + `data-exchange`).
2. **UI fragmentation & discoverability gap:** Existing master CRUD views are scattered across Support/Locations, HRM, Pharmacy, Clinical, and Settings menus; several core catalogs (`cln_lab_tests`, `cln_terminology_concepts` / `ICD10`/`LOINC`, `cat_uoms`, `cln_lab_reference_ranges`) have **no CRUD UI and/or no write APIs**; and `/clinical/lab-tests` displays transactional lab orders rather than the diagnostic test catalog.
3. **Settings JSON-blob masters & hardcoded dropdowns:** Operational lookup masters (`Payment Methods`, `Expense Categories`, `Cancellation Reasons`) currently live inside `system_settings` JSON blobs, while multiple UI modals hardcode reference arrays directly (`DEPARTMENTS` in Services, `COUNTRIES`/`STATES_BY_COUNTRY`/`CITIES_BY_STATE` in Locations, `MEDICINE_CATEGORIES` in Pharmacy, `BLOOD_GROUPS` in 3 incompatible places, `INSURER_OPTIONS` in Claims, `Cardiology...` specialties/designations in `DoctorForm`, and Imaging Modalities in `RequestImagingModal`).

This architecture establishes **one centralized Header `Masters` Drawer (`360–420px`) + Backend Master Registry + Enterprise CRUD Framework** without moving Administration/IAM, Organization Management, System Settings, or Operational Transactions into Masters.

---

## 1. Complete Existing Master Inventory

| Master Name | Category | Exists in DB | Existing UI | CRUD API | Used By | Recommendation |
|---|---|---|---|---|---|---|
| **Countries** | Geographic | **Yes** (`cln_countries`; also duplicated `COUNTRIES` in [`features/locations/types.ts`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/features/locations/types.ts#L32-L38)) | **Yes** (`/countries` — [`CountriesTableView.tsx`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/features/locations/components/CountriesTableView.tsx)) | **Yes** (`/clinic/geographic/countries` `GET/POST/PATCH/DELETE`) | Locations, Staff addresses | **Include & Integrate** (Add ISO Alpha-3, phone code, global share flag; replace hardcoded `COUNTRIES`) |
| **States** | Geographic | **Yes** (`cln_states`; also duplicated `STATES_BY_COUNTRY`) | **Yes** (`/states` — `StatesTableView`) | **Yes** (`/clinic/geographic/states` `GET/POST/PATCH/DELETE`) | Locations, Staff addresses | **Include & Integrate** (Add `state_code` & strict parent Country FK; replace `STATES_BY_COUNTRY`) |
| **Cities** | Geographic | **Yes** (`cln_cities`; also duplicated `CITIES_BY_STATE`) | **Yes** (`/cities` — `CitiesTableView`) | **Yes** (`/clinic/geographic/cities` `GET/POST/PATCH/DELETE`) | Locations, Patients (`PatientRegistrationForm` text), Staff | **Include & Integrate** (Normalize State FK, optional District, integrate city dropdown) |
| **Doctors / Practitioners** | Healthcare | **Yes** (`cln_practitioners`, `cln_practitioner_schedules`) | **Yes** (`/clinic/doctors`, `add-doctor`, `edit-doctor`, `doctor-schedule`) | **Yes** (`/clinic/practitioners` `GET/POST/PATCH/DELETE`) | Appointments, Encounters, Prescriptions, Lab Orders, Queue, Doctor Portal | **Evaluate -> Cross-Link Only** (Keep full clinical management under Practitioners domain; link read-filtered entry in Healthcare Masters without duplicating table/user credentials) |
| **Medical Specializations** | Healthcare | **Yes** (`cln_specializations`; duplicated hardcoded `<SelectItem>` in [`DoctorForm.tsx`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/features/doctors/components/DoctorForm.tsx#L302-L308)) | **Yes** (`/clinic/specializations` — [`SpecializationTableView.tsx`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/features/specializations/components/SpecializationTableView.tsx)) | **Yes** (`/clinic/specializations` `GET/POST/PATCH/DELETE`) | Doctors (`DoctorForm`), Service Packages, Dashboard | **Include & Integrate** (Add `code`; replace hardcoded Specialties list in `DoctorForm`) |
| **Departments** | Healthcare / Operational | **Yes** (`hr_departments`, plus unused `his_departments`; duplicated `DEPARTMENTS` in [`service.ts`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/features/services/types/service.ts#L32-L43)) | **Yes** (`/hrm/departments` — `DepartmentsTableView`) | **Yes** (`/clinic/departments` & `/departments` `GET/POST/PATCH/DELETE`) | Staff, Designations, Services, Dashboard filters, IAM ABAC scopes | **Include & Integrate** (Canonical clinical department master; remove hardcoded `DEPARTMENTS` array) |
| **Designations** | Healthcare / Workforce | **Yes** (`hr_designations`; duplicated hardcoded `<SelectItem>` in [`DoctorForm.tsx`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/features/doctors/components/DoctorForm.tsx#L325-L330)) | **Yes** (`/hrm/designation` — `DesignationsTableView`) | **Yes** (`/clinic/hrm/designation` `GET/POST/PATCH/DELETE`) | Staff (`hr_employees`), Doctors (`DoctorForm`) | **Include & Integrate** (Link `department_id` FK; wire `DoctorForm` to live API) |
| **Holidays** | Workforce Calendar | **Yes** (`hr_holidays`, `business_calendars`) | **Yes** (`/hrm/holidays`) | **Yes** (`/clinic/hrm/holidays` `GET/POST/PATCH/DELETE`) | HRM Attendance, Doctor Scheduling | **Exclude from Core Masters -> Keep in HRM** (Operational HR calendar rule, not reusable business taxonomy) |
| **Leave Types** | Workforce Policy | **Yes** (`hr_leave_types`) | **Yes** (`/hrm/leaves/types`) | **Yes** (`/clinic/hrm/leave-types` `GET/POST/PATCH/DELETE`) | HRM Leave Applications (`hr_leave_applications`) | **Exclude from Core Masters -> Keep in HRM** (HR policy catalog) |
| **Diagnoses & Clinical Terminology** | Clinical | **Partial** (`reference_items` seeded by [`TerminologyService`](file:///c:/Users/Administrator/Downloads/elovira/apps/api/src/apps/clinic/modules/terminology/terminology.service.ts); unused table `cln_terminology_concepts` in `clinic_management_system.sql`) | **No** (Encounter form uses raw text inputs) | **Read-Only** (`GET /clinic/terminology/concepts` only; no create/edit/archive) | Encounters (`cln_diagnoses`), Clinical Insights, Insurance Claims | **Include (Upgrade to Managed Master + Encounter Lookup)** |
| **Medicines (Pharmacy Catalog)** | Medical Catalog | **Yes** (`cln_pharmacy_items`, `cln_pharmacy_batches`) | **Yes** (`/pharmacy/medicines`, `/pharmacist-medicines`) | **Yes** (`/clinic/pharmacy/medicines` `GET/POST/PATCH/DELETE`) | Prescriptions, Stock Movements, POs, Dispensing | **Include & Enhance** (Remove hardcoded `'Apex Pharma Ltd'` in [`DiagnosticsPharmacyRepository`](file:///c:/Users/Administrator/Downloads/elovira/apps/api/src/apps/clinic/repositories/diagnostics-pharmacy.repository.ts#L69)) |
| **Dosage Forms** | Medical Catalog | **Partial** (`cln_pharmacy_items.dosage_form` column; hardcoded `MEDICINE_CATEGORIES` in [`use-pharmacy.ts`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/lib/hooks/use-pharmacy.ts#L12-L20)) | **No** | **No** | Medicines (`AddMedicineModal`, `EditMedicineModal`, `PharmacistMedicinesList`) | **Include (Promote from Hardcoded Enum to Managed Master)** |
| **Units of Measurement (UOMs)** | Medical / Inventory Catalog | **Yes** (`cat_uoms`, `cat_uom_conversions`) | **No** | **Partial** (`GET/POST /api/v1/catalog/uoms` only; no `PATCH`/`DELETE`/UI) | Catalog items (`cat_items`), Pharmacy items (`cln_pharmacy_items.uom`), Lab tests (`cln_lab_tests.units`), Prescription doses | **Include (Expose Full CRUD & UI over `cat_uoms`)** |
| **Healthcare Suppliers / Vendors** | Medical Catalog / Procurement | **Yes** (`his_healthcare_suppliers`) | **Yes** (`/pharmacy/inventory/suppliers`, `/pharmacist-suppliers`) | **Yes** (`/clinic/pharmacy/suppliers` `GET/POST/PATCH/DELETE`) | Purchase Orders, Fixed Assets, Pharmacy | **Include & Clean** (Fix hardcoded fallback address/city/country in `DiagnosticsPharmacyRepository`; externalize Supplier Categories) |
| **Lab Tests Catalog** | Laboratory | **Yes** (`cln_lab_tests` seeded in `clinical-seeder.service.ts`) | **No** (`/clinical/lab-tests` displays `cln_lab_orders`, NOT the catalog) | **Read-Only** (`GET /clinic/lab/tests` only; no `POST`/`PATCH`/`DELETE`) | Lab Orders, Encounters, Search (`search-clinical-records.provider.ts`), Billing | **Include (Build Missing CRUD API + Dedicated Catalog Page)** |
| **Clinic Branches / Locations** | Organizational | **Yes** (`cln_branches`, `his_branches`) | **Yes** (`/clinic/locations`) | **Yes** (`/clinic/branches` `GET/POST/PATCH/DELETE`) | All clinical & operational workflows, Header Branch Switcher | **Exclude from Masters -> Keep in Organization Management** (Per Section 5 separation rules) |
| **Services / Clinical Tariffs** | Services | **Yes** (`cln_tariffs`) | **Yes** (`/clinic/services`) | **Yes** (`/clinic/services` & `/clinic/tariffs` `GET/POST/PATCH/DELETE`) | Invoices, Packages, Encounters | **Include & Integrate** (Decouple `AddServiceModal` from hardcoded `DEPARTMENTS`) |
| **Service Packages** | Services | **Yes** (`his_service_packages`) | **Yes** (`/clinic/packages`) | **Yes** (`/clinic/packages` `GET/POST/PATCH/DELETE`) | Patient Enrollments (`his_patient_package_enrollments`), Billing | **Split** — Package Catalog definitions belong in **Service Masters**; Enrollments & Redemptions stay in Clinical Operations |
| **Currencies** | Financial | **Yes** (`currency_definitions`) | **Yes** (`/currencies-settings`) | **Partial** (`GET/POST/DELETE /localization/currencies`) | Invoices, Compliance Profiles, Payroll | **Include in Financial Masters** (Link/re-use existing view; distinct from Localization Dictionaries) |
| **Payment Methods** | Financial | **Partial** (`system_settings` key `finance.payment_methods`; hardcoded in `expense.ts`, `AddExpenseModal.tsx`, `display-labels.ts`) | **Yes** (`/payment-methods-settings`) | **Settings Blob Only** (`PUT /settings/finance.payment_methods`) | Invoice Payments (`cln_invoice_payments`), Income (`cln_income_records`), Expenses | **Include & Normalize** (Promote from `system_settings` blob to relational table + wire `AddExpenseModal`/Billing) |
| **Expense Categories** | Financial | **Partial** (`system_settings` key `finance.expense_categories` via [`StaffService`](file:///c:/Users/Administrator/Downloads/elovira/apps/api/src/apps/clinic/modules/staff/staff.service.ts#L15)) | **Yes** (`/expense-category`) | **Settings Proxy** (`GET/POST/DELETE /clinic/expenses/categories`) | Expenses (`AddExpenseModal`, `EditExpenseModal`) | **Include & Normalize** (Promote from `system_settings` blob to relational table with code, description & FK guard) |
| **Tax Rates / Tax Categories** | Financial | **Yes** (`reg_tax_rules`, unused `his_tax_rules`; hardcoded jurisdictions in [`InvoiceForm.tsx`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/features/invoices/components/InvoiceForm.tsx#L184-L188)) | **Yes** (`/tax-rates-settings`) | **Yes** (`/regional/tax-rules` `GET/POST/PATCH/DELETE`) | Invoices, Service Packages | **Split** — Tax Categories/Slabs usable in Financial Masters; GST/VAT calculation & E-invoicing rules stay in Regional Fiscalization |
| **Cancellation Reasons** | Services / Operations Lookup | **Partial** (`system_settings` key `clinic.cancellation_reasons`) | **Yes** (`/cancellation-reason-settings`) | **Settings Blob Only** (`PUT /settings/clinic.cancellation_reasons`) | Appointments (`cln_appointments.cancellation_reason`), Appointment Reports | **Include** (Promote from `system_settings` to relational/reference master; wire cancellation workflow) |
| **Asset Categories** | Facilities / Inventory | **Partial** (`ast_categories` SQL table exists, 0 TS references; `ast_assets.category` defaults `'MEDICAL_EQUIPMENT'`) | **No** | **No** | Fixed Assets (`ast_assets`) | **Evaluate** (Optional Phase 2 addition once core clinical/financial masters ship) |
| **Bank Accounts** | Financial Settlement | **Yes** (`system_settings` `finance.bank_accounts`; unused `bank_accounts` & `his_hospital_bank_accounts` SQL tables) | **Yes** (`/bank-accounts-settings`) | **Settings Blob Only** | Treasury, Settlement | **Exclude from Core Masters -> Keep in Finance Settings** (Account-level bank credentials belong in Finance Config) |

---

## 2. Recommended Additional Master Inventory

Based strictly on verified healthcare domain workflows, SQL schemas, and hardcoded frontend lists discovered in the audit:

| Recommended Master | Category | Rationale & Verified Codebase Gap | Priority |
|---|---|---|---|
| **Pincodes / Postal Areas** | Geographic | `cln_branches.pincode`, `hr_employees.pincode`, and `cln_patients.postal_code` are unvalidated text; enables `Country -> State -> City -> Pincode/Area` address autocomplete. | Medium |
| **Medical Qualifications** | Healthcare | `cln_practitioners` tracks `license_number` & `specialty` without standardized medical credentials (`MBBS`, `MD`, `MS`, `DNB`, `BDS`, `PhD`) for credentialing & document signatures. | Medium |
| **Blood Groups** | Clinical | Hardcoded inconsistently across [`DoctorForm.tsx`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/features/doctors/components/DoctorForm.tsx#L381-L388) (`"O +ve"`), [`AddStaffModal.tsx`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/features/hrm/staffs/components/AddStaffModal.tsx#L64) (`"O+"`), and free-text in [`PatientRegistrationForm.tsx`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/features/patients/components/PatientRegistrationForm.tsx#L211); needed consistently by `his_blood_bank`. | **High** |
| **Symptoms & Chief Complaints** | Clinical | `cln_encounters.chief_complaint` and `MedicalCampsView` are currently pure free-text; structured symptom dictionary speeds clinical charting and analytics. | Medium |
| **Allergens Catalogue** | Clinical | `cln_allergies` stores free-text `allergen`; standardized Drug/Food/Environmental Allergen list improves allergy safety checking during prescribing. | **High** |
| **Procedures Catalog** | Clinical | `cln_procedures` stores encounter transactions (`procedure_code`, `procedure_name`, `price`) with no reusable procedure catalog table/UI (unlike `cln_lab_tests`). | **High** |
| **Drug Categories** | Medical Catalog | `MEDICINE_CATEGORIES` currently mislabels Dosage Forms (`Tablet`, `Syrup`) as categories; therapeutic Drug Categories (`Antibiotic`, `Analgesic`, `Cardiovascular`) belong alongside `cat_categories`. | Medium |
| **Routes of Administration** | Medical Catalog | `cln_prescription_items.route` defaults to `'ORAL'` with no standardized lookup (`ORAL`, `IV`, `IM`, `SC`, `TOPICAL`, `INHALATION`, `OPHTHALMIC`). | **High** |
| **Pharmacy Store / Sub-Locations** | Medical Catalog | Hardcoded `PHARMACY_LOCATIONS` in [`use-pharmacy.ts`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/lib/hooks/use-pharmacy.ts#L22-L27) (`Main Pharmacy`, `Ward Store`, `OT Store`, `ICU Store`); `inv_warehouses` SQL schema exists unused. | Medium |
| **Supplier Categories** | Medical Catalog | Hardcoded 5 `<SelectItem>` values in `AddSupplierModal.tsx` & `EditSupplierModal.tsx`; stored raw in `his_healthcare_suppliers.category`. | **High** |
| **Lab Test Categories** | Laboratory | `cln_lab_tests.category` & `UploadReportForm.tsx` diverge (`HEMATOLOGY`/`BIOCHEMISTRY` vs `Pathology`/`Radiology`/`Cardiology`). Needs one canonical Test Category master. | **High** |
| **Specimen Types** | Laboratory | `cln_lab_tests.specimen_type` defaults `'BLOOD'` with no reference table (`BLOOD`, `URINE`, `SERUM`, `PLASMA`, `SWAB`, `STOOL`, `CSF`). | **High** |
| **Lab Reference Ranges** | Laboratory | `cln_lab_tests` holds only a single flat `normal_range_min/max/text`, unable to vary by age group and sex (`cln_lab_reference_ranges` child catalog solves this). | **High** |
| **Imaging Modalities** | Laboratory / Diagnostics | Hardcoded `X-Ray`, `MRI`, `CT Scan`, `Ultrasound` in `RequestImagingModal.tsx` despite `his_ris_pacs` (`his_radiology_orders`) tracking modality codes. | Medium |
| **Insurance Providers / TPAs** | Financial | Hardcoded `INSURER_OPTIONS` (`BlueShield Health`, `MediCare Plus`, `SecureLife Insurance`) in [`NewClaimModal.tsx`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/features/finance/insurance-claims/components/NewClaimModal.tsx#L45-L49) and raw string `his_insurance_claims.insurer`. | **High** |
| **Service Categories** | Services | Currently conflated with `DEPARTMENTS` in `AddServiceModal.tsx` despite `cln_tariffs_category_flexibility.sql` relaxing tariff category checks. | **High** |
| **Consultation / Visit Types** | Services | Hardcoded in [`ReceptionistNewAppointmentForm.tsx`](file:///c:/Users/Administrator/Downloads/elovira/apps/web/src/features/receptionist-portal/appointments/components/ReceptionistNewAppointmentForm.tsx#L194) (`CONSULTATION`, `FOLLOW_UP`, `TELEHEALTH`, `EMERGENCY`) and `LOCATION_TYPES`. | **High** |
| **Paper Sizes & Report Presets** | System vs Master | `document_paper_presets` exists in Document Engine (`/paper-sizes-settings`). **Decision: Keep under Document Engine Settings** — system layout template configuration, not clinic business reference data. | Exclude |

---

## 3. Strict Separation: Masters vs Administration

Per Section 5, Masters covers **reusable domain reference catalogs and classification taxonomies** ONLY. The following modules and entities remain strictly outside the Masters Center:

| Excluded Category | Verified Modules / Entities (Remain Outside Masters) | Existing Paths / Controllers |
|---|---|---|
| **IAM & Access Governance** | Users (`users`), Roles (`roles`), Permissions (`CANONICAL_PERMISSION_CATALOG`), Overrides, Delegations, API Keys, Security Ops (`/security/*`, IP Access Control, Trusted Networks, Devices), Account Deletion Requests | `/users`, `/roles-and-permissions`, `/permissions`, `/iam/simulator`, `/security/*` |
| **Organization Management** | Tenant configuration, Clinic Branches/Campuses (`cln_branches`, `his_branches`), Geofences, Organization Branding & White-labeling (`branding`), Prefixes (`/prefixes-settings`) | `/clinic/locations`, `/organization-settings`, `/prefixes-settings`, `/seo-setup-settings` |
| **System Settings & Ops** | Authentication/Session & Fast Lock settings, Email/SMS Gateways & Templates, Database/System Backups, Scheduled Cron Jobs, Storage & Cache Ops, Localization Translations & UI Languages (`/language-settings`), Appearance/Density, Notification Governance & Quiet Hours, Document Print Templates & Paper Presets (`document_*`) | `/*-settings`, `/cronjob-settings`, `/document-templates-settings`, `/paper-sizes-settings`, `/localization-settings`, `/language-settings` |
| **HRM Operations & Policies** | Employee Salaries & Payroll Slips, Shift Schedules, Attendance Matrices, Leave Applications, Holiday Calendars, Leave Type Policies | `/hrm/staffs`, `/hrm/attendance`, `/hrm/leaves`, `/hrm/payroll`, `/hrm/holidays`, `/hrm/leaves/types` |

---

## 4. Strict Separation: Masters vs Transactional Data

| Domain | Master Reference Entities (**In Masters**) | Operational / Transactional Records (**Never in Masters**) |
|---|---|---|
| **Clinical & Care** | Specializations, Diagnoses/ICD-10, Symptoms, Allergens, Blood Groups, Procedures Catalog | Patients (`cln_patients`), Encounters (`cln_encounters`), Vitals (`cln_observations`), Patient Allergies (`cln_allergies`), Encounter Diagnoses (`cln_diagnoses`), Consents, Follow-ups, Diabetes/Medical Camp screenings, Clinical Assessments |
| **Scheduling & Front Desk** | Consultation Types, Cancellation Reasons | Appointments (`cln_appointments`), Queue Tokens (`cln_queue_entries`), Teleconsultations (`cln_teleconsultations`), Doctor Schedules (`cln_practitioner_schedules`) |
| **Pharmacy & Inventory** | Medicines (`cln_pharmacy_items`), Drug Categories, Dosage Forms, Routes, UOMs, Suppliers (`his_healthcare_suppliers`), Pharmacy Stores | Pharmacy Batches & Lot Expiry (`cln_pharmacy_batches`), Prescriptions (`cln_prescriptions`, `cln_prescription_items`), Stock Movements (`cln_pharmacy_movements`), Purchase Orders, Stock Transfers, Dispenses |
| **Laboratory & Radiology** | Lab Tests (`cln_lab_tests`), Test Categories, Specimen Types, Reference Ranges, Imaging Modalities | Lab Orders & Verified Results (`cln_lab_orders`), Radiology/RIS Orders & DICOM Studies (`his_radiology_orders`) |
| **Finance & Services** | Clinical Services (`cln_tariffs`), Service Categories, Service Packages (`his_service_packages`), Payment Methods, Expense Categories, Tax Categories, Insurance Providers, Currencies | Invoices (`cln_invoices`), Payments (`cln_invoice_payments`), Income Records (`cln_income_records`), Expenses (`hr_expenses`), Insurance Claims (`his_insurance_claims`), Patient Package Enrollments & Redemptions, GL Journal Entries |

---

## 5. Existing CRUD Implementation Status Matrix

| Master Area | Backend Endpoint(s) | Read | Create | Update | Archive / Delete | Status Field | Import / Export | Key Gap Identified |
|---|---|---|---|---|---|---|---|---|
| **Countries / States / Cities** | `/clinic/geographic/{countries,states,cities}` | Yes | Yes | Yes | Hard `DELETE` | `status` | No | Hard `DELETE` without child check; missing ISO3/phone/state_code |
| **Specializations** | `/clinic/specializations` | Yes | Yes | Yes | Hard `DELETE` | `status` | No | Missing `code`; `DELETE` ignores active doctors/packages |
| **Departments** | `/clinic/departments` | Yes | Yes | Yes | Hard `DELETE` | `status` | No | Missing `code`; `services` UI still ignores API |
| **Designations** | `/clinic/hrm/designation` | Yes | Yes | Yes | Hard `DELETE` | `status` | No | Uses raw `department` name string instead of FK |
| **Medicines** | `/clinic/pharmacy/medicines` | Yes | Yes | Yes | Soft (`is_active=false`) | `is_active` | Export | Hardcoded `'Apex Pharma Ltd'`; free-text `dosage_form`/`uom` |
| **Suppliers** | `/clinic/pharmacy/suppliers` | Yes | Yes | Yes | Soft blacklist/active | `is_active` | Export | Hardcoded address/city/country in `listSuppliers` mapper |
| **Services / Tariffs** | `/clinic/services` (`/clinic/tariffs`) | Yes | Yes | Yes | Hard `DELETE` | `is_active` | Export | Hardcoded `DEPARTMENTS` in modals |
| **Service Packages** | `/clinic/packages` | Yes | Yes | Yes | Archive/Delete | `status` | No | Enrollments mixed on same route; category/specialty unlinked |
| **Lab Tests** | `/clinic/lab/tests` (`GET` only) | Yes | **No** | **No** | **No** | `is_active` | **No** | **Critical Gap:** No write API; frontend route shows Lab Orders |
| **Terminology / ICD-10** | `/clinic/terminology/concepts` (`GET` only) | Yes | **No** | **No** | **No** | `is_active` | **No** | Stored in `reference_items`; `cln_terminology_concepts` dead |
| **UOMs** | `/api/v1/catalog/uoms` | Yes | Yes | **No** | **No** | **No** | **No** | No `PATCH/DELETE`, no UI screen |
| **Tax Rules / Categories** | `/regional/tax-rules` | Yes | Yes | Yes | Yes | Active flag | No | Missing Tax Category abstraction used across invoices/packages |
| **Currencies** | `/localization/currencies` | Yes | Upsert | Upsert | Delete | `isActive` | No | Lacks soft-deactivate & audit diff |
| **Payment Methods / Expenses / Cancellation** | `/settings/*` / `/clinic/expenses/categories` | Yes | Blob | Blob | Blob | `status` | No | JSON blobs inside `system_settings` — no uniqueness or FK protection |
| **Reference Tables Engine** | `/reference-data/tables*` | Yes | Upsert | No `PATCH` | **No** | `isActive` | No | Missing `PATCH/DELETE/archive`, usage check, `parent_code` SQL col, UI |

---

## 6. Database Relationship Analysis

```text
Geographic:
  cln_countries (code, iso_alpha3, phone_code)
    └── cln_states (country_id / country_code, state_code)           [Enforce ON DELETE RESTRICT]
          └── cln_cities (state_id / state_name, district_name)      [Enforce ON DELETE RESTRICT]
                └── cln_pincodes (city_id, code, area_name)          [Enforce ON DELETE RESTRICT]

Healthcare & Organizational:
  hr_departments (code, department_name)
    ├──< hr_designations (department_id, name, staff_type)           [Backfill department_id FK]
    ├──< hr_employees (department_id)                                [Existing FK RESTRICT]
    └──< cln_tariffs (service_category_id / category)
  cln_specializations (code, name)
    └── cln_practitioners (specialization_id / specialty)
  reference_items [QUALIFICATIONS] ── cln_practitioners

Clinical Masters:
  reference_items [BLOOD_GROUPS] ── cln_patients, hr_employees, cln_practitioners
  reference_items [ALLERGENS] ── cln_allergies (soft code link + normalized label)
  reference_items [SYMPTOMS] ── cln_encounters
  cln_terminology_concepts [ICD10/LOINC/RXNORM] ── cln_diagnoses
  cln_procedures_catalog (code, cpt_code, base_price) ── cln_procedures (encounter txn)

Medical Catalogs:
  cat_uoms (uom_code, uom_name, is_integer)
    ├── cat_uom_conversions (from_uom_id, to_uom_id, factor)
    ├── cln_pharmacy_items (dosage_form_code, drug_category_code, uom_code, supplier_id)
    └── cln_lab_tests (uom_code)
  reference_items [DOSAGE_FORMS, DRUG_CATEGORIES, ADMINISTRATION_ROUTES, SUPPLIER_CATEGORIES]
  his_healthcare_suppliers (category_code, full address columns)

Laboratory & Diagnostics:
  reference_items [LAB_TEST_CATEGORIES] & [SPECIMEN_TYPES]
    └── cln_lab_tests (test_category_code, specimen_type_code, uom_code)
          ├── cln_lab_reference_ranges (age_group, sex, min, max, critical_low, critical_high, unit)
          └── cln_lab_orders (test_id)                               [Existing FK ON DELETE RESTRICT]
  reference_items [IMAGING_MODALITIES] ── his_radiology_orders

Financial & Service Masters:
  cln_payment_methods ── cln_invoice_payments, cln_income_records
  cln_expense_categories ── hr_expenses
  reg_tax_rules / tax_categories ── cln_invoices, his_service_packages
  cln_insurance_providers ── his_insurance_claims
  reference_items [SERVICE_CATEGORIES] & [CONSULTATION_TYPES] & cln_cancellation_reasons
    └── cln_tariffs & his_service_packages & cln_appointments
```

**Referential Safety Rule:** Every master delete handler must check dependent business tables (and handle PostgreSQL `23503`) before deletion. Referenced records **cannot** be hard-deleted (`409 ConflictException` with dependent count & recommendation to **Deactivate / Archive** instead), matching `BranchesRepository.deleteBranch()`.

---

## 7. Proposed Masters Navigation Structure

### A. Global Header Placement (`apps/web/src/components/layout/Header.tsx`)
Exact left-to-right order in the right header cluster (lines 133–157):
1. Mobile Search Trigger (`MobileHeaderSearchButton`)
2. Organization / Branch / Locale Selectors (`HeaderScopeSelectors`)
3. Calendar Shortcut (`Link`)
4. Notifications Bell & Popover (`<NotificationDropdown />`)
5. **`Masters` Drawer Trigger (`<MastersHeaderTrigger />`)** — placed **immediately after** `<NotificationDropdown />` and **before** `<ProfileDropdown />`, using an enterprise icon (`Database` / `Layers` from `lucide-react`), visible `"Masters"` label (`hidden sm:inline`), matching `--topbar-control-bg` / `--topbar-control-border` / `--topbar-hover-bg`, ARIA `aria-expanded` / `aria-haspopup="dialog"`, and tooltip.
6. User Profile Dropdown (`<ProfileDropdown />`)

### B. Single Reusable Right-Side Masters Drawer (`360–420px`)
Built on `@elovira/ui` `<Sheet side="right">` (`w-full sm:w-[400px]`), driven dynamically by `GET /masters/registry`:

```text
MASTERS HEADER
  Icon + "Masters" + "Centralized business reference catalogs" + Close button
  [ Search masters... (filters categories & items live, auto-expands matches) ]

├── GEOGRAPHIC MASTERS
│   ├── Countries                (/countries)
│   ├── States                   (/states)
│   ├── Cities                   (/cities)
│   └── Pincodes & Areas         (/masters/geographic/pincodes)
├── HEALTHCARE MASTERS
│   ├── Doctors Directory        (/clinic/doctors)            [Linked Domain Directory]
│   ├── Medical Specialties      (/clinic/specializations)
│   ├── Qualifications           (/masters/healthcare/qualifications)
│   ├── Designations             (/hrm/designation)
│   └── Departments              (/hrm/departments)
├── CLINICAL MASTERS
│   ├── Diagnoses (ICD-10)       (/masters/clinical/diagnoses)
│   ├── Symptoms                 (/masters/clinical/symptoms)
│   ├── Allergens                (/masters/clinical/allergens)
│   ├── Procedures Catalog       (/masters/clinical/procedures)
│   └── Blood Groups             (/masters/clinical/blood-groups)
├── MEDICAL CATALOGS
│   ├── Medicines                (/pharmacy/medicines)
│   ├── Drug Categories          (/masters/medical/drug-categories)
│   ├── Dosage Forms             (/masters/medical/dosage-forms)
│   ├── Routes of Administration (/masters/medical/routes)
│   ├── Units of Measurement     (/masters/medical/uoms)
│   ├── Pharmacy Stores          (/masters/medical/stores)
│   ├── Suppliers                (/pharmacy/inventory/suppliers)
│   └── Supplier Categories      (/masters/medical/supplier-categories)
├── LABORATORY & DIAGNOSTICS
│   ├── Lab Tests Catalog        (/masters/laboratory/tests)
│   ├── Test Categories          (/masters/laboratory/test-categories)
│   ├── Specimen Types           (/masters/laboratory/specimen-types)
│   ├── Reference Ranges         (/masters/laboratory/reference-ranges)
│   └── Imaging Modalities       (/masters/laboratory/modalities)
├── FINANCIAL MASTERS
│   ├── Payment Methods          (/payment-methods-settings)
│   ├── Expense Categories       (/expense-category)
│   ├── Tax Categories & Rules   (/tax-rates-settings)
│   ├── Insurance Providers      (/masters/financial/insurance-providers)
│   └── Currencies               (/currencies-settings)
└── SERVICE MASTERS
    ├── Services & Tariffs       (/clinic/services)
    ├── Service Categories       (/masters/services/categories)
    ├── Service Packages         (/clinic/packages)
    ├── Consultation Types       (/masters/services/consultation-types)
    └── Cancellation Reasons     (/cancellation-reason-settings)
```

*(Categories expand/collapse with persisted drawer state, hide inaccessible items per IAM permissions, hide empty categories, highlight the active route, and show live record count badges.)*

---

## 8. Backend Architecture Plan

### Module Structure (`apps/api/src/modules/masters/`)
Adopt a clean modular-monolith layout wired into `AppModule` & `ClinicModule`:

```text
apps/api/src/modules/masters/
  masters.module.ts
  masters.controller.ts           # Registry, unified search, lightweight MDM dictionary CRUD, CSV import/export
  masters.service.ts              # Orchestration, duplicate checks, normalization, dependency guards, AuditService diffs
  masters.registry.ts             # Canonical metadata registry across all 7 categories (route, perms, scope, parents)
  masters.types.ts                # Strong TS contracts aligned with @elovira/contracts
  masters.constants.ts            # Lookup table codes & system default taxonomies
  dto/
    master-item.dto.ts
    bulk-status.dto.ts
    lab-test.dto.ts
    procedure-catalog.dto.ts
    insurance-provider.dto.ts
  providers/
    domain-master.adapter.ts      # Adapter interface allowing each domain table/repo to expose counts, health, CSV rows
    geographic-masters.provider.ts
    healthcare-masters.provider.ts
    clinical-masters.provider.ts
    medical-catalog.provider.ts
    laboratory-masters.provider.ts
    financial-masters.provider.ts
    service-masters.provider.ts
```

### Key Architectural Decisions
1. **Domain Tables vs Reference Dictionaries (Section 9 Compliance):**
   - Multi-attribute, FK-linked, or pricing-bearing masters stay in **dedicated domain tables** (`cln_countries`, `cln_states`, `cln_cities`, `cln_specializations`, `hr_departments`, `hr_designations`, `cln_pharmacy_items`, `his_healthcare_suppliers`, `cat_uoms`, `cln_lab_tests`, `cln_lab_reference_ranges`, `cln_procedures_catalog`, `cln_tariffs`, `his_service_packages`, `cln_payment_methods`, `cln_expense_categories`, `cln_insurance_providers`, `cln_cancellation_reasons`, `currency_definitions`, `reg_tax_rules`).
   - Standard key-label-parent clinical/medical code lists (`BLOOD_GROUPS`, `QUALIFICATIONS`, `SYMPTOMS`, `ALLERGENS`, `DOSAGE_FORMS`, `DRUG_CATEGORIES`, `ADMINISTRATION_ROUTES`, `SUPPLIER_CATEGORIES`, `LAB_TEST_CATEGORIES`, `SPECIMEN_TYPES`, `IMAGING_MODALITIES`, `SERVICE_CATEGORIES`, `CONSULTATION_TYPES`, `PHARMACY_STORES`) use the upgraded `ReferenceDataService` (`reference_tables` / `reference_items`) exposed with full CRUD (`GET/POST/PATCH/DELETE`), status lifecycle (`ACTIVE/INACTIVE/ARCHIVED`), parent hierarchy filtering, and referential delete protection.
2. **RBAC & Permission Model:**
   - Extend `CANONICAL_PERMISSION_CATALOG` in `permission-catalog.ts` with `masters.registry.read` and master-domain granular actions (`read`, `create`, `update`, `archive`, `export`, `import`), mapped via `legacyKey` compatibility to existing domain permissions (`clinic:branches:read`, `clinic:tariffs:read`, `clinic:lab:read`, `clinic:pharmacy:read`, `clinic:finance:read`, `reference-data:read/write`) so existing roles keep seamless least-privilege behavior without breaking changes.
3. **Multi-Tenancy & Shared Reference Governance:**
   - `Geographic` (`cln_countries`), `Clinical Terminology` (`ICD10`/`LOINC`/`RXNORM`), `Blood Groups`, `Dosage Forms`, `Routes`, `Specimen Types`, and `UOMs` support **platform-shared system baselines (`tenant_id = 'system'`, `is_global_shared = true`)** readable by all tenants with per-tenant override/additions cleanly isolated via PostgreSQL RLS (`tenant_id = current_setting('app.current_tenant_id', true)` for all mutations).
   - Organization masters (`Services`, `Expense Categories`, `Insurance Providers`, `Suppliers`, `Lab Tests`, `Specializations`, `Departments`) remain **strictly tenant-scoped**.
4. **Data Quality, Bulk Safety & Auditability:**
   - Server-side `normalizeCode()` (uppercase + trim + `_`/`-` canonicalization) and case-insensitive uniqueness check (`LOWER(TRIM(name))`) returning crisp `409 Conflict` duplicate errors.
   - `DELETE` endpoints check active operational usage before delete and block unsafe removal (`409 Conflict`), offering `PATCH .../status` (`Active`, `Inactive`, `Archived`) instead.
   - Bulk status endpoints (`POST /masters/:key/bulk-status`) allowed strictly for safe reference dictionaries and blocked on financial/tax/clinical active items where bulk disable risks billing or order breakage.
   - CSV template/export/import integrated with `DataExchangeService` (`POST /masters/:key/import`, `GET /masters/:key/export`) and every mutation recorded via `AuditService.log()` with `beforeState`/`afterState` diffing.

---

## 9. Frontend Implementation Plan

### Package & Feature Architecture
1. **`packages/contracts/src/masters.ts`:** Shared DTO & registry types (`MasterCategoryId`, `MasterRegistryItem`, `MasterCategoryGroup`, `MasterRecordStatus`, `LookupOption`, `MasterDependencyConflict`).
2. **Global Header + Drawer (`apps/web/src/features/masters/` + `Header.tsx`):**
   - `MastersHeaderTrigger.tsx`: Compact accessible trigger placed right between `<NotificationDropdown />` and `<ProfileDropdown />` in `Header.tsx`.
   - `MastersDrawer.tsx`: Reusable right-side `@elovira/ui` `<Sheet side="right">` (`360–420px`) using React Query (`useMastersRegistry()`), client-side instant search across categories/masters/descriptions, collapsible category groups, keyboard navigation, permission filtering, active route highlighting, and dynamic item count badges.
3. **Reusable Enterprise Master Workspace Kit (`apps/web/src/features/masters/components/`):**
   - `MasterWorkspacePage.tsx`: Standardizes `<PageHeader>` (`breadcrumb`, `totalCount`, `Import CSV`, `Export CSV`, `Add New`), optional quick KPI chips, and `<DataTable>` with Global Density CSS variables (`--density-*`), saved views, search, status tabs (`All / Active / Inactive / Archived`), column visibility/resize, bulk activation/deactivation (when enabled), and standardized row actions (`View`, `Edit`, `Activate/Deactivate`, `Archive`, `Delete` with dependency explanation modal).
   - `MasterRecordFormModal.tsx`: Schema-driven React Hook Form + Zod dialog built on `@elovira/ui` (`Modal`, `FormField`, `FormGrid`, `Input`, `Select`, `Switch`, `Textarea`) supporting `Create`, `Edit`, and `View` (read-only audit metadata) modes, dependent dropdown hooks (`useMasterLookup(key, parentCode)`), and inline validation.
   - `GenericReferenceMasterPage.tsx`: Reusable route component powering standardized `reference_tables` lookups with custom column/parent configuration (so blood groups, dosage forms, specimen types, routes, symptoms, allergens, qualifications, consultation types, modalities, and service/test/drug/supplier categories share one battle-tested component without copy-paste!).
   - **Dedicated Domain Master Routes:** Rich multi-field masters (`Lab Tests + Reference Ranges`, `Procedures Catalog`, `Insurance Providers`, `Payment Methods`, `Expense Categories`, `Pincodes`, `UOMs`, `Diagnoses/ICD-10`, plus upgraded existing `Countries/States/Cities`, `Specializations`, `Departments`, `Designations`, `Medicines`, `Suppliers`, `Services`, `Packages`, `Tax Rates`, `Currencies`, `Cancellation Reasons`).
4. **Phase 5 Downstream Dropdown Replacements (Strict Parity & Zero Regression):**
   - Replace hardcoded `DEPARTMENTS` in `features/services/types/service.ts`, `AddServiceModal`, `EditServiceModal` -> Service Categories / `/clinic/departments`.
   - Replace hardcoded `COUNTRIES`, `STATES_BY_COUNTRY`, `CITIES_BY_STATE` in `AddLocationModal`, `EditLocationModal` -> cascade hooks on `/clinic/geographic/*`.
   - Replace hardcoded Specialty/Designation/BloodGroup `<SelectItem>` in `DoctorForm`, `AddStaffModal`, `EditStaffModal`, `PatientRegistrationForm` -> `useSpecializations()`, `useClinicDesignations()`, `useMasterLookup('BLOOD_GROUPS')`.
   - Replace hardcoded `MEDICINE_CATEGORIES` & `PHARMACY_LOCATIONS` in `AddMedicineModal`, `EditMedicineModal`, `PharmacistMedicinesList`, `AdjustStockModal`, `TransferStockModal` -> `useMasterLookup('DOSAGE_FORMS')` & `PHARMACY_STORES`.
   - Replace hardcoded `INSURER_OPTIONS` in `NewClaimModal` -> live `/masters/insurance-providers`.
   - Replace hardcoded Supplier Categories (`AddSupplierModal`/`EditSupplierModal`), Imaging Modalities (`RequestImagingModal`), Tax Jurisdictions (`InvoiceForm`), Expense Payment Methods (`AddExpenseModal`/`EditExpenseModal`), Visit Types (`ReceptionistNewAppointmentForm`), and Lab Categories (`UploadReportForm`) + wire ICD-10 / Symptoms / Allergens / Routes autocomplete into `EncounterClinicalOrdersPanel`.

---

## 10. Database Migration Requirements

Per `AGENTS.md` §3: add unnumbered `.sql` migration file(s) in `apps/api/src/infrastructure/database/migrations/` and register in `ORDERED_MIGRATION_FILES` inside [`migration-order.ts`](file:///c:/Users/Administrator/Downloads/elovira/apps/api/src/infrastructure/database/migration-order.ts):

1. **Migration file:** `enterprise_mdm_master_data_center.sql`
   - **Upgrade `reference_tables` & `reference_items`:** Add `parent_code`, `status`, `description`, `is_system`, `is_global_shared`, `updated_at`, `created_by`, `updated_by` cleanly (`ALTER TABLE ... ADD COLUMN IF NOT EXISTS`).
   - **Geographic hierarchy enhancements:** Add `iso_alpha3`, `phone_code`, `is_global_shared` to `cln_countries`; `state_code`, `country_id` to `cln_states`; `state_id`, `district_name`, `postal_code` to `cln_cities`; add `cln_pincodes` table with RLS & backfill country/state IDs safely.
   - **Healthcare & Clinical upgrades:**
     - Add `code` to `cln_specializations` & `hr_departments`; add `department_id` backfill to `hr_designations`.
     - Populate/activate `cln_terminology_concepts` or synchronize with `ReferenceDataService` + add `status` / `is_global_shared`.
     - Create `cln_procedures_catalog` (separate from transactional `cln_procedures`) with RLS (`tenant_isolation_policy`).
   - **Laboratory upgrades:** Add `test_category_code`, `specimen_type_code`, `uom_id` to `cln_lab_tests`; create normalized child table `cln_lab_reference_ranges` (`age_group`, `sex`, `min_value`, `max_value`, `critical_low`, `critical_high`, `unit`, `notes`, `status`, `ON DELETE CASCADE` on `cln_lab_tests(id)`) with RLS.
   - **Pharmacy / Supplier enhancements:** Add `address`, `city`, `country`, `contract_date`, `category_code` to `his_healthcare_suppliers` (removing repository hardcoded `'742 Evergreen Terrace'`!); add `drug_category_code`, `supplier_id`, `uom_code` to `cln_pharmacy_items`.
   - **Financial & Service Masters (Promoting JSON Blobs to Normalized Tables):**
     - Create `cln_payment_methods`, `cln_expense_categories`, `cln_cancellation_reasons`, `cln_insurance_providers` with `ENABLE` + `FORCE ROW LEVEL SECURITY` and uniqueness constraints `(tenant_id, LOWER(code))` / `(tenant_id, LOWER(name))`.
     - Include **idempotent `DO $$` data backfill block** migrating any existing tenant rows from `system_settings` keys (`finance.payment_methods`, `finance.expense_categories`, `clinic.cancellation_reasons`) into the new relational tables while preserving API read/write compatibility during cutover!
   - **Default Platform Seeds (`ON CONFLICT DO NOTHING`):** Seed baseline standardized lookups (`BLOOD_GROUPS`, `DOSAGE_FORMS`, `DRUG_CATEGORIES`, `ADMINISTRATION_ROUTES`, `SPECIMEN_TYPES`, `LAB_TEST_CATEGORIES`, `QUALIFICATIONS`, `CONSULTATION_TYPES`, `SERVICE_CATEGORIES`, `IMAGING_MODALITIES`, `SYMPTOMS`, `ALLERGENS`, `SUPPLIER_CATEGORIES`, default `cln_insurance_providers`, `cln_payment_methods`, `cln_expense_categories`, `cat_uoms`).

---

## 11. Proposed Sprint-Aligned Jira Enterprise Hierarchy (For Approval Before Creation)

> **Jira Project:** `Elovira` (`ELV`) | **Board:** `ELV` Board (`id: 2`) | **Target Sprints:** `ELV Sprint 3` (Planned/Future `id: 5` — Core Architecture, Header/Drawer Shell, Existing Masters & Geographic/Healthcare/Clinical Catalogs) + **`ELV Sprint 4`** (Follow-on Sprint — Lab/Medical/Financial/Service Masters, Downstream Dropdown Replacements, CSV Import/Export, RBAC & Full Verification)

```text
[EPIC-MDM] Implement Enterprise Master Data Management (MDM) Center
│
├── SPRINT 3 (Target: ELV Sprint 3 — Foundation, Header Drawer & Core Masters)
│   │
│   ├── [STORY-MDM-1] PostgreSQL MDM Schema, Reference Engine Upgrade & JSON-Blob Migration
│   │   ├── Target Branch Module: apps/api/src/infrastructure/database/
│   │   ├── Priority: High | Dependencies: None
│   │   ├── Acceptance Criteria:
│   │   │   1. `enterprise_mdm_master_data_center.sql` runs cleanly in `migration-order.ts`.
│   │   │   2. All new tables (`cln_payment_methods`, `cln_expense_categories`, `cln_insurance_providers`,
│   │   │      `cln_cancellation_reasons`, `cln_procedures_catalog`, `cln_lab_reference_ranges`, `cln_pincodes`)
│   │   │      have ENABLE + FORCE ROW LEVEL SECURITY and unique tenant+code indexes.
│   │   │   3. Existing `system_settings` blobs (`finance.payment_methods`, `finance.expense_categories`,
│   │   │      `clinic.cancellation_reasons`) backfill idempotently without data loss.
│   │   └── Sub-tasks:
│   │       ├── [SUB-1.1] Author unnumbered migration & register in `migration-order.ts`
│   │       ├── [SUB-1.2] Backfill `system_settings` JSON blobs & upgrade `ReferenceDataService`
│   │       └── [SUB-1.3] Seed baseline platform-shared & clinic default master taxonomies
│   │
│   ├── [STORY-MDM-2] Backend Centralized Master Registry, RBAC Catalog & Domain Adapters
│   │   ├── Target Modules: apps/api/src/modules/masters/, apps/api/src/modules/iam/, packages/contracts/
│   │   ├── Priority: High | Blocked By: [STORY-MDM-1]
│   │   ├── Acceptance Criteria:
│   │   │   1. `GET /masters/registry` returns permission-filtered categories, masters, routes & live counts.
│   │   │   2. Standardized duplicate prevention, normalized codes, soft deactivation & `409 Conflict` FK/usage
│   │   │      guards prevent unsafe deletion across all registered masters.
│   │   │   3. `AuditService.log()` records before/after diffs on every master create/update/archive/delete.
│   │   │   4. `CANONICAL_PERMISSION_CATALOG` registers granular `masters.*` permissions with legacy fallback.
│   │   └── Sub-tasks:
│   │       ├── [SUB-2.1] Define `@elovira/contracts` MDM types & backend `MastersRegistry`
│   │       ├── [SUB-2.2] Build `MastersController` / `MastersService` & generic lookup CRUD (`PATCH/DELETE/status`)
│   │       ├── [SUB-2.3] Add `masters.*` permissions, referential delete guards & `AuditService` integration
│   │       └── [SUB-2.4] Unit + integration tests for RBAC, RLS tenant isolation & duplicate/FK guards
│   │
│   ├── [STORY-MDM-3] Global Header Masters Trigger & Right-Side Navigation Drawer
│   │   ├── Target Modules: apps/web/src/components/layout/Header.tsx, apps/web/src/features/masters/
│   │   ├── Priority: High | Blocked By: [STORY-MDM-2]
│   │   ├── Acceptance Criteria:
│   │   │   1. Header displays Masters icon + "Masters" label strictly after `NotificationDropdown` and
│   │   │      before `ProfileDropdown`, styled via `--topbar-*` theme tokens.
│   │   │   2. Clicking opens right-side `@elovira/ui` Sheet (`360–420px`) with instant search, collapsible
│   │   │      categories, live counts, active route highlight & keyboard navigation.
│   │   │   3. Only permitted masters & non-empty categories render for any user role (SuperAdmin, Admin,
│   │   │      Doctor, Nurse, Receptionist, Pharmacist, Accountant).
│   │   │   4. Administration, Organization Settings & Transactional modules remain strictly excluded.
│   │   └── Sub-tasks:
│   │       ├── [SUB-3.1] Add `MastersHeaderTrigger` in `Header.tsx` between Notification & Profile
│   │       ├── [SUB-3.2] Build reusable `MastersDrawer` fed dynamically from `GET /masters/registry`
│   │       └── [SUB-3.3] Register `/masters/*` policies in `route-policies.ts` & add drawer RTL tests
│   │
│   └── [STORY-MDM-4] Reusable Master CRUD Framework + Geographic, Healthcare & Clinical Masters
│       ├── Target Modules: apps/web/src/features/masters/, geographic/doctors/clinical APIs & UI
│       ├── Priority: High | Blocked By: [STORY-MDM-2], [STORY-MDM-3]
│       ├── Acceptance Criteria:
│       │   1. Shared `MasterWorkspacePage` & `MasterRecordFormModal` support density, View/Edit/Create,
│       │      Active/Inactive/Archived lifecycle, and RHF + Zod validation.
│       │   2. Geographic (`Countries` w/ ISO3/phone, `States` w/ code, `Cities`, `Pincodes`), Healthcare
│       │      (`Specialties` + code, `Qualifications`, `Designations`, `Departments`), and Clinical
│       │      (`Diagnoses/ICD-10` CRUD, `Symptoms`, `Allergens`, `Procedures Catalog`, `Blood Groups`)
│       │      have full API + UI management.
│       └── Sub-tasks:
│           ├── [SUB-4.1] Build reusable `MasterWorkspacePage`, `GenericReferenceMasterPage` & `MasterRecordFormModal`
│           ├── [SUB-4.2] Enhance Geographic & Healthcare APIs/forms (`Country->State->City->Pincode`, Specialties/Qualifications)
│           └── [SUB-4.3] Build Diagnoses (`ICD-10/LOINC/RXNORM`), Symptoms, Allergens, Blood Groups & Procedures Catalog CRUD
│
├── SPRINT 4 (Target: ELV Sprint 4 — Catalogs, Financial/Service Masters, Integrations, Data Quality & QA)
│   │
│   ├── [STORY-MDM-5] Laboratory, Medical Catalog, Financial & Service Masters Completion
│   │   ├── Target Modules: laboratory/, pharmacy/, billing/, catalog/, branches/, web features/masters/
│   │   ├── Priority: High | Blocked By: [STORY-MDM-2], [STORY-MDM-4]
│   │   ├── Acceptance Criteria:
│   │   │   1. `Lab Tests` (`POST/PATCH/DELETE /clinic/lab/tests`) + `Test Categories`, `Specimen Types`,
│   │   │      `Reference Ranges` (age/sex intervals), and `Imaging Modalities` have dedicated Master UI + API.
│   │   │   2. `Medicines`, `Drug Categories`, `Dosage Forms`, `Routes of Administration`, `UOMs` (`cat_uoms` full CRUD),
│   │   │      `Pharmacy Stores`, `Suppliers` (removing hardcoded address fallback) & `Supplier Categories` work end-to-end.
│   │   │   3. `Payment Methods`, `Expense Categories`, `Insurance Providers`, `Tax Categories`, `Currencies`,
│   │   │      `Service Categories`, `Consultation Types`, and `Cancellation Reasons` run on normalized DB endpoints.
│   │   └── Sub-tasks:
│   │       ├── [SUB-5.1] Add Lab Tests CRUD + Reference Ranges, Specimen Types, Test Categories & Modalities
│   │       ├── [SUB-5.2] Expose UOMs full CRUD, Dosage Forms, Routes, Drug Categories, Stores & fix Supplier hardcoded address/manufacturer
│   │       └── [SUB-5.3] Wire Financial (`Payment Methods`, `Expense Categories`, `Insurance Providers`) & Service Masters (`Categories`, `Consultation Types`, `Cancellation Reasons`)
│   │
│   └── [STORY-MDM-6] Downstream Dropdown Integration, CSV Import/Export, Hardcoded Cleanup & E2E Verification
│       ├── Target Modules: doctors/, services/, locations/, pharmacy/, patients/, invoices/, clinical/, data-exchange/
│       ├── Priority: High | Blocked By: [STORY-MDM-4], [STORY-MDM-5]
│       ├── Acceptance Criteria:
│       │   1. Hardcoded arrays removed (`DEPARTMENTS`, `COUNTRIES/STATES/CITIES` constants, `MEDICINE_CATEGORIES`,
│       │      `PHARMACY_LOCATIONS`, `INSURER_OPTIONS`, `DoctorForm` specialties/designations/blood groups,
│       │      `AddStaffModal`/`PatientRegistrationForm` blood groups, `AddSupplierModal` categories,
│       │      `RequestImagingModal` modalities, `EncounterClinicalOrdersPanel` diagnoses/routes).
│       │   2. CSV template download, dry-run validation import (`DataExchangeService`) & CSV export work for masters.
│       │   3. Bulk Activate/Deactivate works on safe lookup masters & stays disabled on guarded clinical/financial masters.
│       │   4. Zero regressions: API typecheck & Jest pass, Web typecheck/lint/Vitest pass, RBAC/RLS + live UI verified.
│       └── Sub-tasks:
│           ├── [SUB-6.1] Replace hardcoded dropdowns in Clinical, Doctor, Staff & Patient modules with live master hooks
│           ├── [SUB-6.2] Replace hardcoded dropdowns in Pharmacy, Suppliers, Locations, Services & Claims/Invoices
│           ├── [SUB-6.3] Wire CSV Import (dry-run validation), CSV Export & safe Bulk Status actions across Masters
│           └── [SUB-6.4] Run full verification suite (API/Web typecheck, tests, RBAC/RLS & live Docker smoke test)
```

---

## Pre-Implementation Approval Checklist

Before creating Jira issues or editing application source files, please confirm:
1. **Master Scope & Exclusions:** Do you approve keeping **Doctors (`cln_practitioners`)** as a read-filtered directory quick-link, keeping **Branches (`cln_branches`) / Leave Types / Holidays / Bank Accounts / Document Paper Presets** outside Masters, and promoting **Payment Methods / Expense Categories / Cancellation Reasons** out of `system_settings` blobs?
2. **Sprint Allocation (`ELV` Board `2`):** Do you approve creating `[EPIC-MDM]` with Stories 1–4 assigned to **`ELV Sprint 3`** (`id: 5`) and Stories 5–6 in **`ELV Sprint 4`** (or prefer all 6 Stories consolidated into `ELV Sprint 3`)?
3. **Implementation Start:** Upon your approval, we will log the Jira hierarchy in project `ELV`, transition Sprint 3 tasks to `In Progress`, branch off `main`, and begin implementation.
