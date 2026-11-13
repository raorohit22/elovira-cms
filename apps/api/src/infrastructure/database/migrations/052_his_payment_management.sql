-- ============================================================================
-- Migration 052: Enterprise Hospital Information System (HIS)
-- Module 28: Payment Management & Cashier Settlements (PCI-DSS & Audit Compliant)
-- ============================================================================
-- Description:
-- Establishes billing counter cashier shifts, cash drawer floats, multi-tender
-- receipting, reconciliation variance tracking, and supervisor-authorized refund vouchers.
--
-- Guaranteed Security:
-- 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY.
-- ============================================================================

-- 1. Cashier Shifts & Drawer Registers
CREATE TABLE IF NOT EXISTS his_cashier_shifts (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  cashier_id VARCHAR(64) NOT NULL,
  cashier_name VARCHAR(255) NOT NULL,
  counter_code VARCHAR(64) NOT NULL,
  opening_float NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  cash_collected NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  card_collected NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  upi_collected NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  other_collected NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  total_collected NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  declared_closing_cash NUMERIC(14, 2),
  variance NUMERIC(14, 2),
  status VARCHAR(64) NOT NULL DEFAULT 'OPEN',
  opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  reconciled_by VARCHAR(128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_shifts_tenant_status
  ON his_cashier_shifts(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_his_shifts_tenant_cashier
  ON his_cashier_shifts(tenant_id, cashier_id);

ALTER TABLE his_cashier_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_cashier_shifts FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_cashier_shifts
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- 2. Multi-Tender Payment Transactions
CREATE TABLE IF NOT EXISTS his_payment_transactions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  shift_id VARCHAR(64) NOT NULL REFERENCES his_cashier_shifts(id) ON DELETE CASCADE,
  invoice_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  receipt_number VARCHAR(128) NOT NULL UNIQUE,
  amount NUMERIC(14, 2) NOT NULL,
  tender_type VARCHAR(64) NOT NULL,
  card_last4 VARCHAR(4),
  pos_terminal_id VARCHAR(64),
  transaction_reference VARCHAR(128),
  received_by VARCHAR(128) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_payments_tenant_invoice
  ON his_payment_transactions(tenant_id, invoice_id);
CREATE INDEX IF NOT EXISTS idx_his_payments_tenant_shift
  ON his_payment_transactions(tenant_id, shift_id);

ALTER TABLE his_payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_payment_transactions FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_payment_transactions
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- 3. Supervised Refund Vouchers
CREATE TABLE IF NOT EXISTS his_refund_vouchers (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  payment_id VARCHAR(64) NOT NULL REFERENCES his_payment_transactions(id) ON DELETE CASCADE,
  invoice_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  refund_number VARCHAR(128) NOT NULL UNIQUE,
  amount NUMERIC(14, 2) NOT NULL,
  reason TEXT NOT NULL,
  status VARCHAR(64) NOT NULL DEFAULT 'REQUESTED',
  requested_by VARCHAR(128) NOT NULL,
  authorized_by VARCHAR(128),
  disbursed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_refunds_tenant_invoice
  ON his_refund_vouchers(tenant_id, invoice_id);

ALTER TABLE his_refund_vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_refund_vouchers FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_refund_vouchers
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
