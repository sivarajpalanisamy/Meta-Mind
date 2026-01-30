# Product Requirements Document (PRD)
# Meta Ads Analytics Dashboard

**Version:** 1.0
**Date:** January 29, 2026
**Status:** Draft

---

## 1. Executive Summary

### 1.1 Product Overview
Meta Ads Analytics Dashboard is a web application designed to provide comprehensive visibility into Meta (Facebook/Instagram) advertising campaign performance across multiple businesses. The platform enables users to monitor key metrics, analyze trends, and make data-driven decisions through an intuitive, chart-focused interface.

### 1.2 Problem Statement
Managing Meta ad campaigns across multiple businesses requires constant switching between ad accounts in Meta Business Suite. There's no unified view to:
- Compare performance across businesses
- Track historical trends over time
- Access data quickly on mobile devices
- Set up custom refresh schedules

### 1.3 Solution
A centralized analytics dashboard that:
- Aggregates data from multiple Meta ad accounts
- Stores historical data for trend analysis
- Provides rich visualizations and comparisons
- Works seamlessly on desktop and mobile

---

## 2. Goals & Success Metrics

### 2.1 Business Goals
| Goal | Description |
|------|-------------|
| Centralized Monitoring | Single dashboard for all business ad accounts |
| Historical Analysis | Track performance trends over time |
| Quick Insights | Reduce time to access key metrics |
| Mobile Access | Full functionality on mobile devices |

### 2.2 Success Metrics (KPIs)
| Metric | Target |
|--------|--------|
| Data freshness | < 24 hours (based on sync schedule) |
| Page load time | < 3 seconds |
| Mobile usability score | > 90 (Lighthouse) |
| Data accuracy | 100% match with Meta's data |

---

## 3. User Personas

### 3.1 Primary User: Business Owner / Marketing Manager
**Profile:**
- Manages Meta ads for multiple businesses/brands
- Needs quick access to performance data
- Makes budget and strategy decisions based on metrics
- Uses both desktop and mobile devices

**Pain Points:**
- Switching between multiple ad accounts is tedious
- No easy way to compare periods or businesses
- Meta's interface is complex for quick checks
- Historical data analysis requires exports

**Goals:**
- See all business performance at a glance
- Identify underperforming campaigns quickly
- Track trends over custom date ranges
- Access data on-the-go via mobile

---

## 4. Functional Requirements

### 4.1 Authentication & Authorization

| ID | Requirement | Priority |
|----|-------------|----------|
| AUTH-01 | Single admin authentication via Supabase Auth | P0 |
| AUTH-02 | Meta OAuth integration for connecting ad accounts | P0 |
| AUTH-03 | Manual token entry (Ad Account ID + Access Token) | P0 |
| AUTH-04 | Secure token storage with encryption | P0 |

### 4.2 Business Management

| ID | Requirement | Priority |
|----|-------------|----------|
| BIZ-01 | Add/edit/delete businesses | P0 |
| BIZ-02 | Business switcher dropdown in header | P0 |
| BIZ-03 | Business logo/avatar upload | P2 |
| BIZ-04 | Business-level settings (timezone, currency) | P1 |

### 4.3 Ad Account Connection

| ID | Requirement | Priority |
|----|-------------|----------|
| ACC-01 | Connect Meta ad account via OAuth | P0 |
| ACC-02 | Connect via manual token entry | P0 |
| ACC-03 | Test connection / validate token | P0 |
| ACC-04 | Multiple ad accounts per business | P1 |
| ACC-05 | Token refresh handling | P0 |

### 4.4 Data Synchronization

| ID | Requirement | Priority |
|----|-------------|----------|
| SYNC-01 | On-demand manual sync (refresh button) | P0 |
| SYNC-02 | Scheduled sync (user-configurable time, e.g., 8 AM daily) | P0 |
| SYNC-03 | Sync status indicator (last synced timestamp) | P0 |
| SYNC-04 | Full historical data storage in Supabase | P0 |
| SYNC-05 | Incremental sync (only new/changed data) | P1 |
| SYNC-06 | Sync error handling and retry logic | P1 |

### 4.5 Dashboard & Metrics Display

