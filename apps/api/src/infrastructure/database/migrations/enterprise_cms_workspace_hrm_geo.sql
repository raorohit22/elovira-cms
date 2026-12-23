-- ============================================================================
-- Migration: 094_enterprise_cms_workspace_hrm_geo.sql
-- Description: Complete PostgreSQL persistence for:
--   - HRM (designations, holidays, enriched employee/department/leave/payroll columns)
--   - Fixed Assets metadata & assignees
--   - Specializations & Geographic master data (countries, states, cities)
--   - Clinic income records & nurse clinical notes
--   - CMS & Marketing (blogs, categories, comments, faqs, pages, testimonials, gallery, pricing)
--   - Support & Engagement (announcements, contact messages, newsletters, enriched tickets)
--   - Workspace Productivity (messages/chat, internal emails, notes, extended tasks, calendar events, contacts)
--   - Row Level Security (tenant_isolation_policy with bypass_rls support)
-- ============================================================================

-- 1. HRM Extensions & New Tables
ALTER TABLE hr_departments
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'Active';

ALTER TABLE hr_employees
  ADD COLUMN IF NOT EXISTS phone VARCHAR(64),
  ADD COLUMN IF NOT EXISTS role_name VARCHAR(128),
  ADD COLUMN IF NOT EXISTS staff_type VARCHAR(32) NOT NULL DEFAULT 'Permanent',
  ADD COLUMN IF NOT EXISTS gender VARCHAR(32),
  ADD COLUMN IF NOT EXISTS dob DATE,
  ADD COLUMN IF NOT EXISTS blood_group VARCHAR(16),
  ADD COLUMN IF NOT EXISTS address1 VARCHAR(255),
  ADD COLUMN IF NOT EXISTS address2 VARCHAR(255),
  ADD COLUMN IF NOT EXISTS country VARCHAR(128),
  ADD COLUMN IF NOT EXISTS state VARCHAR(128),
  ADD COLUMN IF NOT EXISTS city VARCHAR(128),
  ADD COLUMN IF NOT EXISTS pincode VARCHAR(32),
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;

ALTER TABLE hr_leave_types
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'Active';

ALTER TABLE hr_leave_applications
  ADD COLUMN IF NOT EXISTS duration_type VARCHAR(32) NOT NULL DEFAULT 'Full Day',
  ADD COLUMN IF NOT EXISTS applied_on DATE NOT NULL DEFAULT CURRENT_DATE;

ALTER TABLE hr_salary_slips
  ADD COLUMN IF NOT EXISTS allowances_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS deductions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS payment_date DATE;

CREATE TABLE IF NOT EXISTS hr_designations (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(128) NOT NULL,
  department VARCHAR(128) NOT NULL,
  staff_type VARCHAR(32) NOT NULL DEFAULT 'Staff',
  description TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_hr_designations_tenant_name UNIQUE (tenant_id, name)
);

