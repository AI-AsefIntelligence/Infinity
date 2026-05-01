
# Master Admin Portal — Multi-Tenant CMS, CRM & Analytics

Your current admin (`/admin`) is a single flat panel with mock localStorage auth. We'll restructure it into a **Master Portal** that gates 3 vendor workspaces + a master analytics dashboard, with proper role-based access and a true block-based CMS for every page.

This is a large build. I recommend executing it in **4 phases** — each phase ships something usable so you can review before we continue.

---

## Target Architecture

```text
/admin (Master Portal)
├── Dashboard          → Cross-platform analytics (PV, UV, CTR, conversions)
├── Users & Access     → Master-only: invite users, assign workspace roles
│
├── /admin/brands      → Workspace 1: Nova / LTM / X-Force + Homepage
│   ├── Page Builder   (drag-drop sections, live/unlive per block)
│   ├── Media Library
│   ├── CRM
│   │   ├── Customers (unified profile + history timeline)
│   │   ├── Campaigns (Email / SMS / Push)
│   │   └── Inbox (2-way chat)
│   └── Analytics (brand-scoped)
│
├── /admin/encounter   → Workspace 2: Events vendor
│   ├── Events CRUD + Page Builder per event
│   ├── Ticket tiers, schedule, FAQ
│   ├── Attendees & ticket orders
│   ├── CRM (event-goer segment)
│   └── Analytics
│
└── /admin/editions    → Workspace 3: Ecommerce vendor
    ├── Page Builder (category + landing pages)
    ├── Products (bulk upload, variants, stock)
    ├── Inventory & Stock Movement
    ├── Orders + Fulfillment / LMS status
    ├── Discounts & Promotions
    ├── CRM (shopper segment)
    └── Analytics (sales, AOV, conversion)
```

---

## Phase 1 — Auth, Roles & Workspace Shell *(foundation, must come first)*

**Goal:** Replace mock localStorage admin with real auth + role-based workspace gating.

1. Add **Lovable Cloud auth** (email/password + Google) for admin users.
2. Database:
   - `profiles` (id, email, name, avatar)
   - `app_role` enum: `master_admin`, `brands_admin`, `brands_editor`, `encounter_admin`, `encounter_editor`, `editions_admin`, `editions_editor`
   - `user_roles` (user_id, role) — separate table, with `has_role()` SECURITY DEFINER function (per security best practice)
   - Tighten RLS on existing tables: replace current "anyone can write" policies with role-checked ones (e.g. only `editions_*` roles can write `products`)
3. New `/admin` shell:
   - Master Portal landing page with 4 workspace cards (Brands / Encounter / Editions / Analytics) — each card shown only if the user has a role for it
   - Sidebar replaced with **workspace-scoped navigation** (each workspace gets its own nav set)
4. **Users & Access** page (master-admin only): invite users by email, assign workspace roles, revoke access.
5. Replace `AdminAuthContext` mock with real Supabase session.

---

## Phase 2 — Block-Based Page Builder CMS

**Goal:** Edit/change every component on Homepage + 3 brand pages + Encounter landing + Editions landing with drag-and-drop, per-block live/unlive, and section reordering.

1. New tables:
   - `cms_pages` (id, slug, workspace, title, status)
   - `cms_sections` (id, page_id, block_type, props jsonb, sort_order, is_live, updated_at, updated_by)
   - Block types: `hero`, `editorial_text`, `media_gallery`, `product_carousel`, `event_carousel`, `cta_band`, `quote`, `split_feature`, `newsletter`, `trinity_section`, `define_style`, `featured_event_banner` (we already have these as components in `src/components/blocks/`)
2. **Page Builder UI** (`/admin/brands/pages/:slug` etc.):
   - Left: section list with drag handles (using `@dnd-kit/sortable`), up/down arrows, eye icon for live/unlive, duplicate, delete
   - Right: live preview (iframe of the actual page in edit mode)
   - Click section → inline property editor (text, image upload to `cms-images`, color, link)
   - Add Section button → palette of block types