| ID | Requirement | Priority |
|----|-------------|----------|
| DASH-01 | Overview dashboard with KPI cards | P0 |
| DASH-02 | Trend charts (line/area charts over time) | P0 |
| DASH-03 | Campaign performance breakdown | P0 |
| DASH-04 | Ad Set level metrics | P0 |
| DASH-05 | Individual Ad level metrics | P0 |
| DASH-06 | Drill-down navigation (Account → Campaign → Ad Set → Ad) | P0 |

### 4.6 Metrics to Display

#### Core Metrics (P0)
| Metric | Description |
|--------|-------------|
| Spend | Total amount spent |
| Impressions | Number of times ads were shown |
| Reach | Unique users who saw the ads |
| Clicks | Total clicks on ads |
| CTR | Click-through rate (%) |
| CPC | Cost per click |
| CPM | Cost per 1,000 impressions |
| Conversions | Total conversions |
| CPA | Cost per acquisition |
| ROAS | Return on ad spend |

#### Extended Metrics (P1)
| Metric | Description |
|--------|-------------|
| Frequency | Average times each person saw the ad |
| Video Views | Video view counts (3s, 25%, 50%, 100%) |
| Engagement | Likes, comments, shares |
| Landing Page Views | Clicks that loaded the destination |
| Add to Cart | E-commerce add to cart events |
| Purchases | E-commerce purchase events |
| Purchase Value | Total purchase revenue |

### 4.7 Date Range & Filtering

| ID | Requirement | Priority |
|----|-------------|----------|
| DATE-01 | Preset date ranges (Today, Yesterday, Last 7/14/30/90 days) | P0 |
| DATE-02 | Custom date range picker | P0 |
| DATE-03 | Period comparison (e.g., This week vs Last week) | P0 |
| DATE-04 | Comparison visualization (side-by-side or overlay) | P1 |
| FILT-01 | Filter by campaign status (Active, Paused, etc.) | P1 |
| FILT-02 | Filter by campaign objective | P2 |
| FILT-03 | Search campaigns/ad sets/ads by name | P1 |

### 4.8 Visualization

| ID | Requirement | Priority |
|----|-------------|----------|
| VIZ-01 | Line charts for trends over time | P0 |
| VIZ-02 | Bar charts for comparisons | P0 |
| VIZ-03 | KPI cards with change indicators (↑↓) | P0 |
| VIZ-04 | Sparklines in tables | P1 |
| VIZ-05 | Pie/donut charts for distribution | P2 |
| VIZ-06 | Heatmaps for hourly/daily performance | P2 |

### 4.9 Settings & Configuration

| ID | Requirement | Priority |
|----|-------------|----------|
| SET-01 | Manage connected businesses | P0 |
| SET-02 | Configure sync schedule per business | P0 |
| SET-03 | Default date range preference | P1 |
| SET-04 | Dashboard layout customization | P2 |
| SET-05 | Email notification settings (future) | P2 |

---

## 5. Non-Functional Requirements

### 5.1 Performance
| Requirement | Target |
|-------------|--------|
| Initial page load | < 3 seconds |
| Data refresh | < 5 seconds |
| Chart rendering | < 1 second |
| API response time | < 500ms (cached data) |

### 5.2 Scalability
| Requirement | Target |
|-------------|--------|
| Businesses supported | Up to 50 |
| Ad accounts per business | Up to 10 |
| Historical data retention | Unlimited |
| Concurrent users | Single admin (v1) |

### 5.3 Security
| Requirement | Description |
|-------------|-------------|
| Token encryption | Encrypt Meta tokens at rest |
| HTTPS | All traffic over TLS |
| RLS | Row-level security on all tables |
| Session management | Secure session handling via Supabase Auth |

### 5.4 Responsiveness
| Breakpoint | Target |
|------------|--------|
| Mobile | 320px - 767px (fully functional) |
| Tablet | 768px - 1023px (optimized layout) |
| Desktop | 1024px+ (full experience) |

---

## 6. Technical Architecture

### 6.1 Tech Stack
| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14+ (App Router) |
| UI Components | shadcn/ui + Tailwind CSS |
| Charts | Recharts or Tremor |
| Backend | Supabase (PostgreSQL + Edge Functions) |
| Authentication | Supabase Auth |
| API Integration | Meta Marketing API v21.0 |
| Deployment | Vercel |

