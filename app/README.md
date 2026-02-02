# Meta Mind

**AI-Powered Meta Ads Analytics Dashboard**

A comprehensive analytics dashboard for Meta (Facebook/Instagram) advertising with AI-powered insights, real-time performance tracking, and intelligent recommendations.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Database-green?logo=supabase)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-412991?logo=openai)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwind-css)

---

## Features

### Core Analytics
- **Multi-Account Management** - Connect and manage multiple Meta ad accounts
- **Real-time Metrics** - Track spend, impressions, reach, clicks, CTR, CPC, ROAS
- **Campaign Hierarchy** - Navigate through Campaigns → Ad Sets → Ads
- **Performance Trends** - Interactive charts showing daily/weekly performance
- **Export Reports** - Download campaign and ad set data as CSV

### AI-Powered Insights
- **AI Chat Assistant** - Ask natural language questions about your ad performance
  - *"Summarize my ad performance"*
  - *"Which campaign has the best ROAS?"*
  - *"How can I improve my CTR?"*
  - *"What should I optimize first?"*
- **Auto Data Fetching** - AI automatically retrieves your real ad data when you ask questions
- **Performance Analysis** - AI explains why ads perform well or poorly
- **Smart Recommendations** - Get actionable optimization suggestions

### Advanced Breakdowns
- **Platform Breakdown** - Facebook vs Instagram performance
- **Format Analysis** - Reels, Stories, Feed performance comparison
- **Device Insights** - Mobile App, Mobile Web, Desktop breakdown
- **Audience Demographics** - Age and gender performance analysis
- **Placement Details** - iPhone, Android, Desktop device types

### User Experience
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Dark/Light Mode** - Theme support for comfortable viewing
- **Auto-sync** - Automatic data synchronization
- **Account Persistence** - Selected account persists across pages

---

## Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Database** | Supabase (PostgreSQL) |
| **Authentication** | Supabase Auth |
| **AI** | OpenAI GPT-4o-mini |
| **Styling** | Tailwind CSS + shadcn/ui |
| **Charts** | Recharts |
| **Deployment** | Vercel |

---

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (free tier available)
- Meta Developer account (for ad data)
- OpenAI API key (for AI features)

### Installation

```bash
# Clone the repository
git clone https://github.com/sivarajpalanisamy/Meta-Mind.git
cd Meta-Mind

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your credentials

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Documentation

| Document | Description |
|----------|-------------|
| [SETUP.md](./SETUP.md) | Complete setup guide with step-by-step instructions |
| [USER_GUIDE.md](./USER_GUIDE.md) | How to use the dashboard effectively |

---

## Environment Variables

Create a `.env.local` file with:

```env
# Supabase (Required)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Site URL (Required for auth)
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# OpenAI (Required for AI features)
OPENAI_API_KEY=your_openai_api_key

# Cron Secret (Optional - for auto-sync)
CRON_SECRET=your_random_secret_string
```

---

## Project Structure

```
Meta-Mind/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (dashboard)/        # Dashboard routes
│   │   │   ├── dashboard/      # Main dashboard
│   │   │   ├── campaigns/      # Campaigns page
│   │   │   ├── adsets/         # Ad Sets page
│   │   │   ├── creatives/      # Creatives page
│   │   │   └── accounts/       # Account management
│   │   ├── api/                # API routes
│   │   │   ├── ad-accounts/    # Ad account endpoints
│   │   │   ├── ai/             # AI chat & insights
│   │   │   └── cron/           # Auto-sync cron job
│   │   └── auth/               # Authentication
│   ├── components/
│   │   ├── dashboard/          # Dashboard components
│   │   └── ui/                 # shadcn/ui components
│   ├── contexts/               # React contexts
│   ├── lib/                    # Utilities & API clients
│   │   ├── meta-api.ts         # Meta Marketing API
│   │   ├── openai.ts           # OpenAI client
│   │   └── supabase/           # Supabase clients
│   └── styles/                 # Global styles
├── public/                     # Static assets
├── .env.example                # Environment template
├── SETUP.md                    # Setup guide
├── USER_GUIDE.md               # User guide
└── package.json
```

---

## API Reference

### Ad Accounts
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ad-accounts` | GET | List all ad accounts |
| `/api/ad-accounts/[id]` | GET | Get account details |
| `/api/ad-accounts/[id]/metrics` | GET | Get account metrics |
| `/api/ad-accounts/[id]/campaigns` | GET | List campaigns |
| `/api/ad-accounts/[id]/adsets` | GET | List ad sets |
| `/api/ad-accounts/[id]/ads` | GET | List ads with breakdowns |

### AI
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ai/chat` | POST | Chat with AI assistant |
| `/api/ai/insights` | POST | Get AI performance analysis |

---

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Add environment variables in Vercel Dashboard → Settings → Environment Variables.

### Other Platforms

The app can be deployed to any platform supporting Next.js:
- AWS Amplify
- Netlify
- Railway
- Docker

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the MIT License.

---

## Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Supabase](https://supabase.com/) - Backend as a service
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [OpenAI](https://openai.com/) - AI capabilities
- [Meta Marketing API](https://developers.facebook.com/docs/marketing-apis/) - Ad data
