/* What scripts/cloudflare.ts writes for the server Cloudflare doesn't have. */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { expect, test } from "vitest";

import { FORWARDED, forwardedPath, JOIN_LIST, LEAVE_LIST } from "@/lib/accounts";
import { POST } from "@/app/mcp/route.server";
import { ICONS, ICON_CATEGORIES } from "@/lib/icons";
import nextConfig from "@/next.config";
import { PAGES } from "@/lib/pack-pages";
import { answerFromPack, packOf } from "@/lib/packs";
import { answerPart } from "@/lib/ranges";
import { headers, packPages, redirectLines, shareParts, worker } from "@/scripts/cloudflare";

test("a choice in a redirect is one line each, and a rest of a path is a splat", () => {
  expect(
    redirectLines([
      { source: "/old/:name(a|b)", destination: "/new#x", permanent: true },
      { source: "/sets/:set(x|y)", destination: "/screens/:set", permanent: true },
      { source: "/apps/:path*", destination: "/products", permanent: false },
    ]),
  ).toEqual(["/old/a /new#x 308", "/old/b /new#x 308", "/sets/x /screens/x 308", "/sets/y /screens/y 308", "/apps/* /products 307"]);
});

test("a redirect Cloudflare can't say stops the build", () => {
  expect(() => redirectLines([{ source: "/a/:name", destination: "/b/:name", permanent: true }])).toThrow("/a/:name");
});

test("every redirect of the site can be said", async () => {
  expect(redirectLines(await nextConfig.redirects!()).length).toBeGreaterThan(0);
});

test("a part that every page of a kind has is kept once, and one that differs stays", () => {
  const out = mkdtempSync(join(tmpdir(), "plain-parts-"));
  for (let page = 0; page < 20; page++) {
    const folder = join(out, "products", "app", `page-${page}`);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, "__next._index.txt"), "the frame");
    writeFileSync(join(folder, "__next.!KGRvY3Mp.txt"), page === 7 ? "another sidebar" : "the sidebar");
    writeFileSync(join(folder, "__next._tree.txt"), "the same by chance");
    writeFileSync(join(folder, "__next.!KGRvY3Mp.products.$d$product.$d$piece.__PAGE__.txt"), "the same by chance");
  }
  mkdirSync(join(out, "docs", "faq"), { recursive: true });
  writeFileSync(join(out, "docs", "faq", "__next._index.txt"), "few pages");
  const rules = shareParts(out);
  expect(rules).toHaveLength(1);
  const [, kept] = /^\/products\/:p0\/:p1\/__next\._index\.txt \/(parts\/\w+\.txt) 200$/.exec(rules[0])!;
  expect(readFileSync(join(out, kept), "utf8")).toBe("the frame");
  expect(readdirSync(join(out, "products", "app", "page-7"))).toHaveLength(3);
  expect(existsSync(join(out, "docs", "faq", "__next._index.txt"))).toBe(true);
});

