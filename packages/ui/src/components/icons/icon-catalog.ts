/**
 * @file icon-catalog.ts
 * @description Metadata catalog describing all 79 proprietary animated icons
 * mapped strictly to real Elovira modules, sidebar entries, submenus, and workspace triggers.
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

  // Module & Submenu Domain Icons (29)
  { key: "inbox_requests", label: "Appointment & Review Requests", batch: 3, category: "operations", modules: ["doc_requests", "doc_leaves", "appts_req", "sup_tkt"], motionSummary: "Incoming request voucher fans cleanly above inbox receiver with active pulse" },
  { key: "reviews", label: "Patient Reviews", batch: 3, category: "clinical", modules: ["doc_reviews", "opd"], motionSummary: "Feedback star emblem lifts smoothly inside dialogue badge" },
  { key: "clinical_notes", label: "Clinical Notes", batch: 3, category: "clinical", modules: ["nurse_notes", "sset_stpl"], motionSummary: "Drafting stylus rocks subtly as clinical progress lines draw" },
  { key: "insights", label: "Clinical Insights (CDS)", batch: 3, category: "clinical", modules: ["clin_cds", "nurse_spo2"], motionSummary: "Telemetry arc draws cleanly while diagnostic insight core pulses" },
  { key: "critical_alerts", label: "Critical & Suspicious Alerts", batch: 3, category: "clinical", modules: ["nurse_alerts", "sec_events", "set_maint"], motionSummary: "Emergency warning beacon pulses clarity node and signal rays" },
  { key: "medical_camps", label: "Medical Camps", batch: 3, category: "clinical", modules: ["clin_camps", "health-checkup"], motionSummary: "Outreach pavilion cross rises gently above clinic canopy" },
  { key: "templates", label: "Document & Notification Templates", batch: 3, category: "platform", modules: ["doc_tpls", "aset_itpl", "sset_etpl"], motionSummary: "Modular blueprint blocks stagger sequentially on layout sheet" },
  { key: "paper_sizes", label: "Paper Sizes & Dimensions", batch: 3, category: "platform", modules: ["doc_paper", "patient-docs"], motionSummary: "Corner trim brackets float smoothly around printable page frame" },
  { key: "printer", label: "Print Defaults", batch: 3, category: "platform", modules: ["doc_print", "patient-docs"], motionSummary: "Printed sheet fans downward cleanly from enterprise printer output bay" },
  { key: "pdf_doc", label: "PDF & Legal Specifications", batch: 3, category: "platform", modules: ["doc_pdf", "acc_terms"], motionSummary: "Specification bars draw sharply beside pulsing verification seal" },
  { key: "spreadsheet", label: "Excel & CSV Exports", batch: 3, category: "platform", modules: ["doc_exp", "patient-docs"], motionSummary: "Teal export badge elevates smoothly beside tabular worksheet grid" },
  { key: "history", label: "Export & Audit History", batch: 3, category: "platform", modules: ["doc_hist", "sec_audit"], motionSummary: "Audit hand sweeps clockwise while rewind chevron rocks subtly" },
  { key: "upload", label: "Uploads & System Updates", batch: 3, category: "diagnostics", modules: ["lab_upload", "oset_upd"], motionSummary: "Upload packet rises smoothly above receiving transfer tray" },
  { key: "expiry_alerts", label: "Batch Expiry Alerts", batch: 3, category: "diagnostics", modules: ["pharm_expiry", "inventory"], motionSummary: "Teal deadline indicator pulses beside pharmacy hourglass chamber" },
  { key: "transfers", label: "Stock & Ledger Transfers", batch: 3, category: "finance", modules: ["pharm_xfer", "fin_txns"], motionSummary: "Bi-directional exchange lanes stagger cleanly in opposite motion" },
  { key: "suppliers", label: "Suppliers & Vendors", batch: 3, category: "diagnostics", modules: ["pharm_sup", "purchase"], motionSummary: "Medical supply carrier glides smoothly above transport wheelbase" },
  { key: "signature", label: "Digital Signatures", batch: 3, category: "finance", modules: ["aset_sig", "billing"], motionSummary: "Calligraphy nib rocks gently while signing smooth vector ink stroke" },
  { key: "bank", label: "Bank & Treasury Accounts", batch: 3, category: "finance", modules: ["fset_bank", "accounts"], motionSummary: "Treasury pediment hovers softly with pulsing vault center node" },
  { key: "attendance", label: "Staff Attendance", batch: 3, category: "operations", modules: ["hrm_att", "hr-payroll"], motionSummary: "Verification badge lifts cleanly as check-in tick stroke draws" },
  { key: "leaves", label: "Employee Leaves", batch: 3, category: "operations", modules: ["hrm_leaves", "hr-payroll"], motionSummary: "Time-off leaf emblem floats softly across leave calendar sheet" },
  { key: "holidays", label: "Clinic Holidays", batch: 3, category: "operations", modules: ["hrm_hol", "hr-payroll"], motionSummary: "Holiday star crest pulses cleanly inside calendar window" },
  { key: "working_hours", label: "Working Hours & Cron Jobs", batch: 3, category: "operations", modules: ["cset_hrs", "oset_cron", "queue_wait"], motionSummary: "Precision clock hand sweeps smoothly around business-hours dial" },
  { key: "simulator", label: "IAM Policy Simulator", batch: 3, category: "platform", modules: ["iam_simulator", "logs"], motionSummary: "Execution trigger pulses cleanly inside protective IAM test shield" },
  { key: "network", label: "Trusted Networks & Integrations", batch: 3, category: "platform", modules: ["sec_networks", "sset_int"], motionSummary: "Central integration hub pulses while satellite endpoints stagger" },
  { key: "messages", label: "Messages & Email Config", batch: 3, category: "platform", modules: ["sup_msg", "sset_email"], motionSummary: "Dispatch note card rises cleanly above sealed envelope fold" },
  { key: "delete_requests", label: "Account Deletion Requests", batch: 3, category: "platform", modules: ["iam_delete_req", "setup"], motionSummary: "Archival removal badge pulses beside deactivated user identity" },
  { key: "preferences", label: "Preferences & Cache Controls", batch: 3, category: "platform", modules: ["cset_appt", "app_settings", "set_prefs", "acc_notif", "oset_cache"], motionSummary: "Tactile preference equalizer knobs stagger smoothly along rails" },
  { key: "languages", label: "Languages & Localization", batch: 3, category: "platform", modules: ["set_lang", "setup"], motionSummary: "Foreground language glyph tile floats smoothly above locale badge" },
  { key: "backup", label: "System Backups", batch: 3, category: "platform", modules: ["oset_sysb", "setup"], motionSummary: "Verified shield badge floats cleanly over cloud recovery vault" },
];
