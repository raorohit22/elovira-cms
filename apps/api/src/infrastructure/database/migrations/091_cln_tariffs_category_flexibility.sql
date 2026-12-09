-- Migration: 091_cln_tariffs_category_flexibility.sql
-- Allows department and clinical specialty service categories (e.g., Cardiology, Diagnostics)
-- alongside system tariff categories while enforcing non-empty values.

ALTER TABLE cln_tariffs
  DROP CONSTRAINT IF EXISTS cln_tariffs_category_check;

ALTER TABLE cln_tariffs
  ADD CONSTRAINT cln_tariffs_category_non_empty CHECK (length(trim(category)) > 0);
