import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

// Catch-all for paths no page matches. Old or alternative addresses and unknown pages inside a real section are
// redirected permanently (301) to the right place; anything else is a genuine 404. Protected by scripts/protect.mjs.
const ALIASES: Record<string, string> = {
  "/home": "/", "/index": "/", "/index.html": "/", "/home.html": "/",
  "/blog": "/insights", "/blogs": "/insights", "/articles": "/insights", "/news": "/insights", "/resources": "/insights", "/knowledge": "/insights",
  "/service": "/solutions", "/services": "/solutions", "/capabilities": "/solutions", "/what-we-do": "/solutions",
  "/case-study": "/case-studies", "/casestudies": "/case-studies", "/work": "/case-studies", "/portfolio": "/case-studies", "/projects": "/case-studies", "/customers": "/case-studies",
  "/industry": "/industries", "/sectors": "/industries",
  "/product": "/products",
  "/whitepapers": "/research", "/white-papers": "/research", "/whitepaper": "/research", "/white-paper": "/research", "/reports": "/research",
  "/contact-us": "/contact", "/contactus": "/contact", "/get-in-touch": "/contact", "/enquiry": "/contact", "/enquiries": "/contact",
  "/about-us": "/about", "/aboutus": "/about", "/company": "/about", "/team": "/about",
  "/privacy-policy": "/privacy", "/terms-of-service": "/terms", "/terms-and-conditions": "/terms",
  "/partnership": "/technology-partnership", "/partners": "/technology-partnership",
};

// First path segment -> where an unknown page under it should go.
const SECTIONS: Record<string, string> = {
  "case-studies": "/case-studies",
  insights: "/insights",
  industries: "/industries",
  solutions: "/solutions",
  research: "/research",
  products: "/products",
  lp: "/",
  "thank-you": "/",
  gcc: "/gcc/erpnext-implementation",
  de: "/de/erpnext-implementierung",
  ar: "/ar/erpnext-implementation",
};

export function resolveCatchAll(rawPath: string): string | null {
  let path = rawPath;
  try { path = decodeURIComponent(rawPath); } catch { /* keep the raw path */ }
  path = ("/" + path.replace(/^\/+/, "")).replace(/\/+$/, "").toLowerCase() || "/";
  if (ALIASES[path]) return ALIASES[path] ?? null;
  const first = path.split("/")[1] ?? "";
  return SECTIONS[first] ?? null;
}

export const Route = createFileRoute("/$")({
  loader: ({ params }) => {
    const target = resolveCatchAll(params._splat ?? "");
    if (target) throw redirect({ href: target, statusCode: 301 });
    throw notFound();
  },
});
