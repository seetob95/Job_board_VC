# Product Requirements Document
## VC Portfolio Aggregator — Euro-Focus Job Board

**Version:** 1.0
**Date:** 2025-03-25
**Status:** In Development

---

## 1. Product Overview

### 1.1 Purpose
A web application that aggregates job listings from venture capital portfolio companies into a single, filterable interface. The primary audience is job seekers targeting roles at European VC-backed startups and scale-ups.

### 1.2 Problem Statement
Job seekers interested in VC-backed companies must manually visit dozens of VC portfolio pages, identify companies, find their career pages, and check for relevant roles. This is time-consuming and fragmented — especially for candidates focused on European opportunities, where listings are scattered across different geographies and platforms.

### 1.3 Solution
An automated pipeline that:
1. Scrapes VC portfolio pages to discover companies
2. Finds and scrapes each company's career page for job listings
3. Classifies jobs by role type, location, and Europe relevance
4. Presents everything in a unified, filterable command center with application tracking

### 1.4 Key Value Propositions
- **Europe-first filtering** — one-click filter for European opportunities across all VCs
- **Cross-VC visibility** — see all portfolio companies and their jobs in one place
- **Intelligent extraction** — hybrid AI + rule-based pipeline handles JS-rendered pages and messy HTML
- **Application tracking** — track status (Wishlist → Applied → Interviewing → Offer) per job
- **Zero infrastructure required** — works client-side with localStorage, optional Supabase backend

---

## 2. Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router) | 16.1 |
| UI | React | 19.2 |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS | 4.x |
| Components | Radix UI | Latest |
| Icons | Lucide React | 0.575 |
| State | Zustand (with persist middleware) | 5.x |
| Database | Supabase (optional) | 2.97 |
| AI | Anthropic Claude API | 0.78 |
| Scraping | Tavily (Extract, Map, Crawl) | 0.7 |
| Fallback parser | Cheerio | 1.2 |
| Font | Geist (Vercel) | 1.7 |

---

## 3. Architecture

### 3.1 Hybrid Scraping Pipeline

```
┌─────────────────────────────────────────────────────────┐
│                    USER TRIGGERS SCRAPE                  │
└──────────────────────────┬──────────────────────────────┘
                           ▼
┌──────────────────────────────────────────────────────────┐
│  STEP 1: Fetch VC Portfolio Page                         │
│  ┌─────────────┐     ┌──────────────────────────┐       │
│  │ Tavily      │────▶│ Returns clean markdown    │       │
│  │ Extract     │     │ (handles JS rendering)    │       │
│  └─────────────┘     └──────────────────────────┘       │
│        │ fallback                                        │
│  ┌─────────────┐                                        │
│  │ Basic fetch  │  (server-rendered HTML only)           │
│  └─────────────┘                                        │
└──────────────────────────┬──────────────────────────────┘
                           ▼
┌──────────────────────────────────────────────────────────┐
│  STEP 2: Parse Portfolio → Company List                  │
│  ┌─────────────┐     ┌──────────────────────────┐       │
│  │ Claude API  │────▶│ Structured JSON:          │       │
│  │ (Sonnet)    │     │ [{name, website, desc}]   │       │
│  └─────────────┘     └──────────────────────────┘       │
│        │ fallback                                        │
│  ┌─────────────┐                                        │
│  │ Cheerio     │  (link extraction heuristics)           │
│  └─────────────┘                                        │
└──────────────────────────┬──────────────────────────────┘
                           ▼
┌──────────────────────────────────────────────────────────┐
│  STEP 3: Discover Career Pages                           │
│  ┌─────────────┐     ┌──────────────────────────┐       │
│  │ Tavily Map  │────▶│ Find /careers, /jobs URLs │       │
│  └─────────────┘     └──────────────────────────┘       │
│        │ fallback                                        │
│  ┌─────────────────┐                                    │
│  │ HEAD requests to │ /careers, /jobs,                   │
│  │ common patterns  │ /open-positions                    │
│  └─────────────────┘                                    │
└──────────────────────────┬──────────────────────────────┘
                           ▼
┌──────────────────────────────────────────────────────────┐
│  STEP 4: Fetch & Parse Career Pages                      │
│  ┌─────────────┐     ┌──────────────────────────┐       │
│  │ Tavily      │────▶│ Batch extract (up to 20)  │       │
│  │ Extract     │     │ Returns markdown per page  │       │
│  └─────────────┘     └──────────────────────────┘       │
│        then                                              │
│  ┌─────────────┐     ┌──────────────────────────┐       │
│  │ Claude API  │────▶│ [{title, location, url,   │       │
│  │ (Sonnet)    │     │   description}]            │       │
│  └─────────────┘     └──────────────────────────┘       │
└──────────────────────────┬──────────────────────────────┘
                           ▼
┌──────────────────────────────────────────────────────────┐
│  STEP 5: Rule-Based Enrichment                           │
│  ┌────────────────┐  ┌────────────────┐                 │
│  │ Location Tagger │  │ Role Classifier │                │
│  │ (34 countries,  │  │ (18 categories) │                │
│  │  36 cities)     │  │                 │                │
│  └────────────────┘  └────────────────┘                 │
└──────────────────────────┬──────────────────────────────┘
                           ▼
┌──────────────────────────────────────────────────────────┐
│  STORAGE: Zustand + localStorage (or Supabase)           │
└──────────────────────────────────────────────────────────┘
```

