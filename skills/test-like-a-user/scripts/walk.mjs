#!/usr/bin/env node
/*
 * Opens a page the way people do and says what is wrong with it.
 *
 *   node walk.mjs http://localhost:3000/bookings
 *   node walk.mjs <url> --press "Confirm"        press a button with the keyboard, twice, fast
 *   node walk.mjs <url> --fail "**\/api/**"      the same page when these requests fail
 *
 *   --out <folder>     where the pictures go, .walk by default
 *   --state <file>     a Playwright storage state, for a page behind a sign in
 *   --strict           end with an error when something has to be fixed
 *
 * It looks at a phone and a computer, light and dark, goes through the page with the
 * Tab key, and takes pictures. Only --press presses anything, so give it a test
 * account. It needs Playwright with Chromium, from the project or installed globally.
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";

const SIZES = { phone: { width: 390, height: 844 }, computer: { width: 1440, height: 900 } };

async function loadChromium() {
  const require = createRequire(join(process.cwd(), "walk.js"));
  for (const name of ["playwright", "@playwright/test", "playwright-core"]) {
    try {
      return require(name).chromium;
    } catch {}
  }
  console.error("Playwright is missing. Run: npm i -D playwright && npx playwright install chromium");
  process.exit(2);
}

/* This runs in the page. It can use nothing from outside itself. */
function audit(phone) {
  const found = [];
  const add = (id, el, more = "") => found.push({ id, at: el ? nameOf(el) : "", more });

  function nameOf(el) {
    const words = (el.getAttribute("aria-label") || el.innerText || el.value || el.placeholder || "").trim().replace(/\s+/g, " ").slice(0, 40);
    const id = el.id ? `#${el.id}` : "";
    return `<${el.localName}${id}>${words ? ` "${words}"` : ""}`;
  }
  const shown = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && el.getClientRects().length > 0;
  /** Only for screen readers: there, and too small to see. */
  const unseen = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const box = e.getBoundingClientRect();
      if (box.width <= 1 || box.height <= 1) return true;
    }
    return false;
  };

  /* Sideways scroll, and content that is cut off */
  const root = document.documentElement;
  const wide = root.clientWidth; // innerWidth grows with the content on a phone
  if (root.scrollWidth > wide + 1) {
    const past = [...document.body.querySelectorAll("*")].filter((el) => shown(el) && el.getBoundingClientRect().right > wide + 1);
    const inner = past.find((el) => !past.some((other) => other !== el && el.contains(other))) ?? null;
    add("sideways", inner, `${root.scrollWidth - wide}px too wide`);
  }
  for (const el of document.body.querySelectorAll("*")) {
    const style = getComputedStyle(el);
    if (!/hidden|clip/.test(style.overflowX) || el.scrollWidth <= el.clientWidth + 8 || el.clientWidth < 40) continue;
    if (style.textOverflow === "ellipsis" || !shown(el) || unseen(el) || el.closest("[aria-hidden=true]")) continue;
    const edge = el.getBoundingClientRect().right;
    const cut = [...el.querySelectorAll("*")].find((e) => {
      const box = e.getBoundingClientRect();
      return shown(e) && box.right > edge + 8 && box.left < edge + 200 && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
    });
    if (cut) add("cut-off", cut, `inside ${nameOf(el).slice(0, 40)}`);
  }

  /* Colours, read through a canvas so that oklch, lab and names all work */
  const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const known = new Map();
  const rgba = (colour) => {
    if (!known.has(colour)) {
      pen.clearRect(0, 0, 1, 1);
      pen.fillStyle = colour;
      pen.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
      known.set(colour, [r, g, b, a / 255]);
    }
    return known.get(colour);
  };
  const over = (top, under) => {
    const [r, g, b, a] = top;
    return [r * a + under[0] * (1 - a), g * a + under[1] * (1 - a), b * a + under[2] * (1 - a), 1];
  };
  const light = ([r, g, b]) => {
    const part = [r, g, b].map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * part[0] + 0.7152 * part[1] + 0.0722 * part[2];
  };
  /** What the browser paints when the page paints nothing. It is dark in a dark color-scheme. */
  const probe = document.body.appendChild(Object.assign(document.createElement("i"), { style: "position: fixed; background: Canvas" }));
  const canvasColour = rgba(getComputedStyle(probe).backgroundColor);
  probe.remove();
  /** What is behind an element, or null when a picture or a gradient is. */
  function behind(el) {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const style = getComputedStyle(e);
      if (style.backgroundImage !== "none") return null;
      const colour = rgba(style.backgroundColor);
      if (colour[3] > 0) layers.push(colour);
      if (colour[3] === 1) break;
      if (/fixed|absolute/.test(style.position) && colour[3] === 0 && e.parentElement?.querySelector("img, video, canvas")) return null;
    }
    return layers.reverse().reduce((under, top) => over(top, under), canvasColour);
  }

  const faint = new Map();
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const el = texts.currentNode.parentElement;
    if (!texts.currentNode.data.trim() || !el || /^(script|style|noscript|option)$/.test(el.localName)) continue;
    if (!shown(el) || unseen(el) || el.closest("svg, :disabled, [aria-disabled=true], [aria-hidden=true]")) continue;
    const style = getComputedStyle(el);
    const size = parseFloat(style.fontSize);
    if (size < 12) add("tiny", el, `${size}px`);
    const back = behind(el);
    if (!back || style.webkitTextFillColor === "rgba(0, 0, 0, 0)") continue;
    let see = 1;
    for (let e = el; e; e = e.parentElement) see *= Number(getComputedStyle(e).opacity);
    const [r, g, b, a] = rgba(style.color);
    const front = over([r, g, b, a * see], back);
    const [hi, lo] = [light(front), light(back)].sort((x, y) => y - x);
    const ratio = (hi + 0.05) / (lo + 0.05);
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5) - 0.05) {
      const key = `${style.color}|${back.map(Math.round)}`;
      const same = faint.get(key);
      if (same) same.more = `${same.more.split(",")[0]}, ${(same.count += 1)} times`;
      else {
        const item = { id: "faint", at: nameOf(el), more: `${ratio.toFixed(1)} to 1`, count: 1 };
        faint.set(key, item);
        found.push(item);
      }
    }
  }

  /* Controls */
  const controls = [
    ...document.querySelectorAll(
      "a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=link], [role=checkbox], [role=switch], [role=tab]",
    ),
  ].filter(shown);
  for (const el of controls) {
    if (unseen(el)) continue;
    const box = el.getBoundingClientRect();
    const label =
      el.getAttribute("aria-label") ||
      el.getAttribute("title") ||
      (el.getAttribute("aria-labelledby") ?? "")
        .split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent ?? "")
        .join("") ||
      [...(el.labels ?? [])].map((one) => one.textContent).join("") ||
      (/^(submit|button|reset)$/.test(el.type) && el.localName === "input" ? el.value : "") ||
      (el.localName === "select" ? "" : el.textContent) ||
      [...el.querySelectorAll("img[alt], svg title")].map((one) => one.alt ?? one.textContent).join("");
    if (!label?.trim()) add("no-name", el, el.placeholder ? "only a placeholder" : "");
    const inText = el.localName === "a" && getComputedStyle(el).display === "inline";
    const target = [...(el.labels ?? [])].map((one) => one.getBoundingClientRect()).concat(box);
    if (phone && !inText && !target.some((one) => one.width >= 24 && one.height >= 24))
      add("small", el, `${Math.round(box.width)} by ${Math.round(box.height)}px`);
    if (
      phone &&
      el.matches("input:not([type=checkbox], [type=radio], [type=range], [type=file], [type=color], [type=submit], [type=button]), textarea, select") &&
      parseFloat(getComputedStyle(el).fontSize) < 16
    )
      add("zooms", el, getComputedStyle(el).fontSize);
    if (el.localName === "a" && /^(#|javascript:.*)?$/.test(el.getAttribute("href").trim())) add("dead-link", el);
  }
  for (const el of document.querySelectorAll("div, span, li, p, tr, td, img")) {
    if (getComputedStyle(el).cursor !== "pointer" || (el.parentElement && getComputedStyle(el.parentElement).cursor === "pointer") || !shown(el)) continue;
    if (el.closest("a, button, label, summary, [role], [tabindex]") || el.querySelector("a, button, input, [tabindex]")) continue;
    add("mouse-only", el);
  }
  for (const el of document.images) {
    if (!el.hasAttribute("alt")) add("no-alt", el, el.src.split("/").pop().slice(0, 40));
    if (el.complete && !el.naturalWidth && el.src) add("broken-image", el, el.src.slice(0, 80));
  }
  const titles = [...document.querySelectorAll("h1")].filter((el) => el.checkVisibility());
  if (titles.length !== 1) add("titles", null, `${titles.length} h1`);

  const back = behind(document.querySelector("main h1, h1, main p, p") ?? document.body) ?? canvasColour;
  const links = controls
    .filter((el) => el.localName === "a" && el.origin === location.origin)
    .map((el) => ({ href: el.href, hash: el.hash, path: el.pathname, at: nameOf(el) }));
  for (const link of links) {
    if (link.hash.length > 1 && link.path === location.pathname && !document.getElementById(decodeURIComponent(link.hash.slice(1))))
      found.push({ id: "dead-link", at: link.at, more: `nothing is called ${link.hash}` });
  }
  return { found, back: back.map(Math.round).join(), links: links.map(({ href, at }) => ({ href, at })), size: [root.scrollWidth, root.scrollHeight] };
}

