# Aydieo Animation

The studio site: one page, black, cinematic, video-first. Built with Next.js (App Router), TypeScript and Tailwind CSS, animated with GSAP + ScrollTrigger and Lenis. Deploys to Vercel.

```
Website-content/    originals — untouched, never committed, never deployed
public/media/       generated, web-ready media (videos, posters, artwork, Instagram)
content/site.ts     every visible string on the site
content/projects.ts project names + order
scripts/            media pipeline
```

## Run it

```bash
bun install        # or npm install
bun run dev        # http://localhost:3000
bun run build      # production build
bun run lint
```

`bun` is what this project was built with; npm works identically. Node 20+.

## Edit the text

All copy lives in **`content/site.ts`** — hero, about, services, industries, contact, footer, form microcopy. Components read from it, so nothing has to be hunted down in JSX. The text there is the approved company copy; reword it only with sign-off.

## Add or replace a project video

1. Drop the `.mp4` into `Website-content/02_Featured Projects/`.
2. Run the media pipeline (below).
3. Optional: rename it in `content/projects.ts` (by slug) or reorder it in `projectOrder`.

The grid is generated from `public/media/projects/manifest.json`; a new file appears automatically. There are no client names anywhere — this is a portfolio.

Other stages:

- `Website-content/01_*` — the hero video (first video in the folder).
- `Website-content/03_*` — the artwork still behind the contact section.
- `Website-content/04_Instagram/<post>/0.png` — one folder per Instagram post. **Only `0.png` is used.**

## Media pipeline

Original renders total ~444 MB of 1080p. The script strips audio, re-encodes H.264 (High, yuv420p, faststart), keeps the source frame rate, never upscales, preserves the source colour tags, and measures every encode against the original with SSIM.

```bash
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python scripts/compress_media.py     # incremental
python scripts/compress_media.py --force
python scripts/compress_media.py --only hero,projects
```

Outputs in `public/media/`:

| Path | What |
| --- | --- |
| `hero/hero-1080.mp4`, `hero/hero-720.mp4` | hero, CRF 20 / CRF 22, picked by viewport |
| `hero/hero-poster.webp` | first-paint poster, also the LCP image |
| `projects/<slug>/tile.mp4` | grid rendition, long edge ≤ 1280, CRF 23 |
| `projects/<slug>/full.mp4` | overlay rendition, ≤ 1920×1080, CRF 20 |
| `projects/<slug>/poster.webp` | tile poster |
| `projects/manifest.json` | titles, durations, dimensions, byte sizes, paths |
| `instagram/*.webp` + `manifest.json` | latest posts, 1080 px |
| `artwork.webp` | contact background, ≤ 2400 px |
| `/og.jpg`, `app/apple-icon.png` | social card + app icon from the wordmark |

Quality gate: SSIM ≥ 0.98 for hero/full and ≥ 0.97 for tiles, re-encoding 2 CRF points lower (floor 16) until it passes. If a 1:1 encode is larger than a stream copy of the audio-stripped original, the stream copy is used instead. Nothing writes to `Website-content/`.

`ffmpeg` comes from `imageio-ffmpeg` (bundled). `ffprobe` is used when present and falls back to parsing ffmpeg's output if it isn't.

Current payload: see the printed summary. If `public/media` grows past ~150 MB, move it to object storage (below) rather than crushing the quality — the renders are the product.

## Media on object storage (if the deploy gets heavy)

Every media path is a plain `/media/...` path prefixed at render time by `NEXT_PUBLIC_MEDIA_BASE_URL`, so nothing in the code changes.

1. Upload `public/media/` to Vercel Blob, Cloudflare R2 or Bunny, keeping folder names (`media/hero/...`, `media/projects/...`).
2. Set `NEXT_PUBLIC_MEDIA_BASE_URL=https://cdn.example.com` (no trailing slash) and redeploy.
3. Optionally delete `public/media` from the repo/deploy. `public/og.jpg` and `app/apple-icon.png` are not media and stay in the repo.

