# Paws & Payroll (static)

Plain HTML/CSS/JS + Supabase. No build step, no bundler, no GitHub Actions —
push these files and GitHub Pages serves them directly.

## Setup

1. Create a Supabase project (or reuse an existing org to skip the $10 new-project fee).
2. Run `supabase/schema.sql` in the SQL editor.
3. Open `js/config.js` and fill in `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
4. Push to GitHub, enable Pages (Settings → Pages → Source → Deploy from a branch → `main` / root).

That's it — no `npm install`, no `dist/`, no secrets to configure anywhere.

## Pages

- `login.html` — sign in / sign up
- `index.html` — client list
- `client.html?id=…` — log billable days, generate invoices
- `invoices.html` — all invoices, mark paid
- `invoice.html?id=…` — printable invoice (Print / Save as PDF)

## Notes

- The anon key in `config.js` is public by design — it only works within whatever
  Row Level Security policies the tables have (`schema.sql` scopes every row to
  the signed-in owner).
- Single-owner login, no client portal.
