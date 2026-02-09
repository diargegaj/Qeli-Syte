# Qeli Syte - Albanian News & Politics Portal

## Overview

Qeli Syte is a modern news and politics portal for Albanian audiences. It's a full-stack web application featuring a React frontend with a clean, content-first design optimized for news consumption, and an Express backend with PostgreSQL database support. The application supports article management, categorization, search functionality, and includes an admin interface for content management.

## User Preferences

Preferred communication style: Simple, everyday language.

## Admin Authentication

The admin panel is protected by session-based authentication:
- **Login URL**: `/admin/hyri` (Albanian for "enter")
- **Dashboard URL**: `/admin` (redirects to login if not authenticated)
- **Credentials**: username "admin", password "admin123" (configurable via ADMIN_USERNAME and ADMIN_PASSWORD environment variables)

### Protected API Routes
All mutating admin endpoints require authentication:
- POST/PATCH/DELETE `/api/categories`
- POST/PATCH/DELETE `/api/articles`
- POST/PATCH/DELETE `/api/authors`
- POST/DELETE `/api/tags`
- PUT `/api/articles/:id/tags`
- POST `/api/objects/upload`
- PUT `/api/objects/finalize`

Unauthenticated requests to protected routes return 401 Unauthorized.

### Security Notes
- Admin links are NOT shown in public navigation
- Session managed via express-session with SESSION_SECRET
- Client-side auth wrapper redirects unauthenticated users to login

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with CSS variables for theming
- **Component Library**: shadcn/ui (Radix UI primitives with custom styling)
- **Build Tool**: Vite with HMR support

The frontend follows a component-based architecture with:
- Reusable UI components in `client/src/components/ui/`
- Feature components in `client/src/components/`
- Page components in `client/src/pages/`
- Custom hooks in `client/src/hooks/`

Theme support includes light/dark modes with CSS custom properties defined in `client/src/index.css`.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful JSON API under `/api/*` routes
- **Storage Layer**: Abstract storage interface (`IStorage`) with in-memory implementation (`MemStorage`)
- **Development**: Vite dev server integration with HMR

The server architecture separates concerns:
- `server/routes.ts`: API route definitions
- `server/storage.ts`: Data access layer with storage interface
- `server/static.ts`: Production static file serving
- `server/vite.ts`: Development Vite middleware integration

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Validation**: Zod with drizzle-zod integration
- **Schema Location**: `shared/schema.ts` (shared between frontend and backend)

Core entities:
- **Users**: Authentication support (username/password)
- **Categories**: News categories with name, slug, and description
- **Articles**: News articles with title, content, excerpt, category, author, featured flag, imageUrl, and timestamps
- **Authors**: Author profiles with name, slug, bio, avatar, email, and social links
- **Tags**: Article tags for categorization (name, slug)
- **ArticleTags**: Junction table for many-to-many article-tag relationships

### Object Storage
- **Service**: `server/objectStorage.ts` - ObjectStorageService for file uploads
- **ACL**: `server/objectAcl.ts` - Access control policies for uploaded objects
- **Upload Component**: `client/src/components/ObjectUploader.tsx` - Uppy-based file uploader

Object storage endpoints:
- `GET /objects/:objectPath` - Serve uploaded objects (checks ACL for public visibility)
- `POST /api/objects/upload` - Get presigned URL for upload
- `PUT /api/objects/finalize` - Finalize upload and set ACL policy
- `GET /public-objects/:filePath` - Serve public static assets

Environment variables required:
- `PRIVATE_OBJECT_DIR` - Directory for private object uploads
- `PUBLIC_OBJECT_SEARCH_PATHS` - Comma-separated paths for public object search

