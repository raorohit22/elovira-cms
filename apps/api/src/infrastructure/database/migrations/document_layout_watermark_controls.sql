-- ============================================================================
-- Migration: 102_document_layout_watermark_controls.sql
-- Description:
--   Adds reusable watermark controls (none | text | clinic_logo | image) and
--   opacity configuration to document_branding_profiles.
-- ============================================================================

ALTER TABLE document_branding_profiles
  ADD COLUMN IF NOT EXISTS watermark_mode VARCHAR(24) NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS watermark_text VARCHAR(64),
  ADD COLUMN IF NOT EXISTS watermark_image_data_url TEXT,
  ADD COLUMN IF NOT EXISTS watermark_opacity NUMERIC(4, 2) NOT NULL DEFAULT 0.12;
