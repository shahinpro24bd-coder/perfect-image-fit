# Dristy Unnayan Sangstha (DUS) Dhaka — Website

Free eye treatment website for DUS Dhaka, with a built-in admin panel
(content editing, page editor, visitor requests, customers/contracts/jobs/invoices).

Live: https://dus-web-corrections-one.vercel.app/
Admin: https://dus-web-corrections-one.vercel.app/admin

## Stack

- TanStack Start (React) + Vite, Nitro server build (Vercel preset)
- Supabase (Postgres, Auth, Storage) — schema in `supabase/migrations/`
- Hosting: Vercel, production branch `main` (push to main auto-deploys)

## Development

```sh
bun install
cp .env.example .env   # fill in the Supabase values
bun run dev
```

## Environment variables

See `.env.example`. On Vercel set all of them in Project Settings →
Environment Variables (Production + Preview). The service-role key is
server-only — never expose it to the browser.

## Owner note

ei website theke ,,,,,,admin theke new boxes banaile ,,,( box look vul val ashtese sob gula eke eke check kore fix koro ,,,,,,,,,,,,)             admin theke extra imahes add korle perfect view pawa jacche na fix it ,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,je kuno img add korle jeno full img dekha jay ei bebosta kore diba ( sob khetre ) ,,,,,,,,,,,,,,,,,,,,,,,,,,,, https://dus-admin2.vercel.app/ ei webste e jei jaygay jei pic and jei jaygay jei img ase ,,shei jaygay sheita diba ,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,long time niye kaj koro but I want the perfect work