### 3.2 Graceful Degradation

The pipeline works at multiple capability levels:

| Configuration | Fetching | Parsing | Quality |
|--------------|----------|---------|---------|
| Tavily + Claude | JS-rendered pages | AI-structured extraction | Best |
| Tavily only | JS-rendered pages | Cheerio link extraction | Good (companies only) |
| Claude only | Basic fetch (no JS) | AI-structured extraction | Moderate |
| Neither | Basic fetch (no JS) | Cheerio link extraction | Basic |

---

## 4. Data Models

### 4.1 VC

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Unique identifier |
| name | string | VC firm name |
| portfolio_url | string | URL to portfolio/companies page |
| is_active | boolean | Whether to include in scraping runs |

### 4.2 Company

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Unique identifier |
| name | string | Company name |
| description | string | Brief description |
| summary_ai | string? | Claude-generated one-line summary |
| latest_funding_round | enum | Pre-Seed / Seed / Series A-D+ / IPO / Unknown |
| funding_date | string? | Date of latest round |
| funding_amount | string? | Amount raised (e.g. "$6.5B") |
| lead_investor | string? | Lead investor name |
| co_investors | string[] | Co-investing firms |
| funding_history | FundingEvent[]? | Full funding timeline |
| source_vc | string | Which VC portfolio this came from |
| logo_url | string? | Company logo (future) |
| website | string? | Company URL |

### 4.3 Job

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Unique identifier |
| company_id | UUID | Foreign key to Company |
| title | string | Job title |
| summary_ai | string? | Claude-generated summary |
| description_raw | string | Raw job description text |
| location_tags | LocationTag[] | Structured location data |
| is_europe | boolean | Whether role is in Europe |
| is_priority | boolean | User-starred |
| status | enum | Wishlist / Applied / Interviewing / Offer / Rejected / Ghosted |
| url | string | Link to original job posting |
| role_type | enum | One of 18 role categories |
| posted_at | string? | When the job was posted (future) |
| created_at | string | When we discovered this job |

### 4.4 LocationTag

| Field | Type | Description |
|-------|------|-------------|
| city | string? | City name (e.g. "London") |
| country | string | Country name (e.g. "United Kingdom") |
| continent | string | Continent (e.g. "Europe") |
| is_remote | boolean | Remote-eligible |

---

## 5. API Endpoints

### POST `/api/scrape`

**Purpose:** Trigger portfolio scraping for a single VC firm.

**Request:**
```json
{
  "vc_name": "Sequoia Capital",
  "portfolio_url": "https://www.sequoiacap.com/our-companies/"
}
```

**Or demo mode:**
```json
{ "demo": true }
```

**Response:**
```json
{
  "companies": [Company],
  "jobs": [Job],
  "message": "Found 12 companies and 45 jobs from Sequoia Capital (fetched via Tavily, parsed with Claude AI)."
}
```

### POST `/api/ai`

**Purpose:** Optional AI enrichment pass (summaries, funding intelligence).

**Request:** `{ companies: Company[], jobs: Job[] }`
**Response:** `{ results: AIAnalysisResult[] }`

---

## 6. Feature Specifications

### 6.1 VC Manager
- Add custom VC firms with name + portfolio URL
- Toggle individual VCs on/off for scraping
- Remove VCs from the list
- 13 pre-seeded VCs (Sequoia, Atomico, Lakestar, a16z, Index Ventures, Accel, Benchmark, Founders Fund, Bessemer, Northzone, Coatue, Spark Capital, Khosla Ventures)

### 6.2 Scraping
- Scrapes all active VCs sequentially
- Progress indicator shows current VC being scraped
- Limits to 15 companies per VC to manage API costs
- Deduplicates companies by name, jobs by URL
- Optional AI enrichment pass after scraping

### 6.3 Filtering

