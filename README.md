# Nexora — Product Website

An interactive English (LTR) product website for **Nexora**, the Android app that manages and splits a home internet quota fairly across the household. Fully static (HTML/CSS/JavaScript) with no framework, no build step, and no paid services — ready for free hosting on Vercel from a GitHub repository.

## What's on the site

- Hero with Nexora's neon / glitch / graffiti identity and real app screenshots.
- **Interactive quota simulator**: monthly quota, daily limit, household size, and renewal time, with download and network-switching actions that demonstrate ACTIVE, WARNING, BLOCKED, and RELEASED states.
- Feature cards and a four-step "How it works" section.
- Screenshot gallery with tabs, arrows, dots, and keyboard navigation: Welcome, Admin, Member, Usage, QR, Settings.
- Privacy section, FAQ accordion, and an direct Nexora 1.0.0 APK download section.
- Responsive layout for mobile, tablet, and desktop with no horizontal scrolling; `prefers-reduced-motion` support, skip link, and ARIA states for interactive controls.
- SEO, Open Graph, Twitter Card, and `SoftwareApplication` structured data.
- No external fonts, libraries, or images: the icon and screenshots are embedded as WebP data URIs in `assets.js`, so every repository file is UTF-8 text.

## Project structure

```text
nexora-site/
├── index.html      # Page content and structure
├── styles.css      # Design, responsiveness, animations
├── app.js          # Simulator, gallery tabs, FAQ, menu
├── assets.js       # Icon and screenshots as WebP data URIs
├── vercel.json     # Clean URLs, asset caching, security headers
├── .gitignore
└── README.md
```

## Local preview

No packages to install:

```bash
cd nexora-site
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

Node.js alternative:

```bash
npx serve .
```

## Deploying on Vercel from GitHub

1. Push the contents of this folder to the root of a GitHub repository (for example `nexora-website`).
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub. The **Hobby** plan is free and needs no card.
3. Choose **Add New → Project**.
4. Select the repository and click **Import**.
5. Keep the settings as follows:
   - **Framework Preset:** `Other`
   - **Root Directory:** `./`
   - **Build Command:** empty
   - **Output Directory:** empty
   - **Install Command:** empty
6. Click **Deploy** and wait for it to finish.
7. You will get a URL like `https://nexora-quota.vercel.app`. The project name you choose becomes the subdomain.
8. After that, every push to the main branch redeploys automatically.

> If the site lives in a subfolder of a larger repository, select that folder as the **Root Directory** during import.

## Optional Vercel CLI deploy

```bash
npm i -g vercel
cd nexora-site
vercel
vercel --prod
```

## Nexora 1.0.0 download and GitHub Release

The website displays **version 1.0.0** and every download button points directly to:

```text
https://github.com/3mr3ssam/nexora-website/releases/download/v1.0.0/nexora-1.0.0.apk
```

Clicking a download button starts the APK download immediately. The site does not send visitors to an external file host or a release page.

### Publish the APK asset

1. Rename the production APK to exactly `nexora-1.0.0.apk`.
2. Open `https://github.com/3mr3ssam/nexora-website/releases`.
3. Choose **Draft a new release**.
4. Create/select tag `v1.0.0`, title it `Nexora 1.0.0`, and add release notes.
5. Attach `nexora-1.0.0.apk` as a release asset. Do not commit the APK to the repository.
6. Publish the release, then click **Download Nexora 1.0.0** on the website and verify the file downloads directly.
7. For a later version, update the displayed version, tag, asset filename, JSON-LD `softwareVersion`/`downloadUrl`, and every download button together.

## Notes

- The simulator illustrates how Nexora works; it does not measure the visitor's real usage.
- The site never mentions speed limiting: the current product is **BLOCK only**.
- No environment variables, keys, or external services are required.
- Open Graph/Twitter images do not use data URIs because sharing platforms do not read them reliably; add a hosted share image with an absolute URL after deployment if needed.
