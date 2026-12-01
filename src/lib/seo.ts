import { SITE_ORIGIN as SITE } from "./site-origin";
const abs = (p: string) => (p.startsWith("http") ? p : `${SITE}${p === "/" ? "/" : p}`);

/** 4th argument: an og:type string (legacy) or { type, robots }. `robots` adds a robots meta tag, e.g. "noindex,follow". */
export function pageHead(title: string, description: string, path: string, typeOrOptions: string | { type?: string; robots?: string } = "website") {
  const options = typeof typeOrOptions === "string" ? { type: typeOrOptions } : typeOrOptions;
  const type = options.type ?? "website";
  return {
    meta: [
      { title: `${title} | Xyncwave` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Xyncwave` },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:url", content: abs(path) },
      { name: "twitter:card", content: "summary_large_image" },
      ...(options.robots ? [{ name: "robots", content: options.robots }] : []),
    ],
    links: [{ rel: "canonical", href: abs(path) }],
  };
}