### 6.2 Database Schema

```
┌─────────────────────────────────────────────────────────────────┐
│                         DATABASE SCHEMA                          │
└─────────────────────────────────────────────────────────────────┘

businesses
├── id (uuid, PK)
├── user_id (uuid, FK → auth.users)
├── name (varchar)
├── logo_url (varchar, nullable)
├── timezone (varchar, default: 'UTC')
├── currency (varchar, default: 'USD')
├── created_at (timestamptz)
└── updated_at (timestamptz)

ad_accounts
├── id (uuid, PK)
├── business_id (uuid, FK → businesses)
├── meta_account_id (varchar) -- Meta's ad account ID
├── name (varchar)
├── access_token (text, encrypted)
├── token_expires_at (timestamptz, nullable)
├── auth_method (enum: 'oauth', 'manual')
├── status (enum: 'active', 'disconnected', 'error')
├── last_synced_at (timestamptz)
├── created_at (timestamptz)
└── updated_at (timestamptz)

sync_schedules
├── id (uuid, PK)
├── ad_account_id (uuid, FK → ad_accounts)
├── enabled (boolean)
├── schedule_time (time) -- e.g., '08:00:00'
├── timezone (varchar)
├── last_run_at (timestamptz)
├── next_run_at (timestamptz)
├── created_at (timestamptz)
└── updated_at (timestamptz)

campaigns
├── id (uuid, PK)
├── ad_account_id (uuid, FK → ad_accounts)
├── meta_campaign_id (varchar) -- Meta's campaign ID
├── name (varchar)
├── status (varchar) -- ACTIVE, PAUSED, DELETED, ARCHIVED
├── objective (varchar)
├── daily_budget (numeric, nullable)
├── lifetime_budget (numeric, nullable)
├── created_at (timestamptz)
└── updated_at (timestamptz)

ad_sets
├── id (uuid, PK)
├── campaign_id (uuid, FK → campaigns)
├── meta_ad_set_id (varchar)
├── name (varchar)
├── status (varchar)
├── daily_budget (numeric, nullable)
├── lifetime_budget (numeric, nullable)
├── targeting_summary (jsonb) -- Store targeting info
├── created_at (timestamptz)
└── updated_at (timestamptz)

ads
├── id (uuid, PK)
├── ad_set_id (uuid, FK → ad_sets)
├── meta_ad_id (varchar)
├── name (varchar)
├── status (varchar)
├── creative_thumbnail_url (varchar, nullable)
├── created_at (timestamptz)
└── updated_at (timestamptz)

metrics_daily
├── id (uuid, PK)
├── ad_account_id (uuid, FK → ad_accounts)
├── campaign_id (uuid, FK → campaigns, nullable)
├── ad_set_id (uuid, FK → ad_sets, nullable)
├── ad_id (uuid, FK → ads, nullable)
├── date (date)
├── spend (numeric)
├── impressions (bigint)
├── reach (bigint)
├── clicks (bigint)
├── ctr (numeric)
├── cpc (numeric)
├── cpm (numeric)
├── conversions (bigint)
├── conversion_value (numeric)
├── cpa (numeric)
├── roas (numeric)
├── frequency (numeric)
├── video_views_3s (bigint, nullable)
├── video_views_25 (bigint, nullable)
├── video_views_50 (bigint, nullable)
├── video_views_100 (bigint, nullable)
├── extended_metrics (jsonb) -- For additional/custom metrics
├── created_at (timestamptz)
└── updated_at (timestamptz)

UNIQUE CONSTRAINT: (ad_account_id, campaign_id, ad_set_id, ad_id, date)

sync_logs
├── id (uuid, PK)
├── ad_account_id (uuid, FK → ad_accounts)
├── started_at (timestamptz)
├── completed_at (timestamptz, nullable)
├── status (enum: 'running', 'completed', 'failed')
├── records_synced (integer)
├── error_message (text, nullable)
└── created_at (timestamptz)
```

### 6.3 API Endpoints (Next.js API Routes)