### Article Aggregation Pipeline
- **RSS Fetcher**: `server/rssFetcher.ts` - Fetches articles from Albanian news RSS feeds (klankosova.tv), scrapes og:image from article pages when RSS lacks images
- **AI Rewriter**: `server/aiRewriter.ts` - Uses OpenAI (via Replit AI Integrations, gpt-4o-mini) to rewrite articles in Albanian
- **Pipeline Orchestrator**: `server/articlePipeline.ts` - Coordinates fetch → store → AI rewrite → publish flow, includes image backfill on startup
- **Bulk Importer**: `server/bulkImporter.ts` - Fetches articles from WordPress REST API (klankosova.tv/wp-json/wp/v2/posts) with automatic category mapping and featured image extraction
- **Cron Job**: Runs every 10 minutes automatically, processes up to 3 articles per batch
- **Source Articles Table**: `source_articles` tracks raw fetched content and processing status

Pipeline statuses: fetched → processing → published (or error/skipped)

WordPress category mapping (WP ID → our category):
- Kosova (10), Lajme (2), Gjykimi Special (42571) → Aktualitet
- Ndërkombëtar (96), Rajoni dhe Bota (4951) → Botë
- Ekonomi (18714), Financa (18715), Industri (18716) → Ekonomi
- Polici dhe Gjyqësi (18700), Lifestyle (104), Prive (34) → Shoqëri
- Futboll (30), Basketboll (31), Sport categories → Sport
- Kulturë (60), Muzikë (18720), Kino (18721) → Kulturë
- Këshilla mjekësore (18718) → Shëndetësi

Admin Pipeline API Routes (all require authentication):
- GET `/api/admin/pipeline/status` - Pipeline status overview
- GET `/api/admin/pipeline/sources` - List all source articles
- POST `/api/admin/pipeline/run` - Trigger full pipeline manually
- POST `/api/admin/pipeline/process` - Process fetched articles only
- POST `/api/admin/pipeline/cron/start` - Start cron job
- POST `/api/admin/pipeline/cron/stop` - Stop cron job
- DELETE `/api/admin/pipeline/sources/:id` - Skip a source article
- POST `/api/admin/pipeline/sources/:id/retry` - Retry a failed source article
- POST `/api/admin/bulk-import` - Bulk import articles from WordPress REST API (body: { count: 1000 })

### Facebook Auto-Post
- **Service**: `server/facebookPoster.ts` - Posts articles to Facebook Page via Graph API v19.0
- **Trigger**: Automatically posts when new articles are created (via admin panel or pipeline)
- **Admin UI**: Facebook tab in admin panel with enable/disable toggle and manual posting

Environment variables required:
- `FACEBOOK_PAGE_ID` - Numeric ID of the Facebook Page
- `FACEBOOK_PAGE_ACCESS_TOKEN` - Long-lived Page Access Token with `pages_manage_posts` permission

Admin Facebook API Routes (all require authentication):
- GET `/api/admin/facebook/status` - Get Facebook configuration and enabled status
- POST `/api/admin/facebook/enable` - Enable auto-posting
- POST `/api/admin/facebook/disable` - Disable auto-posting
- POST `/api/admin/facebook/test` - Test post the latest article
- POST `/api/admin/facebook/post/:id` - Manually post a specific article

### Build System
- **Client Build**: Vite producing static assets to `dist/public`
- **Server Build**: esbuild bundling server code to `dist/index.cjs`
- **Scripts**: 
  - `npm run dev`: Development with hot reload
  - `npm run build`: Production build
  - `npm run db:push`: Push schema changes to database

## External Dependencies

### Database
- **PostgreSQL**: Primary database (requires `DATABASE_URL` environment variable)
- **Drizzle Kit**: Database migrations in `./migrations` directory
- **connect-pg-simple**: PostgreSQL session store support

### UI Libraries
- **Radix UI**: Full suite of accessible primitives (dialog, dropdown, tabs, etc.)
- **Lucide React**: Icon library
- **date-fns**: Date formatting with Albanian locale support
- **embla-carousel-react**: Carousel component
- **class-variance-authority**: Component variant styling
- **tailwind-merge**: Tailwind class merging utility

### Development Tools
- **Replit Plugins**: Error overlay, cartographer, and dev banner for Replit environment
- **TypeScript**: Full type checking across client, server, and shared code

### Fonts
- Google Fonts: DM Sans, Geist Mono, Fira Code, Architects Daughter, Source Serif 4