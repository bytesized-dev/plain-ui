import { expect, test, vi } from "vitest";

import { addressScript, otherAddress, partsAt, retiredAddress, retiredScript } from "@/lib/addresses";

const SITE = "https://staging.example.com";
const DOCS = "https://docs.staging.example.com";
const ICONS = "https://icons.staging.example.com";
const PARTS = partsAt(DOCS, ICONS);

/* Where each address should go, or nothing when it stays. */
const CASES: [string, string | undefined][] = [
  [`${SITE}/docs`, `${DOCS}/docs`],
  [`${SITE}/docs/installation?tab=npm#use`, `${DOCS}/docs/installation?tab=npm#use`],
  [`${SITE}/design-system/colour`, `${DOCS}/design-system/colour`],
  [`${SITE}/docs/installation.md`, `${DOCS}/docs/installation.md`],
  [`${SITE}/docs/installation.txt`, undefined],
  [`${SITE}/docsearch`, undefined],
  [`${SITE}/`, undefined],
  [`${SITE}/components`, undefined],
  [`${DOCS}/`, `${DOCS}/docs`],
  [`${DOCS}/docs/theming`, undefined],
  [`${DOCS}/components/button`, `${SITE}/components/button`],
  [`${DOCS}/signin?done`, `${SITE}/signin?done`],
  [`${DOCS}/view/wave-auth-screen`, undefined],
  [`${DOCS}/api/library`, undefined],
  [`${DOCS}/mcp`, undefined],
  [`${DOCS}/llms.txt`, undefined],
  ["http://localhost:3000/docs", undefined],
  [`${SITE}/icons`, `${ICONS}/icons`],
  [`${SITE}/icons/heart?style=duotone`, `${ICONS}/icons/heart?style=duotone`],
  [`${SITE}/icons#icons-arrows`, `${ICONS}/icons#icons-arrows`],
  [`${SITE}/icons/heart.md`, `${ICONS}/icons/heart.md`],
  [`${SITE}/icons/heart.txt`, undefined],
  [`${SITE}/iconsets`, undefined],
  [`${SITE}/r/icon-heart.json`, undefined],
  [`${ICONS}/`, `${ICONS}/icons`],
  [`${ICONS}/icons/heart`, undefined],
  [`${ICONS}/pricing`, `${SITE}/pricing`],
  [`${ICONS}/docs/theming`, `${DOCS}/docs/theming`],
  [`${DOCS}/icons`, `${ICONS}/icons`],
  [`${ICONS}/api/icons/arrows`, undefined],
  [`${ICONS}/r/icon-heart.json`, undefined],
];

test("each page belongs to one of the two addresses", () => {
  for (const [from, to] of CASES) expect(otherAddress(new URL(from), SITE, PARTS), from).toBe(to);
});

test("without an address of their own nothing moves", () => {
  for (const [from] of CASES) expect(otherAddress(new URL(from), SITE, partsAt("", ""))).toBeUndefined();
  expect(addressScript(SITE, [])).toBe("");
});

test("the script of <head> moves the same pages", () => {
  for (const [from, to] of CASES) {
    const replace = vi.fn();
    const { hostname, pathname, search, hash, protocol } = new URL(from);
    new Function("location", "document", "localStorage", addressScript(SITE, PARTS))({ hostname, pathname, search, hash, protocol, replace }, { cookie: "" }, { getItem: () => null, setItem: () => {}, removeItem: () => {} });
    expect(replace.mock.calls[0]?.[0], from).toBe(to);
  }
});

/* A browser with one jar of cookies for both addresses: what has a Domain is seen on both. */
function visit(address: string, jar: Map<string, string>, hostOnly: Map<string, string>, storage: Map<string, string>) {
  const { hostname, pathname, search, hash, protocol } = new URL(address);
  const document = {
    get cookie() {
      return [...hostOnly, ...jar].map((pair) => pair.join("=")).join("; ");
    },
    set cookie(line: string) {
      const [pair, ...rest] = line.split("; ");
      const at = pair.indexOf("=");
      const into = rest.some((part) => part.startsWith("Domain=")) ? jar : hostOnly;
      if (rest.includes("Max-Age=0")) into.delete(pair.slice(0, at));
      else into.set(pair.slice(0, at), pair.slice(at + 1));
    },
  };
  new Function("location", "document", "localStorage", addressScript(SITE, PARTS))({ hostname, pathname, search, hash, protocol, replace: vi.fn() }, document, { getItem: (k: string) => storage.get(k) ?? null, setItem: (k: string, v: string) => storage.set(k, v), removeItem: (k: string) => storage.delete(k) });
}

test("who is signed in and the look go from the site to the docs, and signing out too", () => {
  const jar = new Map<string, string>();
  const site = { cookies: new Map([["plain_account", "pro"]]), storage: new Map([["plain-look", '{"mode":"light"}']]) };
  const docs = { cookies: new Map<string, string>(), storage: new Map<string, string>() };
  visit(`${SITE}/`, jar, site.cookies, site.storage);
  visit(`${DOCS}/docs`, jar, docs.cookies, docs.storage);
  expect(docs.cookies.get("plain_account")).toBe("pro");
  expect(docs.storage.get("plain-look")).toBe('{"mode":"light"}');

  site.cookies.delete("plain_account");
  visit(`${SITE}/`, jar, site.cookies, site.storage);
  visit(`${DOCS}/docs`, jar, docs.cookies, docs.storage);
  expect(docs.cookies.has("plain_account")).toBe(false);
});