3. **Frontend rendering**: refactor `Index.tsx`, `BrandPage.tsx`, `EncounterLanding.tsx`, `EditionsLanding.tsx` to fetch sections from `cms_sections` and render dynamically (filtered by `is_live=true`). Hardcoded sections become seeded rows so nothing visually changes on day one.
4. Seed migration converts current homepage + brand pages into `cms_sections` rows.

---

## Phase 3 — CRM (per workspace)

**Goal:** Unified customer view + multi-channel messaging + history tracking.

1. Tables:
   - `customers` (id, email, phone, name, source_workspace, created_at, last_seen_at, tags jsonb)
   - `customer_events` (timeline: page_view, purchase, ticket_buy, email_open, sms_reply, etc.)
   - `campaigns` (workspace, channel: email|sms|push, audience_filter jsonb, status, scheduled_at)
   - `messages` (campaign_id, customer_id, channel, status: queued/sent/delivered/opened/clicked/failed)
   - `inbox_threads` + `inbox_messages` (2-way chat)
2. **CRM UI** per workspace:
   - **Customers** list with filters (segment by tag, brand, last activity), detail view shows full event timeline + order/ticket history
   - **Campaigns** builder: pick channel, audience filter, template, schedule
   - **Inbox**: live thread view (Supabase Realtime on `inbox_messages`)
3. **Messaging channels** — set up Lovable Email infrastructure for Email; for SMS we'll integrate **Twilio** (connector); Push via Web Push API. *Phase 3 ships Email working end-to-end; SMS + Push are scaffolded with stubs you can activate by adding Twilio credentials.*
4. Customer-side: lightweight tracker that writes `customer_events` (page_view, etc.) so analytics + CRM share the same source data.

---

## Phase 4 — Master Analytics Dashboard

**Goal:** Cross-platform performance metrics.

1. `analytics_events` table (event_name, path, session_id, customer_id, workspace, props jsonb, ts) — populated by the lightweight tracker from Phase 3.
2. **Master Dashboard** (`/admin`):
   - KPI cards: PV, UV, sessions, avg session duration, bounce rate, CTR (per CTA)
   - Time-series charts (recharts, already installed) — daily/weekly/monthly toggle
   - Funnel: Landing → Product/Event view → Add to cart/Register → Purchase
   - Top pages, top referrers, conversion by workspace
3. Per-workspace mini-dashboards (Brands sees brand-page traffic; Editions sees sales funnel; Encounter sees ticket conversion).
4. CTR tracking: add a `data-cta="..."` convention on key buttons; tracker captures clicks.

---

## Technical Notes

- **Existing admin pages** (`ProductsAdmin`, `EventsAdmin`, `BannersAdmin`, `OrdersAdmin`, `CRMCustomers`, `CRMMessaging`, `CRMAnalytics`, `ContentAdmin`, `DiscountsAdmin`, `LogoExport`) will be **moved into their respective workspaces**, not deleted — most logic is reused, only routes + nav grouping change.
- **RLS migration is breaking**: current policies allow anonymous writes. After Phase 1, only authenticated users with the right role can mutate. Public reads stay open for the storefront.
- **Drag-and-drop**: `@dnd-kit/core` + `@dnd-kit/sortable` (need to install).
- **Live preview** in page builder uses an iframe pointed at the public route with `?preview=draft` param so unlive sections also render in editor only.
- **Seeded data preserved**: nothing currently visible on the site disappears — Phase 2's seed migration mirrors the current hardcoded layout into CMS rows.

---

## Recommendation

Approve this plan and I'll start with **Phase 1 (Auth + Workspaces + Role-based shell)**. Once that's in and you can sign in as a master admin, we'll move to Phase 2. Each phase is roughly one large build session.

Let me know:
1. Approve the overall architecture? Any workspace structure changes?
2. Start with Phase 1, or do you want me to scope down/expand any phase first?
3. For SMS in Phase 3 — confirm Twilio is okay, or prefer another provider (e.g. local BD SMS gateway)?
