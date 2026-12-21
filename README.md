# sauradeep.com

Clean editorial light rebuild of [sauradeep.com](https://sauradeep.com) using plain HTML, CSS, and vanilla JavaScript — zero build step required.

## Pages

- `/` — Home (`index.html`)
- `/resume/` — Resume (`resume/index.html`)
- `/creative-showcase/` — Creative Showcase (`creative-showcase/index.html`)
- `/contact-me/` — Contact Me (`contact-me/index.html`)

All photos, artwork, favicon, and the Nov 2024 resume PDF are self-hosted in `assets/` (EXIF/GPS metadata stripped from the JPEGs).

## Preview Locally

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in Chrome.

## Hosting Later (No GoDaddy Website Builder Needed)

Keep your domain registered at GoDaddy and host these static files for free on any of:

- **GitHub Pages** — Make the repo public (or use a paid GitHub plan), enable Pages from `main` / `/ (root)`, add custom domain `sauradeep.com`, and update GoDaddy DNS records.
- **Cloudflare Pages** — Works with private repos on the free tier; connect the repo, leave build command blank, set output directory to `/`, then add `sauradeep.com` as a custom domain.
- **Netlify / Vercel** — Works with private repos on free tiers; connect the repo and deploy as a static site (no build step).