test("the Worker redirects a visit and leaves what a page asks for behind the scenes", async () => {
  vi.stubEnv("NEXT_PUBLIC_DOCS_URL", DOCS);
  vi.stubEnv("NEXT_PUBLIC_ICONS_URL", ICONS);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", SITE);
  vi.resetModules();
  const { default: worker } = await import("../cloudflare-worker");
  const env = { ASSETS: { fetch: async () => new Response("the page") } };
  const ask = (headers: HeadersInit) => worker.fetch(new Request(`${SITE}/docs`, { headers }), env);
  for (const headers of [{}, { "Sec-Fetch-Dest": "document" }] as HeadersInit[]) {
    const answer = await ask(headers);
    expect([answer.status, answer.headers.get("Location")]).toEqual([308, `${DOCS}/docs`]);
  }
  expect((await ask({ "Sec-Fetch-Dest": "empty" })).status).toBe(200);
  for (const path of ["/icons", "/icons/heart"]) {
    const answer = await worker.fetch(new Request(`${SITE}${path}`), env);
    expect([answer.status, answer.headers.get("Location")]).toEqual([308, `${ICONS}${path}`]);
  }
  vi.unstubAllEnvs();
});

test("text that is read elsewhere names each page at its own address", async () => {
  vi.stubEnv("NEXT_PUBLIC_DOCS_URL", DOCS);
  vi.stubEnv("NEXT_PUBLIC_ICONS_URL", ICONS);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", SITE);
  vi.resetModules();
  const { docMarkdown, findDoc } = await import("@/lib/docs-markdown");
  const { llmsText } = await import("@/lib/agent");
  const { iconMarkdown } = await import("@/lib/icon-markdown");
  expect(iconMarkdown("heart")).toContain(`${ICONS}/icons/heart`);
  expect(llmsText()).not.toContain(`${SITE}/icons`);
  for (const text of [docMarkdown("/docs/installation")!, docMarkdown("/docs/pro")!, llmsText()]) {
    expect(text).not.toContain(`${SITE}/docs`);
    expect(text).not.toContain(`${SITE}/design-system`);
    expect(text).not.toContain(`${DOCS}/components`);
  }
  expect(findDoc(`${DOCS}/docs/installation.md`)?.href).toBe("/docs/installation");
  vi.unstubAllEnvs();
});

test("the picture of who is signed in goes along, and goes away with them", () => {
  const jar = new Map<string, string>();
  const face = { letters: "MS", picture: "https://example.com/a.png" };
  const site = { cookies: new Map([["plain_account", "free"]]), storage: new Map([["plain-face", JSON.stringify({ ...face, image: "data:image/png;base64,AA==", at: 1 })]]) };
  const docs = { cookies: new Map<string, string>(), storage: new Map<string, string>() };
  visit(`${SITE}/`, jar, site.cookies, site.storage);
  visit(`${DOCS}/docs`, jar, docs.cookies, docs.storage);
  expect(JSON.parse(docs.storage.get("plain-face")!)).toEqual(face);

  site.cookies.delete("plain_account");
  visit(`${SITE}/`, jar, site.cookies, site.storage);
  visit(`${DOCS}/docs`, jar, docs.cookies, docs.storage);
  expect(docs.storage.has("plain-face")).toBe(false);
});

test("the old names of the docs and the icons lead to the site", () => {
  const to = (from: string, parts = partsAt("", "")) => retiredAddress(new URL(from), SITE, parts);
  expect(to(`${DOCS}/`)).toBe(`${SITE}/docs`);
  expect(to(`${ICONS}/`)).toBe(`${SITE}/icons`);
  expect(to(`${ICONS}/icons/heart?style=duotone`)).toBe(`${SITE}/icons/heart?style=duotone`);
  expect(to(`${DOCS}/docs/theming.md`)).toBe(`${SITE}/docs/theming.md`);
  expect(to(`${DOCS}/mcp`)).toBeUndefined();
  expect(to(`${ICONS}/r/icon-heart.json`)).toBeUndefined();
  expect(to(`${SITE}/docs`)).toBeUndefined();
  expect(to(`${DOCS}/`, PARTS)).toBeUndefined();
});

test("a page that is a file leaves the old names by itself, as the Worker does", () => {
  const to = (from: string, parts = partsAt("", "")) => {
    const replace = vi.fn();
    const { hostname, pathname, search, hash } = new URL(from);
    new Function("location", retiredScript(SITE, parts))({ hostname, pathname, search, hash, replace });
    return replace.mock.calls[0]?.[0];
  };
  for (const from of [`${DOCS}/`, `${ICONS}/`, `${DOCS}/docs/theming?tab=npm#use`, `${ICONS}/icons/heart?style=duotone`, `${DOCS}/view/wave-auth-screen`, `${SITE}/docs`, `${SITE}/`, "http://localhost:3000/docs"]) expect(to(from), from).toBe(retiredAddress(new URL(from), SITE, partsAt("", "")));
  expect(to(`${DOCS}/docs`, PARTS)).toBeUndefined();
  expect(retiredScript("http://localhost:3000", [])).toBe("");
});
