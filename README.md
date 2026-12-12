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

Default dev credentials (override in `.env.local` or `.env` in production):
- **Email:** `admin@northcrestwatches.com`
- **Password:** `northcrest2026`

## Deploying on VPS (Docker)

```bash
cp .env.example .env
# Edit .env with strong ADMIN_PASSWORD and ADMIN_SESSION_SECRET
docker compose up -d --build
```

Data persists in `./data/store.json` and uploaded watch photos in `./public/uploads/`.

## Documentation
- [docs/BRIEFING.md](docs/BRIEFING.md) — Full client scope, Phase 1 vs Phase 2 roadmap, and open items.
- [docs/referencia/Northcrest-Watches-previa.html](docs/referencia/Northcrest-Watches-previa.html) — Original client HTML preview.
