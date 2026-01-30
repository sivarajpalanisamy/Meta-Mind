# Changelog

All notable changes to MetaMind will be documented in this file.

## [Unreleased]

## [0.3.0] - 2026-01-29

### Added
- **Accounts Management Page** (`/accounts`)
  - Card view displaying all connected ad accounts
  - Edit account nickname via dialog
  - Delete account with confirmation dialog
  - Sync account data with loading states
  - Last sync status with smart time formatting (Just now, 5m ago, 2h ago, etc.)
  - Color-coded sync indicators (green=recent, blue=today, orange=stale, red=outdated)
  - Empty state with CTA when no accounts connected
- **Dropdown Menu Component** - New shadcn/ui component for action menus
- **Navigation Update** - Added "Accounts" tab to main navigation (replaced Analytics)

### Changed
- **UI Refinement - Compact Design**
  - Reduced typography sizes for more professional look
    - `.text-display`: 3rem → 2rem
    - `.text-kpi`: 2rem → 1.5rem
    - `.text-kpi-sm`: 1.5rem → 1.125rem
  - Reduced border radius from 20px to 12px (`rounded-[1.25rem]` → `rounded-xl`)
  - Tighter padding across all cards (p-5/p-6 → p-4)
  - Reduced grid gaps (gap-4 → gap-3)
  - Smaller icon containers and icon sizes in metric cards

- **Hero KPI Card**
  - Removed decorative SVG dot pattern (looked AI-generated)
  - Uses `text-kpi` instead of `text-display` for values

- **Dashboard Content**
  - Removed WelcomeHeader component (reduced clutter)
  - Tighter section spacing (space-y-6 → space-y-4)

- **Creative Preview Modal**
  - Replaced inline detail grid with proper Dialog modal popup
  - Shows preview, metrics, audience insights, and placement data in modal
  - Smoother open/close animations

### Dependencies
- Added `@radix-ui/react-dropdown-menu` package

---

## [0.2.0] - 2026-01-28

### Added
- Initial Salytics-style dashboard design
- Hero KPI cards with gradient backgrounds
- Metric cards with trend indicators
- Gauge chart for win rate visualization
- Donut chart for spend distribution
- Horizontal bar chart for top campaigns
- Area chart for performance trends
- Campaign, Ad Set, and Ads drill-down tables
- Creative performance page with gallery view
- Date range picker
- Sync functionality for ad accounts
- Dark mode support

---

## [0.1.0] - 2026-01-27

### Added
- Initial project setup with Next.js 16
- Supabase authentication integration
- Meta Marketing API connection
- Ad account management (add/connect)
- Basic dashboard structure
