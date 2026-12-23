-- ============================================================================
-- Migration 027: Enterprise Hospital Information System (HIS) Service Packages
-- ============================================================================
-- Relational Schema for Module 03: Service Packages, Bundles & Health Checkups
-- Supporting Fixed Bundles, Inclusions/Exclusions, Patient Enrollments & Redemptions
--
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

-- 1. Hospital Service Packages Master Table
CREATE TABLE IF NOT EXISTS his_service_packages (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL REFERENCES his_branches(id) ON DELETE RESTRICT,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(64) NOT NULL,
  specialty VARCHAR(128) NOT NULL,
  package_type VARCHAR(64) NOT NULL DEFAULT 'DISCOUNTED_BUNDLE',
  validity_days INTEGER NOT NULL DEFAULT 90,
  base_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  package_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  discount_percentage NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  tax_rate NUMERIC(5, 2) NOT NULL DEFAULT 5.00,
  final_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  inclusions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  exclusions_text TEXT,
  is_insurance_eligible BOOLEAN NOT NULL DEFAULT true,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  metadata_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_his_package_code UNIQUE (tenant_id, code)
);

ALTER TABLE his_service_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_service_packages FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_service_packages
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_packages_tenant ON his_service_packages(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_packages_branch ON his_service_packages(tenant_id, branch_id);
CREATE INDEX IF NOT EXISTS idx_his_packages_category ON his_service_packages(tenant_id, category);
CREATE INDEX IF NOT EXISTS idx_his_packages_specialty ON his_service_packages(tenant_id, specialty);
CREATE INDEX IF NOT EXISTS idx_his_packages_status ON his_service_packages(tenant_id, status);

-- 2. Patient Package Enrollments & Subscriptions
CREATE TABLE IF NOT EXISTS his_patient_package_enrollments (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL REFERENCES his_branches(id) ON DELETE RESTRICT,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  package_id VARCHAR(64) NOT NULL REFERENCES his_service_packages(id) ON DELETE RESTRICT,
  package_code VARCHAR(64) NOT NULL,
  package_name VARCHAR(255) NOT NULL,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMPTZ NOT NULL,
  total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  payment_status VARCHAR(32) NOT NULL DEFAULT 'PAID',
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  items_utilization_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  utilization_logs_count INTEGER NOT NULL DEFAULT 0,
  metadata_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_patient_package_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_patient_package_enrollments FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_patient_package_enrollments
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_enrollments_tenant ON his_patient_package_enrollments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_enrollments_patient ON his_patient_package_enrollments(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_enrollments_package ON his_patient_package_enrollments(tenant_id, package_id);
CREATE INDEX IF NOT EXISTS idx_his_enrollments_status ON his_patient_package_enrollments(tenant_id, status);

-- 3. Entitlement Utilization & Clinical Redemption Logs
CREATE TABLE IF NOT EXISTS his_package_utilization_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  enrollment_id VARCHAR(64) NOT NULL REFERENCES his_patient_package_enrollments(id) ON DELETE CASCADE,
  patient_id VARCHAR(64) NOT NULL,
  encounter_id VARCHAR(64),
  item_type VARCHAR(64) NOT NULL,
  item_code VARCHAR(64) NOT NULL,
  item_name VARCHAR(255) NOT NULL,
  quantity_consumed INTEGER NOT NULL DEFAULT 1,
  practitioner_id VARCHAR(64),
  consumed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_package_utilization_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_package_utilization_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_package_utilization_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_pkg_util_tenant ON his_package_utilization_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_pkg_util_enrollment ON his_package_utilization_logs(tenant_id, enrollment_id);
CREATE INDEX IF NOT EXISTS idx_his_pkg_util_patient ON his_package_utilization_logs(tenant_id, patient_id);