```
Authentication
├── POST /api/auth/meta/callback     -- OAuth callback
└── POST /api/auth/meta/disconnect   -- Disconnect account

Businesses
├── GET    /api/businesses           -- List businesses
├── POST   /api/businesses           -- Create business
├── GET    /api/businesses/:id       -- Get business
├── PATCH  /api/businesses/:id       -- Update business
└── DELETE /api/businesses/:id       -- Delete business

Ad Accounts
├── GET    /api/ad-accounts                    -- List accounts
├── POST   /api/ad-accounts                    -- Add account (manual)
├── POST   /api/ad-accounts/connect            -- Connect via OAuth
├── GET    /api/ad-accounts/:id                -- Get account
├── PATCH  /api/ad-accounts/:id                -- Update account
├── DELETE /api/ad-accounts/:id                -- Remove account
└── POST   /api/ad-accounts/:id/test           -- Test connection

Sync
├── POST   /api/sync/:accountId                -- Trigger manual sync
├── GET    /api/sync/:accountId/status         -- Get sync status
└── GET    /api/sync/:accountId/logs           -- Get sync history

Metrics
├── GET    /api/metrics/overview               -- Dashboard KPIs
├── GET    /api/metrics/trends                 -- Time series data
├── GET    /api/metrics/campaigns              -- Campaign breakdown
├── GET    /api/metrics/campaigns/:id          -- Campaign detail
├── GET    /api/metrics/ad-sets/:id            -- Ad set detail
└── GET    /api/metrics/ads/:id                -- Ad detail

Settings
├── GET    /api/settings/sync-schedule         -- Get schedule
└── PATCH  /api/settings/sync-schedule         -- Update schedule
```

### 6.4 Edge Functions (Supabase)

```
fetch-meta-data
├── Triggered by: Cron schedule OR manual API call
├── Function: Fetches data from Meta Marketing API
├── Stores: Raw data in metrics_daily table
└── Updates: last_synced_at on ad_account

scheduled-sync
├── Triggered by: Supabase cron (checks every hour)
├── Function: Checks sync_schedules for due syncs
└── Calls: fetch-meta-data for each due account
```

---

## 7. User Flows

### 7.1 Onboarding Flow (First-time Setup)

```
┌─────────────────────────────────────────────────────────────────┐
│                      ONBOARDING FLOW                             │
└─────────────────────────────────────────────────────────────────┘

1. User signs up / logs in
         │
         ▼
2. Welcome screen: "Add your first business"
         │
         ▼
3. Enter business name
         │
         ▼
4. Connect Meta Ad Account
         │
    ┌────┴────┐
    │         │
    ▼         ▼
 OAuth     Manual
    │         │
    │    Enter Ad Account ID
    │    Enter Access Token
    │         │
    └────┬────┘
         │
         ▼
5. Test connection
         │
    ┌────┴────┐
    │         │
 Success    Fail
    │         │
    │    Show error, retry
    │         │
    ▼         │
6. Set sync schedule (optional)
         │
         ▼
7. Initial data sync (show progress)
         │
         ▼
8. Redirect to Dashboard
```

### 7.2 Daily Usage Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      DAILY USAGE FLOW                            │
└─────────────────────────────────────────────────────────────────┘

1. User opens app
         │
         ▼
2. Dashboard loads with last selected business
   (or default business)
         │
         ▼
3. User sees:
   ├── KPI cards (Spend, ROAS, Conversions, etc.)
   ├── Trend chart (last 7 days default)
   └── "Last synced: X hours ago"
         │
         ▼
4. User actions:
   │
   ├── Switch business (dropdown)
   │         │
   │         ▼
   │   Dashboard refreshes with new business data
   │
   ├── Change date range
   │         │
   │         ▼
   │   Charts & KPIs update
   │
   ├── Compare periods
   │         │
   │         ▼
   │   Side-by-side comparison view
   │
   ├── Drill into campaign
   │         │
   │         ▼
   │   Campaign detail page
   │         │
   │         ▼
   │   Further drill: Ad Sets → Ads
   │
   └── Manual refresh
             │
             ▼
      Sync triggered, data updates