CREATE TABLE IF NOT EXISTS hr_holidays (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  holiday_date DATE NOT NULL,
  day_of_week VARCHAR(32) NOT NULL,
  description TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Fixed Assets Extensions
ALTER TABLE ast_assets
  ADD COLUMN IF NOT EXISTS assignee_user_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS assignee_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS assignee_email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS assignee_avatar TEXT,
  ADD COLUMN IF NOT EXISTS purchase_from VARCHAR(255),
  ADD COLUMN IF NOT EXISTS manufacturer VARCHAR(255),
  ADD COLUMN IF NOT EXISTS model VARCHAR(255),
  ADD COLUMN IF NOT EXISTS serial_number VARCHAR(255),
  ADD COLUMN IF NOT EXISTS supplier VARCHAR(255),
  ADD COLUMN IF NOT EXISTS asset_condition VARCHAR(128) DEFAULT 'Good',
  ADD COLUMN IF NOT EXISTS warranty VARCHAR(64) DEFAULT '2 Years',
  ADD COLUMN IF NOT EXISTS warranty_end DATE,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS approval_status VARCHAR(32) NOT NULL DEFAULT 'Approved';

-- 3. Clinical Specializations & Geographic Locations
CREATE TABLE IF NOT EXISTS cln_specializations (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(128) NOT NULL,
  description TEXT,
  image_url TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_specializations_tenant_name UNIQUE (tenant_id, name)
);

CREATE TABLE IF NOT EXISTS cln_countries (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code VARCHAR(16) NOT NULL,
  name VARCHAR(128) NOT NULL,
  flag_code VARCHAR(16) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_countries_tenant_code UNIQUE (tenant_id, code)
);

CREATE TABLE IF NOT EXISTS cln_states (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  country_code VARCHAR(16) NOT NULL,
  name VARCHAR(128) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cln_cities (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  country_code VARCHAR(16) NOT NULL,
  state_name VARCHAR(128) NOT NULL,
  name VARCHAR(128) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Finance Income Records & Nursing Alignment
CREATE TABLE IF NOT EXISTS cln_income_records (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  income_name VARCHAR(255) NOT NULL,
  category VARCHAR(128) NOT NULL DEFAULT 'Consultation',
  amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
  income_date DATE NOT NULL DEFAULT CURRENT_DATE,
  payer_id VARCHAR(64),
  payer_name VARCHAR(255) NOT NULL,
  payer_email VARCHAR(255),
  payer_avatar TEXT,
  payment_method VARCHAR(64) NOT NULL DEFAULT 'Credit Card',
  status VARCHAR(32) NOT NULL DEFAULT 'Received',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Drop legacy his_branches FK on his_critical_alerts to allow cln_branches or tenant-wide alerts
ALTER TABLE his_critical_alerts DROP CONSTRAINT IF EXISTS his_critical_alerts_branch_id_fkey;
ALTER TABLE his_critical_alerts ALTER COLUMN branch_id DROP NOT NULL;

CREATE TABLE IF NOT EXISTS cln_nursing_notes (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  patient_id VARCHAR(64),
  patient_name VARCHAR(255) NOT NULL,
  bed_label VARCHAR(128) NOT NULL,
  note_type VARCHAR(64) NOT NULL DEFAULT 'Assessment',
  author_id VARCHAR(64),
  author_name VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  shift VARCHAR(32) NOT NULL DEFAULT 'Morning',
  status VARCHAR(32) NOT NULL DEFAULT 'Finalized',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. CMS & Marketing Tables
CREATE TABLE IF NOT EXISTS cms_blog_categories (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(128) NOT NULL,
  slug VARCHAR(128) NOT NULL,
  description TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_blogs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  category VARCHAR(128) NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  feature_image TEXT,
  tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  author_name VARCHAR(255) NOT NULL,
  author_role VARCHAR(128),
  author_avatar TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'Published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_blog_comments (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  blog_id VARCHAR(64) NOT NULL REFERENCES cms_blogs(id) ON DELETE CASCADE,
  author_name VARCHAR(255) NOT NULL,
  author_email VARCHAR(255),
  author_avatar TEXT,
  comment TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'Published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_faqs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category VARCHAR(128) NOT NULL DEFAULT 'General',
  sort_order INT NOT NULL DEFAULT 0,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_pages (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  meta_description TEXT,
  meta_keywords TEXT,
  location VARCHAR(64) NOT NULL DEFAULT 'Top Menu',
  language VARCHAR(64) NOT NULL DEFAULT 'English',
  content TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_testimonials (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  customer_name VARCHAR(255) NOT NULL,
  customer_avatar TEXT,
  country_code VARCHAR(16) NOT NULL DEFAULT 'US',
  country_name VARCHAR(128) NOT NULL DEFAULT 'USA',
  email VARCHAR(255),
  comment TEXT NOT NULL,
  rating INT NOT NULL DEFAULT 5,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_gallery_items (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(128) NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_pricing_plans (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(128) NOT NULL,
  tagline VARCHAR(255) NOT NULL,
  monthly_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  yearly_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  original_monthly_price NUMERIC(10, 2),
  discount_badge VARCHAR(64),
  is_popular BOOLEAN NOT NULL DEFAULT false,
  button_variant VARCHAR(32) NOT NULL DEFAULT 'outline',
  button_text VARCHAR(64) NOT NULL DEFAULT 'Choose Plan',
  features_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. Support & Engagement Tables
ALTER TABLE sup_tickets
  ADD COLUMN IF NOT EXISTS created_by_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS avatar_url TEXT,
  ADD COLUMN IF NOT EXISTS assignee_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS category VARCHAR(128) NOT NULL DEFAULT 'General Support',
  ADD COLUMN IF NOT EXISTS phone VARCHAR(64),
  ADD COLUMN IF NOT EXISTS email VARCHAR(255);

CREATE TABLE IF NOT EXISTS sup_announcements (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  announcement_type VARCHAR(64) NOT NULL DEFAULT 'System Update',
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sup_contact_messages (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  phone VARCHAR(64),
  email VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'Open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sup_newsletters (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'Subscribed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_sup_newsletters_tenant_email UNIQUE (tenant_id, email)
);

-- 7. Workspace Productivity & Communications
ALTER TABLE tasks
  ADD COLUMN IF NOT EXISTS task_kind VARCHAR(32) NOT NULL DEFAULT 'GENERAL',
  ADD COLUMN IF NOT EXISTS board_status VARCHAR(32) NOT NULL DEFAULT 'New',
  ADD COLUMN IF NOT EXISTS budget VARCHAR(64),
  ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS assignees_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS tasks_completed INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tasks_total INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS progress INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_starred BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_completed BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS comments_count INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS attachments_count INT NOT NULL DEFAULT 0;

ALTER TABLE contacts
  ADD COLUMN IF NOT EXISTS avatar_url TEXT,
  ADD COLUMN IF NOT EXISTS role_name VARCHAR(64) NOT NULL DEFAULT 'Staff',
  ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'Active';

CREATE TABLE IF NOT EXISTS cln_messages (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  thread_id VARCHAR(128) NOT NULL,
  portal_scope VARCHAR(32) NOT NULL DEFAULT 'general',
  sender_id VARCHAR(64) NOT NULL,
  sender_name VARCHAR(255) NOT NULL,
  sender_role VARCHAR(64) NOT NULL,
  sender_avatar TEXT,
  recipient_id VARCHAR(64) NOT NULL,
  recipient_name VARCHAR(255) NOT NULL,
  recipient_role VARCHAR(64) NOT NULL,
  body TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cln_emails (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  folder VARCHAR(32) NOT NULL DEFAULT 'inbox',
  sender_name VARCHAR(255) NOT NULL,
  from_email VARCHAR(255) NOT NULL,
  to_email VARCHAR(255) NOT NULL,
  cc_email VARCHAR(255),
  subject VARCHAR(255) NOT NULL,
  preview TEXT NOT NULL,
  body TEXT NOT NULL,
  unread BOOLEAN NOT NULL DEFAULT true,
  starred BOOLEAN NOT NULL DEFAULT false,
  has_attachments BOOLEAN NOT NULL DEFAULT false,
  avatar_url TEXT,
  initials VARCHAR(8),
  color_class VARCHAR(64) NOT NULL DEFAULT 'bg-primary',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cln_notes (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  priority VARCHAR(32) NOT NULL DEFAULT 'Medium',
  tag VARCHAR(64) NOT NULL DEFAULT 'Work',
  assignee_name VARCHAR(255),
  assignee_avatar TEXT,
  starred BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  category VARCHAR(32) NOT NULL DEFAULT 'all',
  note_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cln_calendar_events (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  start_date VARCHAR(64) NOT NULL,
  end_date VARCHAR(64),
  all_day BOOLEAN NOT NULL DEFAULT true,
  category VARCHAR(64) NOT NULL DEFAULT 'clinical',
  color VARCHAR(32) NOT NULL DEFAULT '#3b82f6',
  avatars_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. Row Level Security Policies (Uniform tenant isolation + bypass_rls support)
DO $$
DECLARE
  tbl TEXT;
  new_tables TEXT[] := ARRAY[
    'hr_designations', 'hr_holidays', 'cln_specializations',
    'cln_countries', 'cln_states', 'cln_cities',
    'cln_income_records', 'cln_nursing_notes',
    'cms_blog_categories', 'cms_blogs', 'cms_blog_comments',
    'cms_faqs', 'cms_pages', 'cms_testimonials', 'cms_gallery_items', 'cms_pricing_plans',
    'sup_announcements', 'sup_contact_messages', 'sup_newsletters',
    'cln_messages', 'cln_emails', 'cln_notes', 'cln_calendar_events'
  ];
BEGIN
  FOREACH tbl IN ARRAY new_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation_policy ON %I FOR ALL USING ((tenant_id = current_setting(''app.current_tenant_id'', true)) OR (current_setting(''app.bypass_rls'', true) = ''on'')) WITH CHECK ((tenant_id = current_setting(''app.current_tenant_id'', true)) OR (current_setting(''app.bypass_rls'', true) = ''on''));',
      tbl
    );
  END LOOP;
END $$;

-- Helpful lookup indexes
CREATE INDEX IF NOT EXISTS idx_hr_holidays_tenant_date ON hr_holidays(tenant_id, holiday_date ASC);
CREATE INDEX IF NOT EXISTS idx_cln_income_tenant_date ON cln_income_records(tenant_id, income_date DESC);
CREATE INDEX IF NOT EXISTS idx_cms_blogs_tenant_created ON cms_blogs(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cln_messages_tenant_thread ON cln_messages(tenant_id, thread_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_cln_emails_tenant_folder ON cln_emails(tenant_id, folder, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cln_notes_tenant_created ON cln_notes(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cln_calendar_tenant_start ON cln_calendar_events(tenant_id, start_date);
CREATE INDEX IF NOT EXISTS idx_tasks_tenant_kind ON tasks(tenant_id, task_kind, created_at DESC);