test("the files of an icon, of a part of a product and of a gradient are answered from a pack as they were", async () => {
  const out = mkdtempSync(join(tmpdir(), "plain-packs-"));
  const files: Record<string, [string, string]> = {
    "icons/bell.html": ["/icons/bell", "text/html; charset=utf-8"],
    "icons/bell.txt": ["/icons/bell.txt", "text/plain; charset=utf-8"],
    "icons/bell.md": ["/icons/bell.md", "text/markdown; charset=utf-8"],
    "icons/bell/__next.!KGRvY3Mp.icons.$d$name.__PAGE__.txt": ["/icons/bell/__next.!KGRvY3Mp.icons.$d$name.__PAGE__.txt", "text/plain; charset=utf-8"],
    "icons/bell/opengraph-image-1a2b3c": ["/icons/bell/opengraph-image-1a2b3c", "image/png"],
    "products/ai-assistant-app/chat-screen.html": ["/products/ai-assistant-app/chat-screen", "text/html; charset=utf-8"],
    "products/ai-assistant-app/chat-screen/__next._tree.txt": ["/products/ai-assistant-app/chat-screen/__next._tree.txt", "text/plain; charset=utf-8"],
    "icon-sounds/abacus.mp3": ["/icon-sounds/abacus.mp3", "audio/mpeg"],
    "r/icon-bell.json": ["/r/icon-bell.json", "application/json"],
    "api/items/icon/bell": ["/api/items/icon/bell", "application/json"],
    "gradients/abyss.html": ["/gradients/abyss", "text/html; charset=utf-8"],
    "gradients/abyss/__next._tree.txt": ["/gradients/abyss/__next._tree.txt", "text/plain; charset=utf-8"],
    "api/items/gradient/abyss": ["/api/items/gradient/abyss", "application/json"],
    "thumbs/gradient-abyss-dark.avif": ["/thumbs/gradient-abyss-dark.avif", "image/avif"],
  };
  mkdirSync(join(out, "icons", "bell"), { recursive: true });
  mkdirSync(join(out, "icon-sounds"));
  mkdirSync(join(out, "r"));
  mkdirSync(join(out, "api", "items", "icon"), { recursive: true });
  mkdirSync(join(out, "api", "items", "gradient"));
  mkdirSync(join(out, "gradients", "abyss"), { recursive: true });
  mkdirSync(join(out, "thumbs"));
  mkdirSync(join(out, "products", "ai-assistant-app", "chat-screen"), { recursive: true });
  for (const file of [...Object.keys(files), "products/ai-assistant-app.html", "products/ai-assistant-app/__next._tree.txt", "r/icon.json", "r/icons.json", "thumbs/button-dark.avif"]) writeFileSync(join(out, file), `what is in ${file}`);
  await packPages(out, [{ key: "X-Frame-Options", value: "DENY" }]);
  expect(readdirSync(join(out, "r")).sort()).toEqual(["icon.json", "icons.json"]);
  /* The page of a whole product stays a file. */
  expect(existsSync(join(out, "products", "ai-assistant-app.html"))).toBe(true);
  expect(existsSync(join(out, "products", "ai-assistant-app", "__next._tree.txt"))).toBe(true);

  const assets = async (path: string) => (existsSync(join(out, path)) ? new Response(readFileSync(join(out, path))) : new Response(null, { status: 404 }));
  const ask = (path: string, init?: RequestInit) => answerFromPack(new Request(`https://plain.test${path}`, init), assets);
  for (const [file, [path, type]] of Object.entries(files)) {
    const answer = (await ask(path))!;
    expect(await answer.text(), path).toBe(`what is in ${file}`);
    expect(answer.headers.get("Content-Type"), path).toBe(type);
    expect(answer.headers.get("X-Frame-Options"), path).toBe("DENY");
    const packed = (await ask(path, { headers: { "Accept-Encoding": "gzip, br" } }))!;
    expect(packed.headers.get("Content-Encoding"), path).toBe(["image/png", "image/avif", "audio/mpeg"].includes(type) ? null : "gzip");
    const again = (await ask(path, { headers: { "If-None-Match": `W/${answer.headers.get("ETag")}` } }))!;
    expect(again.status, path).toBe(304);
  }
  expect((await ask("/icons/bell.md"))!.headers.get("Link")).toMatch(/\/icons\/bell>; rel="canonical"$/);
  expect((await ask("/icons/bell/?style=solid"))!.headers.get("Location")).toBe("/icons/bell?style=solid");
  expect((await ask("/icons/bell", { method: "POST" }))!.status).toBe(405);
  for (const none of ["/icons/nope", "/icons/bell/nope", "/icons/", "/products/ai-assistant-app", "/products/ai-assistant-app/nope", "/products/ai-assistant-app/__next._tree.txt", "/r/icon-nope.json", "/r/icons.json", "/gradients/nope", "/thumbs/button-dark.avif"]) expect(await ask(none), none).toBeUndefined();
});

