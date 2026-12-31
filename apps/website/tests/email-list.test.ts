import { readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";

import { beforeEach, expect, test, vi } from "vitest";

import { answerList, emailOf, placeOf, type EmailDatabase } from "@/lib/email-list";

const SITE = "https://plain.test";
let kept: DatabaseSync;
let EMAILS: EmailDatabase;
let seen: string[];

beforeEach(() => {
  kept = new DatabaseSync(":memory:");
  kept.exec(readFileSync("migrations/0001_people.sql", "utf8"));
  EMAILS = {
    prepare: (sql) => ({
      bind: (...values) => ({
        first: async () => kept.prepare(sql).get(...(values as SQLInputValue[])) ?? null,
        run: async () => kept.prepare(sql).run(...(values as SQLInputValue[])),
      }),
    }),
  };
  seen = [];
});

const TRIES = { limit: async ({ key }: { key: string }) => ({ success: seen.push(key) <= 3 }) };
function ask(leaving: boolean, body: unknown, { from = SITE, method = "POST", type = "application/json" } = {}) {
  const request = new Request(`${SITE}/api/join`, { method, headers: { Origin: from, "Content-Type": type, "CF-Connecting-IP": "1.1.1.1" }, body: method === "POST" ? JSON.stringify(body) : undefined });
  return answerList(request, { EMAILS, TRIES }, leaving);
}
const said = async (answer: Promise<Response>) => ({ status: (await answer).status, ...(await (await answer).json()) });
const people = () => kept.prepare("SELECT email FROM people").all().map(({ email }) => email);

test("someone joins once, in any spelling, and leaves", async () => {
  expect(await said(ask(false, { email: " Mara@Example.com " }))).toEqual({ status: 200, joined: true });
  expect(await said(ask(false, { email: "mara@example.com" }))).toEqual({ status: 200, joined: false });
  expect(people()).toEqual(["mara@example.com"]);
  expect(await said(ask(true, { email: "MARA@example.com" }))).toEqual({ status: 200, left: true });
  expect(people()).toEqual([]);
});

test("leaving never says who was on the list", async () => {
  expect(await said(ask(true, { email: "nobody@example.com" }))).toEqual({ status: 200, left: true });
});

test("only an email gets on the list", async () => {
  for (const good of ["a@b.co", "first.last+news@mail.example.co.uk", "josé@münchen.de", "a_b-c@x-y.io"]) expect(emailOf(good), good).toBe(good);
  for (const bad of [undefined, 5, "", "mara", "@b.co", "=1+1@b.co", "a b@c.co", "a..b@c.co", "a.@c.co", "a@b", `${"a".repeat(250)}@b.co`]) expect(emailOf(bad), String(bad)).toBeUndefined();
  expect((await ask(false, { email: "mara" })).status).toBe(400);
  expect((await ask(false, { email: "mara@example.com" }, { type: "text/plain" })).status).toBe(400);
  expect(people()).toEqual([]);
});

test("a program, another website and too many tries put nobody on the list", async () => {
  expect(await said(ask(false, { email: "bot@example.com", website: "https://spam.test" }))).toEqual({ status: 200, joined: true });
  expect((await ask(false, { email: "a@example.com" }, { from: "https://evil.test" })).status).toBe(403);
  expect((await ask(false, undefined, { method: "GET" })).status).toBe(405);
  for (let n = 0; n < 2; n++) await ask(true, { email: "a@example.com" });
  expect((await ask(false, { email: "a@example.com" })).status).toBe(429);
  expect(people()).toEqual([]);
});

test("a failure says so, and the log has no email", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  kept.exec("DROP TABLE people");
  expect((await ask(false, { email: "mara@example.com" })).status).toBe(500);
  expect(JSON.stringify(log.mock.calls)).not.toContain("mara");
  log.mockRestore();
});

test("a home with a long address counts as one place", () => {
  const at = (address: string) => placeOf(new Request(SITE, { headers: { "CF-Connecting-IP": address } }));
  expect(at("1.2.3.4")).toBe("1.2.3.4");
  expect(at("2001:db8:1:2:3:4:5:6")).toBe("2001:db8:1:2");
  expect(at("2001:db8:1:2::9")).toBe("2001:db8:1:2");
  expect(at("2001:db8::9")).toBe("2001:db8:0:0");
});