```

### 7.3 Data Sync Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      DATA SYNC FLOW                              │
└─────────────────────────────────────────────────────────────────┘

Trigger: Scheduled (cron) OR Manual (button click)
         │
         ▼
1. Check ad_account status and token validity
         │
    ┌────┴────┐
    │         │
  Valid    Invalid/Expired
    │         │
    │    Mark account as 'error'
    │    Notify user (future: email)
    │    STOP
    │
    ▼
2. Create sync_log entry (status: 'running')
         │
         ▼
3. Fetch campaigns from Meta API
   GET /{ad_account_id}/campaigns
         │
         ▼
4. For each campaign:
   ├── Upsert campaign record
   ├── Fetch ad sets
   │     GET /{campaign_id}/adsets
   │         │
   │         ▼
   │   For each ad set:
   │   ├── Upsert ad_set record
   │   ├── Fetch ads
   │   │     GET /{adset_id}/ads
   │   │         │
   │   │         ▼
   │   │   For each ad:
   │   │   └── Upsert ad record
   │   │
   │   └── Fetch ad set insights
   │         GET /{adset_id}/insights
   │
   └── Fetch campaign insights
         GET /{campaign_id}/insights
         │
         ▼
5. Fetch account-level insights
   GET /{ad_account_id}/insights
         │
         ▼
6. Store all metrics in metrics_daily
   (upsert by date + entity)
         │
         ▼
7. Update sync_log (status: 'completed')
   Update ad_account.last_synced_at
         │
         ▼
8. Return success response
```

### 7.4 Drill-Down Navigation Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                   DRILL-DOWN NAVIGATION                          │
└─────────────────────────────────────────────────────────────────┘

Dashboard (Account Level)
│
│  Shows: Total spend, impressions, ROAS, etc.
│  Chart: Daily trends
│  Table: Top campaigns by spend
│
└── Click campaign row
         │
         ▼
    Campaign Detail Page
    │
    │  Breadcrumb: Dashboard > Campaign Name
    │  Shows: Campaign metrics, status, objective
    │  Chart: Campaign daily trends
    │  Table: Ad sets in this campaign
    │
    └── Click ad set row
             │
             ▼
        Ad Set Detail Page
        │
        │  Breadcrumb: Dashboard > Campaign > Ad Set
        │  Shows: Ad set metrics, targeting summary
        │  Chart: Ad set daily trends
        │  Table: Ads in this ad set
        │
        └── Click ad row
                 │
                 ▼
            Ad Detail Page
            │
            │  Breadcrumb: Dashboard > Campaign > Ad Set > Ad
            │  Shows: Ad metrics, creative preview
            │  Chart: Ad daily trends
            │
            └── [End of drill-down]
```

---

## 8. UI/UX Specifications

### 8.1 Design Principles
1. **Data-first**: Charts and metrics are the hero
2. **Minimal clicks**: Key data visible immediately
3. **Consistent**: Same patterns across all pages
4. **Responsive**: Equal experience on all devices

### 8.2 Color Palette
| Usage | Color | Hex |
|-------|-------|-----|
| Primary | Blue | #3B82F6 |
| Success / Positive | Green | #22C55E |
| Warning | Amber | #F59E0B |
| Error / Negative | Red | #EF4444 |
| Neutral | Slate | #64748B |
| Background | White/Dark | #FFFFFF / #0F172A |

### 8.3 Key Screens

#### Dashboard
```
┌─────────────────────────────────────────────────────────────────┐
│ [Logo]  [Business Dropdown ▼]                    [Settings] [👤]│
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Date Range: [Last 7 days ▼]  [Compare ☐]  [🔄 Refresh]         │
│                                                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐            │
│  │  Spend   │ │   ROAS   │ │Conversions│ │   CTR    │           │
│  │ $12,450  │ │   3.2x   │ │   1,234   │ │  2.4%    │           │
│  │ ↑ 12%    │ │ ↓ 5%     │ │ ↑ 8%     │ │ ↑ 0.3%   │           │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘            │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    Spend & ROAS Trend                        ││
│  │         📈 [Line chart with dual Y-axis]                     ││
│  │                                                              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  Campaigns                                           [Search 🔍]│
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Name              │ Status │ Spend  │ ROAS │ Conv │ Trend   ││
│  ├───────────────────┼────────┼────────┼──────┼──────┼─────────┤│
│  │ Summer Sale 2026  │ 🟢     │ $5,200 │ 4.1x │ 520  │ ▁▂▄▆█   ││
│  │ Brand Awareness   │ 🟢     │ $3,100 │ 2.8x │ 312  │ ▁▃▅▆▇   ││
│  │ Retargeting       │ 🟡     │ $2,800 │ 3.5x │ 280  │ ▇▆▄▃▂   ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

