// Protects the parts of the site that Lovable re-imports must never change.
// Runs before every build (Cloudflare build command and `npm run build`).
//  1. Brand assets (favicons, app icons, manifest) are copied from brand-lock/public over public/, so a Lovable
//     import that brings back its own favicon.ico cannot reach production.
//  2. Critical code is checked. If a Lovable import removed it, the build FAILS, so Cloudflare keeps serving the
//     previous good deployment instead of shipping a regression. Fix by restoring the code, then push again.
// Run `node scripts/protect.mjs --check` right after pasting a Lovable import: it only reports what the import removed
// (it changes nothing). See docs/lovable-imports.md.
import { cpSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => (existsSync(join(root, file)) ? readFileSync(join(root, file), "utf8") : "");

// 1. Brand assets (skipped in --check mode, which never writes anything)
const checkOnly = process.argv.includes("--check");
const lockDir = join(root, "brand-lock", "public");
let copied = 0;
for (const name of readdirSync(lockDir)) {
  const same = existsSync(join(root, "public", name)) && readFileSync(join(root, "public", name)).equals(readFileSync(join(lockDir, name)));
  if (checkOnly) { if (!same) { console.warn(`[protect] brand asset differs or is missing in public/: ${name} (the build would restore it)`); } continue; }
  cpSync(join(lockDir, name), join(root, "public", name), { force: true });
  copied += 1;
}
if (!checkOnly) console.log(`[protect] restored ${copied} brand asset(s) into public/`);

// 2. Critical code
const checks = [
  ["src/lib/leads.ts", "sendLeadEmail", "form submissions must email the team (lost when leads.ts is overwritten)"],
  ["src/lib/analytics.ts", "G-HPVJCS6BYR", "Google Analytics measurement ID"],
  ["src/lib/analytics.ts", "trackPageView", "GA4 page_view tracking"],
  ["src/routes/__root.tsx", "trackPageView", "GA4 page_view tracking wired into the root route"],
  ["src/routes/__root.tsx", "favicon-48x48.png", "XWC favicon links in the page head"],
  ["src/routes/__root.tsx", "apple-touch-icon", "XWC app icon link in the page head"],
  ["src/components/site-shell.tsx", 'to="/search"', "Search button in the site header"],
  ["src/routes/insights.index.tsx", "insight-keyword", "Insights search and topic filter"],
  ["src/components/site-shell.tsx", "menuProps(", "hover-open header menus (close on click, Escape, leave)"],
  ["src/lib/seo.ts", "robots", "pageHead must accept { robots } so /search stays noindex"],
  ["src/routes/$.tsx", "resolveCatchAll", "301 redirects for old/unknown URLs (catch-all route)"],
  ["src/lib/slug-redirect.ts", "redirectUnknownSlug", "301 redirect helper for unknown slugs"],
  ["src/routes/insights.$slug.tsx", "redirectUnknownSlug", "unknown /insights/<slug> redirects instead of 404"],
  ["src/routes/case-studies.$slug.tsx", "redirectUnknownSlug", "unknown /case-studies/<slug> redirects instead of 404"],
  ["src/routes/industries.$slug.tsx", "redirectUnknownSlug", "unknown /industries/<slug> redirects instead of 404"],
  ["src/routes/solutions.$slug.tsx", "redirectUnknownSlug", "unknown /solutions/<slug> redirects instead of 404"],
  ["src/routes/research.$slug.tsx", "redirectUnknownSlug", "unknown /research/<slug> redirects instead of 404"],
  ["src/routes/index.tsx", "PortfolioSection", "portfolio video section on the home page"],
  ["src/routes/portfolio.tsx", "VideoObject", "portfolio video page"],
  ["src/components/site-shell.tsx", "Portfolio video", "footer link to the portfolio video"],
  ["src/components/portfolio-video.tsx", "/media/portfolio-video.mp4", "video must use the range-capable route (iPhone playback)"],
  ["src/routes/__root.tsx", "AppearanceProvider", "dark mode wiring in the root route"],
  ["src/components/site-shell.tsx", "AppearanceControl", "dark mode toggle in the header"],
  ["src/styles.css", "@custom-variant dark", "dark mode variant"],
  ["src/styles.css", 'data-appearance="auto"', "dark mode colours (auto) in styles"],
  ["src/routes/index.tsx", "siteIdentityGraph", "site name (WebSite) structured data on the homepage"],
  [".env", "ndxpmohzafhcwhzcrfsq", "site must use its own Supabase project, not the old Lovable Cloud one"],
  ["wrangler.jsonc", "keep_vars", "keeps Cloudflare variables (RESEND_API_KEY) across deploys"],
  ["vite.config.ts", "nitro-keepalive", "Supabase keep-alive plugin"],
];
const failures = checks.filter(([file, needle]) => !read(file).includes(needle));
if (failures.length) {
  console.error("\n[protect] BUILD STOPPED. A recent import removed protected code:");
  for (const [file, needle, why] of failures) console.error(`  - ${file}: missing "${needle}" (${why})`);
  console.error("\nThe live site keeps running the previous deployment. Restore the protected code, then push again.\n");
  process.exit(1);
}
console.log(`[protect] ${checks.length} code checks passed`);
