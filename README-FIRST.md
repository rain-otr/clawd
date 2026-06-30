# Rain — README FIRST

Welcome! Read this before you do anything else.

---

## What Was Built

A luxury fine art photography site for Rain — static HTML, no build step, Supabase-backed.

**Pages:** Home, The Archive (filterable grid), Artwork detail (PayFast checkout or enquiry), About, Collector Prints, Featured Works, Private Releases, Collector List (email capture), Contact/Commissions, Admin, 404.

**Backend:** Supabase (PostgreSQL) — `artworks`, `editions`, `orders`, `collector_signups`, `form_submissions`. Falls back to static demo data (`assets/js/data.js`) when Supabase isn't connected, so the site is fully browsable before the database is wired up.

**Payments:** PayFast for direct checkout on the Open Edition / Limited Edition tiers. The Collector Edition tier (Private Release) always routes to the enquiry form — never direct checkout.

---

## 1. Preview Locally

```bash
npx serve .
```

Then open `http://localhost:3000`. Everything works in demo mode without Supabase — the 12-piece launch drop is hardcoded in `assets/js/data.js` as placeholder content.

---

## 2. Deploy to Netlify

1. Push this project to GitHub
2. Netlify → **Add new site → Import from Git**
3. Build command: *(leave blank)*. Publish directory: `.`
4. Deploy

---

## 3. Set Up Supabase

1. [supabase.com](https://supabase.com) → New Project
2. Settings → API → copy **Project URL** and **anon public** key
3. Paste both into `assets/js/config.js`
4. SQL Editor → paste the entire contents of `supabase-schema.sql` → Run

This creates `artworks`, `editions`, `orders`, `collector_signups`, `form_submissions`.

---

## 4. Set Up PayFast

1. Get a PayFast merchant account (sandbox first: sandbox.payfast.co.za)
2. Paste `PAYFAST_MERCHANT_ID` / `PAYFAST_MERCHANT_KEY` into `assets/js/config.js`
3. Keep `PAYFAST_SANDBOX = true` until you're ready to go live
4. **Before launch:** build a `notify_url` (Netlify Function or Supabase Edge Function) to verify ITN callbacks and mark orders `paid` server-side. The current client-side flow is sandbox-safe only.

---

## 5. Open Items to Confirm With Rain

These are flagged inline in the code as `TODO confirm with Rain` comments and `.todo-flag` badges in the UI — search for both before launch:

- **Palette** — built charcoal-primary by default. Off-white alternate is documented at the top of `assets/css/styles.css`.
- **Drop name** — placeholder is "The Rain Archive: Volume One" (`assets/js/data.js`).
- **Limited edition size** — placeholder is 25 (brief mentions 25 or 50).
- **The 12 launch artworks** — titles, years, stories, and images in `assets/js/data.js` → `FALLBACK_ARTWORKS` are all placeholders. Replace with real work and real photography once supplied.
- **Reproductions vs. digital originals** — affects certificate/product copy, flagged on `about.html`.
- **Copy tone** — poetic vs. punchy, flagged on `about.html`.
- **Recurring visual motifs** — none echoed in the design yet; add once Rain confirms.

---

## 6. Managing Inventory (Admin)

Open `admin.html`:
- **Artworks** — add/edit pieces, set tier (open / limited / collector), track remaining count
- **Orders** — view PayFast checkout orders
- **Collector List** — view email signups
- **Enquiries** — view commission/contact submissions

Admin requires Supabase to be connected to save changes — without it, the page shows read-only fallback data.

**Before launch:** `admin.html` has no authentication. Use Netlify password protection (Site settings → Access control) or add Supabase Auth before going live, and tighten the "preview" RLS policies in `supabase-schema.sql` to require an authenticated admin role.

---

## File Structure

```
/
├── index.html              ← Home (hero + featured + collector prints teaser + signup)
├── archive.html            ← Full collection grid, filterable by tier
├── artwork.html            ← Individual artwork page (?id=...) — checkout or enquiry
├── about.html               ← Artist bio + archive story
├── collector-prints.html    ← Wood vs metal, tiers, pricing tables
├── featured-works.html      ← Hero pieces with story snippets
├── private-releases.html    ← Collector Edition pieces + commission CTA
├── collector-list.html      ← Email capture, no payment
├── contact.html              ← Commission/enquiry form
├── admin.html                ← Inventory + orders + signups + enquiries
├── 404.html
├── netlify.toml
├── supabase-schema.sql       ← Run this in Supabase SQL Editor
└── assets/
    ├── css/styles.css        ← Design tokens + all site styles
    └── js/
        ├── config.js          ← ⭐ Supabase + PayFast credentials
        ├── supabase-client.js
        ├── data.js             ← Placeholder drop data (12 pieces) + pricing tables
        ├── gallery.js          ← Archive grid / artwork detail loading
        ├── payfast.js          ← Checkout redirect (Open/Limited tiers)
        ├── collector.js        ← Collector List signup
        ├── forms.js            ← Generic form handler (contact/commission)
        └── site.js             ← Nav toggle, footer year
```

---

*Built for Rain. Static, Supabase-powered, no WordPress.*
