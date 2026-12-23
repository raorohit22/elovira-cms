-- Migration: 077_his_fhir_and_hl7.sql
-- Module 53: FHIR R4 & HL7 v2.x Interoperability

CREATE TABLE IF NOT EXISTS his_hl7_messages (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  message_control_id VARCHAR(64) NOT NULL,
  message_type VARCHAR(64) NOT NULL,
  raw_payload TEXT NOT NULL,
  parsed_segments_json JSONB NOT NULL,
  direction VARCHAR(16) NOT NULL DEFAULT 'INGRESS',
  ack_status VARCHAR(16) NOT NULL DEFAULT 'ACK',
  processed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_fhir_bundle_exchanges (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  bundle_type VARCHAR(32) NOT NULL DEFAULT 'collection',
  total_resources INT NOT NULL DEFAULT 0,
  raw_bundle_json JSONB NOT NULL,
  validated_status VARCHAR(32) NOT NULL DEFAULT 'VALID',
  exchanged_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RLS
ALTER TABLE his_hl7_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_hl7_messages FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_hl7_messages
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_fhir_bundle_exchanges ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_fhir_bundle_exchanges FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_fhir_bundle_exchanges
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
