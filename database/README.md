# Database Setup

This folder contains the database schema for Meta Mind.

## Quick Setup

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **SQL Editor** → **New Query**
4. Copy the contents of `schema.sql`
5. Click **Run**

## Files

| File | Description |
|------|-------------|
| `schema.sql` | Complete database schema with tables, RLS policies, indexes, and triggers |

## What Gets Created

### Tables

**ad_accounts** - Stores connected Meta ad accounts
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Reference to auth.users |
| meta_account_id | TEXT | Meta ad account ID |
| account_name | TEXT | Account name from Meta |
| nickname | TEXT | User-defined nickname |
| access_token | TEXT | Meta API access token |
| status | TEXT | Account status (ACTIVE/PAUSED) |
| currency | TEXT | Account currency (USD, EUR, etc.) |
| timezone | TEXT | Account timezone |
| last_synced_at | TIMESTAMP | Last data sync time |
| sync_enabled | BOOLEAN | Auto-sync enabled |
| sync_frequency | TEXT | Sync frequency (daily/hourly) |
| created_at | TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | Record update time |

### Security (RLS Policies)

Row Level Security ensures users can only access their own data:
- Users can SELECT their own ad accounts
- Users can INSERT their own ad accounts
- Users can UPDATE their own ad accounts
- Users can DELETE their own ad accounts

### Indexes

- `idx_ad_accounts_user_id` - Fast user lookups
- `idx_ad_accounts_meta_id` - Fast Meta account lookups
- `idx_ad_accounts_status` - Filter by status
- `idx_ad_accounts_sync` - Sync job queries

### Triggers

- `ad_accounts_updated_at` - Auto-updates `updated_at` on changes

## Verification

After running the schema, you should see:
```
✅ Database schema created successfully!
✅ Table: ad_accounts
✅ RLS policies enabled
✅ Indexes created
✅ Triggers created
```

## Troubleshooting

### "relation already exists"
The table already exists. This is fine - the schema uses `IF NOT EXISTS`.

### "permission denied"
Make sure you're using the SQL Editor in Supabase Dashboard (not a direct connection).

### RLS blocking queries
Ensure you're authenticated when making API calls. Anonymous users cannot access the data.