#### Mobile Dashboard
```
┌─────────────────────┐
│ [≡] Meta Analytics  │
├─────────────────────┤
│ [Business Name ▼]   │
│ [Last 7 days ▼] [🔄]│
├─────────────────────┤
│ ┌────────┐┌────────┐│
│ │ Spend  ││ ROAS   ││
│ │$12,450 ││ 3.2x   ││
│ │ ↑ 12%  ││ ↓ 5%   ││
│ └────────┘└────────┘│
│ ┌────────┐┌────────┐│
│ │ Conv   ││ CTR    ││
│ │ 1,234  ││ 2.4%   ││
│ │ ↑ 8%   ││ ↑ 0.3% ││
│ └────────┘└────────┘│
├─────────────────────┤
│ [📈 Trend Chart    ]│
│ [                  ]│
│ [                  ]│
├─────────────────────┤
│ Campaigns           │
│ ┌─────────────────┐ │
│ │ Summer Sale     │ │
│ │ $5,200 • 4.1x   │ │
│ │ 🟢 Active       │ │
│ └─────────────────┘ │
│ ┌─────────────────┐ │
│ │ Brand Awareness │ │
│ │ $3,100 • 2.8x   │ │
│ │ 🟢 Active       │ │
│ └─────────────────┘ │
└─────────────────────┘
```

---

## 9. Release Plan

### Phase 1: MVP (v1.0)
**Scope:**
- Single admin authentication
- Add businesses with manual token entry
- Dashboard with KPI cards and trend chart
- Campaign list with basic metrics
- Date range presets (7d, 14d, 30d)
- Manual data sync
- Mobile responsive

### Phase 2: Enhanced (v1.1)
**Scope:**
- Meta OAuth integration
- Full drill-down (Ad Sets, Ads)
- Custom date range picker
- Period comparison
- Scheduled sync (cron)
- Search and filters

### Phase 3: Advanced (v2.0)
**Scope:**
- Email notifications/alerts
- Export to CSV/PDF
- Custom dashboard layouts
- Multi-user support (future)
- Advanced visualizations (heatmaps, etc.)

---

## 10. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Meta API rate limits | Data sync failures | Implement backoff, batch requests |
| Token expiration | Disconnected accounts | Token refresh flow, user notifications |
| Large data volumes | Slow performance | Pagination, data aggregation, indexes |
| API changes | Breaking functionality | Version pinning, monitoring Meta changelog |

---

## 11. Open Questions

1. **Multi-currency**: How to handle businesses with different currencies?
   - Option A: Store raw, convert on display
   - Option B: Normalize to single currency

2. **Data retention**: How long to keep historical data?
   - Option A: Forever (current plan)
   - Option B: Configurable retention period

3. **Attribution windows**: Which attribution model to use?
   - Default to Meta's 7-day click, 1-day view

---

## 12. Appendix

### A. Meta Marketing API References
- [Marketing API Documentation](https://developers.facebook.com/docs/marketing-apis/)
- [Insights API](https://developers.facebook.com/docs/marketing-api/insights)
- [Ad Account Fields](https://developers.facebook.com/docs/marketing-api/reference/ad-account)

### B. Glossary
| Term | Definition |
|------|------------|
| ROAS | Return on Ad Spend (Revenue / Spend) |
| CTR | Click-Through Rate (Clicks / Impressions × 100) |
| CPC | Cost Per Click (Spend / Clicks) |
| CPM | Cost Per Mille (Spend / Impressions × 1000) |
| CPA | Cost Per Acquisition (Spend / Conversions) |

---

**Document History**
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-01-29 | Claude | Initial draft |
