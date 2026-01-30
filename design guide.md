# MetaMind Design Guide

This guide outlines the visual identity and user interface specifications for the MetaMind application. It is based on the "Modern AI SaaS" aesthetic and the provided reference images.

## 1. Visual Identity

### A. Philosophy
- **Clean & Minimalist:** Focus on content and data visibility. High leverage of whitespace.
- **Premium:** Subtle shadows, smooth transitions, and high-quality typography.
- **Trustworthy:** usage of a professional blue palette commonly associated with enterprise SaaS and Meta products.

### B. Color Palette

#### Primary Colors
- **Primary Blue:** `#3B82F6` (Main Brand Color - specific vibrant blue seen in charts/buttons)
- **Primary Dark:** `#1D4ED8` (Hover states)
- **Primary Light:** `#DBEAFE` (Backgrounds for active states, subtle accents)

#### Neutral Colors
- **Background:** `#F3F4F6` (Main app background - Light Gray)
- **Surface (Card):** `#FFFFFF` (White)
- **Text Primary:** `#111827` (Headings, Main Value props)
- **Text Secondary:** `#6B7280` (Labels, Subtitles)
- **Text Tertiary:** `#9CA3AF` (Placeholders, Disabled text)
- **Borders:** `#E5E7EB` (Subtle dividers)

#### Semantic Colors
- **Success:** `#10B981` (Positive growth, trend up)
- **Warning:** `#FBBF24` (Alerts, needs attention)
- **Danger:** `#EF4444` (Negative growth, errors, trend down)
- **Info:** `#60A5FA` (Information notices)

### C. Typography

**Font Family:** `Inter`, `Plus Jakarta Sans`, or `Roboto` (sans-serif).
*Suggestion: Use "Plus Jakarta Sans" for headings to give it that modern geometric tech feel, and "Inter" for body text for readability.*

#### Scale
- **Display (Key Metrics):** 32px - 48px, Bold (700)
- **H1 (Page Titles):** 24px, SemiBold (600)
- **H2 (Section/Card Titles):** 18px, Medium (500)
- **Body:** 14px, Regular (400)
- **Small/Label:** 12px, Medium (500) (Uppercase tracking-wide for some labels)

---

## 2. UI Components (Blocks)

### A. Cards & Containers
- **Visuals:** White background, `rounded-2xl` (16px to 24px border radius).
- **Shadows:**
  - Default: `0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)` (Subtle)
  - Hover: `0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)` (Lifted)
- **Padding:** content typically has `p-6` (24px) padding.

### B. Navigation
1.  **Sidebar:**
    - Dark or Light variant (Reference suggests a clean light sidebar or a deep dark mode sidebar).
    - **Active Item:** Highlighted with Primary Blue text or background.
    - **Icons:** 20px - 24px, simple stroke icons (e.g., Heroicons, Lucide).

2.  **Top Bar:**
    - Clean, minimal. contains "Breadcrumbs", "Search", "Notifications", and "User Profile".

### C. Buttons
- **Primary:** Solid Primary Blue background, White text. Rounded pills (`rounded-full`) or soft rectangles (`rounded-lg`).
- **Secondary:** White background, Gray border, Gray text.
- **Ghost:** Transparent background, Blue text (for logical actions like "View All").

### D. Inputs & Forms
- **Fields:** Gray-100 background (`#F3F4F6`) or White with Gray-300 border.
- **Focus:** Ring-2 Ring-Primary-Blue.
- **Labels:** Top-aligned, medium gray.

---

## 3. Dashboard Layout ("The Dashboard")

### Grid System
- **12-Column Grid** for flexible widget arrangement.
- **Gaps:** `24px` gutter between cards.

### Widgets / Blocks Reference
Based on reference images, the dashboard should contain:

1.  **Metric Summary Row (Top):**
    - 4 Cards showing key stats: Total Revenue, Total Sales, Average, etc.
    - **Design:** Icon in a colored circle (left), Large Number (middle/right), Trend indicator (+15% vs last month) below.

2.  **Top Performing Products / Regions (List):**
    - Table-like list within a card.
    - Columns: Rank/Index, Name, Category, Value, Trend Graph (mini).

3.  **Sales Performance (Main Chart):**
    - **Chart Type:** Area Chart or Bar Chart.
    - **Style:** Gradient blue fill usually.
    - **Header:** Title on left, Filters (e.g., "This Year") on right.

4.  **Geographic Map:**
    - Interactive map highlighting top regions (e.g., Europe/USA).

5.  **Donut/Gauge Chart:**
    - Used for "Win Rate", "Sales Goals", or "Ad Spend vs Budget".
    - Semi-circle or full circle with percentage in center.

6.  **Data Table (Bottom):**
    - Full-width card.
    - Rows with checkboxes.
    - Status badges (Pill shape, pastel background).

---

## 4. Charts & Data Visualization

### Style
- **Palette:** Use the Primary Blue for the main data series.
- **Comparison:** Use Light Blue or Gray for previous periods.
- **Touch:** Tooltips on hover with a dark background and white text.
- **Lines:** Smooth curves (monotone) preferred over jagged lines for "Modern" feel.
- **Grid:** Very subtle or removed vertical grid lines. Horizontal dashed lines for reference.

### Specific Chart Types
- **Area Chart:** `fill="url(#colorBlue)"` (Gradient from Blue to transparent).
- **Bar Chart:** Rounded top corners on bars (`radius=[4, 4, 0, 0]`).

---

## checklist for Implementation
- [ ] Install TailwindCSS.
- [ ] Configure `tailwind.config.js` with the custom colors and font.
- [ ] Import "Inter" or "Plus Jakarta Sans" from Google Fonts.
- [ ] Build a reusable `Card` component.
- [ ] Build a `Button` component.
- [ ] Setup Chart.js or Recharts with the branded colors.
