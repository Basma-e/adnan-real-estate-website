# Adnan Realty

A small real estate website for Adnan. Visitors can browse hand-picked listings, read sample reviews, and send a contact, home-valuation, listing, or buyer inquiry. Adnan signs in at `/admin` to add listings, read leads, and publish testimonials.

The public pages read published listings from PostgreSQL. Leads are saved in the same database and, when email is configured, forwarded with Resend.

## Run it on your computer

You need Node.js 20 or newer. PostgreSQL can come from Docker, or from the local fallback below if Docker is not installed.

1. Start the database:

   ```bash
   docker compose up -d
   ```

   Docker is not required. If it is not installed, open a second terminal and leave this running instead:

   ```bash
   npm run db:up
   ```

   That starts PostgreSQL on `localhost:5432` with user `postgres`, password `postgres`, and database `adnan_realty`. The data files live in `%LOCALAPPDATA%\adnan-realty-pg`. Stop the database with Ctrl+C in that terminal.

2. Copy the environment file and fill it in:

   ```bash
   copy .env.example .env
   ```

   The local `.env` in this project already has the learning values below. Replace them before a real launch.

3. Install dependencies, create the tables, and load the sample homes:

   ```bash
   npm install
   npm run db:deploy
   npm run db:seed
   npm run dev
   ```

   `npm install` generates the Prisma client. `db:deploy` applies the SQL in `prisma/migrations`. The first time you change `prisma/schema.prisma`, create a new migration with:

   ```bash
   npx prisma migrate dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

`npm run build` generates the Prisma client and builds Next.js. It does not migrate the database, so a build still works when Postgres is not running. On a host that should apply migrations during the build, use the Vercel command in the deploy section, or run `npm run db:deploy` yourself.

## Admin

Sign in at [http://localhost:3000/admin/login](http://localhost:3000/admin/login).

Local learning login:

- Email: `adnan@sable.example`
- Password: `sable-admin`

Change `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `AUTH_SECRET` before launch. The login page shows these sample values so the project is easy to try. They are not safe for a public site.

From the admin you can:

- Add, edit, publish, hide, and delete listings
- Upload a JPEG, PNG, or WebP photo up to 5 MB
- Read the lead inbox
- Add, edit, publish, and delete testimonials

## Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `ADMIN_EMAIL` | Admin sign-in email |
| `ADMIN_PASSWORD` | Admin sign-in password |
| `AUTH_SECRET` | Random string, at least 32 characters, used to sign the session |
| `AUTH_TRUST_HOST` | Set to `true` on Vercel |
| `LEAD_EMAIL` | Inbox that receives new leads |
| `NEXT_PUBLIC_SITE_URL` | Public site URL, with no trailing slash |
| `RESEND_API_KEY` | Resend API key. Leave blank to save leads without sending email |
| `EMAIL_FROM` | From address Resend is allowed to use, such as `Adnan Realty <leads@yourdomain.com>` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

Create a Resend account at [resend.com](https://resend.com), add an API key, and verify the domain you send from. A lead is still saved when email is not configured or Resend rejects the message.

Listing photos uploaded on your computer are written to `public/uploads`. Vercel’s disk is not persistent, so production uploads need all three Cloudinary variables. Create a free account at [cloudinary.com](https://cloudinary.com) and copy the cloud name, API key, and API secret into the environment.

## Deploy on Vercel

1. Push the project to GitHub.
2. In Vercel, import the repository.
3. Create a Postgres database. [Neon](https://neon.tech) and Vercel Postgres both work. Copy the connection string into `DATABASE_URL`. Use the direct connection string for migrations if the host gives you a pooled URL and a direct URL. Put the direct URL in `DATABASE_URL` for this project.
4. Set every variable from the table above. Generate a new `AUTH_SECRET` (a long random string). Set `AUTH_TRUST_HOST` to `true`. Set `NEXT_PUBLIC_SITE_URL` to the Vercel URL at first, then to the custom domain after DNS is working. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` to a real login, not the sample ones.
5. Set the build command to:

   ```bash
   prisma generate && prisma migrate deploy && next build
   ```

   That creates the Prisma client, applies `prisma/migrations`, and builds the site. The local `npm run build` script skips `migrate deploy` so it does not fail when no database is running.

6. Deploy. After it succeeds, open `/admin/login` on the Vercel URL and sign in.

## Custom domain

A `.com` name is usually about $10–15 per year at [Cloudflare](https://www.cloudflare.com/products/registrar/) or [Namecheap](https://www.namecheap.com/).

1. Buy the domain.
2. In the Vercel project, open Settings, then Domains, and add the domain.
3. Vercel shows the exact DNS records to create. They are usually an A record for the apex domain (`@`) and a CNAME record for `www`. Copy those values into the DNS panel at the registrar. Do not guess the IP address or the CNAME target.
4. Wait for DNS to update. Vercel turns on HTTPS automatically once the records match.
5. Set `NEXT_PUBLIC_SITE_URL` to `https://yourdomain.com` and redeploy.
6. In [Google Search Console](https://search.google.com/search-console), add the domain, verify it with the DNS record Google shows, and submit `https://yourdomain.com/sitemap.xml`.

## Replace these placeholders before launch

The public pages still use sample content:

- Last name
- City
- Real estate license number
- Phone number
- Email address
- Headshot
- Biography

Search the site for “Sample”, the placeholder phone, and the sample biography, and replace them with Adnan’s real details. Also replace the sample listings and the Sample Buyer, Sample Seller, and Sample Client reviews, or unpublish them in the admin.

## Later: MLS and IDX

A live “search all homes” feed is a later phase. Use a licensed IDX vendor such as IDX Broker, iHomefinder, or Showcase IDX. Do not scrape realtor sites or the MLS. The brokerage has to approve the feed. Keep Adnan’s hand-picked listings separate from that search. The listings page already has a Search all homes note for this.
