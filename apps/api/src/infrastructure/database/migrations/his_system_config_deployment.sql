-- Migration: 073_his_system_config_deployment.sql
-- Module 49: Healthcare System Configuration & Hybrid Deployment

CREATE TABLE IF NOT EXISTS his_feature_toggles (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  feature_key VARCHAR(64) NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  rollout_percentage INT NOT NULL DEFAULT 0,
  allowed_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_toggle_key UNIQUE (tenant_id, feature_key)
);

CREATE TABLE IF NOT EXISTS his_cluster_nodes (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  node_id VARCHAR(64) NOT NULL,
  hostname VARCHAR(128) NOT NULL,
  deployment_mode VARCHAR(64) NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  cpu_usage_percent NUMERIC(5, 2) NOT NULL,
  memory_usage_percent NUMERIC(5, 2) NOT NULL,
  active_connections INT NOT NULL DEFAULT 0,
  last_heartbeat_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(32) NOT NULL DEFAULT 'HEALTHY',
  CONSTRAINT uq_cluster_node UNIQUE (tenant_id, node_id)
);

CREATE TABLE IF NOT EXISTS his_system_config_audits (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  config_key VARCHAR(128) NOT NULL,
  old_value TEXT,
  new_value TEXT NOT NULL,
  changed_by VARCHAR(64) NOT NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RLS
ALTER TABLE his_feature_toggles ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_feature_toggles FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_feature_toggles
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_cluster_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_cluster_nodes FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_cluster_nodes
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_system_config_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_system_config_audits FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_system_config_audits
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
