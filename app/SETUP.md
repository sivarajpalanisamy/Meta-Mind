# Meta Mind - Setup Guide

Complete step-by-step guide to set up Meta Mind from scratch.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Supabase Setup](#supabase-setup)
3. [Meta Developer Setup](#meta-developer-setup)
4. [OpenAI Setup](#openai-setup)
5. [Local Development](#local-development)
6. [Vercel Deployment](#vercel-deployment)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before starting, ensure you have:

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **Git** - [Download here](https://git-scm.com/)
- **Code Editor** - VS Code recommended

**Required Accounts:**
| Service | Purpose | Cost |
|---------|---------|------|
| [Supabase](https://supabase.com/) | Database & Auth | Free tier available |
| [Meta for Developers](https://developers.facebook.com/) | Ad data access | Free |
| [OpenAI](https://platform.openai.com/) | AI features | ~$0.15 per 1M tokens |

---

## Supabase Setup

### Step 1: Create a Project

1. Go to [supabase.com](https://supabase.com/) and sign in
2. Click **"New Project"**
3. Fill in:
   - **Name**: `meta-mind`
   - **Database Password**: Generate a strong password (save it!)
   - **Region**: Choose closest to your users
4. Click **"Create new project"**
5. Wait ~2 minutes for initialization

### Step 2: Get API Keys

1. Go to **Settings** → **API**
2. Copy these values:

| Key | Environment Variable |
|-----|---------------------|
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` |
| anon public | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| service_role | `SUPABASE_SERVICE_ROLE_KEY` |

### Step 3: Create Database Tables

1. Go to **SQL Editor** in Supabase Dashboard
2. Click **"New Query"**
3. Paste and run this SQL:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Ad Accounts Table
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

-- Enable Row Level Security
ALTER TABLE ad_accounts ENABLE ROW LEVEL SECURITY;

-- Security Policies (users can only access their own data)
CREATE POLICY "Users can view own ad accounts"
  ON ad_accounts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own ad accounts"
  ON ad_accounts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own ad accounts"
  ON ad_accounts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own ad accounts"
  ON ad_accounts FOR DELETE
  USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX idx_ad_accounts_user_id ON ad_accounts(user_id);
CREATE INDEX idx_ad_accounts_meta_id ON ad_accounts(meta_account_id);

-- Auto-update timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER ad_accounts_updated_at
  BEFORE UPDATE ON ad_accounts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

4. Click **"Run"** to execute

### Step 4: Configure Authentication

1. Go to **Authentication** → **URL Configuration**
2. Add redirect URLs:
   ```
   http://localhost:3000/auth/callback
   https://your-domain.vercel.app/auth/callback
   ```

---

## Meta Developer Setup

### Step 1: Create a Meta App

1. Go to [developers.facebook.com](https://developers.facebook.com/)
2. Click **"My Apps"** → **"Create App"**
3. Select **"Other"** → **"Business"**
4. Fill in:
   - **App Name**: `Meta Mind Analytics`
   - **Contact Email**: Your email
5. Click **"Create App"**

### Step 2: Add Marketing API

1. In your app dashboard, click **"Add Products"**
2. Find **"Marketing API"** and click **"Set Up"**
3. Accept the Terms of Service

### Step 3: Generate Access Token

1. Go to **Tools** → **Graph API Explorer**
2. Select your app from the dropdown
3. Click **"Generate Access Token"**
4. Select these permissions:
   - `ads_read`
   - `ads_management`
   - `business_management`
   - `read_insights`
5. Click **"Generate Access Token"**
6. **Copy the token** (you'll need this later)

### Step 4: Find Your Ad Account ID

1. Go to [Meta Business Suite](https://business.facebook.com/)
2. Click **Settings** → **Ad Accounts**
3. Your Ad Account ID looks like: `act_123456789`
4. **Note**: Remove the `act_` prefix when entering in the app

### Step 5: Extend Token (Recommended)

Short-lived tokens expire in ~1 hour. To get a 60-day token:

1. Go to **Tools** → **Access Token Debugger**
2. Paste your token and click **"Debug"**
3. Click **"Extend Access Token"**
4. Copy the new extended token

---

## OpenAI Setup

### Step 1: Get API Key

1. Go to [platform.openai.com](https://platform.openai.com/)
2. Sign in or create account
3. Go to **API Keys** → **Create new secret key**
4. **Copy the key immediately** (you won't see it again)

### Step 2: Verify Credits

- New accounts get $5 free credits
- Check balance at **Settings** → **Billing**
- Add payment method if needed
- Cost: ~$0.15 per 1 million tokens (very affordable)

---

## Local Development

### Step 1: Clone Repository

```bash
git clone https://github.com/sivarajpalanisamy/Meta-Mind.git
cd Meta-Mind
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment

```bash
# Copy the example file
cp .env.example .env.local
```

Edit `.env.local` with your values:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Site URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# OpenAI
OPENAI_API_KEY=sk-...

# Cron (optional)
CRON_SECRET=any-random-string-here
```

### Step 4: Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Step 5: Create Account & Add Ad Account

1. Click **"Sign Up"** and create an account
2. Verify your email (check inbox)
3. Log in and go to **Accounts** → **Add Account**
4. Enter:
   - **Ad Account ID**: Your Meta account ID (without `act_`)
   - **Access Token**: Your Meta access token
   - **Nickname**: Friendly name (e.g., "Main Account")
5. Click **"Add Account"**
6. Data syncs automatically!

---

## Vercel Deployment

### Step 1: Push to GitHub

```bash
git add .
git commit -m "Initial setup"
git push origin main
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com/) and sign in with GitHub
2. Click **"Import Project"**
3. Select your repository
4. Configure:
   - **Framework**: Next.js (auto-detected)
   - **Root Directory**: Leave empty (or set to project folder)

### Step 3: Add Environment Variables

In Vercel dashboard, go to **Settings** → **Environment Variables** and add:

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key |
| `NEXT_PUBLIC_SITE_URL` | Your Vercel URL (e.g., https://meta-mind.vercel.app) |
| `OPENAI_API_KEY` | Your OpenAI API key |
| `CRON_SECRET` | Any random string |

### Step 4: Redeploy

After adding environment variables:
1. Go to **Deployments**
2. Click the 3-dot menu on latest deployment
3. Click **"Redeploy"**

### Step 5: Update Supabase

Add your Vercel URL to Supabase redirect URLs:
- `https://your-app.vercel.app/auth/callback`

---

## Troubleshooting

### "Invalid Access Token"

| Cause | Solution |
|-------|----------|
| Token expired | Generate new token from Graph API Explorer |
| Missing permissions | Re-generate with all required permissions |
| Wrong app selected | Select correct app in Graph API Explorer |

### "No Data Showing"

| Cause | Solution |
|-------|----------|
| No ads in date range | Try "Maximum" date range |
| Wrong account ID | Verify ID (without `act_` prefix) |
| Token permissions | Ensure `ads_read` permission is granted |

### "AI Features Not Working"

| Cause | Solution |
|-------|----------|
| Missing API key | Add `OPENAI_API_KEY` to environment |
| No credits | Add payment method on OpenAI |
| Key invalid | Generate new key on OpenAI |

### "Authentication Errors"

| Cause | Solution |
|-------|----------|
| Wrong Supabase keys | Verify keys in Supabase dashboard |
| Missing redirect URL | Add URL to Supabase Auth settings |
| Cookies blocked | Enable cookies in browser |

### "Database Errors"

| Cause | Solution |
|-------|----------|
| Tables missing | Run SQL schema in Supabase |
| RLS blocking | Verify policies are created |
| Not authenticated | Log out and log back in |

---

## Getting Help

If you encounter issues:

1. Check browser console (F12) for errors
2. Check Vercel logs for API errors
3. Verify all environment variables are set
4. Create an issue on GitHub with:
   - Error message
   - Steps to reproduce
   - Screenshots

---

## Next Steps

After setup, see the [User Guide](./USER_GUIDE.md) to learn how to use all features effectively.
