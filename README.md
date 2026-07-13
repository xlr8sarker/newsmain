# The Bengal Report (TBR)

A mobile-first, production-oriented news portal built with Next.js 15 (App Router),
TypeScript, Prisma + PostgreSQL, Auth.js, Tailwind CSS, and Cloudinary.

**Brand:** The Bengal Report — *Truth. Perspective. Impact.*
Primary: `#0F4CFF` · Secondary: `#111111` · Background: `#FFFFFF`

---

## What's included

**Public site**
- Home (hero + secondary stories, latest, trending, most read, category blocks, newsletter)
- Latest News (infinite scroll), Breaking News, per-category pages, Opinion, Photo Gallery, Video (embed-ready)
- Article page: byline, dates, reading time, featured image + caption, share bar, tags,
  related articles, prev/next nav, threaded comments, reading-progress bar, JSON-LD `NewsArticle` schema
- Instant search with category + date filters
- About, Contact, Privacy, Terms
- Dark mode, language toggle (EN/BN scaffold), responsive 375 → 1440px
- Custom 404 and error pages, loading skeletons
- `sitemap.xml`, `robots.txt`, PWA `manifest.json`

**Admin panel** (`/admin`, fully route-guarded via middleware + server-side session check)
- Dashboard with live stats (published/drafts/categories/users/ads/views)
- News management: create/edit/delete, Draft/Scheduled/Published/Archived, Featured/Breaking/Sticky
  flags, rich text editor (Tiptap), SEO fields, auto slug with collision-safe uniqueness
- Drag-and-drop image upload → Cloudinary (auto WebP + compression)
- Category manager (create/edit/delete/reorder)
- User manager with 4-tier roles: Super Admin, Admin, Editor, Reporter (role-gated actions)
- Advertisement manager: Banner/Sidebar/Article/Popup placements, image+link or raw AdSense/HTML snippet
- Site settings (Super Admin only): identity, contact, socials, GA + AdSense IDs

**Security**
- Auth.js credentials provider, JWT sessions, bcrypt password hashing
- `middleware.ts` blocks all `/admin/*` routes for unauthenticated visitors
- Role-hierarchy checks (`hasRole`) enforced again inside every server action — never trust the UI alone
- Security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, etc.) in `next.config.mjs`
- Comments held for moderation (`approved: false`) before appearing publicly

---

## Getting started

```bash
npm install
cp .env.example .env      # fill in DATABASE_URL, AUTH_SECRET, Cloudinary keys
npx prisma migrate dev --name init
npx prisma db seed        # creates categories, tags, sample articles, and an admin login
npm run dev
```

Seeded admin login: `admin@thebengalreport.com` / `admin3211` (display name: `admin`) — **change this password before going to production.**

Generate a real `AUTH_SECRET` with:
```bash
openssl rand -base64 32
```

### Deploying to Vercel
1. Push this repo to GitHub.
2. Import into Vercel, add the same environment variables from `.env.example`.
3. Use a managed Postgres instance (Vercel Postgres, Neon, or Supabase all work).
4. Vercel runs `prisma generate` automatically via the `postinstall` script; run
   `npx prisma migrate deploy` once against the production database.

---

## Project structure

```
app/
  (site)/            # public pages — has its own layout with Header/Footer
  admin/              # admin panel — separate layout + sidebar, guarded by middleware.ts
  api/                # route handlers: auth, upload, breaking ticker, pagination
actions/              # "use server" actions: news, categories, users, ads, settings, comments
components/
  layout/             # Header, Footer, BreakingTicker
  news/               # NewsCard, HeroSection, CommentSection, SearchBox, etc.
  admin/              # AdminSidebar, ArticleForm, RichTextEditor, ImageUploader, managers
  ads/                # AdSlot
lib/                  # prisma client, utils, zod validation schemas
prisma/schema.prisma  # full data model
prisma/seed.ts        # demo data + admin bootstrap
```

## Data model highlights (`prisma/schema.prisma`)
`User` (with `Role` enum), `Article`, `Category`, `Tag`/`TagsOnArticles`, `Media`,
`Comment` (threaded via `parentId`), `Advertisement`, `Setting` (singleton row),
`PageView` (lightweight analytics), plus the standard Auth.js `Account`/`Session`/
`VerificationToken` models.

## Honest scope notes — what to extend before calling this "done"
This scaffold is real, working, and wired end-to-end, but a handful of items in the
original brief are intentionally left as clear extension points rather than faked:
- **Language switch (EN/BN)** is a UI toggle only — hook it up to `next-intl` or similar
  for real bilingual content if needed.
- **Push notifications** are not wired to a provider (add OneSignal/FCM + a service worker).
- **Rate limiting** — `@upstash/ratelimit` is installed but not yet applied to routes;
  wrap `app/api/*` handlers and the comment/newsletter actions once you have Upstash credentials.
- **CSRF** — Next.js Server Actions already carry origin-checked, same-site tokens by
  default; no extra middleware was added on top.
- **Video page** is a placeholder — decide whether video is its own content type or
  purely in-article embeds, then extend the schema accordingly.
- Lighthouse 95+ is achievable with this structure (ISR, `next/image`, server components)
  but depends on your actual Cloudinary asset sizes and hosting region — run an audit
  after deploying real content.

Everything else — auth, RBAC, CRUD, image pipeline, SEO metadata/JSON-LD/sitemap,
comments, ads, analytics dashboard, dark mode, responsive layout — is fully implemented
and functional, not placeholder code.
