-- ============================================================================
-- Migration 023: ERPNext Enterprise Modules
-- Assets Lifecycle, Project Management, Quality Management & Regional Localization
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. ASSETS LIFECYCLE & CAPITALIZATION
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS ast_categories (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    category_name VARCHAR(128) NOT NULL,
    depreciation_method VARCHAR(32) NOT NULL DEFAULT 'STRAIGHT_LINE' CHECK (depreciation_method IN ('STRAIGHT_LINE', 'DOUBLE_DECLINING', 'WRITTEN_DOWN_VALUE')),
    useful_life_months INT NOT NULL DEFAULT 36,
    fixed_asset_account_id VARCHAR(64),
    accumulated_depr_account_id VARCHAR(64),
    depr_expense_account_id VARCHAR(64),
    cwip_account_id VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ast_categories_name UNIQUE (tenant_id, category_name)
);
CREATE INDEX IF NOT EXISTS idx_ast_categories_tenant ON ast_categories(tenant_id);

CREATE TABLE IF NOT EXISTS ast_depreciation_schedules (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    asset_id VARCHAR(64) NOT NULL REFERENCES ast_assets(id) ON DELETE CASCADE,
    schedule_date DATE NOT NULL,
    depreciation_amount NUMERIC(15, 2) NOT NULL,
    accumulated_amount NUMERIC(15, 2) NOT NULL,
    book_value NUMERIC(15, 2) NOT NULL,
    is_posted BOOLEAN NOT NULL DEFAULT FALSE,
    journal_entry_id VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ast_depr_sched_tenant ON ast_depreciation_schedules(tenant_id, asset_id);
CREATE INDEX IF NOT EXISTS idx_ast_depr_sched_date ON ast_depreciation_schedules(tenant_id, schedule_date, is_posted);

CREATE TABLE IF NOT EXISTS ast_value_adjustments (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    asset_id VARCHAR(64) NOT NULL REFERENCES ast_assets(id) ON DELETE CASCADE,
    adjustment_date DATE NOT NULL,
    previous_value NUMERIC(15, 2) NOT NULL,
    adjusted_value NUMERIC(15, 2) NOT NULL,
    difference_amount NUMERIC(15, 2) NOT NULL,
    reason TEXT NOT NULL,
    journal_entry_id VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ast_val_adj_tenant ON ast_value_adjustments(tenant_id, asset_id);

CREATE TABLE IF NOT EXISTS ast_disposals (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    asset_id VARCHAR(64) NOT NULL REFERENCES ast_assets(id) ON DELETE CASCADE,
    disposal_date DATE NOT NULL,
    disposal_type VARCHAR(32) NOT NULL DEFAULT 'SCRAP' CHECK (disposal_type IN ('SCRAP', 'SALE')),
    sale_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    cost_cleared NUMERIC(15, 2) NOT NULL,
    accumulated_depr_cleared NUMERIC(15, 2) NOT NULL,
    net_gain_loss NUMERIC(15, 2) NOT NULL,
    journal_entry_id VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ast_disposals_tenant ON ast_disposals(tenant_id, asset_id);

CREATE TABLE IF NOT EXISTS ast_movements (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    asset_id VARCHAR(64) NOT NULL REFERENCES ast_assets(id) ON DELETE CASCADE,
    movement_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    from_location VARCHAR(128),
    to_location VARCHAR(128) NOT NULL,
    from_custodian VARCHAR(64),
    to_custodian VARCHAR(64) NOT NULL,
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ast_movements_tenant ON ast_movements(tenant_id, asset_id);

-- ----------------------------------------------------------------------------
-- 2. PROJECTS, TASKS & BILLABLE TIMESHEETS
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS prj_projects (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    project_code VARCHAR(64) NOT NULL,
    project_name VARCHAR(255) NOT NULL,
    customer_id VARCHAR(64),
    project_type VARCHAR(32) NOT NULL DEFAULT 'CLIENT' CHECK (project_type IN ('CLIENT', 'INTERNAL')),
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED')),
    priority VARCHAR(32) NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    start_date DATE NOT NULL,
    expected_end_date DATE,
    actual_end_date DATE,
    estimated_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    total_budget NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    actual_labor_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    actual_material_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    billing_rate NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    percent_complete NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_prj_project_code UNIQUE (tenant_id, project_code)
);
CREATE INDEX IF NOT EXISTS idx_prj_projects_tenant ON prj_projects(tenant_id);
CREATE INDEX IF NOT EXISTS idx_prj_projects_status ON prj_projects(tenant_id, status);

CREATE TABLE IF NOT EXISTS prj_tasks (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    project_id VARCHAR(64) NOT NULL REFERENCES prj_projects(id) ON DELETE CASCADE,
    parent_task_id VARCHAR(64) REFERENCES prj_tasks(id) ON DELETE SET NULL,
    task_name VARCHAR(255) NOT NULL,
    description TEXT,
    priority VARCHAR(32) NOT NULL DEFAULT 'MEDIUM',
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'WORKING', 'PENDING_REVIEW', 'COMPLETED', 'CANCELLED')),
    is_milestone BOOLEAN NOT NULL DEFAULT FALSE,
    expected_duration_days INT NOT NULL DEFAULT 1,
    progress_percent NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_prj_tasks_tenant ON prj_tasks(tenant_id, project_id);

CREATE TABLE IF NOT EXISTS prj_task_dependencies (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    predecessor_task_id VARCHAR(64) NOT NULL REFERENCES prj_tasks(id) ON DELETE CASCADE,
    successor_task_id VARCHAR(64) NOT NULL REFERENCES prj_tasks(id) ON DELETE CASCADE,
    dependency_type VARCHAR(32) NOT NULL DEFAULT 'FINISH_TO_START' CHECK (dependency_type IN ('FINISH_TO_START', 'START_TO_START')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_prj_task_dep_tenant ON prj_task_dependencies(tenant_id, predecessor_task_id);

CREATE TABLE IF NOT EXISTS prj_activity_types (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    activity_name VARCHAR(128) NOT NULL,
    standard_costing_rate NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    standard_billing_rate NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_prj_act_name UNIQUE (tenant_id, activity_name)
);
CREATE INDEX IF NOT EXISTS idx_prj_act_types_tenant ON prj_activity_types(tenant_id);

CREATE TABLE IF NOT EXISTS prj_timesheets (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    timesheet_code VARCHAR(64) NOT NULL,
    employee_id VARCHAR(64) NOT NULL,
    project_id VARCHAR(64) NOT NULL REFERENCES prj_projects(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SUBMITTED', 'BILLED', 'CANCELLED')),
    total_billable_hours NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
    total_non_billable_hours NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
    total_billable_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    total_costing_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    sales_invoice_id VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_prj_timesheet_code UNIQUE (tenant_id, timesheet_code)
);
CREATE INDEX IF NOT EXISTS idx_prj_timesheets_tenant ON prj_timesheets(tenant_id, project_id);

CREATE TABLE IF NOT EXISTS prj_timesheet_entries (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    timesheet_id VARCHAR(64) NOT NULL REFERENCES prj_timesheets(id) ON DELETE CASCADE,
    activity_type_id VARCHAR(64) NOT NULL REFERENCES prj_activity_types(id),
    task_id VARCHAR(64) REFERENCES prj_tasks(id),
    from_time TIMESTAMPTZ NOT NULL,
    to_time TIMESTAMPTZ NOT NULL,
    hours NUMERIC(6, 2) NOT NULL,
    billing_rate NUMERIC(15, 2) NOT NULL,
    costing_rate NUMERIC(15, 2) NOT NULL,
    is_billable BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_prj_timesheet_entries ON prj_timesheet_entries(tenant_id, timesheet_id);

-- ----------------------------------------------------------------------------
-- 3. QUALITY MANAGEMENT, INSPECTIONS & CAPA
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS qa_inspection_templates (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    template_code VARCHAR(64) NOT NULL,
    template_name VARCHAR(128) NOT NULL,
    item_category VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_qa_template_code UNIQUE (tenant_id, template_code)
);
CREATE INDEX IF NOT EXISTS idx_qa_templates_tenant ON qa_inspection_templates(tenant_id);

CREATE TABLE IF NOT EXISTS qa_template_parameters (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    template_id VARCHAR(64) NOT NULL REFERENCES qa_inspection_templates(id) ON DELETE CASCADE,
    parameter_name VARCHAR(128) NOT NULL,
    parameter_type VARCHAR(32) NOT NULL DEFAULT 'NUMERIC' CHECK (parameter_type IN ('NUMERIC', 'PASS_FAIL', 'TEXT')),
    target_value NUMERIC(15, 4),
    min_tolerance NUMERIC(15, 4),
    max_tolerance NUMERIC(15, 4),
    acceptance_criteria VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_qa_temp_params_tenant ON qa_template_parameters(tenant_id, template_id);

CREATE TABLE IF NOT EXISTS qa_inspections (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    inspection_code VARCHAR(64) NOT NULL,
    reference_type VARCHAR(32) NOT NULL CHECK (reference_type IN ('PURCHASE_RECEIPT', 'WORK_ORDER', 'DELIVERY_NOTE', 'STANDALONE')),
    reference_id VARCHAR(64),
    item_id VARCHAR(64) NOT NULL,
    lot_number VARCHAR(128),
    sample_size INT NOT NULL DEFAULT 1,
    inspected_qty NUMERIC(15, 4) NOT NULL DEFAULT 1.0000,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED')),
    inspector_id VARCHAR(64) NOT NULL,
    inspection_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_qa_inspection_code UNIQUE (tenant_id, inspection_code)
);
CREATE INDEX IF NOT EXISTS idx_qa_inspections_tenant ON qa_inspections(tenant_id, reference_type, reference_id);

CREATE TABLE IF NOT EXISTS qa_inspection_readings (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    inspection_id VARCHAR(64) NOT NULL REFERENCES qa_inspections(id) ON DELETE CASCADE,
    parameter_id VARCHAR(64),
    parameter_name VARCHAR(128) NOT NULL,
    reading_value NUMERIC(15, 4),
    test_result VARCHAR(16) NOT NULL CHECK (test_result IN ('PASS', 'FAIL')),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_qa_readings_tenant ON qa_inspection_readings(tenant_id, inspection_id);

CREATE TABLE IF NOT EXISTS qa_non_conformances (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    ncr_code VARCHAR(64) NOT NULL,
    inspection_id VARCHAR(64) REFERENCES qa_inspections(id),
    severity VARCHAR(32) NOT NULL DEFAULT 'MAJOR' CHECK (severity IN ('MINOR', 'MAJOR', 'CRITICAL')),
    description TEXT NOT NULL,
    defective_qty NUMERIC(15, 4) NOT NULL DEFAULT 0.0000,
    disposition VARCHAR(32) NOT NULL DEFAULT 'REWORK' CHECK (disposition IN ('SCRAP', 'REWORK', 'RETURN_TO_VENDOR', 'USE_AS_IS')),
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'CLOSED')),
    root_cause TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_qa_ncr_code UNIQUE (tenant_id, ncr_code)
);
CREATE INDEX IF NOT EXISTS idx_qa_ncr_tenant ON qa_non_conformances(tenant_id);

CREATE TABLE IF NOT EXISTS qa_corrective_actions (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    capa_code VARCHAR(64) NOT NULL,
    ncr_id VARCHAR(64) NOT NULL REFERENCES qa_non_conformances(id) ON DELETE CASCADE,
    action_type VARCHAR(32) NOT NULL DEFAULT 'CORRECTIVE' CHECK (action_type IN ('CORRECTIVE', 'PREVENTIVE')),
    root_cause_analysis TEXT NOT NULL,
    action_plan TEXT NOT NULL,
    assigned_to VARCHAR(64) NOT NULL,
    due_date DATE NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'IMPLEMENTED', 'VERIFIED')),
    verified_by VARCHAR(64),
    verification_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_qa_capa_code UNIQUE (tenant_id, capa_code)
);
CREATE INDEX IF NOT EXISTS idx_qa_capa_tenant ON qa_corrective_actions(tenant_id, ncr_id);

-- ----------------------------------------------------------------------------
-- 4. REGIONAL LOCALIZATION, TAX COMPLIANCE & E-INVOICING
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS reg_compliance_profiles (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    country_code VARCHAR(4) NOT NULL,
    tax_id VARCHAR(64) NOT NULL,
    company_legal_name VARCHAR(255) NOT NULL,
    address_line TEXT,
    city VARCHAR(128),
    state VARCHAR(128),
    postal_code VARCHAR(32),
    currency VARCHAR(16) NOT NULL DEFAULT 'USD',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_reg_profile_country UNIQUE (tenant_id, country_code)
);
CREATE INDEX IF NOT EXISTS idx_reg_profile_tenant ON reg_compliance_profiles(tenant_id);

CREATE TABLE IF NOT EXISTS reg_tax_rules (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    rule_name VARCHAR(128) NOT NULL,
    country_code VARCHAR(4) NOT NULL,
    tax_type VARCHAR(32) NOT NULL,
    rate NUMERIC(6, 4) NOT NULL,
    is_inter_state BOOLEAN NOT NULL DEFAULT FALSE,
    is_reverse_charge BOOLEAN NOT NULL DEFAULT FALSE,
    hsn_sac_code VARCHAR(32),
    gl_tax_account_id VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_reg_tax_rules_tenant ON reg_tax_rules(tenant_id, country_code);

CREATE TABLE IF NOT EXISTS reg_withholding_rules (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    section_code VARCHAR(32) NOT NULL,
    section_name VARCHAR(128) NOT NULL,
    rate NUMERIC(6, 4) NOT NULL,
    threshold_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    gl_account_id VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_reg_wht_section UNIQUE (tenant_id, section_code)
);
CREATE INDEX IF NOT EXISTS idx_reg_wht_tenant ON reg_withholding_rules(tenant_id);

CREATE TABLE IF NOT EXISTS reg_e_invoices (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    invoice_id VARCHAR(64) NOT NULL,
    invoice_type VARCHAR(32) NOT NULL DEFAULT 'SALES',
    irn_or_uuid VARCHAR(128) NOT NULL,
    signed_qr_code TEXT NOT NULL,
    digital_signature TEXT,
    compliance_status VARCHAR(32) NOT NULL DEFAULT 'COMPLIANT' CHECK (compliance_status IN ('COMPLIANT', 'REJECTED', 'PENDING')),
    response_payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_reg_einvoice_ref UNIQUE (tenant_id, invoice_id)
);
CREATE INDEX IF NOT EXISTS idx_reg_einvoices_tenant ON reg_e_invoices(tenant_id, invoice_id);

-- ----------------------------------------------------------------------------
-- 5. ROW-LEVEL SECURITY (RLS) POLICIES FOR ALL NEW TABLES
-- ----------------------------------------------------------------------------

DO $$
DECLARE
    tbl text;
    new_tables text[] := ARRAY[
        'ast_categories',
        'ast_depreciation_schedules',
        'ast_value_adjustments',
        'ast_disposals',
        'ast_movements',
        'prj_projects',
        'prj_tasks',
        'prj_task_dependencies',
        'prj_activity_types',
        'prj_timesheets',
        'prj_timesheet_entries',
        'qa_inspection_templates',
        'qa_template_parameters',
        'qa_inspections',
        'qa_inspection_readings',
        'qa_non_conformances',
        'qa_corrective_actions',
        'reg_compliance_profiles',
        'reg_tax_rules',
        'reg_withholding_rules',
        'reg_e_invoices'
    ];
BEGIN
    FOREACH tbl IN ARRAY new_tables LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('DROP POLICY IF EXISTS %I_tenant_isolation ON %I;', tbl, tbl);
        EXECUTE format(
            'CREATE POLICY %I_tenant_isolation ON %I ' ||
            'FOR ALL USING (tenant_id = NULLIF(current_setting(''app.current_tenant_id'', true), '''') OR current_setting(''app.bypass_rls'', true) = ''on'') ' ||
            'WITH CHECK (tenant_id = NULLIF(current_setting(''app.current_tenant_id'', true), '''') OR current_setting(''app.bypass_rls'', true) = ''on'');',
            tbl, tbl
        );
    END LOOP;
END
$$;