/** What each finding means. fix: true has to be fixed, the others are worth a look. */
const MEANS = {
  sideways: { fix: true, say: "The page scrolls sideways" },
  "cut-off": { fix: true, say: "Content is cut off at the side" },
  faint: { fix: true, say: "Text is too faint. It needs 4.5 to 1, or 3 to 1 when large" },
  "no-name": { fix: true, say: "A control with no name for a screen reader" },
  "mouse-only": { fix: true, say: "Works with a mouse only" },
  "no-mark": { fix: true, say: "Nothing shows that it has the focus" },
  "focus-hidden": { fix: true, say: "The focus goes to something nobody can see" },
  trap: { fix: true, say: "Tab never gets out" },
  "focus-lost": { fix: true, say: "The focus falls back to the page" },
  twice: { fix: true, say: "Two fast presses sent it more than once" },
  "dead-link": { fix: true, say: "A link that goes nowhere" },
  "broken-image": { fix: true, say: "A picture that does not load" },
  "page-error": { fix: true, say: "An error in the page" },
  zooms: { fix: true, say: "A phone zooms in on this field. Give it 16px text" },
  small: { fix: true, say: "Too small to tap. At least 24 by 24px" },
  "no-alt": { fix: true, say: "A picture with no alt" },
  moving: { fix: true, say: "Keeps moving for people who asked for less motion" },
  tiny: { say: "Text under 12px" },
  titles: { say: "A page has one h1" },
  "no-dark": { say: "Dark mode changes nothing. Fine if the app has only one look" },
  pressed: { say: "What happened after the press" },
};

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: "string", default: ".walk" },
      press: { type: "string", multiple: true, default: [] },
      fail: { type: "string" },
      state: { type: "string" },
      strict: { type: "boolean", default: false },
    },
  });
  const url = positionals[0];
  if (!/^https?:/.test(url ?? "")) {
    console.error('Give the address of a page, such as: node walk.mjs http://localhost:3000/ --press "Save"');
    process.exit(2);
  }
  const chromium = await loadChromium();
  const out = resolve(values.out);
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const found = [];
  const pictures = [];
  const add = (where, items) => found.push(...items.map((item) => ({ where, ...item })));

  async function open(where, options, darkClass = false) {
    const context = await browser.newContext({ storageState: values.state, deviceScaleFactor: 1, ...options });
    const page = await context.newPage();
    const say = (id, at) => add(where, [{ id, at: String(at).split("\n")[0].slice(0, 160), more: "" }]);
    page.on("pageerror", (error) => say("page-error", error));
    page.on("console", (message) => message.type() === "error" && !(values.fail && /Failed to load/.test(message.text())) && say("page-error", message.text()));
    if (values.fail) await page.route(values.fail, (route) => route.abort());
    if (darkClass)
      await page.addInitScript(() => {
        const set = () =>
          document.documentElement &&
          (document.documentElement.classList.remove("light"),
          document.documentElement.classList.add("dark"),
          (document.documentElement.dataset.theme = "dark"));
        document.addEventListener("DOMContentLoaded", set);
        addEventListener("load", () => setTimeout(set, 100));
      });
    await page.goto(url, { waitUntil: "load" });
    await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(800);
    return page;
  }
  async function picture(page, name) {
    const path = join(out, `${name}.png`);
    await page.screenshot({ path, fullPage: true });
    pictures.push(relative(process.cwd(), path) || path);
  }

  /* 1. Look, at each size and in each mode */
  const looks = {};
  let links = [];
  let darkClass = false;
  async function look(size, mode) {
    const viewport = SIZES[size];
    const where = `${size}, ${mode}`;
    const options = { viewport, colorScheme: mode, hasTouch: size === "phone", isMobile: size === "phone" };
    let page = await open(where, options, mode === "dark" && darkClass);
    let result = await page.evaluate(audit, size === "phone");
    if (mode === "dark" && result.back === looks[size] && !darkClass && size === "phone") {
      // The computer's setting did nothing. Perhaps the app has a switch.
      await page.context().close();
      page = await open(where, options, true);
      result = await page.evaluate(audit, true);
      darkClass = result.back !== looks[size];
      if (!darkClass) add("dark", [{ id: "no-dark", at: "", more: "" }]);
    }
    looks[size] ??= result.back;
    if (size === "computer") links = result.links;
    add(where, result.found);
    await picture(page, `${size}-${mode}`);
    await page.context().close();
  }
  await Promise.all([look("phone", "light"), look("computer", "light")]);
  await look("phone", "dark"); // finds out how the app turns dark
  await look("computer", "dark");

  /* 2. The smallest phone, and the links */
  async function smallAndLinks() {
    const small = await open("320 wide", { viewport: { width: 320, height: 640 } });
    add(
      "320 wide",
      (await small.evaluate(audit, false)).found.filter((item) => item.id === "sideways" || item.id === "cut-off"),
    );

    const seen = new Set();
    for (const link of links) {
      const to = link.href.split("#")[0];
      if (seen.has(to) || seen.size >= 40 || /log-?out|sign-?out|delete/i.test(to)) continue;
      seen.add(to);
      const answer = await small.request.get(to, { timeout: 15000 }).catch(() => null);
      if (answer && (answer.status() === 404 || answer.status() >= 500))
        add("links", [{ id: "dead-link", at: link.at, more: `${answer.status()} ${new URL(to).pathname}` }]);
    }
    await small.context().close();
  }

  /* 3. The Tab key */
  const stops = [];
  let ended = false;
  async function tab() {
    const keys = await open("keyboard", { viewport: SIZES.computer });
    await keys.evaluate(() => {
      window.__stops = [];
      window.__look = (el) => {
        const parts = [];
        for (let e = el, up = 0; e && up < 4; e = e.parentElement, up += 1)
          for (const part of up ? [null] : [null, "::before", "::after"]) {
            const s = getComputedStyle(e, part);
            parts.push(
              [s.outlineStyle === "none" ? "" : s.outline, s.boxShadow, s.borderColor, s.backgroundColor, s.textDecorationLine, part ? s.opacity : ""].join(),
            );
          }
        if (el.nextElementSibling) parts.push(getComputedStyle(el.nextElementSibling).boxShadow, getComputedStyle(el.nextElementSibling).outline);
        return parts.join("|");
      };
      const still = document.createElement("style");
      still.textContent = "*, *::before, *::after { transition: none !important }";
      document.head.append(still);
    });
    for (let i = 0; i < 120; i += 1) {
      await keys.keyboard.press("Tab");
      const stop = await keys.evaluate(() => {
        let el = document.activeElement;
        while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
        if (!el || el === document.body || el.localName.includes("-portal")) return { end: true };
        const before = window.__stops.findIndex((one) => one.el === el);
        if (before >= 0) return { again: before };
        const box = el.getBoundingClientRect();
        const middle = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        const covered = middle && !el.contains(middle) && !middle.contains(el) && !(el.labels && [...el.labels].some((one) => one.contains(middle)));
        window.__stops.push({ el, look: window.__look(el) });
        return {
          at: `<${el.localName}> "${(el.getAttribute("aria-label") || el.innerText || el.placeholder || "").trim().replace(/\s+/g, " ").slice(0, 40)}"`,
          hidden:
            box.width <= 1 ||
            box.height <= 1 ||
            !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) ||
            box.bottom < 0 ||
            box.top > innerHeight ||
            box.right <= 0 ||
            box.left >= innerWidth,
          covered,
          // A checkbox drawn by its neighbour is hidden on purpose.
          drawn: !!el.labels?.length && /checkbox|radio|file/.test(el.type),
        };
      });
      if (stop.end || stop.again === 0) {
        ended = true;
        break;
      }
      if (stop.again !== undefined) {
        add("keyboard", [{ id: "trap", at: stops.at(-1)?.at ?? "", more: `after ${stops.length} stops` }]);
        ended = true;
        break;
      }
      stops.push(stop);
      if (stop.hidden && !stop.drawn) add("keyboard", [{ id: "focus-hidden", at: stop.at, more: "" }]);
      else if (stop.covered && !stop.drawn) add("keyboard", [{ id: "focus-hidden", at: stop.at, more: "something is on top of it" }]);
    }
    const plain = await keys.evaluate(() => {
      document.activeElement?.blur?.();
      return window.__stops.map(({ el, look }) => look === window.__look(el));
    });
    plain.forEach((same, i) => same && !stops[i].hidden && add("keyboard", [{ id: "no-mark", at: stops[i].at, more: "" }]));
    await keys.context().close();
  }

  /* 4. Less motion */
  async function lessMotion() {
    const calm = await open("less motion", { viewport: SIZES.computer, reducedMotion: "reduce" });
    const moving = await calm.evaluate(() =>
      document
        .getAnimations()
        .filter(
          (one) =>
            one.playState === "running" &&
            one.effect?.getTiming().iterations === Infinity &&
            one.effect.getKeyframes().some((frame) => "transform" in frame || "translate" in frame || "scale" in frame || "left" in frame),
        )
        .map((one) => ({ id: "moving", at: `<${one.effect.target?.localName}>`, more: one.animationName ?? "" })),
    );
    add("less motion", moving.slice(0, 5));
    await calm.context().close();
  }

  /* 5. Press */
  async function press(name, n) {
    const where = `press "${name}"`;
    const page = await open(where, { viewport: SIZES.computer });
    const button = page.getByRole("button", { name }).or(page.getByRole("link", { name })).first();
    if (!(await button.count())) {
      add(where, [{ id: "pressed", at: "", more: "nothing with that name on the page" }]);
      await page.context().close();
      return;
    }
    const sent = [];
    page.on("request", (request) => request.method() !== "GET" && sent.push(`${request.method()} ${new URL(request.url()).pathname}`));
    page.on("dialog", (box) => {
      add(where, [{ id: "pressed", at: "", more: `the browser's own box opened: ${box.message().slice(0, 80)}` }]);
      box.dismiss().catch(() => {});
    });
    await button.focus();
    await page.evaluate(() => {
      window.__lost = 0;
      window.__on = setInterval(() => {
        if (document.activeElement === document.body || document.activeElement === null) window.__lost += 1;
        else window.__lost = 0;
      }, 50);
    });
    const words = await page.evaluate(() => document.body.innerText);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(60);
    // The second press only goes to the same button, never to one in a dialog that just opened.
    if (await button.evaluate((el) => el === document.activeElement).catch(() => false)) await page.keyboard.press("Enter");
    const box = page.locator('[role="dialog"], [role="alertdialog"], dialog[open]').last();
    const opened = await box.waitFor({ state: "visible", timeout: 400 }).then(
      () => true,
      () => false,
    );
    if (opened) {
      await page.waitForTimeout(400);
      await picture(page, `press-${n + 1}`);
      const inside = await box.evaluate((el) => el.contains(document.activeElement));
      if (!inside) add(where, [{ id: "focus-lost", at: "the dialog that opened", more: "the focus is not in it" }]);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(500);
      const back = await page.evaluate(() => document.activeElement !== document.body);
      add(where, [{ id: "pressed", at: "", more: "a dialog opened. Escape was pressed, so go on from there yourself" }]);
      if (!back) add(where, [{ id: "focus-lost", at: "", more: "after the dialog closed" }]);
    } else {
      await page.waitForTimeout(3000);
      const { lost, now, at } = await page.evaluate(() => ({ lost: window.__lost, now: document.body.innerText, at: document.activeElement?.localName }));
      await picture(page, `press-${n + 1}`);
      const twice = [...new Set(sent)].filter((one) => sent.filter((other) => other === one).length > 1);
      if (twice.length) add(where, [{ id: "twice", at: twice.join(", "), more: "" }]);
      if (lost > 2) add(where, [{ id: "focus-lost", at: `"${name}"`, more: "after it was pressed" }]);
      const before = new Set(words.split("\n"));
      const fresh = now
        .split("\n")
        .filter((line) => line.trim() && !before.has(line))
        .slice(0, 4)
        .join(" / ");
      add(where, [
        {
          id: "pressed",
          at: "",
          more: `${fresh ? `new words: ${fresh.slice(0, 160)}` : "no new words on the page"}. Focus: ${lost > 2 ? "nowhere" : `<${at}>`}`,
        },
      ]);
    }
    await page.context().close();
  }

  await Promise.all([smallAndLinks(), tab(), lessMotion()]);
  for (const [n, name] of values.press.entries()) await press(name, n); // one at a time, they change data
  await browser.close();

  /* Say it */
  const groups = new Map();
  for (const item of found) {
    const key = `${item.id}|${item.at}|${item.id === "faint" || item.id === "pressed" ? item.more : ""}`;
    const same = groups.get(key);
    if (same) same.places.add(item.where);
    else groups.set(key, { ...item, places: new Set([item.where]) });
  }
  const all = [...groups.values()];
  const print = (title, items) => {
    if (!items.length) return;
    console.log(`\n${title}`);
    for (const id of new Set(items.map((item) => item.id))) {
      const same = items.filter((item) => item.id === id);
      console.log(`  ${MEANS[id].say}`);
      for (const item of same.slice(0, 8)) console.log(`    ${[item.at, item.more, `(${[...item.places].join("; ")})`].filter(Boolean).join("  ")}`);
      if (same.length > 8) console.log(`    and ${same.length - 8} more`);
    }
  };
  const fix = all.filter((item) => MEANS[item.id].fix);
  console.log(`${url}: ${fix.length} to fix. ${stops.length} stops with the Tab key${ended ? "" : ", and there are more"}.`);
  print("Fix", fix);
  print(
    "Look at",
    all.filter((item) => !MEANS[item.id].fix),
  );
  console.log(`\nPictures, look at each one:\n${pictures.map((path) => `  ${path}`).join("\n")}`);
  if (values.strict && fix.length) process.exitCode = 1;
}

await main();
