# KolarKhosha

**Craft & Pop Streetwear — Gen-Z Fashion Meets Bangla Nokshi Kantha**

A desktop-first, responsive e-commerce platform built around **FitBuilder**, a color-harmony outfit engine that extracts the dominant hex from a garment photo or catalog piece and assembles a complete look using real color theory.

---

## Contents

1. [Overview](#overview)
2. [Design System](#design-system)
3. [Features](#features)
4. [FitBuilder Color-Harmony Engine](#fitbuilder-color-harmony-engine)
5. [Technology Stack](#technology-stack)
6. [Project Structure](#project-structure)
7. [Getting Started](#getting-started)
8. [Demo Accounts](#demo-accounts)
9. [Screens & Routes](#screens--routes)
10. [API Reference](#api-reference)
11. [Sandbox Payment](#sandbox-payment)
12. [Scripts & Maintenance](#scripts--maintenance)
13. [Security & Reliability](#security--reliability)
14. [Verification](#verification)
15. [Documentation & Handoff](#documentation--handoff)

---

## Overview

KolarKhosha pairs tactile Gen-Z streetwear with Bangla Nokshi Kantha embroidery craft and a playful banana-peel motif — an independent zine-meets-atelier storefront with **three strictly separated role dashboards**. Customers browse a hex-tagged catalog, build full outfits from a store base piece or their own closet photo, check out through a simulated sandbox gateway, track deliveries, and chat live with sellers. Sellers run an atelier performance dashboard with sales charts, products sold, stock control, fulfillment, and buyer inquiries. Admins command global analytics, catalog and order oversight, all conversations, and user role management.

| Capability | Status |
|---|---|
| Three isolated dashboards (`#/customer`, `#/seller`, `#/admin`) | Implemented |
| Customer registration, login, profile management | Implemented |
| Role-based access control enforced in UI and API (`customer`, `seller`, `admin`) | Implemented |
| Catalog search, category / price / rating filters, hex search | Implemented |
| FitBuilder: Canvas k-means extraction + HSL color theory | Implemented |
| Customer-only bag & checkout with dynamic BDT totals | Implemented |
| Sandbox checkout, stock decrement, order status tracking | Implemented |
| Seller sales KPIs, custom SVG charts, products sold, stock CRUD | Implemented |
| Admin global analytics, user & role management (last-admin guard) | Implemented |
| Real-time buyer–seller chat (Socket.io + SQLite history) | Implemented |
| Closet photo upload with `StorageService` local fallback | Implemented |

---

## Design System

Built to strict parity with `References/kolarkhosha_design_system.md`. Light mode is the default; dark tokens are defined in configuration as a secondary reference only.

### Color Palette

| Token | Hex | Usage |
|---|---|---|
| Surface / Cotton Base | `#FDF9F3` | Page background |
| Surface Container Low / Default | `#F7F3ED` / `#F1EDE7` | Panels, secondary surfaces |
| Surface Lowest | `#FFFFFF` | Cards, inputs, drawers |
| Ink & Border | `#1C1C18` | Text, `2px` borders, hard shadows |
| Muted Text | `#59413C` | Secondary copy |
| Kantha Vermilion (Primary) | `#96230E` | CTAs, active pills (`#B83B24` container, `#FEDBD4` tint) |
| Turmeric Peel (Accent) | `#F59E0B` / `#FEA619` | Bag CTA, highlights (`#855300` text) |
| Kantha Indigo (Tertiary) | `#00547A` | Seller callout (`#006D9D` container) |
| Success / Warning / Error | `#15803D` / `#B45309` / `#BA1A1A` | Stock, order state, validation |

### Typography

| Family | Weights | Role |
|---|---|---|
| `Unbounded` | 600, 700 | Display and headlines, tight negative tracking |
| `Inter` | 400, 600 | Body copy and UI labels |
| `IBM Plex Mono` | 500 | Uppercase hex tags, order IDs, stock counts, `tabular-nums` |

### Form & Layout

- **Borders & elevation:** `2px solid #1C1C18` ink borders with crisp `4px 4px 0 0 #1C1C18` offset hard shadows on primary cards and CTAs. No blurry drop shadows or `backdrop-blur`.
- **Radii:** `16px` cards/panels, `9999px` pill buttons, navbars and filter chips, `8px`–`12px` concentric inner thumbnails.
- **Grid:** `1360px` max-width centered shell, 12-column grid, `24px` gutters, `32px` page margins, `4px` base spacing unit.
- **Micro-interaction:** `120ms ease-out` tactile shift on hover (`-translate-x-0.5 -translate-y-0.5`), no layout reflow.
- **Currency:** BDT `৳`, converted at ৳120 per USD and rounded (e.g. `$54 → ৳6,500`), with `tabular-nums`.

---

## Features

### Role Dashboards

Each role has its own navigation, landing dashboard, and API boundary. Unauthorized screens and endpoints are blocked on both client and server (`403`), and direct hash URLs redirect to the user's own workspace.

| Role | Landing | Dashboard Contents | Explicitly Forbidden |
|---|---|---|---|
| **Customer** | `#/customer` | Bag items, quantity controls, BDT totals, checkout CTA, recent orders, KPIs, FitBuilder shortcuts. Full shopping access (Storefront, Studio, Catalog, Orders, Chat). | Seller & Admin dashboards and APIs; no seller/admin nav links or prompts |
| **Seller** | `#/seller` | Sales KPIs, 30-day revenue chart, category donut, top sellers, order pipeline, **products sold + current stock** table, inventory CRUD (`+5 Stock`, Edit, Remove, Add Drop), fulfillment queue, buyer messages. Read-only Storefront / Catalog / FitBuilder preview. | Bag, Add to Bag, checkout, Admin dashboard & user management |
| **Admin** | `#/admin` | Global KPIs and charts, all products, all orders, **Users & Roles** table with role dropdown and last-admin protection, all conversations. Read-only Storefront / Catalog / FitBuilder preview. | Bag, Add to Bag, checkout, Seller dashboard nav |

### Storefront & Shared Features

- **Storefront:** Editorial hero with a live Complementary Fit Matcher, craft spotlight callout, and the *Fresh off the Loom* product grid.
- **Product Catalog:** Search by garment name, description, category, or dominant hex; sidebar category chips, BDT price ceiling slider (৳3,000–৳12,000), and 4.9★ top-rated toggle.
- **FitBuilder Studio:** Two-step outfit generator with uploaded-photo color extraction, three color-theory modes, live match scores, and per-slot swapping. Customers can add individual pieces or a full fit; sellers/admins see a read-only preview.
- **Shopping Bag & Checkout:** Customer-only cart with quantity controls, dynamic subtotal/shipping/total, shipping form, and simulated sandbox card payment with success and decline paths.
- **Order Tracking:** Order history with `ORD-####` mono IDs and a `Placed → Packed → Shipped → Delivered` status timeline; sellers and admins advance fulfillment status.
- **Custom SVG Charts:** Dependency-free tactile charts (`RevenueTrend`, `CategoryDonut`, `TopProducts`, `StatusBars`) styled with `2px #1C1C18` borders and the vermilion / turmeric / indigo / green palette.
- **Real-Time Chat:** Socket.io rooms per buyer↔seller thread, typing indicators, unread badges, persisted SQLite message history, and REST fallback.

---

## FitBuilder Color-Harmony Engine

The headline feature lives in `shared/colorTheory.js` (used by both the client and the API) and `client/src/lib/colorEngine.js` (Canvas extraction).

### 1. Dominant Hex Extraction

1. Base piece is chosen from hex-tagged catalog tops **or** uploaded from the user's closet (`PNG`, `JPEG`, `WebP`, `GIF`, max 5 MB).
2. The browser downsamples the image to `48×48` on an HTML5 Canvas, discards transparent and near-white background pixels, then runs deterministic **k-means clustering** (`k=5`, 10 iterations).
3. The dominant cluster (count weighted slightly by saturation) produces the uppercase `#RRGGBB` readout, a 5-swatch palette, and real-time recommendations.
4. When logged in, the photo is also posted to `/api/uploads` and persisted through `StorageService`.

### 2. Color-Theory Scoring

Candidate bottoms, footwear, and accessories are converted to HSL and scored against the base color:

| Mode | Rule | Visual Result |
|---|---|---|
| **Complementary** | Hue distance ≈ 180° plus lightness contrast | Opposite-wheel balance (e.g. Vermilion ↔ Indigo) |
| **Analogous** | Hue distance ≈ ±30° with saturation harmony | Smooth adjacent tonal flow |
| **Monochrome** | Same hue with layered lightness separation | Unified single-hue depth |

Neutral garments (low saturation) are scored as versatile anchors. Each slot returns a match percentage (70–99%), a plain-English reason, and alternative picks for one-click swaps.

---

## Technology Stack

| Layer | Choice | Notes |
|---|---|---|
| Frontend | React 18, Vite 6, Tailwind CSS 3 | Hash-based routing, Material Symbols Outlined, Google Fonts |
| Backend | Node 26, Express 4, Socket.io | Single HTTP server for REST + WebSockets |
| Database | SQLite via built-in `node:sqlite` | `DatabaseSync`, WAL mode, foreign keys, no native compilation |
| Auth | `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `zod` | bcrypt hashing, JWT in `httpOnly` cookie |
| Uploads | `multer` 2 + `StorageService` | Local disk fallback with cloud-stub env hooks |
| Security | `helmet`, scoped `cors`, `express-rate-limit` | 60 attempts / 15 min on `/api/auth` |

```mermaid
flowchart LR
  UI["React + Tailwind<br/>Client :5173"] -->|REST /api| API["Express :4000"]
  UI -->|WebSocket /socket.io| SIO["Socket.io"]
  API --> DB[("SQLite<br/>node:sqlite")]
  SIO --> DB
  API --> ST["StorageService<br/>server/uploads/"]
  Canvas["Canvas k-means<br/>Client-side"] -->|#HEX + mode| UI
```

---

## Project Structure

```text
KolarKhosha/
├── client/
│   ├── index.html                  Fonts and app entry
│   ├── public/images/              Reference PNGs, MoreApparels garment photos, generated SVG flat-lays
│   └── src/
│       ├── App.jsx                 Hash router and boot state
│       ├── index.css               Tailwind layers + tactile component classes
│       ├── context/AppContext.jsx  Auth, cart, products, Socket.io, chat, toasts
│       ├── lib/                    API client, Canvas k-means engine, custom SVG charts
│       ├── components/             Shell, ProductCard, DashboardWidgets (KPIs/tables/chat)
│       └── pages/                  Storefront, OutfitStudio, Catalog, CustomerDashboard,
│                                   SellerHub, AdminDashboard, Orders, Checkout
├── server/
│   ├── index.js                    Express + Socket.io bootstrap
│   ├── db.js                       SQLite schema and connection
│   ├── seed.js                     Idempotent 36-SKU catalog, 9 users, 38 orders (30-day history), chats
│   ├── storage.js                  StorageService provider interface
│   ├── realtime.js                 Authenticated Socket.io handlers
│   ├── middleware/auth.js          JWT cookie verification and RBAC guards
│   ├── routes/                     auth, products, cart, orders, seller, admin, messages, uploads
│   ├── lib/                        http.js, analytics.js, inventory.js
│   ├── scripts/                    seed, backup, generate-assets, smoke
│   ├── data/                       kolarkhosha.db (WAL)
│   └── uploads/                    Persisted closet photos
├── shared/
│   ├── colorTheory.js              HSL color-harmony scoring (client + server)
│   └── format.js                   BDT formatting, statuses, categories
├── References/                     Design system, reference screens and source imagery
├── .env.example / .env             Environment configuration
├── package.json                    Unified scripts and dependencies
├── Context.txt                     Phase 1–3 approved plan summary
├── Build.txt                       Full build handoff context
└── Credentials.txt                 Live URLs and seeded accounts
```

### Database Schema

| Table | Purpose |
|---|---|
| `users` | Accounts with bcrypt hashes and `customer` / `seller` / `admin` roles |
| `products` | SKUs with `dominant_hex`, category, `price_bdt`, rating, stock, image, active flag |
| `carts`, `cart_items` | Per-user cart with quantity constraints |
| `orders`, `order_items` | Checkout records, shipping details, payment ref, status, item snapshots |
| `messages` | Persisted chat threads with read timestamps |
| `uploads` | Uploaded closet photos, storage keys, extracted hex |

---

## Getting Started

### Prerequisites

- **Node.js 26+** and npm (uses built-in `node:sqlite`; no Python, Postgres, or native build tools required)
- Internet access for Google Fonts (all product/hero imagery is bundled locally)

### Setup

```bash
cd G:\KolarKhosha
npm install
cp .env.example .env          # Windows: Copy-Item .env.example .env
```

Set `JWT_SECRET` in `.env` to a long random value before deploying. Defaults:

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `4000` | API + Socket.io port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |
| `DB_PATH` | `server/data/kolarkhosha.db` | SQLite file |
| `STORAGE_PROVIDER` | `local` | `local` fallback; `cloud` hooks reserved |
| `UPLOAD_DIR` | `server/uploads` | Upload destination |
| `MAX_UPLOAD_MB` | `5` | Upload size ceiling |

### Run in Development

```bash
npm run seed     # idempotent; safe to run on a fresh checkout
npm run dev      # starts API :4000 and Web :5173 concurrently
```

Open **http://localhost:5173**.

### Run in Production

```bash
npm run build
npm start        # Express serves dist/client on http://localhost:4000
```

---

## Demo Accounts

All seeded accounts share the password **`Kantha2026!`**. Use the **Demo Quick-Fill** buttons in the login modal to autofill any role.

| Role | Email | Dashboard & Permissions |
|---|---|---|
| **Customer** | `customer@kolarkhosha.test` | `#/customer` bag dashboard + full shopping (Storefront, FitBuilder, Catalog, checkout, own orders, chat). No seller/admin access. |
| **Seller** | `seller@kolarkhosha.test` | `#/seller` sales stats, products sold, charts, stock CRUD, fulfillment, buyer chat + read-only catalog preview. Cannot buy. |
| **Admin** | `admin@kolarkhosha.test` | `#/admin` global analytics, all products/orders/chats, user & role management. Cannot buy. |

Additional seeded accounts (same password) provide realistic analytics and role management: `nadia@`, `farhan@`, `tahmina@`, `rafi@`, `sadia@kolarkhosha.test` (customers) and `karim@kolarkhosha.test` (seller).

> Registration always creates a `customer` account; privileged roles cannot be self-assigned.

---

## Screens & Routes

| Route | Screen |
|---|---|
| `#/storefront` | Hero, Live Fit Matcher, craft spotlight, *Fresh off the Loom* |
| `#/studio` | FitBuilder two-step matcher, upload, color-theory modes, slot swapping |
| `#/catalog` | Search, category chips, BDT slider, rating filter, hex-tagged grid |
| `#/customer` | **Customer dashboard** — bag, totals, checkout CTA, recent orders |
| `#/seller` | **Seller dashboard** — sales KPIs, charts, products sold, stock CRUD, fulfillment, buyer chat |
| `#/admin` | **Admin dashboard** — global analytics, all products/orders, users & roles, all conversations |
| `#/orders` | Customer order history and delivery status tracker |
| `#/checkout` | Customer-only shipping form and sandbox payment |

Seeded catalog: **36 SKUs** = **7 core reference SKUs** with exact dominant hex (`#B83B24`, `#F59E0B`, `#14532D`, `#00547A`, `#E6E2DC`, `#FDF9F3`, `#F1EDE7`) + **13 KolarKhosha drops** + **16 new garments from `References/MoreApparels`** (Marigold Peel Tee, Saffron Kantha Vest, Plum Peel Crewneck, Mint Camp Shirt, Berry Carpenter Denim, Cobalt Track Pants, Charcoal Parachutes, Olive Utility Skirt, Terracotta Shorts, Terracotta Slip-Ons, Indigo High Boots, Saffron Street Clogs, Kantha Bucket Hat, Vermilion Beanie, Kantha Crossbody, Turmeric Crew Socks). 13 of the new garments use real product photography cropped from the MoreApparels reference screen; the remaining 3 use bespoke KolarKhosha flat-lay SVGs. Also seeded: **9 users** and **38 orders** spanning 30 days of realistic sales history.

---

## API Reference

| Group | Access | Endpoints |
|---|---|---|
| Auth | Public / any | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/profile` |
| Products | Public | `GET /api/products?q=&category=&maxPrice=&minRating=`, `GET /api/products/:id`, `POST /api/products/fit/match` |
| Cart | **Customer only** | `GET/POST /api/cart`, `PATCH/DELETE /api/cart/:productId`, `DELETE /api/cart` |
| Orders | `GET` any auth, `POST` **customer only** | `GET /api/orders` (`?all=1` for seller/admin), `POST /api/orders`, `GET /api/orders/:code` |
| Seller | Seller + Admin | `GET /api/seller/stats`, `GET /api/seller/charts`, `GET/POST /api/seller/products`, `PATCH/DELETE /api/seller/products/:id`, `GET /api/seller/orders`, `PATCH /api/seller/orders/:code/status` |
| Admin | **Admin only** | `GET /api/admin/stats`, `GET /api/admin/analytics`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`, plus full inventory & fulfillment routes |
| Messages | Any auth | `GET /api/messages/threads`, `GET /api/messages/history?with=`, `POST /api/messages`, `PATCH /api/messages/read?with=` |
| Uploads | Any auth (customer in UI) | `POST /api/uploads` (multipart `photo`, optional `dominantHex`) |
| Health | Public | `GET /api/health` |
| Socket.io | Any auth | `message:send`, `message:new`, `typing` (JWT cookie handshake) |

---

## Sandbox Payment

Checkout simulates a card gateway — **no live API keys or real charges**.

| Field | Test Value |
|---|---|
| Card number | `4242 4242 4242 4242` |
| Expiry | `12/29` |
| CVC | `123` |

To test the decline path, use a card ending in `0000` or tick **Simulate declined payment**. Successful checkout creates an `ORD-####` order with a `SBX-XXXXXXXX` receipt, decrements stock transactionally, and clears the cart.

---

## Scripts & Maintenance

| Command | Description |
|---|---|
| `npm run dev` | Start API (`:4000`) and Vite (`:5173`) together |
| `npm run build` | Production Vite build into `dist/client` |
| `npm start` | Serve production build from Express on `:4000` |
| `npm run seed` | Seed database only if empty |
| `npm run seed -- --force` | Wipe and re-seed demo data |
| `npm run backup` | `VACUUM INTO server/backups/kolarkhosha-<timestamp>.db` |
| `npm run gen:assets` | Re-copy Reference PNGs, regenerate SVG flat-lays, and extract MoreApparels garment photos |
| `npm run extract:apparels` | Re-crop the 13 new garment photos from `References/MoreApparels/screen.png` |
| `npm run test:smoke` | 80 end-to-end checks against an isolated test database |

---

## Security & Reliability

- Passwords hashed with bcrypt (10 rounds); JWT signed with `JWT_SECRET` and stored in an `httpOnly`, `SameSite=Lax` cookie.
- `requireAuth`, `requireRole`, and `requireCustomer` enforce strict role separation on every protected route and Socket.io connection: customers cannot reach seller/admin tools; sellers and admins cannot access the bag or place orders; sellers cannot reach admin user/role management.
- Role changes are admin-only and guarded so the last remaining admin cannot be demoted.
- Zod schemas validate all request bodies; SQL is parameterized through `node:sqlite` prepared statements.
- Uploads restricted by MIME type and size; stored under generated filenames via `StorageService`.
- `helmet` security headers, scoped CORS with credentials, auth rate limiting (60 / 15 min), transactional checkout with stock guards, global error handler, and client error states/empty states.
- `.env.example` provides HTTPS-ready and cloud-storage configuration hooks.

---

## Verification

| Check | Result |
|---|---|
| `npm run build` | Passed — 0 errors |
| `npm run test:smoke` | **80/80 checks passed** — 36-product catalog + image delivery, three-dashboard RBAC isolation, 30-day chart data, login, filters, 3 FitBuilder modes, customer bag/checkout + decline + stock decrement, seller CRUD/fulfillment, admin analytics & user role changes, Socket.io chat, uploads, profile |
| `npm audit` | 0 vulnerabilities |
| Live dev servers | Web `:5173` and API/Socket.io `:4000` healthy, 0 console errors |

---

## Documentation & Handoff

| File | Contents |
|---|---|
| `MainPrompt.txt` | Original project brief and phased execution workflow |
| `Context.txt` | Approved Phase 1–3 decisions and build checklist |
| `Build.txt` | Full build handoff: architecture, file map, gotchas, commands |
| `Credentials.txt` | Live URLs, seeded accounts, roles, and sandbox test card |

---

*KolarKhosha — Bangla Nokshi Kantha craft meets Gen-Z color-theory streetwear. Designed in Dhaka, worn everywhere.*
