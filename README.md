# Adnan Realty

Personal site for **Adnan Shaben, B.Com., REALTOR®** at Sable Realty (North Edmonton). Visitors browse hand-picked listings, send contact / valuation / buyer inquiries, and Adnan manages content at `/admin`.

Stack: Next.js, TypeScript, Tailwind, Prisma, PostgreSQL (Neon in cloud; optional local Postgres for offline preview).

## Which database am I using?

| Mode | How | `DATABASE_URL` |
| --- | --- | --- |
| **Neon (default right now)** | `.env` points at Neon project `adnan-realty` (`super-forest-46435650`) | Neon pooled URL (`…-pooler…neon.tech`) |
| **Local preview** | Terminal 1: `npm run db:up` · Terminal 2: app | `postgresql://postgres:postgres@localhost:5432/adnan_realty` |

- `npm run dev` always uses whatever `DATABASE_URL` is in `.env`. It does **not** auto-switch when you start `db:up`.
- Local embedded Postgres data lives in `%LOCALAPPDATA%\adnan-realty-pg`. Do not delete that folder if you want to keep local data.
- Neon already has the schema and the 7 real listings (4 active, 3 sold). Re-seed anytime with `npm run db:seed` while `.env` points at that DB.

### Switch to local Postgres

1. In `.env`, set:

   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/adnan_realty
   ```

2. `npm run db:up` (leave it running)
3. `npm run db:deploy` then `npm run db:seed`
4. `npm run dev`

### Switch back to Neon

Restore the Neon pooled `DATABASE_URL` (and optional `DATABASE_URL_UNPOOLED`) from the Neon console or your saved `.env`. You do not need `db:up`.

## Run it on your computer

You need Node.js 20 or newer.

1. Install and (if using Neon) skip local Postgres:

   ```bash
   npm install
   npm run db:deploy
   npm run db:seed
   npm run dev
   ```

2. Or use local Postgres instead (see table above), then the same `db:deploy` / `db:seed` / `dev` commands.

3. Open [http://localhost:3000](http://localhost:3000).

Docker alternative for local Postgres:

```bash
docker compose up -d
```

`npm run build` generates the Prisma client and builds Next.js. It does **not** run migrations (so a local build works without Postgres). Vercel uses `vercel.json`, which runs `prisma migrate deploy` during the cloud build.

## Admin

Sign in at [http://localhost:3000/admin/login](http://localhost:3000/admin/login).

Default local learning login (change before public launch):

- Email: `adnan@sable.example`
- Password: `sable-admin`

Change `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `AUTH_SECRET` before launch.

From admin you can manage listings (including an optional REALTOR.ca link per listing), leads, and testimonials. Do not scrape REALTOR.ca or wire live MLS/IDX.

## Environment checklist (Vercel)

Required:

| Name | Notes |
| --- | --- |
| `DATABASE_URL` | Neon **pooled** connection string |
| `ADMIN_EMAIL` | Real admin email (not the sample) |
| `ADMIN_PASSWORD` | Strong password |
| `AUTH_SECRET` | ≥32 random chars |
| `AUTH_TRUST_HOST` | `true` |
| `LEAD_EMAIL` | `adnan@sablerealty.ca` |
| `NEXT_PUBLIC_SITE_URL` | Vercel URL first, then custom domain |

Optional (leads still save without email):

| Name | Notes |
| --- | --- |
| `RESEND_API_KEY` | From [resend.com](https://resend.com) |
| `EMAIL_FROM` | Verified sender, e.g. `Adnan Realty <leads@yourdomain.com>` |
| `CLOUDINARY_CLOUD_NAME` / `API_KEY` / `API_SECRET` | Needed for admin photo uploads on Vercel |

Never commit `.env`. `.gitignore` already ignores `.env*`.

## Deploy (GitHub → Vercel)

Private GitHub repo: [Basma-e/adnan-real-estate-website](https://github.com/Basma-e/adnan-real-estate-website).

1. Push `master` when you are ready (do not commit secrets).
2. [vercel.com](https://vercel.com) → Add New Project → Import that GitHub repo.
3. Framework: Next.js. Env vars: paste the checklist above (Neon `DATABASE_URL` already provisioned).
4. Build command is already in `vercel.json`:

   ```bash
   prisma generate && prisma migrate deploy && next build
   ```

5. Deploy → open `/admin/login` on the Vercel URL with the **production** admin credentials.

## Custom domain

1. Buy a domain (Cloudflare Registrar or Namecheap are fine).
2. Vercel project → Settings → Domains → add the domain.
3. Create the exact DNS records Vercel shows (usually A for `@` and CNAME for `www`).
4. After HTTPS is active, set `NEXT_PUBLIC_SITE_URL` to `https://yourdomain.com` and redeploy.
5. Optional: Google Search Console → verify domain → submit `/sitemap.xml`.

## Still waiting on Adnan

Do not invent these on the site:

- License number
- Street addresses for the four active listings (neighborhood-only for now)
- Bath counts for Hudson / Baturyn solds (noted as unspecified)
- Real client testimonials (sample reviews exist in seed; unpublish or replace in admin)
