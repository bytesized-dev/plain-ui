import { readFileSync } from "node:fs";
import { chromium, firefox, webkit } from "@playwright/test";

const rules = JSON.parse(readFileSync("wrangler.jsonc", "utf8").replace(/^\s*\/\/.*$/gm, "")).assets.run_worker_first.map((rule) => ({ no: rule.startsWith("!"), path: rule.replace(/^!/, "") })).map(({ no, path }) => ({ no, test: new RegExp(`^${path.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*")}$`) }));
const runs = (path) => rules.some((r) => !r.no && r.test.test(path)) && !rules.some((r) => r.no && r.test.test(path));
const rest = (page) => page.waitForTimeout(4000);
const scroll = async (page) => { for (let i = 0; i < 6; i++) { await page.mouse.move(500, 300 + i * 30); await page.mouse.wheel(0, 700); await page.waitForTimeout(500); } };
const VISITS = {
  home: async (page, site) => { await page.goto(site); await scroll(page); await rest(page); },
  "home, components, one component, icons, pricing, docs": async (page, site) => {
    for (const path of ["/", "/components", "/components/button", "/icons", "/pricing", "/docs"]) { await page.goto(site + path); await scroll(page); await rest(page); }
  },
};
for (const site of ["https://staging.plainui.dev"])
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch();
    for (const [name, visit] of Object.entries(VISITS)) {
      const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
      const own = [];
      page.on("response", (r) => { if (r.url().startsWith(site)) own.push({ status: r.status(), url: new URL(r.url()), to: r.headers().location, cached: r.fromServiceWorker() }); });
      await visit(page, site);
      const code = own.filter(({ url }) => runs(url.pathname));
      const groups = {};
      for (const { url } of code) { const key = url.pathname.split("/").slice(0, 2).join("/") + (url.pathname.includes("__next") ? " ahead" : ""); groups[key] = (groups[key] ?? 0) + 1; }
      console.log(JSON.stringify({ site, engine: engine.name(), name, requests: own.length, redirects: own.filter((r) => r.status >= 300 && r.status < 400 && r.status !== 304).map((r) => `${r.status} ${r.url.pathname} -> ${r.to}`).slice(0, 5), worker: code.length, groups }));
      await page.context().close();
    }
    await browser.close();
  }
