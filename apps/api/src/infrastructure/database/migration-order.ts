/**
 * @fileoverview Deterministic Schema Migration Execution Order Manifest
 * @module infrastructure/database/migration-order
 * @description
 * Defines the explicit execution order for unnumbered PostgreSQL migration scripts
 * so foreign keys, ALTER TABLE statements, and RLS policies execute deterministically
 * regardless of filename alphabetical order.
 */

export const ORDERED_MIGRATION_FILES: readonly string[] = [
  'initial_core_schema.sql',
  'hierarchy_and_metadata.sql',
  'shared_services.sql',
  'teams_tasks_notifications.sql',
  'scheduling_localization_branding.sql',
  'search_mdm_exchange_reporting_numbering.sql',
  'governance_connectors_backup_plugins.sql',
  'trash_comments_migrations_history_secops.sql',
  'row_level_security.sql',
  'advanced_enterprise_capabilities.sql',
  'durable_job_queue.sql',
  'wave1_core_commerce_and_inventory.sql',
  'wave2_commercial_cycle_and_settlement.sql',
  'wave3_operational_logistics_and_wallets.sql',
  'wave4_advanced_domain_extensions.sql',
  'wave5_fleet_assets_telematics_storefront.sql',
  'wave6_enterprise_hr_and_payroll.sql',
  'transactional_outbox_and_orchestration.sql',
  'subcontracting_outside_processing.sql',
  'banking_reconciliation_and_statements.sql',
  'subscriptions_and_recurring_billing.sql',
  'child_tables_tenant_isolation_and_rls.sql',
  'erpnext_assets_projects_quality_regional.sql',
  'clinic_management_system.sql',
  'hospital_information_system.sql',
  'his_telehealth.sql',
  'his_service_packages.sql',
  'his_clinical_assessments.sql',
  'his_patient_vitals.sql',
  'his_clinical_insights.sql',
  'his_electronic_health_records.sql',
  'his_nursing_station.sql',
  'his_cath_lab.sql',
  'his_ward_management.sql',
  'his_operation_theatre.sql',
  'his_inventory_management.sql',
  'his_blood_bank.sql',
  'his_pharmacy_management.sql',
  'his_laboratory_management.sql',
  'his_ris_pacs.sql',
  'his_medical_camp.sql',
  'his_diabetes_care.sql',
  'his_daycare_management.sql',
  'his_discharge_management.sql',
  'his_treatment_plan.sql',
  'his_patient_registration.sql',
  'his_appointment_management.sql',
  'his_queue_management.sql',
  'his_billing_and_invoicing.sql',
  'his_revenue_cycle_tpa.sql',
  'his_tax_configurations.sql',
  'his_payment_management.sql',
  'his_accounts_receivable.sql',
  'his_accounts_payable.sql',
  'his_general_ledger.sql',
  'his_banking_and_payment_gateway.sql',
  'his_expense_management.sql',
  'his_financial_reporting.sql',
  'his_clinical_reports.sql',
  'his_hrms.sql',
  'his_crm_healthcare.sql',
  'his_supplier_management.sql',
  'his_purchase_management.sql',
  'his_stock_management.sql',
  'his_visitors_management.sql',
  'his_user_activity_tracking.sql',
  'his_role_based_access.sql',
  'his_geofencing.sql',
  'his_data_encryption.sql',
  'his_communications_notifications.sql',
  'his_multilingual.sql',
  'his_multitenancy_multilocation.sql',
  'his_system_config_deployment.sql',
  'his_white_labelling.sql',
  'his_offline_data_sync.sql',
  'his_analytics.sql',
  'his_fhir_and_hl7.sql',
  'his_abdm_india.sql',
  'core_enterprise_geofencing.sql',
  'his_abdm_india_v3.sql',
  'his_maternity_neonatal.sql',
  'his_visual_bed_management.sql',
  'his_drug_safety_and_adr.sql',
  'his_clinical_order_bundles.sql',
  'his_mpi_patient_merge.sql',
  'his_clinical_forms_builder.sql',
  'clinic_doctor_reviews.sql',
  'iam_memberships_and_patient_link.sql',
  'encryption_kms_hardening.sql',
  'packages_and_billing_unification.sql',
  'cln_tariffs_category_flexibility.sql',
  'phase4_messaging_pacs_kiosk.sql',
  'phase5_specialty_and_enterprise.sql',
  'enterprise_cms_workspace_hrm_geo.sql',
  'notification_template_status_and_currency_active.sql',
  'enterprise_iam_rbac_abac.sql',
  'iam_permission_catalog_and_rls_fixes.sql',
  'unified_dashboard_preferences.sql',
  'fast_lock_sessions.sql',
  'enterprise_ip_access_control.sql',
  'enterprise_document_print_export_engine.sql',
  'document_layout_watermark_controls.sql',
  'enterprise_table_views_preferences.sql',
  'enterprise_global_search.sql',
  'command_center_upgrade.sql',
  'enterprise_notification_center.sql',
  'enterprise_mdm_master_data_center.sql',
];

const ORDER_INDEX_MAP = new Map<string, number>(
  ORDERED_MIGRATION_FILES.map((name, index) => [name, index]),
);

/** Normalizes legacy numbered migration keys (`001_foo.sql`) to name-only format (`foo.sql`). */
export function normalizeMigrationKey(filename: string): string {
  return filename.replace(/^\d+_/, '');
}

/** Sorts discovered `.sql` files deterministically according to the migration manifest, then alphabetically. */
export function sortMigrationFiles(files: readonly string[]): string[] {
  return [...files].sort((a, b) => {
    const idxA = ORDER_INDEX_MAP.get(normalizeMigrationKey(a));
    const idxB = ORDER_INDEX_MAP.get(normalizeMigrationKey(b));
    if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
    if (idxA !== undefined) return -1;
    if (idxB !== undefined) return 1;
    return a.localeCompare(b);
  });
}
