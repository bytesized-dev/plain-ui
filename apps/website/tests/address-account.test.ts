import { expect, test } from "vitest";

import { answerAccounts } from "@/lib/address-account";

const SITE = "https://plain.example";
const DOCS = "https://docs.plain.example";
const ICONS = "https://icons.plain.example";

async function ask(path: string, method: string, from: string, more: Record<string, string> = {}) {
  let seen: Request | undefined;
  const answer = await answerAccounts(
    new Request(`${SITE}${path}`, { method, headers: { Origin: from, ...more } }),
    async (one) => {
      seen = one;
      return new Response("{}", { headers: [["Set-Cookie", "a=1"], ["Set-Cookie", "b=2"]] });
    },
    SITE,
    [DOCS, ICONS],
  );
  return { answer, seen };
}

test("the address of the docs may ask who is signed in, and sign out", async () => {
  const read = await ask("/api/account", "GET", DOCS);
  expect(read.answer.headers.get("Access-Control-Allow-Origin")).toBe(DOCS);
  expect(read.answer.headers.get("Access-Control-Allow-Credentials")).toBe("true");
  expect(read.answer.headers.getSetCookie()).toEqual(["a=1", "b=2"]);

  const before = await ask("/api/auth/sign-out", "OPTIONS", DOCS, { "Access-Control-Request-Method": "POST" });
  expect(before.answer.status).toBe(204);
  expect(before.seen).toBeUndefined();

  const out = await ask("/api/auth/sign-out", "POST", DOCS);
  expect(out.seen!.headers.get("Origin")).toBe(SITE);
  expect(out.answer.headers.get("Access-Control-Allow-Origin")).toBe(DOCS);

  /* An icon can be saved from there, and taken away. */
  for (const method of ["PUT", "DELETE"]) {
    const asked = await ask("/api/account/saved/icons/heart", "OPTIONS", ICONS, { "Access-Control-Request-Method": method });
    expect(asked.answer.headers.get("Access-Control-Allow-Methods")).toBe(method);
    expect((await ask("/api/account/saved/icons/heart", method, ICONS)).seen!.headers.get("Origin")).toBe(SITE);
  }

  /* The icons by email are asked for from their own address. */
  expect((await ask("/api/send-icons", "POST", ICONS)).seen!.headers.get("Origin")).toBe(SITE);

  /* The drawings of the Pro icons are asked for there too, with the session or with a pasted license key. */
  const preflight = await ask("/api/pro-icons", "OPTIONS", ICONS, { "Access-Control-Request-Method": "GET" });
  expect(preflight.answer.headers.get("Access-Control-Allow-Headers")).toContain("Authorization");
  const drawn = await ask("/api/pro-icons", "GET", ICONS, { Authorization: "Bearer key" });
  expect(drawn.seen!.headers.get("Authorization")).toBe("Bearer key");
  expect(drawn.answer.headers.get("Access-Control-Allow-Origin")).toBe(ICONS);

  /* And so may the address of the icons. */
  expect((await ask("/api/account", "GET", ICONS)).answer.headers.get("Access-Control-Allow-Origin")).toBe(ICONS);
});

test("nothing else is opened, to nobody else", async () => {
  for (const [path, method, from] of [
    ["/api/account", "DELETE", DOCS],
    ["/api/account/key", "POST", DOCS],
    ["/api/account/saved/screens/pill-auth-screen", "PUT", ICONS],
    ["/api/account/saved/icons/heart", "POST", ICONS],
    ["/api/account/saved/icons/heart", "PUT", "https://elsewhere.example"],
    ["/api/code", "POST", DOCS],
    ["/api/account", "GET", "https://other.plain.example"],
    ["/api/auth/sign-out", "POST", "https://elsewhere.example"],
  ]) {
    const { answer, seen } = await ask(path, method, from);
    expect(answer.headers.get("Access-Control-Allow-Origin")).toBeNull();
    expect(seen!.headers.get("Origin")).toBe(from);
  }
});