The videos are fetched directly by `<video>`/`<img>`, so the bucket needs public read access, not CORS.

## Environment

Copy `.env.example` to `.env.local`.

| Variable | Default | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://aydieo.com` | canonical, OG, sitemap, robots |
| `NEXT_PUBLIC_INDEXABLE` | `false` | prototype gate — see below |
| `NEXT_PUBLIC_INSTAGRAM_URL` | `https://www.instagram.com/` | placeholder until the account exists |
| `NEXT_PUBLIC_MEDIA_BASE_URL` | empty | external media origin |
| `RESEND_API_KEY` | empty | without it the form runs in demo mode |
| `CONTACT_TO_EMAIL` | `aydieoanimation@gmail.com` | where enquiries go |
| `CONTACT_FROM_EMAIL` | `Aydieo Animation <onboarding@resend.dev>` | sender; must be a verified domain in production |

### Contact form

`/api/contact` validates server-side (plus a honeypot field and a same-origin check), then sends through Resend's API. With no `RESEND_API_KEY` it validates, logs the message on the server and reports success in demo mode — so the prototype demos perfectly without leaking a key.

Note for launch: **Resend's `onboarding@resend.dev` sender can only deliver to the account owner.** Verify `aydieo.com` in Resend and set `CONTACT_FROM_EMAIL` to `Aydieo Animation <hello@aydieo.com>` before the site goes live. Alternatives if you'd rather not run DNS: Web3Forms or Formspree — swap the `fetch` in `app/api/contact/route.ts` for their endpoint and keep the same JSON response.

### Indexing

`NEXT_PUBLIC_INDEXABLE=false` (default) outputs `noindex, nofollow` metadata and `Disallow: /` in `robots.txt`. When the site moves to the company domain: set `NEXT_PUBLIC_SITE_URL=https://aydieo.com`, set `NEXT_PUBLIC_INDEXABLE=true`, redeploy.

## Deploy

```bash
vercel              # preview
vercel --prod       # production
```

Or import the repo in Vercel: framework Next.js, no build overrides. Add the environment variables above (production values, `NEXT_PUBLIC_*` at build time). `.vercelignore` keeps `Website-content/`, `.venv/` and `scripts/` out of the upload.

## Motion, performance and accessibility

- Hero poster is preloaded and is the LCP. The hero clip attaches after the `load` event (idle callback) so it never competes with CSS/JS/fonts, and is skipped entirely for reduced motion / Save-Data.
- Only the hero loads eagerly, and only once the page is ready. Every tile is `preload="none"`, loaded when it enters the viewport and paused when it leaves.
- Lenis smooth scroll is desktop-only (fine pointer); phones keep native scrolling.
- GSAP runs through `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`; Lenis is not created at all for reduced motion, so those visitors get native scrolling with no scrub or parallax.
- The project overlay is a dialog with a focus trap, Esc to close, arrow keys to step through projects, and focus returned to the tile.
- No audio track exists in any file, so there are no sound controls anywhere.
- One `<h1>`, ordered headings, landmarks, skip link, visible focus rings, WCAG AA text on black.

### Measured (Lighthouse 12, Chrome headless, production build on `localhost`)

| Profile | Perf | A11y | Best practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Desktop preset | 85 | 100 | 100 | 100* | 0.4 s | 0 |
| Mobile, 4× CPU + slow 4G | 72–74 | 100 | 100 | 69* | 1.3 s | 0 |

\* SEO reads 69 on the prototype build only because `NEXT_PUBLIC_INDEXABLE=false` sets `noindex` and `Disallow: /`; a build with the flag on scores 100.

Mobile performance is dominated by main-thread JavaScript (React hydration plus GSAP/ScrollTrigger under 4× CPU throttling) and the hero clip's bytes, not by layout shift or load order — LCP is the 46 KB poster at 1.3 s and CLS is 0. If it matters on the day, the two biggest levers are dropping the mobile hero from 720p to a shorter/smaller loop and deferring the GSAP bundle with a dynamic import.
