import { expect, test } from "vitest";

import { ownPage } from "@/components/site/account/api";

const SITE = "https://plain.example";

test("the page after signing in is one of ours", () => {
  expect(ownPage("/pricing?plan=once#cards", SITE)).toBe("/pricing?plan=once#cards");
  for (const path of [null, "", "pricing", "https://evil.example", "//evil.example", "/\\evil.example", "/.//evil.example/x", "/x/..//evil.example", "/./\\evil.example", "/%2e//evil.example", "/signin", "/api/account"]) expect(ownPage(path, SITE), String(path)).toBeUndefined();
});
