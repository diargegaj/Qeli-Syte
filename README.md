# Qeli Syte — Albanian News & Politics Portal

Qeli Syte is a full-stack web application that delivers Albanian-language news and politics content. It combines a modern React frontend with an Express backend, a PostgreSQL database, an AI-powered content pipeline that automatically fetches and rewrites articles from Albanian news sources, and automatic Facebook Page posting.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Admin Panel](#admin-panel)
- [Content Pipeline](#content-pipeline)
- [Facebook Auto-Post](#facebook-auto-post)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Deployment](#deployment)

---

## Features

- **Public news portal** — Browse articles by category, author, or tag; full-text search; featured article carousel
- **Article detail pages** — Rich content display with related articles, social sharing, and author profiles
- **Admin panel** — Full CRUD for articles, categories, authors, and tags; image uploads via object storage
- **AI content pipeline** — Fetches RSS feeds and WordPress REST API posts from Klan Kosova, rewrites them in Albanian using GPT-4o-mini, and publishes automatically every 10 minutes
- **Bulk importer** — Import up to 1000+ articles from the Klan Kosova WordPress API in a single operation
- **Facebook auto-post** — New articles are automatically posted to a Facebook Page via the Graph API
- **Light / dark mode** — Full theme support with CSS custom properties
- **Multi-admin support** — Two separate admin accounts configurable via environment variables

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend framework | React 18 + TypeScript |
| Routing | Wouter |
| Server state | TanStack React Query v5 |
| Styling | Tailwind CSS + shadcn/ui (Radix UI) |
| Build tool | Vite |
| Backend framework | Express.js + TypeScript |
| Database | PostgreSQL |
| ORM | Drizzle ORM |
| Schema validation | Zod + drizzle-zod |
| AI rewriting | OpenAI gpt-4o-mini (via Replit AI Integrations) |
| File storage | Replit Object Storage (Uppy uploader) |
| Session store | connect-pg-simple |
| Icons | Lucide React |
| Dates | date-fns (Albanian locale) |

---

## Project Structure

```
├── client/                  # React frontend
│   └── src/
│       ├── components/      # Shared and feature components
│       │   └── ui/          # shadcn/ui primitives
│       ├── hooks/           # Custom React hooks
│       ├── lib/             # Query client, utilities
│       └── pages/           # Page-level components
│           ├── home.tsx
│           ├── article.tsx
│           ├── category.tsx
│           ├── author.tsx
│           ├── tag.tsx
│           ├── search.tsx
│           └── admin/       # Admin panel pages
├── server/                  # Express backend
│   ├── index.ts             # Entry point
│   ├── routes.ts            # All API route definitions
│   ├── storage.ts           # Data access layer (IStorage interface)
│   ├── db.ts                # Drizzle database connection
│   ├── aiRewriter.ts        # OpenAI article rewriting
│   ├── rssFetcher.ts        # RSS feed fetcher + og:image scraper
│   ├── articlePipeline.ts   # Pipeline orchestrator + cron job
│   ├── bulkImporter.ts      # WordPress REST API bulk importer
│   ├── facebookPoster.ts    # Facebook Graph API integration
│   ├── objectStorage.ts     # Object storage service
│   ├── objectAcl.ts         # Object ACL policies
│   ├── static.ts            # Production static file serving
│   └── vite.ts              # Development Vite middleware
├── shared/
│   └── schema.ts            # Drizzle schema + Zod types (shared)
├── migrations/              # Drizzle database migrations
├── tailwind.config.ts
├── vite.config.ts
└── drizzle.config.ts
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database
- Replit environment (recommended) — database, object storage, and AI integrations are pre-wired

### Install dependencies

```bash
npm install
```

### Push the database schema

```bash
npm run db:push
```

### Start in development mode

```bash
npm run dev
```

The app runs on **port 5000**. The Express server and Vite dev server share the same port with hot module replacement.

### Build for production

```bash
npm run build
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | Secret for express-session cookie signing |
| `ADMIN_USERNAME` | No | Primary admin username (default: `admin`) |
| `ADMIN_PASSWORD` | No | Primary admin password (default: `admin123`) |
| `ADMIN2_USERNAME` | No | Second admin username |
| `ADMIN2_PASSWORD` | No | Second admin password |
| `FACEBOOK_PAGE_ID` | No | Numeric Facebook Page ID |
| `FACEBOOK_PAGE_ACCESS_TOKEN` | No | Long-lived Page Access Token (`pages_manage_posts` permission) |
| `PRIVATE_OBJECT_DIR` | No | Directory prefix for private object storage uploads |
| `PUBLIC_OBJECT_SEARCH_PATHS` | No | Comma-separated search paths for public object storage |

> On Replit, `DATABASE_URL`, `SESSION_SECRET`, `PRIVATE_OBJECT_DIR`, and `PUBLIC_OBJECT_SEARCH_PATHS` are automatically provided by their respective integrations.

---

## Admin Panel

### Login

Navigate to `/admin/hyri` (Albanian for "enter") and sign in with admin credentials.

The dashboard is at `/admin` and redirects to the login page if not authenticated.

### What you can manage

- **Articles** — Create, edit, delete articles; set featured status; assign category, author, and tags; upload cover images
- **Categories** — Create and manage news categories (Aktualitet, Botë, Ekonomi, Shoqëri, Sport, Kulturë, Shëndetësi)
- **Authors** — Manage author profiles with bio, avatar, email, and social links
- **Tags** — Create and assign tags for granular article categorization
- **Pipeline** — Monitor the content pipeline, trigger manual runs, retry failed articles, and manage the cron job
- **Facebook** — Enable/disable auto-posting, manually post any article, or run a test post

### Protected API routes

All mutating API endpoints under `/api/categories`, `/api/articles`, `/api/authors`, `/api/tags`, and `/api/objects/*` require an active admin session. Unauthenticated requests return `401 Unauthorized`.

---

## Content Pipeline

The pipeline automatically keeps the portal populated with fresh Albanian news:

```
RSS Feed / WordPress API
        ↓
  Fetch & store raw article (source_articles table)
        ↓
  AI rewrite in Albanian (GPT-4o-mini)
        ↓
  Publish to articles table
        ↓
  (Optional) Post to Facebook Page
```

### Schedule

A cron job runs **every 10 minutes**, processing up to **3 articles per batch**.

### Sources

| Source | Method |
|---|---|
| Klan Kosova | RSS feed + `og:image` scraping |
| Klan Kosova (bulk) | WordPress REST API (`/wp-json/wp/v2/posts`) |

### Status flow

`fetched` → `processing` → `published` (or `error` / `skipped`)

### WordPress category mapping

| WordPress Category IDs | Portal Category |
|---|---|
| Kosova (10), Lajme (2), Gjykimi Special (42571) | Aktualitet |
| Ndërkombëtar (96), Rajoni dhe Bota (4951) | Botë |
| Ekonomi (18714), Financa (18715), Industri (18716) | Ekonomi |
| Polici dhe Gjyqësi (18700), Lifestyle (104), Prive (34) | Shoqëri |
| Futboll (30), Basketboll (31), and other sport IDs | Sport |
| Kulturë (60), Muzikë (18720), Kino (18721) | Kulturë |
| Këshilla mjekësore (18718) | Shëndetësi |

### Bulk import

To import a large batch of articles from the WordPress API:

```
POST /api/admin/bulk-import
Body: { "count": 1000 }
```

This requires an active admin session.

---

## Facebook Auto-Post

When enabled, every newly published article (whether created via the admin panel or the pipeline) is automatically posted to the configured Facebook Page.

### Setup

1. Create a Facebook App at [developers.facebook.com](https://developers.facebook.com)
2. Add the **Pages API** product and generate a long-lived Page Access Token with `pages_manage_posts` permission
3. Set `FACEBOOK_PAGE_ID` and `FACEBOOK_PAGE_ACCESS_TOKEN` as environment secrets
4. In the admin panel → Facebook tab, enable auto-posting

> **Note:** While your Facebook App is in Development Mode, posts are only visible to app administrators. Switch the app to **Live Mode** in the Facebook Developer Console to make posts publicly visible.

### Manual posting

From the admin panel → Facebook tab you can:
- Post the latest article as a test
- Manually post any specific article by ID

---

## API Reference

### Public endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/categories` | List all categories |
| GET | `/api/articles` | List articles (supports `?limit`, `?offset`, `?categoryId`, `?featured`) |
| GET | `/api/articles/:id` | Get a single article |
| GET | `/api/articles/slug/:slug` | Get article by slug |
| GET | `/api/authors` | List all authors |
| GET | `/api/authors/:id` | Get author by ID |
| GET | `/api/tags` | List all tags |
| GET | `/api/search?q=...` | Full-text article search |
| GET | `/objects/:objectPath` | Serve an uploaded object (ACL-checked) |
| GET | `/public-objects/:filePath` | Serve a public static asset |

### Admin endpoints (authentication required)

| Method | Path | Description |
|---|---|---|
| POST | `/api/admin/login` | Log in |
| POST | `/api/admin/logout` | Log out |
| GET | `/api/admin/session` | Check session status |
| POST | `/api/articles` | Create article |
| PATCH | `/api/articles/:id` | Update article |
| DELETE | `/api/articles/:id` | Delete article |
| POST | `/api/categories` | Create category |
| PATCH | `/api/categories/:id` | Update category |
| DELETE | `/api/categories/:id` | Delete category |
| POST | `/api/authors` | Create author |
| PATCH | `/api/authors/:id` | Update author |
| DELETE | `/api/authors/:id` | Delete author |
| POST | `/api/tags` | Create tag |
| DELETE | `/api/tags/:id` | Delete tag |
| PUT | `/api/articles/:id/tags` | Set tags on an article |
| POST | `/api/objects/upload` | Get presigned upload URL |
| PUT | `/api/objects/finalize` | Finalize upload and set ACL |
| GET | `/api/admin/pipeline/status` | Pipeline status overview |
| GET | `/api/admin/pipeline/sources` | List source articles |
| POST | `/api/admin/pipeline/run` | Trigger full pipeline manually |
| POST | `/api/admin/pipeline/process` | Process fetched articles only |
| POST | `/api/admin/pipeline/cron/start` | Start cron job |
| POST | `/api/admin/pipeline/cron/stop` | Stop cron job |
| DELETE | `/api/admin/pipeline/sources/:id` | Skip a source article |
| POST | `/api/admin/pipeline/sources/:id/retry` | Retry a failed article |
| POST | `/api/admin/bulk-import` | Bulk import from WordPress API |
| GET | `/api/admin/facebook/status` | Facebook configuration status |
| POST | `/api/admin/facebook/enable` | Enable auto-posting |
| POST | `/api/admin/facebook/disable` | Disable auto-posting |
| POST | `/api/admin/facebook/test` | Test post latest article |
| POST | `/api/admin/facebook/post/:id` | Manually post a specific article |

---

## Database Schema

| Table | Description |
|---|---|
| `categories` | News categories (name, slug, description) |
| `articles` | Published articles (title, slug, content, excerpt, imageUrl, featured, publishedAt) |
| `authors` | Author profiles (name, slug, bio, avatar, email, social links) |
| `tags` | Article tags (name, slug) |
| `article_tags` | Many-to-many junction between articles and tags |
| `source_articles` | Raw fetched articles from pipeline (tracks status: fetched/processing/published/error/skipped) |
| `users` | Admin user records (username, password) |
| `session` | express-session PostgreSQL store |

Schema is defined in `shared/schema.ts` using Drizzle ORM and is shared between the frontend and backend.

---

## Deployment

The app is designed to run on **Replit Reserved VM** deployments. A Reserved VM is strongly recommended over Autoscale because:

- The content pipeline cron job runs continuously in the background
- Autoscale deployments sleep when there are no visitors, which pauses the article pipeline

### Deploy steps

1. Run `npm run build` to produce `dist/public` (frontend) and `dist/index.cjs` (server)
2. Set all required environment secrets in the Replit Secrets panel
3. Push the database schema with `npm run db:push`
4. Deploy via the Replit Deploy button — the start command is `node dist/index.cjs`

---

## License

Private project — all rights reserved.
