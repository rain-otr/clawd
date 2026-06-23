# Ajay's Art — README FIRST

Welcome! Read this before you do anything else.

---

## What Was Built

A complete, production-ready static website for Ajay's Art. No WordPress. No build step required.

**Pages:** Home, Classes, Workshops, Retreats, Shop (with cart), Gallery (with lightbox), Contact, Student Portal, Admin Dashboard, 404.

**Backend:** Supabase (PostgreSQL) for all data. Falls back to localStorage for demo/preview use when Supabase is not connected.

---

## 1. Preview Locally

Open the project in VS Code and use the **Live Server** extension, OR run:

```bash
npx serve .
```

Then open `http://localhost:3000` in your browser.

> Everything works in demo mode without Supabase. Forms save to localStorage. Admin reads from localStorage.

---

## 2. Deploy to Netlify

### Option A — Drag and Drop
1. Go to [app.netlify.com](https://app.netlify.com)
2. Drag the entire project folder onto the Netlify drop zone
3. Done — your site is live

### Option B — GitHub
1. Push this project to a GitHub repository
2. In Netlify: **Add new site → Import from Git**
3. Select your repo
4. Build command: *(leave blank)*
5. Publish directory: `.`
6. Click **Deploy**

---

## 3. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **New Project**
3. Choose a name (e.g. `ajays-art`) and a strong database password
4. Select a region close to you (e.g. Sydney)
5. Wait ~2 minutes for the project to start

---

## 4. Paste Your Supabase Credentials

1. In Supabase: go to **Settings → API**
2. Copy the **Project URL** and the **anon public** key
3. Open `assets/js/config.js` in this project:

```js
export const SUPABASE_URL = "https://xxxxxxxxxxxx.supabase.co";
export const SUPABASE_ANON_KEY = "eyJhbGciOiJ...";
```

Replace the placeholder text with your actual values and save.

---

## 5. Run the Database Schema

1. In Supabase: go to **SQL Editor** (left sidebar)
2. Click **New Query**
3. Open `supabase-schema.sql` from this project
4. Copy the entire contents and paste into the SQL Editor
5. Click **Run**

This creates all 5 tables (form_submissions, students, invoices, payments, products) with indexes and RLS policies.

---

## 6. Test That Everything Works

### Submit a Registration
1. Open `register.html`
2. Fill in the form and submit
3. You should see a success message

### Check Admin → Forms
1. Open `admin.html`
2. Click the **Forms** tab
3. You should see the registration you just submitted

### Log a Student
1. In Admin → Forms, click **Log Student** on a submission
2. Edit the details if needed and click Save Student
3. Go to the **Students** tab — the student should appear

### Create an Invoice
1. In Admin → Invoices, click **+ New Invoice**
2. Fill in customer name, invoice number, add line items
3. Totals calculate automatically — click **Create Invoice**

### Edit an Invoice
1. In the Invoices tab, click **Edit** on any invoice
2. Change details, add/remove line items — click **Save Changes**

### Record a Payment
1. In the Invoices tab, click **Payment** on an invoice
2. Enter the amount, date, and method — click **Record Payment**
3. The invoice amount_paid and balance_due update automatically
4. If fully paid, the status changes to "paid"

### Check the Student Portal
1. Open `portal.html`
2. Enter the email address of a registered student
3. Their details and invoices should appear

### Test the Shop
1. Open `shop.html`
2. Click **Add to Cart** on products
3. Open the cart drawer (🛒) — items appear
4. Proceed to checkout and submit the form

---

## 7. Before You Launch — Security Checklist

> The current setup works for preview and testing. Before going live with real student data, complete these steps.

### Admin Authentication
The `admin.html` page is currently open to anyone with the URL. You must protect it.

**Options (easiest first):**
- Netlify password protection: In Netlify → Site settings → Access control → Enable password protection
- Supabase Auth: Add login to `admin.html` using Supabase Auth (email/password or magic link)
- Move admin to a separate Netlify site with access controls

### Fix RLS Policies
The current database policies allow anonymous read/write for everything (needed for preview). Before launch:

1. In Supabase → SQL Editor, run:

```sql
-- Remove preview policies
drop policy "preview: anon can select students" on students;
drop policy "preview: anon can insert students" on students;
drop policy "preview: anon can update students" on students;
drop policy "preview: anon can delete students" on students;
-- (repeat for invoices, payments, products)

-- Add proper authenticated policies
-- (replace 'authenticated' with your actual auth setup)
create policy "authenticated users can manage students"
  on students for all
  to authenticated
  using (true);
```

2. Keep only the `anon can insert form_submissions` policy — that's needed for public forms.

### Replace Placeholder Content
Before launch, update:
- `index.html` — replace placeholder About text with real content
- `contact.html` — replace `hello@ajaysart.com.au` and phone number
- `footer` on each page — update contact details
- `classes.html`, `workshops.html`, `retreats.html` — update with real dates and pricing
- `assets/img/` — replace placeholder emoji images with real photography

### Image Placeholders
The gallery and shop currently show emoji placeholders where real images would go.

To add real images:
1. Add your `.jpg` or `.webp` files to `assets/img/`
2. Update `assets/js/data.js` — change the `image_url` values in `FALLBACK_PRODUCTS` and `GALLERY_IMAGES`
3. For Supabase-driven products, update the `image_url` column in the products table

---

## File Structure

```
/
├── index.html          ← Home page
├── classes.html        ← Classes listing
├── register.html       ← Registration form
├── workshops.html      ← Workshops listing + enquiry form
├── retreats.html       ← Retreats listing + booking form
├── shop.html           ← Shop + cart + checkout
├── gallery.html        ← Image gallery with lightbox
├── contact.html        ← Contact form
├── portal.html         ← Student self-service portal
├── admin.html          ← Full admin dashboard
├── 404.html            ← 404 page
├── netlify.toml        ← Netlify config
├── supabase-schema.sql ← Run this in Supabase SQL Editor
└── assets/
    ├── css/
    │   └── styles.css          ← All site styles
    └── js/
        ├── config.js           ← ⭐ PUT YOUR SUPABASE KEYS HERE
        ├── supabase-client.js  ← Supabase connection + helpers
        ├── data.js             ← Static fallback data
        ├── forms.js            ← Reusable form submission handler
        ├── shop.js             ← Cart + product rendering
        ├── portal.js           ← Student portal lookup
        └── admin.js            ← Full admin dashboard logic
```

---

## Support

If something is not working:

1. Check the browser console (F12) for JavaScript errors
2. Check Admin → Settings → Diagnostics → click "Test Connection"
3. Confirm your Supabase URL and key are correct in `config.js`
4. Confirm the schema was run successfully in Supabase SQL Editor
5. Check that RLS policies allow the operations you are testing

---

*Built for Ajay's Art. Clean, static, Supabase-powered.*
