# Handoff: xyncwave.com website

## Goal
Keep xyncwave.com (TanStack Start, Cloudflare Worker, deployed from GitHub `main`) working independently of Lovable:
forms and email, own database, downloads, SEO, analytics, and features that Lovable imports had removed.

## Done (on `main`, last commit 3d1b80c)
- All forms notify the team through Resend; white paper and rate card send a signed 72-hour PDF link.
- Enquiries go to the site's own Supabase project (free plan, insert-only table, cron keep-alive).
- GA4 tracking, XWC favicons and site name, www to root redirect, email signature logo.
- Header search, Insights filter, dark mode (light by default), hover-open menus.
- 301 redirects for unknown and old URLs, `/search` noindex.
- `scripts/protect.mjs` runs before every build and stops it if protected features are missing
  (see `docs/lovable-imports.md`).

## In progress
Portfolio video (meeting notes, 2026-12-04): pushed to main on 2026-12-04.
Files: public/videos/ (12.5 MB mp4 + poster), src/components/portfolio-video.tsx, src/routes/portfolio.tsx, home section,
hero link, footer Resources link, sitemap. YouTube upload is the owner's. Upwork project video limit is 60 s (video is 77 s).
Owner confirmed the draft video is final. Team names now follow the video: Gufran Khan, Furquan Khan, Amaan Siddiqui
(About page, bylines). Verified live 2026-12-04. Open: video URL ignores HTTP range requests (seek / iPhone playback
risk), fix proposed; YouTube channel "Xyncwave Corporation LLP" (@XyncwaveCorporation) created 2026-12-04, video published public 2026-12-04 (https://youtu.be/CzbP9Y6dewM). YouTube found a music claim ("NEXT BIG THING"):
owner to check the music licence. 60 s Upwork cut if wanted.
Channel description and 3 links published; banner, picture, contact email still pending (owner uploads images).
Range-capable video route /media/portfolio-video.mp4 pushed to main on 2026-12-04. Compressed copy
also saved in the workspace folder "Xyncwave Portfolio Video".

## Next step
No open engineering task. Wait for the owner's next request.
Owner's own pending items (completion unknown):
- Store the Resend API key in Cloudflare as a Secret (it was a plain variable).
- Search Console: request indexing for the home page, "Validate fix" for old 404 URLs.
- GA4: mark `generate_lead` as a key event.
- Export old enquiries from Lovable Cloud: owner decided it is not needed for now.

## Decisions (why)
- Pushing to `main` deploys the live site, so commit/push only when the owner says so for that work.
- No AI tool folders, mentions or co-author trailers in the repo or commits (owner's preference).
- Do not rewrite pushed history (see `AGENTS.md`).
- Cloudflare build command is `bun scripts/protect.mjs && bun run build`.
- `keep_vars` in `wrangler.jsonc`: deploys were removing dashboard variables.
- Gated PDFs sit in `public/downloads/`, read through the Cloudflare assets binding (fetching own domain failed).
  Anyone who knows an exact file URL can open it; accepted for now.
- Desktop header menu starts at 1380px; narrower screens use the hamburger (items did not fit).
- White paper stays email-first: download button only if the email fails (owner's choice).

## Tried and failed
- Worker fetching its own public URL to check a PDF: failed in production.
- Pasting Lovable exports straight onto `main`: removed features without notice.
- `git push` can return 403 when Windows holds the wrong GitHub login; owner removes it and signs in again.
- Dashboards (Cloudflare, Resend, Supabase) log out often; the owner must sign in.

## Notes
- Other remote branches exist (`codex/ask-xwc-frontend-v1`, `chore/ga4-g-hpvjcs6byr`); their status is unknown.
- Never put passwords, keys, tokens or customer data in this file.

## Last updated
AI coding agent, owner's Windows PC, 2026-12-04; portfolio video analysis
