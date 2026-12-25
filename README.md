# Nexora — Product Website

Completely redesigned English (LTR) product website for **Nexora**, the Android home-internet quota app. Fully static (HTML/CSS/JavaScript), no framework, no build step, no paid services — ready for free hosting on Vercel from GitHub.

## Design

- Based on the approved dark concept: calm spacious layout, huge typography, neon lime/cyan/magenta spray, glitch headings, graffiti tags and sticker cards.
- **Dark mode is the default.** A sun/moon toggle in the header switches to a warm off-white light mode with the same movements in muted ink colors (no neon glow). The choice persists in `localStorage` (`nexora-theme`).
- Phones show **real latest app screenshots** embedded in `assets-v100.js` (dark) with derived warm light-mode variants in `assets-light.js` that swap in with the theme toggle (WebP data URIs, so the repo stays UTF-8 text for GitHub MCP pushes). The hero phone uses `assets-hero.js`: a clean crop of the real member dashboard with the permissions-warning card spliced out (dark original + light variant, no UI redrawn), so the full NEXORA graffiti tag stays visible beside it. A second phone sits in the Daily Block section with a BLOCKED overlay.
- Interactive quota simulator (monthly/daily/people sliders, download, renewal, home/other/mobile network switch), screenshot gallery with tabs/arrows/keyboard, FAQ accordion, responsive layout with no horizontal scrolling on phone or desktop.

## Download

All download buttons point to `/download/nexora-1.0.3.apk`, rewritten in `vercel.json` to the GitHub Release asset:

https://github.com/3mr3ssam/nexora-website/releases/download/v1.0.3/nexora-1.0.3.apk

Version shown everywhere is **1.0.3**.

## Files

- `index.html` — page structure and copy
- `styles.css` — dark/light themes and responsive design
- `app.js` — theme toggle, mobile menu, simulator, gallery
- `assets-v100.js` — embedded real screenshots/icon (do not edit by hand; regenerate if screenshots change, and bump the filename to cache-bust)
- `assets-light.js` — light-mode variants derived from the same real screenshots (regenerate together with `assets-v100.js`)
- `assets-hero.js` — hero phone crop of the member dashboard without the permissions-warning card, dark + light (kept separate so the immutable-cached `assets-v100.js` never changes)
- `vercel.json` — clean URLs, security headers, asset caching, direct-download rewrite

## Deploy on Vercel (free)

1. Push this folder to GitHub.
2. In Vercel: Add New → Project → Import the repository.
3. Framework Preset: **Other**. Leave Build Command, Install Command and Output Directory empty.
4. Deploy. Every later push to `main` redeploys automatically.

## Updating the APK

Publish a new GitHub Release with the asset named exactly `nexora-<version>.apk`, then update the version text in `index.html`, the rewrite destination in `vercel.json`, and this README.
