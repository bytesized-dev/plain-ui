/*
 * node scripts/live-check.ts <address> [<address of the docs> [<address of the icons>]]
 *
 * Asks a site that was just published what a visitor and an agent ask for first (live-site.yml). It waits until the
 * home page is the one in out/, because Cloudflare needs a moment. It imports only node's own modules.
 */
import { existsSync, readFileSync } from "node:fs";

const [site, docs, icons] = process.argv.slice(2);
if (!site) throw new Error("Use: node scripts/live-check.ts <address> [<address of the docs> [<address of the icons>]]");
const MINUTES = 3;

const ask = (path: string, init?: RequestInit) => fetch(site + path, { ...init, cache: "no-store", signal: AbortSignal.timeout(15_000) });
/** The scripts of a page. Their names change with what is in them. */
const scripts = (html: string) => [...new Set(html.match(/static\/chunks\/[\w.~-]+\.js/g))].sort().join();

/** What is wrong, or nothing. */
async function problem() {
  if (scripts(await (await ask("/")).text()) !== scripts(readFileSync("out/index.html", "utf8"))) return "The home page is not the one that was published.";
  for (const path of ["/components", "/screens", "/icons", "/icons/search", "/products", "/pricing", "/docs/installation", "/llms.txt", existsSync("out/signin.html") ? "/signin" : "/notify"]) {
    const { status } = await ask(path);
    if (status !== 200) return `${path} answers ${status}.`;
  }
  for (const [address, path] of [
    [docs, "/docs/installation"],
    [icons, "/icons/search"],
  ]) {
    if (!address) continue;
    const moved = await ask(path, { redirect: "manual" });
    if (moved.headers.get("location") !== `${address}${path}`) return `${path} does not lead to ${address}.`;
    const there = await fetch(`${address}${path}`, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    if (there.status !== 200) return `${address}${path} answers ${there.status}.`;
  }
  // With accounts, the server behind them has to answer: it says "Sign in first." to a stranger.
  if (existsSync("out/signin.html")) {
    const { status } = await ask("/api/account");
    if (status !== 401) return `/api/account answers ${status}, so accounts and buying don't work.`;
  }
  const missing = await ask("/there-is-no-such-page");
  if (missing.status !== 404) return `A page that does not exist answers ${missing.status}.`;
  const item = (await (await ask("/r/button.json")).json()) as { name?: string };
  if (item.name !== "button") return "/r/button.json is not the button.";
  const agent = await ask("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
  });
  if (!(await agent.text()).includes("list_components")) return `/mcp answers ${agent.status} without its tools.`;
}

const until = Date.now() + MINUTES * 60_000;
for (;;) {
  const found = await problem().catch((error: Error) => `It did not answer: ${error.message}`);
  if (!found) {
    console.log(`${site} works.`);
    break;
  }
  console.log(found);
  if (Date.now() > until) {
    console.error(`::error::${site} is published but does not work. ${found} Put the version before it back (docs/CLOUDFLARE.md, "To go back").`);
    process.exitCode = 1;
    break;
  }
  await new Promise((resolve) => setTimeout(resolve, 10_000));
}
