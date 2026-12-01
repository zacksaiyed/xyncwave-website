# Pasting a Lovable export into this repo

Lovable exports replace many files at once. A previous import removed the form emails, Google Analytics, the XWC
favicon, the header search, dark mode and more, without anyone noticing. This is how to import safely.

## Steps

1. Work on a branch, not `main`: `git switch -c lovable-import`
2. Paste the Lovable files over the project and **do not commit yet**.
3. Run the check (it only reports, it changes nothing):

   ```bash
   node scripts/protect.mjs --check
   ```

   It lists every protected feature the import removed (for example "form submissions must email the team").
4. Look at what changed before committing: `git diff --stat`, then open the files the check names.
5. Put the removed pieces back, run the check again until it prints `code checks passed`, then commit.
6. Merge into `main` and push. The Cloudflare build runs the same check; if something protected is missing, the build
   stops and the live site keeps its last good version.

## What is protected

- Form emails (`src/lib/leads.ts` calls `sendLeadEmail`), the white paper and rate card delivery.
- Google Analytics (`src/lib/analytics.ts`, page views in `src/routes/__root.tsx`).
- The site's own Supabase project (`.env`), the keep-alive cron and `keep_vars` in `wrangler.jsonc`.
- XWC favicons and app icons (restored from `brand-lock/public` on every build), site name structured data.
- Header search, the Insights search/filter, dark mode (Light by default) and hover-open header menus.
- 301 redirects for old or unknown URLs, and the `/search` noindex.

To protect something new, add one line to the `checks` list in `scripts/protect.mjs`.
