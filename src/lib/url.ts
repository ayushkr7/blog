/**
 * Prefixes a root-relative path with `base` from astro.config.mjs. The site is served from the domain root
 * (krayush.com), so today this returns the path unchanged. Keep writing internal links through withBase() so the
 * site still works if it is ever served from a sub-path (e.g. base: '/blog' → withBase('/about/') = '/blog/about/').
 */
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const withBase = (path: string) => `${base}${path}`;
