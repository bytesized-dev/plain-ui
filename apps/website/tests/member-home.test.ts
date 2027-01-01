/* Nobody who is signed in sees the landing page, and the library is their home. docs/ACCOUNTS.md has the rule. */
import { globSync, readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

import { expect, test } from "vitest";

import { MEMBER_HOME } from "@/lib/accounts";
import { appNav } from "@/lib/app-nav";
import { MEMBER_SCRIPT } from "@/lib/member-script";

/** Where the script in <head> sends someone who opens an address. */
function leadsTo(address: string, cookie: string) {
  const { pathname, search, hash } = new URL(address, "https://plainui.dev");
  let to: string | undefined;
  const html = { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, toggleAttribute() {} };
  runInNewContext(MEMBER_SCRIPT, {
    window: {},
    document: { documentElement: html, cookie },
    localStorage: { getItem: () => null, removeItem() {} },
    location: { pathname, search, hash, replace: (next: string) => void (to = next) },
  });
  return to;
}

test("the address of the home page leads someone who is signed in to the library, whatever comes after it", () => {
  for (const who of ["plain_account=free", "a=1; plain_account=pro"]) {
    expect(leadsTo("/", who)).toBe(MEMBER_HOME);
    expect(leadsTo("/?landing", who)).toBe(MEMBER_HOME);
    expect(leadsTo("/?landing&a=1#b", who)).toBe(`${MEMBER_HOME}?landing&a=1#b`);
    expect(leadsTo("/pricing", who)).toBeUndefined();
  }
  for (const address of ["/", "/?landing"]) expect(leadsTo(address, "")).toBeUndefined();
});

test("the menus have no way to the landing page", () => {
  const nav = appNav();
  const links = [...nav.pages, ...nav.library].flatMap((section) => [section, ...(section.items ?? [])]);
  expect(links.filter(({ href }) => new URL(href, "https://plainui.dev").pathname === "/")).toEqual([]);
});

test("every link to the home page asks who is here", () => {
  /* What a whole page that broke shows is a plain link, and MEMBER_SCRIPT leads on from there. */
  const files = globSync(["app/**/*.tsx", "components/site/**/*.tsx"]).filter((file) => file !== "app/global-error.tsx");
  expect(files.length).toBeGreaterThan(100);
  expect(files.filter((file) => /href(=|: )\{?"\/(\?[^"]*)?"/.test(readFileSync(file, "utf8")))).toEqual([]);
});