| Filter | Type | Description |
|--------|------|-------------|
| Europe Only | Toggle | Show only jobs with European locations |
| Countries | Multi-select | Filter by specific countries |
| Role Types | Multi-select | Filter by job category (18 types) |
| VC Firms | Multi-select | Filter by source VC |
| Statuses | Multi-select | Filter by application status |
| Priority Only | Toggle | Show only starred jobs |
| Search | Free text | Full-text search across titles, descriptions, company names |

### 6.4 Application Tracking
- 6 statuses: Wishlist → Applied → Interviewing → Offer → Rejected → Ghosted
- Inline status dropdown on each job row
- Priority star toggle (persists across sessions)
- Stats bar shows applied/interviewing/offer counts

### 6.5 Search Dialog
- Keyboard shortcut: Cmd+K / Ctrl+K
- Real-time search across all companies and jobs
- Shows matching companies and jobs inline
- Keyboard-navigable results

### 6.6 Company Cards
- Expandable/collapsible company sections
- Shows: name, description, AI summary, funding badge, source VC
- Funding details panel with round history timeline
- Job count indicator
- Nested job rows

### 6.7 Job Rows
- Title, location badges, role type badge
- Priority star (amber when active)
- Status dropdown with color-coded indicator
- Direct link to original job posting
- Europe badge (blue) when applicable

---

## 7. Location Intelligence

### 7.1 Supported European Countries (34)
Austria, Belgium, Bulgaria, Croatia, Cyprus, Czech Republic, Denmark, Estonia, Finland, France, Germany, Greece, Hungary, Ireland, Italy, Latvia, Lithuania, Luxembourg, Malta, Netherlands, Poland, Portugal, Romania, Slovakia, Slovenia, Spain, Sweden, United Kingdom, Norway, Switzerland, Iceland, Liechtenstein

### 7.2 Supported European Cities (36)
London, Berlin, Munich, Hamburg, Frankfurt, Paris, Lyon, Amsterdam, Rotterdam, Stockholm, Copenhagen, Oslo, Helsinki, Dublin, Madrid, Barcelona, Lisbon, Milan, Rome, Vienna, Zurich, Geneva, Brussels, Warsaw, Prague, Budapest, Bucharest, Tallinn, Riga, Vilnius, Luxembourg, Edinburgh, Manchester, Bristol, Cambridge

### 7.3 Detection Logic
- **Deep check**: Scans both job title/location field AND full description text
- Detects city names → maps to country → maps to continent
- Recognizes "EMEA", "EU", "Europe" as European
- Handles "Remote (Europe)" patterns
- Looks for phrases: "based in", "eligible to work in", "located in"
- US locations also detected for accurate non-Europe flagging

---

## 8. Role Classification

18 categories with keyword-based classification on job titles:

| Category | Example Keywords |
|----------|-----------------|
| Engineering | engineer, developer, SRE, DevOps, frontend, backend, software |
| Product | product manager, product lead, product owner |
| Design | design, UX, UI, creative director, brand |
| Data & Analytics | data, analytics, ML, AI, scientist, BI |
| Research | research, R&D |
| Security | security, infosec, cybersecurity, CISO |
| IT & Infrastructure | IT, system admin, network, helpdesk |
| Marketing | marketing, growth, content, SEO, developer relations |
| Communications | communications, PR, comms, copywriter, editor |
| Sales & Business Development | sales, account executive, BDR, SDR, partnerships |
| Customer Success | customer success, client, solutions engineer |
| Consulting | consultant, consulting, advisory |
| Operations | operations, ops, supply chain, logistics |
| Finance & Accounting | finance, accounting, CFO, tax, audit |
| Legal & Compliance | legal, compliance, counsel, regulatory, privacy |
| People & Talent | people, talent, recruiter, HR, culture |
| Executive | chief, CEO, COO, VP, head of, director |
| Other | Fallback for unmatched titles |

---

## 9. Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `TAVILY_API_KEY` | Recommended | Tavily API key for JS-rendered page extraction. Free tier: 1,000 credits/month at [tavily.com](https://tavily.com) |
| `ANTHROPIC_API_KEY` | Optional | Claude API key for intelligent parsing and AI enrichment |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Supabase project URL for persistent cloud storage |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | Supabase anonymous key |

**Minimum viable setup:** No env vars needed — app works with basic fetch + cheerio + localStorage.
**Recommended setup:** `TAVILY_API_KEY` + `ANTHROPIC_API_KEY` for full hybrid pipeline.

---

## 10. Database Schema (Supabase — Optional)

Three tables mirror the TypeScript data models:

