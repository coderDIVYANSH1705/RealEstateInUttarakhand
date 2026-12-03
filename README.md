# PropTech — Real Estate Matchmaking PWA

> **Brand Constant:** Easily rename the product by updating `APP_NAME` in [`lib/config.ts`](lib/config.ts).

**PropTech** is a mobile-first, two-sided real estate matchmaking Progressive Web App (PWA) built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, and Zustand. Buyers enter their criteria once and discover ranked, swipeable property matches with transparent match scores; sellers list properties through a guided wizard and immediately see matched buyers.

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

For a production build:

```bash
npm run build
npm start
```

---

## Demo Flow

1. **Instant Demo Login (`/`)**
   - Click **Demo Buyer** or **Demo Seller** on the landing screen (or sign up with a custom name/role to walk through onboarding).
2. **Buyer Flow**
   - **Matches Tab (Default):** Swipe right to Save, swipe left to Pass, or toggle between **Swipe Deck** and **All Ranked** views. Inspect the circular `Match Score %` ring and `"Why this matches"` tags.
   - **Category Rail:** Switch seamlessly between **Matches**, **All**, **Apartments**, **Villas**, **Plots**, **Independent Houses**, and **Commercial**.
   - **All Listings:** Search, sort, toggle Grid/List, save search alerts, and filter via the desktop side panel or mobile bottom sheet.
   - **Property Details (`/properties/[id]`):** Browse the photo carousel, verified/price-drop badges, interactive EMI calculator, locality highlights, schedule a site visit, or chat directly with the seller.
   - **Shortlist & Compare (`/saved`, `/compare`):** Review shortlisted homes, recently viewed items, saved searches, and compare up to 3 properties side-by-side.
   - **Live Preferences (`/profile`):** Adjust budget, cities, localities, BHK, or amenities and watch match scores recalculate live.
3. **Seller Flow (`/seller`, `/seller/new`)**
   - Review portfolio analytics (views, shortlists, inquiries, 65%+ matched buyers), listing quality scores with improvement tips, and status tabs (`Live`, `Under Review`, `Draft`, `Sold`).
   - Click **Matched Buyers** on any listing to open the ranked buyer matches drawer and start a direct message.
   - Click **List New Property** for the 7-step `react-hook-form` + `zod` wizard with `localStorage` autosave, photo reordering, and live buyer-card preview.
4. **AI Copilot & Direct Messaging (`/messages`)**
   - Tap the floating **Ask AI** button anywhere for role-aware assistance (match explanations & EMI guidance for buyers; pricing & listing quality tips for sellers).

---

## Folder Overview

```text
├── app/                      # Next.js App Router routes & PWA manifest
│   ├── auth/                 # Dedicated login/signup/demo screen
│   ├── onboarding/           # Skippable 4-step buyer onboarding
│   ├── properties/[id]/      # Property details, EMI calculator, visit booking
│   ├── saved/                # Shortlist, recently viewed, saved searches
│   ├── compare/              # Side-by-side comparison (max 3)
│   ├── messages/             # Buyer-seller direct chat threads
│   ├── profile/              # Buyer preference editor & site visits
│   ├── seller/               # Seller dashboard, /new & /edit/[id] wizard
│   ├── globals.css           # Design tokens (light & dark CSS variables)
│   ├── layout.tsx            # Root layout, Plus Jakarta Sans font, Theme/Toast/Shell
│   └── manifest.ts           # Web App Manifest for installable PWA
├── components/
│   ├── ui/                   # Reusable primitives (Button, Card, Modal, Tabs, ScoreRing...)
│   ├── layout/               # AppShell (mobile bottom nav + desktop navbar) & ThemeProvider
│   ├── auth/                 # AuthScreen
│   ├── buyer/                # BuyerDiscovery, MatchCard, PropertyCard, FilterPanel, Detail...
│   ├── seller/               # SellerDashboard, ListingWizard, MatchedBuyersModal...
│   └── chat/                 # AiAssistantDrawer & DirectMessagesView
├── lib/
│   ├── api/                  # Async data-access functions with simulated latency (300-520ms)
│   ├── chat/                 # ChatAssistantProvider interface + mock rule engine
│   ├── mock/                 # 25 realistic INR listings, 9 buyer profiles, 6 seller profiles
│   ├── config.ts             # APP_NAME constant, supported cities, localities, amenities
│   ├── matching.ts           # Pure deterministic buyer <-> property scoring engine
│   └── utils.ts              # INR Lakh/Cr formatter, EMI math, relative timestamps
├── public/
│   ├── sw.js                 # Offline-shell service worker
│   └── icon-*.png / icon.svg # PWA app icons
├── store/
│   └── useAppStore.ts        # Zustand store persisted to localStorage
└── types/
    └── index.ts              # Strict TypeScript domain models
```

---

## Mock-to-Real-Backend Swap Points

- **Data Fetching & Mutations ([`lib/api/index.ts`](lib/api/index.ts)):** Replace `fetchMatchedProperties`, `fetchFilteredProperties`, `fetchPropertyById`, and `fetchMatchedBuyersForProperty` bodies with `fetch('/api/...')` calls against PostgreSQL/Supabase/Prisma while keeping the return types unchanged.
- **State & Auth ([`store/useAppStore.ts`](store/useAppStore.ts)):** Swap `loginDemo` / `loginCustom` with NextAuth / Clerk / Supabase Auth sessions and move property mutations to Server Actions or REST endpoints.
- **AI Assistant ([`lib/chat/engine.ts`](lib/chat/engine.ts)):** Implement the `ChatAssistantProvider` interface with an LLM endpoint (e.g., `/api/chat` backed by Gemini) and swap `mockChatAssistant` in `AiAssistantDrawer.tsx`.
- **Map View ([`components/buyer/PropertyDetailView.tsx`](components/buyer/PropertyDetailView.tsx)):** Replace the coordinate map placeholder card with Mapbox GL, Google Maps, or Leaflet using `property.coordinates`.
