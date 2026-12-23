-- ============================================================================
-- Migration: command_center_upgrade.sql
-- Description:
--   - Creates `user_command_preferences` table for personal Command Center settings
--     (pinned commands, recent commands, saved searches, preferred categories, shortcut)
--     with strict FORCE ROW LEVEL SECURITY and `app_user` grants.
--   - Adds indexed lowercase B-tree identifier lookup indexes for Universal ID Lookup.
-- ============================================================================

CREATE TABLE IF NOT EXISTS user_command_preferences (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pinned_commands JSONB NOT NULL DEFAULT '[]'::jsonb,
  recent_commands JSONB NOT NULL DEFAULT '[]'::jsonb,
  saved_searches JSONB NOT NULL DEFAULT '[]'::jsonb,
  preferred_categories JSONB NOT NULL DEFAULT '[]'::jsonb,
  shortcut_key VARCHAR(32) NOT NULL DEFAULT 'k',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_user_command_preferences UNIQUE (tenant_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_user_command_preferences_user
  ON user_command_preferences (tenant_id, user_id);

DO $$
BEGIN
  ALTER TABLE user_command_preferences ENABLE ROW LEVEL SECURITY;
  ALTER TABLE user_command_preferences FORCE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS tenant_isolation_policy ON user_command_preferences;
  CREATE POLICY tenant_isolation_policy ON user_command_preferences
    FOR ALL
    USING ((tenant_id = current_setting('app.current_tenant_id', true)) OR (current_setting('app.bypass_rls', true) = 'on'))
    WITH CHECK ((tenant_id = current_setting('app.current_tenant_id', true)) OR (current_setting('app.bypass_rls', true) = 'on'));

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE user_command_preferences TO app_user;
  END IF;
END $$;

-- Fast exact & prefix identifier indexes for Universal ID Lookup
CREATE INDEX IF NOT EXISTS idx_cln_encounters_num_lower
  ON cln_encounters (tenant_id, LOWER(encounter_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_his_radiology_orders_num_lower
  ON his_radiology_orders (tenant_id, LOWER(order_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_his_radiology_accession_lower
  ON his_radiology_orders (tenant_id, LOWER(accession_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_cln_payments_receipt_lower
  ON cln_invoice_payments (tenant_id, LOWER(receipt_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_his_payment_txn_ref_lower
  ON his_payment_transactions (tenant_id, LOWER(transaction_reference) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_his_refund_num_lower
  ON his_refund_vouchers (tenant_id, LOWER(refund_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_his_referrals_num_lower
  ON his_inter_facility_referrals (tenant_id, LOWER(referral_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_hr_employees_num_lower
  ON hr_employees (tenant_id, LOWER(employee_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_cln_practitioners_lic_lower
  ON cln_practitioners (tenant_id, LOWER(license_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_his_expense_claims_num_lower
  ON his_expense_claims (tenant_id, LOWER(claim_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_sup_tickets_num_lower
  ON sup_tickets (tenant_id, LOWER(ticket_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_cln_queue_tokens_lower
  ON cln_queue_entries (tenant_id, LOWER(token_number) text_pattern_ops);