- **`vcs`** — VC firm configuration
- **`companies`** — Scraped companies with funding data
- **`jobs`** — Job listings with location tags and application status

Indexed on: `is_europe`, `is_priority`, `status`, `role_type`, `company_id`, `source_vc`

When Supabase is not configured, all data persists in browser localStorage via Zustand's persist middleware.

---

## 11. UI/UX Specifications

### 11.1 Design Language
- **Theme:** Clean light theme inspired by a16z aesthetic
- **Colors:** Zinc neutrals, blue (Europe), amber (priority), emerald (applied)
- **Typography:** Geist Sans, 14px base, semibold headings
- **Spacing:** Consistent 4px grid, 24px horizontal padding

### 11.2 Responsive Breakpoints
- **Mobile (<768px):** Simplified view, hidden badges, mobile search button
- **Tablet (768px+):** Show search bar, location info
- **Desktop (1024px+):** Full badges, funding details, expanded layout

### 11.3 Keyboard Shortcuts
- `Cmd+K` / `Ctrl+K` — Open search dialog
- `Escape` — Close modals
- `Tab` — Navigate between interactive elements

### 11.4 Empty/Loading States
- **No data:** Centered icon + "No roles loaded yet" + Scrape/Demo buttons
- **Scraping:** Blue progress bar with spinning icon and VC name
- **No filter results:** Handled by empty company list display

---

## 12. Seed VC Configuration

| VC Firm | Portfolio URL |
|---------|--------------|
| Sequoia Capital | sequoiacap.com/our-companies/ |
| Atomico | atomico.com/portfolio |
| Lakestar | lakestar.com/portfolio |
| Khosla Ventures | khoslaventures.com/portfolio |
| a16z | a16z.com/portfolio |
| Index Ventures | indexventures.com/companies |
| Accel | accel.com/portfolio |
| Benchmark | benchmark.com/portfolio |
| Founders Fund | foundersfund.com/portfolio |
| Bessemer Venture Partners | bvp.com/portfolio |
| Northzone | northzone.com/portfolio |
| Coatue | coatue.com/portfolio |
| Spark Capital | sparkcapital.com/portfolio |

---

## 13. Cost Estimates

### 13.1 Tavily (Fetching)
- **Free tier:** 1,000 credits/month
- **Per scrape run (13 VCs):** ~13 extracts (portfolio pages) + ~195 extracts (career pages) + ~195 maps = ~400 credits
- **Estimated runs/month on free tier:** ~2 full scrapes

### 13.2 Claude API (Parsing)
- **Per scrape run:** ~13 portfolio parsing calls + ~195 job parsing calls = ~208 API calls
- **Token usage:** ~3-5K tokens per call (clean markdown input)
- **Estimated cost per run:** ~$2-5 (Sonnet pricing)

### 13.3 Supabase (Storage — Optional)
- **Free tier:** 500MB database, 50K monthly active users
- **Well within free tier** for this use case

---

## 14. Future Roadmap

### Phase 2 — Planned
- [ ] Job posting date detection and "new jobs" highlighting
- [ ] Company logo fetching and display
- [ ] Supabase sync for cross-device persistence
- [ ] Email/webhook notifications for new jobs matching saved filters
- [ ] Scheduled scraping (cron-based, not manual)

### Phase 3 — Aspirational
- [ ] Multi-user authentication
- [ ] Shared company/job notes and reviews
- [ ] ATS integration (auto-apply tracking)
- [ ] Salary range extraction and comparison
- [ ] Company culture signal detection from job descriptions
- [ ] Portfolio overlap analysis (companies funded by multiple VCs)

---

## 15. Demo Data

The application ships with 10 pre-configured demo companies for UI testing:

| Company | VC Source | # Jobs | Key Locations |
|---------|-----------|--------|---------------|
| Stripe | Sequoia Capital | 4 | Dublin, SF, London, Remote |
| Figma | Index Ventures | 3 | London, Berlin, SF |
| Klarna | Atomico | 4 | Stockholm, Berlin, Remote EU |
| Vercel | Accel | 3 | Remote Global, Remote US/EU, London |
| Databricks | a16z | 4 | Amsterdam, SF, Munich, London |
| Revolut | Index Ventures | 5 | London, Barcelona, Bucharest, Vilnius, Berlin |
| Notion | Index Ventures | 3 | SF, NYC, Dublin |
| Wiz | Sequoia Capital | 3 | Tel Aviv, London, Munich |
| Mistral AI | a16z | 3 | Paris, Remote EU |
| Celonis | Accel | 3 | Munich, Madrid |

Demo data includes realistic funding histories with multiple rounds, lead investors, and co-investors for each company.
