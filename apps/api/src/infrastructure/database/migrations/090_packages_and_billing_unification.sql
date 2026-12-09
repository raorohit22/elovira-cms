-- Migration: 090_packages_and_billing_unification.sql
-- Unifies service packages FK alignment with cln_branches and enriches cln_invoices
-- with regional tax breakdown and GST HSN/SAC compliance metadata.

ALTER TABLE his_service_packages
  DROP CONSTRAINT IF EXISTS his_service_packages_branch_id_fkey;

ALTER TABLE his_service_packages
  ALTER COLUMN branch_id DROP NOT NULL;

ALTER TABLE his_patient_package_enrollments
  DROP CONSTRAINT IF EXISTS his_patient_package_enrollments_branch_id_fkey;

ALTER TABLE his_patient_package_enrollments
  ALTER COLUMN branch_id DROP NOT NULL;

ALTER TABLE cln_invoices
  ADD COLUMN IF NOT EXISTS country_code VARCHAR(8),
  ADD COLUMN IF NOT EXISTS hsn_sac_code VARCHAR(32),
  ADD COLUMN IF NOT EXISTS tax_breakdown JSONB NOT NULL DEFAULT '[]'::jsonb;
