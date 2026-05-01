## Goal
1. Add a clear CTA on the Hero section just under the "move cursor to reveal" hint that reads **"Register here for infinite experience (limited slots)"** and routes to a new customer signup page.
2. Build a premium, multi-step customer signup page that collects rich demographic + behavioral data feeding directly into the CRM and Analytics layers built in Phases 3 & 4.

---

## Part 1 — Hero CTA

**File:** `src/components/HeroSection.tsx` (inside the `HeroTagline` component, right after the `cursor_hint` paragraph around line 438).

- Add a third motion element: a glassmorphic "infinity" variant button (matches our existing primary button style memory) labeled **"Register here for infinite experience"** with a smaller line below in muted text reading **"limited slots available"**.
- Wraps in a `<Link to="/signup">` from react-router-dom.
- Animation: fade + slide-up with `delay: 1.6` so it appears after the cursor hint.
- Subtle pulsing glow ring to draw attention without breaking the dark, minimal aesthetic.
- Mobile responsive: smaller padding & font on `< sm` breakpoints. The block sits above the existing `bottom-32` tagline cluster — we'll adjust spacing so nothing clips on smaller viewports.

---

## Part 2 — Signup Page

**New file:** `src/pages/auth/Signup.tsx`
**Route:** `/signup` registered inside `SiteLayout` in `src/App.tsx`.

### Visual design
- Premium dark theme, grain overlay, sparkles (consistent with rest of site).
- Split-screen layout on desktop: left = brand storytelling panel with infinity-loop mini canvas + value props ("Early access to drops", "Encounter ticket priority", "Member-only editions"). Right = the form card.
- Single-column stacked on mobile.
- Multi-step wizard (3 steps) with progress bar — keeps each step short and reduces drop-off:
  1. **Account** — email, password, full name, date of birth (for age cohort), preferred name.
  2. **Demographics** — gender (incl. prefer-not-to-say), country, city, occupation/industry, education level, language preference.
  3. **Interests & Lifestyle** — Trinity brand interest (NOVA / Live The Moment / X-Force, multi-select), shopping frequency, monthly spend bracket, preferred channels (email / SMS / WhatsApp), how they heard about us (source dropdown), marketing-consent checkbox, terms acceptance.

### Validation
- Zod schema per step + final combined schema (per security memory: client + server validation, length limits, trimmed strings, email format, strong password rule).

### Data handling
- On submit: `supabase.auth.signUp` with email/password. Stash all extra fields into `user_metadata` AND insert a row into `crm_contacts` (existing Phase 3 table) with the demographic fields, plus a `crm_activity` row of type `signup`.
- Capture the current `anonymous_id`, `session_id`, and last UTM params from `src/lib/telemetry.ts` and merge into the contact so the new account stitches to their pre-signup pageviews — directly feeding the conversion funnels in `MasterAnalytics`.
- A new lightweight migration adds any missing demographic columns to `crm_contacts` (gender, dob, country, city, occupation, education, language, interests jsonb, spend_bracket, source, marketing_consent, channels jsonb) — only adds columns that don't already exist.

### Post-signup
- Show a celebratory success screen with confetti-lite (no heavy libs — reuse existing sparkle component) and a CTA button "Begin your infinite experience" that routes to `/`.

---

## Technical Notes
- New files: `src/pages/auth/Signup.tsx`, plus one Supabase migration for column additions.
- Edited files: `src/components/HeroSection.tsx`, `src/App.tsx`.
- Reuse: `MagneticButton`, `GrainOverlay`, `GlobalSparkles`, shadcn `Input`/`Label`/`Select`/`Checkbox`/`Progress`/`Card`.
- Telemetry hook into `src/lib/telemetry.ts` — read `getAnonymousId()`/`getSessionId()` so the funnel from anonymous visit → signup is preserved.
- Respects existing memory: glassmorphic infinity button only on customer-facing surface, no glassmorphism in admin.

---

## Out of scope (ask if you want it)
- Login page — only signup is requested. We can add `/login` next if desired.
- Email verification flow customization (will use default Supabase confirm email).
- Social signup (Google) — can layer on later.
