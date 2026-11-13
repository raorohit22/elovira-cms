-- ============================================================================
-- Migration 085: Enterprise Master Patient Index (EMPI) & Patient Merge Suite
-- Aligned with OpenMRS Core PatientService, IHE PIX/PDQ, and HL7 FHIR Patient
-- ============================================================================

-- 1. Table: Candidate duplicate patient pairs detected by EMPI engine
CREATE TABLE IF NOT EXISTS his_mpi_duplicate_candidates (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    patient_a_id VARCHAR(64) NOT NULL,
    patient_b_id VARCHAR(64) NOT NULL,
    confidence_score NUMERIC(5, 2) NOT NULL, -- 0.00 to 100.00
    match_category VARCHAR(32) NOT NULL,     -- 'CERTAIN_MATCH', 'PROBABLE_MATCH', 'POSSIBLE_MATCH'
    match_breakdown_json JSONB NOT NULL,    -- Detailed scoring components (National ID, Phone, Name, DOB, etc.)
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING_REVIEW', -- 'PENDING_REVIEW', 'MERGED', 'DISMISSED'
    dismissed_by_staff_id VARCHAR(64),
    dismissed_reason TEXT,
    detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_mpi_dup_tenant FOREIGN KEY (tenant_id) REFERENCES app_tenants(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_mpi_dup_tenant_status ON his_mpi_duplicate_candidates (tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_mpi_dup_patients ON his_mpi_duplicate_candidates (tenant_id, patient_a_id, patient_b_id);

-- 2. Table: Patient chart merge audit log with comprehensive clinical entity remapping tracking
CREATE TABLE IF NOT EXISTS his_patient_merge_audits (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    source_patient_id VARCHAR(64) NOT NULL,
    source_mrn VARCHAR(64) NOT NULL,
    source_patient_name VARCHAR(255) NOT NULL,
    target_patient_id VARCHAR(64) NOT NULL,
    target_mrn VARCHAR(64) NOT NULL,
    target_patient_name VARCHAR(255) NOT NULL,
    merged_by_staff_id VARCHAR(64) NOT NULL,
    merged_by_staff_name VARCHAR(255) NOT NULL,
    reason TEXT NOT NULL,
    remapped_counts_json JSONB NOT NULL, -- Counts of remapped Rx, Labs, Radiology, Encounters, etc.
    surviving_historical_mrns JSONB NOT NULL DEFAULT '[]'::jsonb,
    merged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_mpi_merge_tenant FOREIGN KEY (tenant_id) REFERENCES app_tenants(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_mpi_merge_tenant_target ON his_patient_merge_audits (tenant_id, target_patient_id);
CREATE INDEX IF NOT EXISTS idx_mpi_merge_tenant_source ON his_patient_merge_audits (tenant_id, source_patient_id);

-- 3. Row-Level Security (RLS)
ALTER TABLE his_mpi_duplicate_candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_patient_merge_audits ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'mpi_duplicate_tenant_isolation') THEN
        CREATE POLICY mpi_duplicate_tenant_isolation ON his_mpi_duplicate_candidates
            FOR ALL USING (tenant_id = CURRENT_SETTING('app.current_tenant_id', true));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'mpi_merge_audit_tenant_isolation') THEN
        CREATE POLICY mpi_merge_audit_tenant_isolation ON his_patient_merge_audits
            FOR ALL USING (tenant_id = CURRENT_SETTING('app.current_tenant_id', true));
    END IF;
END $$;