test("an icon alone in the registry is in a pack, and what all of them share is not", () => {
  for (const other of ["/r/icon-bell.json", "/api/items/icon/bell"]) expect(packOf(other)).toBe(packOf("/icons/bell"));
  for (const shared of ["/icons", "/r/icon.json", "/r/icons.json", "/r/bell.json"]) expect(packOf(shared)).toBeUndefined();
});

/* The products whose parts are in packs. */
const PACKED = [...new Set(PAGES.filter((page) => page.startsWith("/products/")).map((page) => page.split("/").slice(0, 3).join("/")))];
const AHEAD = ["/docs", "/docs/*", "/design-system", "/design-system/*", "/icons", "/gradients", ...PACKED].map((page) => `!${page}/__next.*`);

test("what a page loads ahead costs none of the free requests of the day, unless it is in a pack", () => {
  const rules: string[] = JSON.parse(readFileSync("wrangler.jsonc", "utf8").replace(/^\s*\/\/.*$/gm, "")).assets.run_worker_first;
  const says = (rule: string, path: string) => new RegExp(`^${rule.split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*")}$`).test(path);
  /* As Cloudflare reads them: a rule with ! wins. */
  const runs = (path: string) => rules.some((rule) => !rule.startsWith("!") && says(rule, path)) && !rules.some((rule) => rule.startsWith("!") && says(rule.slice(1), path));
  const file = "__next.!KGFwcCk.$d$name.__PAGE__.txt";
  for (const page of ["/docs", "/docs/mcp", "/design-system", "/design-system/colors", "/icons", "/gradients", ...PACKED]) expect(runs(`${page}/${file}`), page).toBe(false);
  for (const page of PAGES) for (const path of [page, `${page}/${file}`]) expect(runs(path), path).toBe(true);
  for (const page of ["/", "/docs", "/docs/mcp", "/icons", "/mcp"]) expect(runs(page), page).toBe(true);
  expect(rules.length).toBeLessThanOrEqual(100);
});

test("Cloudflare runs the Worker for the MCP server, the pages in packs, the videos, the docs, the icons and what is passed on, and for nothing else", () => {
  const settings = JSON.parse(readFileSync("wrangler.jsonc", "utf8").replace(/^\s*\/\/.*$/gm, ""));
  expect(settings.assets.run_worker_first).toEqual(["/mcp", "/", "/docs", "/docs/*", "/docs.md", "/design-system", "/design-system/*", "/design-system.md", "/icons", "/icons.md", "/icons/*", "/icon-sounds/*", "/gradients/*", "/thumbs/gradient-*", "/api/items/gradient/*", "/products/*/*", "/r/icon-*", "/api/items/icon/*", "/home/*.mp4", "/pro/*.mp4", "!/pro/*-loop-small.mp4", "!/pro/*-loop-phone.mp4", ...FORWARDED, JOIN_LIST, LEAVE_LIST, ...AHEAD]);
  /* Every folder with a video has its line. The films on the cards are loaded whole, so they need no code. */
  for (const { name, parentPath } of readdirSync("public", { recursive: true, withFileTypes: true })) if (name.endsWith(".mp4")) expect(["public/home", "public/pro"]).toContain(parentPath);
});

