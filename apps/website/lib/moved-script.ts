import { PARTS, retiredScript } from "./addresses";
import { SITE_URL } from "./site";

/**
 * For <head> alone. The Worker of the test site still answers at its first address, plain-site.<account>.workers.dev,
 * and nobody can sign in there. A page that is opened there goes to the same page at SITE_URL, before anything shows.
 * Only pages do this. Install files, /mcp and /api have no script, so what already points there keeps working.
 */
export const movedScript = (to: string) => (/\.workers\.dev$|^localhost$/.test(new URL(to).hostname) ? "" : `if(/^plain-site\\.[^.]+\\.workers\\.dev$/.test(location.hostname))location.replace("${to}"+location.pathname+location.search+location.hash);`);
export const MOVED_SCRIPT = movedScript(SITE_URL) + retiredScript(SITE_URL, PARTS);
