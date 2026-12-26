/**
 * @file icon-catalog.ts
 * @description Metadata catalog describing all 37 proprietary animated icons (Batches 1–3)
 * mapped strictly to real Elovira modules, sidebar entries, and workspace triggers.
 */

import type { IconCatalogMeta } from "./icon-types";

/** Complete audited metadata catalog backing registries, tests, and dev showcase. */
export const ELOVIRA_ICON_CATALOG: readonly IconCatalogMeta[] = [
  // Batch 1 · Clinical Core & MDM (7)
  { key: "patients", label: "Patients", batch: 1, category: "clinical", modules: ["registrations", "clinic_patients", "nurse_patients"], motionSummary: "Intake cross badge floats gently with soft pulse emphasis" },
  { key: "doctors", label: "Doctors", batch: 1, category: "clinical", modules: ["opd", "clinic_practitioners", "doctor_portal"], motionSummary: "Neck-wrapped stethoscope chest-piece bell rocks gently from collarbone" },
  { key: "appointments", label: "Appointments", batch: 1, category: "clinical", modules: ["scheduling", "clinic_appointments", "doc_appts"], motionSummary: "Confirmation stroke draws across schedule while dial hand sweeps" },
  { key: "encounters", label: "Encounters & Assessments", batch: 1, category: "clinical", modules: ["clin_assess", "clin_cds", "opd"], motionSummary: "Telemetry ECG waveform draws live + status node pulses" },
  { key: "prescriptions", label: "Prescriptions", batch: 1, category: "clinical", modules: ["doc_rx", "pharmacy"], motionSummary: "Dual-tone capsule lifts cleanly while dosage line draws" },
  { key: "medical_records", label: "Medical Records", batch: 1, category: "clinical", modules: ["patient-docs", "documents_printing"], motionSummary: "Clinical dossier document fans upward from Royal Blue pocket" },
  { key: "masters", label: "Masters MDM", batch: 1, category: "platform", modules: ["masters"], motionSummary: "Three-tier master data plates elevate in staggered sequence" },

  // Batch 2 · Diagnostics, Pharmacy, Nursing & Operations (13)
  { key: "vitals", label: "Vitals Monitoring", batch: 2, category: "clinical", modules: ["nurse_vitals", "clin_diabetes"], motionSummary: "Clinical heart double-beats softly while QRS waveform draws across chest" },
  { key: "telehealth", label: "Telehealth", batch: 2, category: "clinical", modules: ["telehealth", "opd"], motionSummary: "Live consultation signal dot pulses above telemedicine camera viewport" },
  { key: "health_checkup", label: "Health Checkup", batch: 2, category: "clinical", modules: ["health-checkup", "clinic_packages", "clin_camps"], motionSummary: "Preventive shield frames a rhythmic wellness heartbeat emblem" },
  { key: "queue", label: "Queue Management", batch: 2, category: "operations", modules: ["clinic_queue", "nurse_queue", "queue-display"], motionSummary: "Ordered queue token cards step upward while active token dot pulses" },
  { key: "kiosk", label: "Check-In Kiosk", batch: 2, category: "operations", modules: ["/kiosk", "registrations"], motionSummary: "Dispensed patient check-in pass floats smoothly out of kiosk slot" },
  { key: "duty_roster", label: "Duty Roster", batch: 2, category: "operations", modules: ["duty-roster", "docs_sched", "doc_schedule", "cset_hrs"], motionSummary: "Shift dial clock hand sweeps cleanly across scheduled duty sheet" },
  { key: "services", label: "Services & Tariffs", batch: 2, category: "operations", modules: ["ops_services", "health-checkup"], motionSummary: "Precision service gear rotates cleanly around medical cross center" },
  { key: "branches", label: "Branches & Locations", batch: 2, category: "operations", modules: ["ops_locations", "setup"], motionSummary: "Clinic location pin hovers cleanly above facility coordinate oval" },
  { key: "pharmacy", label: "Pharmacy", batch: 2, category: "diagnostics", modules: ["pharmacy", "pharm_meds", "pharm_orders"], motionSummary: "Dual-tone capsule floats smoothly inside protective dispensary shield" },
  { key: "inventory", label: "Inventory", batch: 2, category: "diagnostics", modules: ["inventory", "pharm_stock", "pharm_expiry", "pharm_xfer"], motionSummary: "Stacked supply cartons elevate sequentially with pulsing stock indicator" },
  { key: "purchase", label: "Purchase Orders", batch: 2, category: "diagnostics", modules: ["purchase", "pharm_po", "pharm_sup"], motionSummary: "Requisition voucher floats while vendor verification checkmark draws" },
  { key: "lab", label: "Laboratory", batch: 2, category: "diagnostics", modules: ["laboratory", "lab_group"], motionSummary: "Microscope barrel tilts gently while reagent sample glows subtly" },
  { key: "radiology", label: "Radiology / Imaging", batch: 2, category: "diagnostics", modules: ["radiology", "radiology_ris"], motionSummary: "Diagnostic scan beam sweeps smoothly across thoracic radiograph frame" },

  // Batch 3 · Finance, Workforce, IAM Governance & Platform Actions (17)
  { key: "billing", label: "Billing & Invoices", batch: 3, category: "finance", modules: ["billing", "fin_invoices", "inv_rec_pay"], motionSummary: "Invoice item bars draw cleanly paired with pulsing paid coin seal" },
  { key: "payments", label: "Payments Ledger", batch: 3, category: "finance", modules: ["fin_payments", "fset_bank"], motionSummary: "Foreground payment card lifts softly while verified settlement dot pulses" },
  { key: "accounts", label: "Accounts & Ledger", batch: 3, category: "finance", modules: ["accounts", "fin_txns", "fin_income"], motionSummary: "Upward financial trend arrow draws cleanly over treasury wallet" },
  { key: "expenses", label: "Expenses", batch: 3, category: "finance", modules: ["fin_expenses", "rep_exp"], motionSummary: "Expense summary stroke draws while deduction badge hovers cleanly" },
  { key: "insurance_claims", label: "Insurance Claims", batch: 3, category: "finance", modules: ["fin_claims", "billing"], motionSummary: "Coverage shield rises subtly as claim approval checkmark draws" },
  { key: "assets", label: "Medical Assets", batch: 3, category: "finance", modules: ["assets", "ops_assets"], motionSummary: "Biomedical telemetry trace sweeps smoothly above workstation bay" },
  { key: "employees", label: "Employees", batch: 3, category: "operations", modules: ["employee", "hrm_staff"], motionSummary: "Primary staff lead lifts gently ahead of supporting clinical team" },
  { key: "payroll", label: "HR & Payroll", batch: 3, category: "finance", modules: ["hr-payroll", "hrm_att", "hrm_leaves", "hrm_pay"], motionSummary: "Compensation seal floats & pulses beside employee profile" },
  { key: "users", label: "Users & Access", batch: 3, category: "platform", modules: ["iam_users", "setup"], motionSummary: "Credential key badge lifts smoothly beside user account identity" },
  { key: "roles", label: "Roles & Permissions", batch: 3, category: "platform", modules: ["iam_roles", "setup"], motionSummary: "Governance role node pulses while permission tick draws" },
  { key: "security", label: "Security & Audit Logs", batch: 3, category: "platform", modules: ["logs", "iam_security_group", "iam_simulator"], motionSummary: "Hardened padlock lifts cleanly with pulsing security verification dot" },
  { key: "setup", label: "System Setup", batch: 3, category: "platform", modules: ["setup", "system_settings", "website_settings"], motionSummary: "Twin interlocking precision gears counter-rotate cleanly on hover" },
  { key: "appearance", label: "Appearance Studio", batch: 3, category: "platform", modules: ["acc_appearance"], motionSummary: "Design brush rocks subtly while palette teal swatch pulses" },
  { key: "notifications", label: "Notification Center", batch: 3, category: "platform", modules: ["acc_notif_center", "header_bell"], motionSummary: "Notification bell rings cleanly around top pivot + unread alert dot pulses" },
  { key: "reports", label: "MIS & Analytics Reports", batch: 3, category: "platform", modules: ["mis-reports", "reports_group", "rep_pl"], motionSummary: "Metric bar columns elevate in sequence under drawing trend stroke" },
  { key: "support", label: "Support Desk", batch: 3, category: "platform", modules: ["support_group", "sup_tkt", "sup_ann"], motionSummary: "Helpdesk headset floats gently with pulsing live support node" },
  { key: "dashboard", label: "Command Dashboard", batch: 3, category: "platform", modules: ["dash_overview", "header_home"], motionSummary: "Live KPI quadrant lifts softly as embedded analytics curve draws" },

  // Masters Submenu Domain Icons (13)
  { key: "globe", label: "Countries", batch: 3, category: "platform", modules: ["masters/geographic/countries"], motionSummary: "Global latitude & meridian lattice lifts subtly inside orb" },
  { key: "regions", label: "States & Provinces", batch: 3, category: "platform", modules: ["masters/geographic/states"], motionSummary: "Folded region map floats gently with pulsing capital pin" },
  { key: "cities", label: "Cities & Districts", batch: 3, category: "operations", modules: ["masters/geographic/cities"], motionSummary: "Municipal skyline towers elevate sequentially on hover" },
  { key: "specialties", label: "Medical Specialties", batch: 3, category: "clinical", modules: ["masters/healthcare/specialties"], motionSummary: "Accreditation medallion rises above ribbon sash with pulse cross" },
  { key: "qualifications", label: "Qualifications", batch: 3, category: "clinical", modules: ["masters/healthcare/qualifications"], motionSummary: "Academic cap hovers cleanly with pulsing credential tassel" },
  { key: "allergens", label: "Allergens", batch: 3, category: "clinical", modules: ["masters/clinical/allergens"], motionSummary: "Clinical warning triangle pulses alert symbol clearly on hover" },
  { key: "procedures", label: "Clinical Procedures", batch: 3, category: "clinical", modules: ["masters/clinical/procedures"], motionSummary: "Clinical syringe elevates cleanly with teal plunger highlight" },
  { key: "blood_groups", label: "Blood Groups", batch: 3, category: "clinical", modules: ["masters/clinical/blood-groups"], motionSummary: "Blood droplet pulses smoothly with centered medical cross" },
  { key: "uoms", label: "Units of Measurement", batch: 3, category: "diagnostics", modules: ["masters/medical-catalog/uoms"], motionSummary: "Precision calibration ruler tilts subtly around center" },
  { key: "routes", label: "Administration Routes", batch: 3, category: "diagnostics", modules: ["masters/medical-catalog/routes"], motionSummary: "Dosage pathway draws smoothly toward floating arrow indicator" },
  { key: "specimens", label: "Specimen Types", batch: 3, category: "diagnostics", modules: ["masters/laboratory/specimen-types"], motionSummary: "Clinical sample tube rocks gently with pulsing teal reagent" },
  { key: "taxes", label: "Tax & GST Categories", batch: 3, category: "finance", modules: ["masters/financial/tax-categories"], motionSummary: "Percentage nodes float & pulse inside Royal Blue tax badge" },
  { key: "tags", label: "Catalog Categories & Tags", batch: 3, category: "operations", modules: ["masters/services/service-categories", "masters/laboratory/test-categories"], motionSummary: "Classification label floats smoothly with pulsing tag grommet" },
];