test("a video is sent in the parts a browser asks for", async () => {
  const assets = async () => new Response("0123456789", { headers: { "Content-Type": "video/mp4", ETag: '"now"' } });
  const ask = (headers: HeadersInit, method = "GET") => answerPart(new Request("https://plain.test/home/film.mp4", { method, headers }), assets);
  for (const [range, part, says] of [
    ["bytes=0-1", "01", "bytes 0-1/10"],
    ["bytes=4-", "456789", "bytes 4-9/10"],
    ["bytes=8-99", "89", "bytes 8-9/10"],
    ["bytes=-3", "789", "bytes 7-9/10"],
    ["bytes=-99", "0123456789", "bytes 0-9/10"],
  ]) {
    const answer = await ask({ Range: range });
    expect(answer.status, range).toBe(206);
    expect(answer.headers.get("Content-Range"), range).toBe(says);
    expect(answer.headers.get("Content-Type"), range).toBe("video/mp4");
    expect(await answer.text(), range).toBe(part);
  }
  for (const range of ["bytes=10-", "bytes=-0"]) {
    const answer = await ask({ Range: range });
    expect(answer.status, range).toBe(416);
    expect(answer.headers.get("Content-Range"), range).toBe("bytes */10");
  }
  /* What is not one part of the file is answered with all of it. */
  for (const headers of [{}, { Range: "bytes=5-2" }, { Range: "bytes=0-1,4-5" }, { Range: "bytes=-" }, { Range: "lines=1-2" }, { Range: "bytes=0-1", "If-Range": '"old"' }] as HeadersInit[]) {
    const answer = await ask(headers);
    expect(answer.status).toBe(200);
    expect(await answer.text()).toBe("0123456789");
  }
  expect((await ask({ Range: "bytes=0-1", "If-Range": '"now"' })).status).toBe(206);
  expect((await ask({ Range: "bytes=0-1" }, "HEAD")).status).toBe(200);
});

test("the account server gets its own addresses, and the site keeps the rest", () => {
  expect(forwardedPath("/api/account/saved/blocks/board")).toBe("/api/account/saved/blocks/board");
  expect(forwardedPath("/pro/r/some-app.json")).toBe("/r/some-app.json");
  expect(forwardedPath("/api/send-icons")).toBe("/api/send-icons");
  expect(forwardedPath("/api/pro-icons")).toBe("/api/pro-icons");
  for (const ours of ["/api/library", "/api/markdown/button", "/pro", "/pro/picture.avif", "/api/accounts"]) expect(forwardedPath(ours)).toBeUndefined();
});

test("a browser keeps every folder of pictures for a day, on both hosts", async () => {
  const folders = readdirSync("public", { withFileTypes: true }).filter((entry) => entry.isDirectory() && readdirSync(join("public", entry.name)).some((name) => /\.(avif|webp|jpg|png)$/.test(name)));
  const rule = (await nextConfig.headers!()).find(({ headers }) => headers.some(({ key }) => key === "Cache-Control"))!;
  const kept = new RegExp(`^${rule.source.replace(/:\w+\(/g, "(")}$`);
  const cloudflare = headers([], []);
  expect(folders.map(({ name }) => name)).toContain("thumbs");
  for (const { name } of folders) {
    expect(`/${name}/some-page-dark.avif`).toMatch(kept);
    expect(cloudflare).toContain(`/${name}/*\n  Cache-Control: ${rule.headers[0].value}`);
  }
});

