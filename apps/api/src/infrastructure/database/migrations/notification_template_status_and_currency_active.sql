-- 095: Add active status support for notification templates and default/active flags for currencies
ALTER TABLE notification_templates
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE currency_definitions
  ADD COLUMN IF NOT EXISTS is_default BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

UPDATE currency_definitions
SET is_default = true
WHERE code = 'USD'
  AND NOT EXISTS (
    SELECT 1 FROM currency_definitions c2
    WHERE c2.tenant_id = currency_definitions.tenant_id AND c2.is_default = true
  );
