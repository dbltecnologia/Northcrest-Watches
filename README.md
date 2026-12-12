# Northcrest Watches

Luxury watch boutique storefront and administration portal built for **Northcrest Trading LLC** (Florida, USA).

## Phase 1 Included
- **Boutique Storefront (English / USD):** Responsive dark-luxury design with featured hero, collection grid, and individual watch pages with interactive photo gallery (`/watches/[slug]`).
- **Initial Timepiece Loaded:** Rolex GMT-Master II “Batgirl” (Ref. `126710BLNR`, `$19,000 USD`) with the 4 extracted WebP photos from the client preview.
- **Contact Us & Footer Channels (`/contact`):** Email, Phone, WhatsApp (with prefilled English message referencing the watch model), Instagram Direct, and working inquiry form saved to Admin.
- **Checkout & Inventory Reservation (`/checkout/[slug]`):** Buyer & U.S. shipping form, Credit Card Preview / Bank Wire Transfer selection, automatic atomic stock lock (`AVAILABLE → RESERVED`) to prevent double-selling, and instant downloadable **PDF Invoice** (`/api/orders/[id]/invoice`) issued by **Northcrest Trading LLC**.
- **Admin Portal (`/admin`):**
  - Manage watches (create, edit, upload photos, update prices, toggle `Available / Reserved / Sold`, mark Featured).
  - Manage orders (`Awaiting Payment`, `Under Review`, `Paid`, `Shipped`, `Refunded`), save tracking numbers, and download PDF invoices.
  - View client inquiries and configure official store channels, LLC address, insured shipping, and Florida sales tax.

## Running Locally

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3010` (storefront) and `http://localhost:3010/admin` (admin portal).

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` in `.env.local` (development) or `.env` (production). In production the server **refuses to start** if the password or the session secret is missing or still a placeholder from `.env.example`.

Optionally store the password as a scrypt hash instead of plain text (`ADMIN_PASSWORD_HASH`, takes precedence over `ADMIN_PASSWORD`):

```bash
node -e 'const c=require("crypto");const s=c.randomBytes(16).toString("hex");console.log("scrypt:"+s+":"+c.scryptSync(process.argv[1],s,64).toString("hex"))' 'your-password'
```

Login is limited to 5 failed attempts per IP every 15 minutes.

## Deploying on VPS (Docker)

```bash
cp .env.example .env
# Edit .env: ADMIN_EMAIL, ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH), ADMIN_SESSION_SECRET,
# NEXT_PUBLIC_SITE_URL, and optionally RESEND_API_KEY / EMAIL_FROM / TURNSTILE_* keys
mkdir -p data && sudo chown -R 1000:1000 data   # the container runs as the non-root "node" user
docker compose up -d --build
```

- The app listens only on `127.0.0.1:3010`; put a reverse proxy with HTTPS (e.g. Caddy) in front of it.
- Data persists in `./data/store.json`; uploaded watch photos in `./data/uploads/` (served at `/api/uploads/<file>`).
- Health check: `GET /api/health`.
- Buyers download their pro forma / invoice through a signed link valid for 7 days; the admin downloads it with the session.

## Documentation
- [docs/BRIEFING.md](docs/BRIEFING.md) — Full client scope, Phase 1 vs Phase 2 roadmap, and open items.
- [docs/referencia/Northcrest-Watches-previa.html](docs/referencia/Northcrest-Watches-previa.html) — Original client HTML preview.
