# VYSE — Competitor Intelligence Platform

Built for PixelThrive Studios / JOMO Home Interiors.

## Stack
- Next.js 15 (App Router)
- Tailwind CSS
- Recharts
- localStorage-based data store (MVP)
- Ready for Supabase backend

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Features

### Dashboard
- Stats overview (competitors, active ads, outliers, avg engagement)
- Weekly engagement trend chart
- Content type breakdown pie chart
- Live competitor + outlier feed

### Competitors (`/competitors`)
- Grid view of all tracked brands
- Add / delete competitors
- Platform, followers, growth overview
- Link to full intelligence page

### Competitor Detail (`/competitor/[id]`)
- Platform presence breakdown
- Content mix pie chart
- 5 tabs: Overview, Ads, Content, Outliers, Funnel
- Full data for each competitor

### Outlier Board (`/outliers`)
- Ranked viral content log
- Filter by competitor
- Log new outliers with analysis
- Organic vs boosted tagging

### Ad Tracker (`/ads`)
- All competitor ads in one place
- Filter by status (active/inactive)
- Log new ad creatives with CTA + offer

### Funnel Map (`/funnels`)
- Visual funnel step builder
- Per-competitor funnel flows
- Offer + lead magnet tracking

### Timeline (`/timeline`)
- Posting heatmap (day × hour)
- Chronological content log
- Filter by competitor

## Deploy on Vercel

Push to GitHub, import in Vercel — zero config needed.

## Connect Supabase

Replace store.ts methods with Supabase client calls.
Schema SQL is in `lib/schema.sql`.