test("the Worker starts without the code of the icons, and of Pro knows only the names of its icons and components, and answers the same", async () => {
  const to = mkdtempSync(join(tmpdir(), "plain-worker-"));
  const inside = await worker(to);
  expect(existsSync(join(to, "components/icons/sounds"))).toBe(false);
  expect(inside.filter((file) => /^(components\/icons\/(?!icon)|components\/docs\/icon-drawings|content\/pro\/(?!icons\.json))/.test(file))).toEqual([]);

  const built = (await import(/* @vite-ignore */ pathToFileURL(join(to, "worker.js")).href)).default;
  const ask = (name: string) =>
    new Request("https://plain.test/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_icon", arguments: { name } } }),
    });
  for (const { id } of ICON_CATEGORIES) {
    const name = ICONS.find((icon) => icon.category === id)?.name;
    if (!name) continue;
    const answer = await (await built.fetch(ask(name), {})).text();
    expect(answer, name).toContain("<svg");
    expect(answer, name).toBe(await (await POST(ask(name))).text());
  }

  /* The live site has the list of emails and no accounts, and staging the other way round. */
  const says = (word: string) => ({ fetch: async (request: Request) => new Response(`${word} ${request.method} ${new URL(request.url).pathname}`) });
  const joining = () => new Request("https://plain.test/api/join", { method: "POST", body: "{}" });
  const list = { EMAILS: {}, TRIES: { limit: async () => ({ success: false }) } };
  expect((await built.fetch(joining(), list)).status).toBe(403);
  expect((await built.fetch(joining(), { ACCOUNTS: says("accounts") })).status).toBe(404);
  expect(await (await built.fetch(new Request("https://plain.test/api/account"), { ACCOUNTS: says("accounts") })).text()).toBe("accounts GET /api/account");
  expect((await built.fetch(new Request("https://plain.test/api/buy", { method: "POST" }), list)).status).toBe(404);

  /* The home page of someone who is signed in is the library, but for a visitor, the landing page asked for, and what a page asks for by itself. */
  const home = (address: string, more: Record<string, string> = {}) => built.fetch(new Request(`https://plain.test${address}`, { headers: { Cookie: "a=b; plain_account=pro", ...more } }), { ASSETS: says("file") });
  const led: Response = await home("/?ref=a");
  expect([led.status, led.headers.get("Location"), led.headers.get("Cache-Control")]).toEqual([302, "/library?ref=a", "no-store"]);
  for (const answer of [home("/", { Cookie: "a=b" }), home("/?landing"), home("/", { "Sec-Fetch-Dest": "empty" }), home("/pricing")]) expect((await answer).status).toBe(200);

  /* The list of pages is finished too, so the last one is still found in its pack. */
  const asked: string[] = [];
  const ASSETS = { fetch: async (request: Request) => (asked.push(new URL(request.url).pathname), new Response(null, { status: 404 })) };
  await expect(built.fetch(new Request(`https://plain.test${PAGES.at(-1)}`), { ASSETS })).rejects.toThrow("404");
  expect(asked).toEqual([packOf(PAGES.at(-1)!)]);
}, 60_000);

test("each list the site asks for is written as a file, with its type", () => {
  const script = readFileSync("scripts/cloudflare.ts", "utf8");
  for (const name of ["library", "icon-shapes", "docs-search", "cards", "icons", "source"]) {
    expect(existsSync(`app/api/${name}`), name).toBe(true);
    expect(script, name).toMatch(new RegExp(`write\\(["\`]api/${name}["/]`));
    expect(headers([], []), name).toContain(`/api/${name}`);
  }
});

test("the id of the database of emails is not in the repository", () => {
  const settings = readFileSync("wrangler.jsonc", "utf8");
  expect(settings.match(/"database_id": "[^"]*"/g)).toEqual(Array(2).fill('"database_id": "EMAILS_DATABASE_ID"'));
});

/* ON_SALE turns on accounts and buying on the live site: the build, the publish and wrangler.jsonc have to agree. */
test("the live site on sale differs from the live site only in passing accounts on", () => {
  const { env } = JSON.parse(readFileSync("wrangler.jsonc", "utf8").replace(/^\s*\/\/.*$/gm, ""));
  const { services, ...rest } = env["live-sale"];
  const { services: none, ...live } = env.live;
  expect(rest).toEqual(live);
  expect(none).toEqual([]);
  expect(services).toEqual([{ binding: "ACCOUNTS", service: "plain-pro-live" }]);
});

test("the workflows read ON_SALE as lib/pricing.ts writes it", () => {
  expect(readFileSync("lib/pricing.ts", "utf8")).toMatch(/^export const ON_SALE = (true|false);$/m);
  const files = ["build-site", "live-site", "browser-tests"].map((name) => `../../.github/workflows/${name}.yml`);
  for (const file of files) expect(readFileSync(file, "utf8")).toContain("grep -q '^export const ON_SALE = true;' lib/pricing.ts");
});
