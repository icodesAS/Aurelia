<div align="center">

# A U R E L I A
### *Find your people. Find your place.*

AI-powered shared-living platform that matches roommates by lifestyle compatibility before matching them with a home.

<p align="center">
  <a href="https://aurelia-wheat-three.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-aurelia--wheat--three.vercel.app-C9A96E?style=for-the-badge&logo=vercel&logoColor=black" alt="Live Demo" /></a>
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/Three.js-R3F_v9-111111?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/Gemini-AI-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="Gemini AI" />
  <img src="https://img.shields.io/badge/Firebase-Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase" />
  <img src="https://img.shields.io/badge/Tailwind-CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS v4" />
</p>

</div>

---

## Overview

Finding a room is easy; finding people you can actually live with is hard. **Aurelia** unifies roommate matching, conversational home search, room listing, and post-move-in household management around a single lifestyle profile. Deterministic TypeScript engines handle all compatibility math, rent splits, and debt settlements, while Gemini AI powers natural-language search and clear human explanations—with built-in offline fallbacks.

## Features

- **Roommate Matching (`/people`):** Compatibility scoring across 7 lifestyle factors (sleep, cleanliness, food, guests, noise, social energy, habits) with transparent breakdowns and AI insights.
- **Plain-English Home Search (`/explore`):** Search naturally and rank homes by both property fit and housemate compatibility.
- **Room Listing Studio (`/list`):** Draft listings from brief notes with AI-assisted copy, fair rent suggestions, and client-side image compression.
- **Household Dashboard (`/home`):** Weighted fair rent splits, minimum-transfer debt settlement, and chore rotation.

## UI & Design Highlights

- **Dual-Theme Support:** Smoothly switches between Warm Light and Dark modes using `next-themes` and semantic CSS tokens.
- **Interactive 3D Hero:** Subtle React Three Fiber orbital scene with mouse parallax, calm drifting starfield, and reduced-motion fallbacks.
- **Motion & Live Previews:** Scroll-driven walkthroughs, interactive feature demos right on the landing page, and smooth micro-interactions powered by Motion.
- **Responsive & Accessible:** Mobile-first layouts with a bottom navigation dock on mobile and a frosted glass header on desktop.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Motion:** Tailwind CSS v4, Motion, `next-themes`, Lucide Icons
- **3D Graphics:** Three.js, React Three Fiber (`@react-three/fiber`, `@react-three/drei`)
- **AI & Backend:** Google Gemini (`@google/genai`), Firebase Auth & Cloud Firestore

## Quick Start

```bash
git clone https://github.com/icodesAS/Aurelia.git
cd Aurelia
npm install
```

Copy `.env.example` to `.env.local` and set your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.8-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
```

Run locally:

```bash
npm run dev
```

For **Vercel deployment**, add `GEMINI_API_KEY` in Project Settings → Environment Variables and publish [`firestore.rules`](./firestore.rules) in Firebase Console.
