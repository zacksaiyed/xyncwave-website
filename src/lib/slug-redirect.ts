import { redirect } from "@tanstack/react-router";
import { articles, industries, solutions } from "./content";
import { caseStudies } from "./case-studies";
import { batchArticles } from "./insights-batch";
import { researchPapers } from "./research";
import { products } from "./products";
import { campaignSlugs } from "./campaigns";
import { erpnextDocPaths } from "./erpnext-docs";

/**
 * Unknown slugs under a real section (for example /insights/aG93LXRvLW or /case-studies/ZW5naW5lZX, which Google and
 * analytics report as 404) are redirected permanently (301) instead of showing a dead end:
 *  1. to the real page when the slug is the same word in another case, or a base64 form / unique prefix of a real slug;
 *  2. otherwise to the section index.
 * Protected by scripts/protect.mjs.
 */
export type RedirectSection = "/case-studies" | "/insights" | "/industries" | "/solutions" | "/research" | "/products" | "/lp";

/** Decodes a base64 / base64url slug. Returns null unless the result is a plain slug-like string. */
function decodeBase64Slug(slug: string): string | null {
  if (slug.length < 4 || !/^[A-Za-z0-9_-]+$/.test(slug) || slug.length % 4 === 1) return null;
  try {
    const padded = slug.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(slug.length / 4) * 4, "=");
    const text = atob(padded).toLowerCase();
    return /^[a-z0-9][a-z0-9-]{2,}$/.test(text) ? text : null;
  } catch {
    return null;
  }
}

function knownSlugs(section: RedirectSection): string[] {
  const fromPaths = (paths: readonly string[]) => paths.filter((path) => path.startsWith(`${section}/`)).map((path) => path.slice(section.length + 1)).filter((rest) => rest && !rest.includes("/"));
  const bySection: Record<RedirectSection, string[]> = {
    "/case-studies": [...caseStudies.map((item) => item.slug), "track-trace", "engineering-capacity"],
    "/insights": [...articles.map((item) => item.slug), ...batchArticles.map((item) => item.slug), ...fromPaths(erpnextDocPaths), "erpnext-frappe-upgrade-safe-customization", "erpnext-implementation-cost-tco-guide", "erpnext-zatca-phase-2-integration-readiness", "tally-to-erpnext-migration-uae"],
    "/industries": industries.map((item) => item.slug),
    "/solutions": [...solutions.map((item) => item.slug), "erpnext-implementation"],
    "/research": researchPapers.map((item) => item.slug),
    "/products": [...products.map((item) => item.slug), "tripops"],
    "/lp": [...campaignSlugs],
  };
  return [...new Set(bySection[section])];
}

/** The permanent redirect target for an unknown slug under a section. Exported for tests. */
export function resolveUnknownSlug(section: RedirectSection, rawSlug: string): string {
  const fallback = section === "/lp" ? "/" : section;
  let slug = rawSlug;
  try { slug = decodeURIComponent(rawSlug); } catch { /* keep the raw slug */ }
  slug = slug.trim().toLowerCase();
  const known = knownSlugs(section);

  const exact = known.find((item) => item === slug);
  if (exact) return `${section}/${exact}`;

  const decoded = decodeBase64Slug(rawSlug);
  const candidates = [slug, decoded].filter((value): value is string => !!value && value.length >= 4);
  for (const candidate of candidates) {
    const matches = known.filter((item) => item.startsWith(candidate));
    if (matches.length === 1) return `${section}/${matches[0]}`;
  }
  return fallback;
}

export function redirectUnknownSlug(section: RedirectSection, slug: string): never {
  throw redirect({ href: resolveUnknownSlug(section, slug), statusCode: 301 });
}
