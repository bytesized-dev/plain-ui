/*
 * The skill "Test like a real user" opens two small pages with its script: one with every
 * mistake, one without. The script starts a Chromium of its own, so one project is enough.
 */
import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { promisify } from "node:util";

import { expect, test } from "@playwright/test";

const run = promisify(execFile);
const skill = join(process.cwd(), "skills/test-like-a-user");
const script = join(skill, "scripts/walk.mjs");

test.skip(({ browserName }) => browserName !== "chromium", "The script opens Chromium");

const page = (body: string, style = "") => `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"><title>t</title><style>
  body { margin: 16px; font: 16px sans-serif } ${style}</style></head><body><main>${body}</main></body></html>`;

const BAD = page(
  `<h1>Bad</h1>
  <p id="faint" style="color: oklch(0.8 0 0)">Too faint</p>
  <a href="#">Nowhere</a> <a href="/gone">Gone</a> <a href="#missing">Missing part</a>
  <button style="outline: none">No mark</button>
  <button aria-label=""><svg width="30" height="30"></svg></button>
  <button style="width:12px;height:12px;padding:0;border:0;display:block" aria-label="Tiny"></button>
  <input aria-label="City" style="font-size: 13px">
  <div style="cursor: pointer">Only a mouse</div>
  <button style="position:absolute;left:-500px">Off the page</button>
  <img src="/no.png">
  <div style="overflow: hidden; width: 200px"><table><tr><td style="min-width: 190px">Client</td><td>Amount</td></tr></table></div>
  <div style="width: 900px">Wide</div>
  <button id="save">Save</button>
  <i style="display:block;width:9px;height:9px;animation: go 1s infinite"></i>
  <script>
    save.onclick = () => { fetch("/api/save", { method: "POST" }); setTimeout(() => save.remove(), 200) };
  </script>`,
  "@keyframes go { to { transform: translateX(9px) } }",
);
const GOOD = page(
  `<h1>Good</h1><p>Easy to read, with a <a href="/">link in the text</a>.</p>
  <label>City <input style="font-size: 16px"></label>
  <button id="save" style="min-height: 40px">Save</button><p id="said" role="status"></p>
  <button id="ask" style="min-height: 40px">Delete</button>
  <dialog id="box"><p>Delete it?</p><button>Keep it</button></dialog>
  <span style="position:absolute;width:1px;height:1px;overflow:hidden">Only for a screen reader, and long</span>
  <script>
    let busy = false;
    save.onclick = async () => { if (busy) return; busy = true; await fetch("/api/save", { method: "POST" }); said.textContent = "Saved the city" };
    ask.onclick = () => box.showModal();
  </script>`,
  ":root { color-scheme: light dark } :focus-visible { outline: 2px solid; outline-offset: 2px } button { color: CanvasText; background: Canvas }",
);

let server: Server | undefined;
let base = "";
test.beforeAll(async () => {
  const pages = createServer((request, response) => {
    const path = request.url ?? "/";
    const body = new Map([["/", GOOD], ["/bad", BAD], ["/api/save", "{}"], ["/favicon.ico", ""]]).get(path);
    response.writeHead(body === undefined ? 404 : 200, { "content-type": path.startsWith("/api") ? "application/json" : "text/html" });
    response.end(body ?? "not here");
  });
  server = pages;
  await new Promise<void>((done) => pages.listen(0, done));
  base = `http://localhost:${(pages.address() as AddressInfo).port}`;
});
/* Firefox and Safari skip every test here, so they never start it. */
test.afterAll(() => void server?.close());

test("finds each mistake", async ({}, info) => {
  const out = info.outputPath("walk");
  const { stdout } = await run("node", [script, `${base}/bad`, "--out", out, "--press", "Save"]);
  for (const say of [
    "scrolls sideways",
    "cut off at the side",
    "Text is too faint",
    "no name for a screen reader",
    "Works with a mouse only",
    "Nothing shows that it has the focus",
    "nobody can see",
    "falls back to the page",
    "sent it more than once",
    "goes nowhere",
    "picture that does not load",
    "zooms in on this field",
    "Too small to tap",
    "picture with no alt",
    "Keeps moving",
  ])
    expect(stdout).toContain(say);
  expect(stdout).toMatch(/404 \/gone/);
  expect(stdout).toMatch(/nothing is called #missing/);
  expect(stdout).toMatch(/Dark mode changes nothing/);
  for (const name of ["phone-light", "phone-dark", "computer-light", "computer-dark", "press-1"]) expect(existsSync(join(out, `${name}.png`)), name).toBe(true);
});

test("says nothing about a page that is fine", async ({}, info) => {
  const out = info.outputPath("walk");
  const { stdout } = await run("node", [script, base, "--out", out, "--press", "Save", "--press", "Delete", "--strict"]);
  expect(stdout).toMatch(/: 0 to fix\. 4 stops/);
  expect(stdout).toMatch(/new words: Saved the city/);
  expect(stdout).toMatch(/a dialog opened/);
  expect(stdout).not.toMatch(/Dark mode changes nothing/);
});

test("--strict ends with an error, and a wrong address is explained", async ({}, info) => {
  const out = info.outputPath("walk");
  await expect(run("node", [script, `${base}/bad`, "--out", out, "--strict"])).rejects.toMatchObject({ code: 1 });
  await expect(run("node", [script, "localhost"])).rejects.toThrow(/Give the address of a page/);
});

test("an agent can load the skill", () => {
  const text = readFileSync(join(skill, "SKILL.md"), "utf8");
  expect(text).toMatch(/^---\nname: test-like-a-user\ndescription: [^<>]*\bUse after\b[^<>]*\n---\n/);
  for (const [, path] of text.matchAll(/<skill>\/(\S+)/g)) expect(existsSync(join(skill, path)), path).toBe(true);
});
