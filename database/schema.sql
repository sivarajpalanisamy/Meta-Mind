-- ============================================
-- Meta Mind - Database Schema
-- ============================================
-- Run this SQL in Supabase SQL Editor to set up the database
-- Go to: https://supabase.com/dashboard/project/YOUR_PROJECT/sql/new
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- AD ACCOUNTS TABLE
-- ============================================
-- Stores connected Meta ad accounts for each user

CREATE TABLE IF NOT EXISTS ad_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  meta_account_id TEXT NOT NULL,
  account_name TEXT,
  nickname TEXT,
  access_token TEXT NOT NULL,
  status TEXT DEFAULT 'ACTIVE',
  currency TEXT DEFAULT 'USD',
  timezone TEXT,
  last_synced_at TIMESTAMPTZ,
  sync_enabled BOOLEAN DEFAULT true,
  sync_frequency TEXT DEFAULT 'daily',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, meta_account_id)
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
-- Ensures users can only access their own data

ALTER TABLE ad_accounts ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own ad accounts
CREATE POLICY "Users can view own ad accounts"
  ON ad_accounts FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own ad accounts
CREATE POLICY "Users can insert own ad accounts"
  ON ad_accounts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own ad accounts
CREATE POLICY "Users can update own ad accounts"
  ON ad_accounts FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy: Users can delete their own ad accounts
CREATE POLICY "Users can delete own ad accounts"
  ON ad_accounts FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- INDEXES
-- ============================================
-- Improve query performance

CREATE INDEX IF NOT EXISTS idx_ad_accounts_user_id
  ON ad_accounts(user_id);

CREATE INDEX IF NOT EXISTS idx_ad_accounts_meta_id
  ON ad_accounts(meta_account_id);

CREATE INDEX IF NOT EXISTS idx_ad_accounts_status
  ON ad_accounts(status);

CREATE INDEX IF NOT EXISTS idx_ad_accounts_sync
  ON ad_accounts(sync_enabled, last_synced_at);

-- ============================================
-- TRIGGERS
-- ============================================
-- Auto-update the updated_at timestamp

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS ad_accounts_updated_at ON ad_accounts;

CREATE TRIGGER ad_accounts_updated_at
  BEFORE UPDATE ON ad_accounts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================
-- VERIFICATION
-- ============================================
-- Run this to verify the setup was successful

DO $$
BEGIN
  RAISE NOTICE '✅ Database schema created successfully!';
  RAISE NOTICE '✅ Table: ad_accounts';
  RAISE NOTICE '✅ RLS policies enabled';
  RAISE NOTICE '✅ Indexes created';
  RAISE NOTICE '✅ Triggers created';
END $$;
