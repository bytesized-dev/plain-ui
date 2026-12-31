import { expect, test, vi } from "vitest";

import { movedScript } from "@/lib/moved-script";

const NEW = "https://staging.example.com";
function open(address: string, to = NEW) {
  const replace = vi.fn();
  const { hostname, pathname, search, hash } = new URL(address);
  new Function("location", movedScript(to))({ hostname, pathname, search, hash, replace });
  return replace.mock.calls[0]?.[0];
}

test("a page at the first address of the test site opens the same page at the new one", () => {
  expect(open("https://plain-site.someone.workers.dev/screens?tab=pro#top")).toBe(`${NEW}/screens?tab=pro#top`);
});

test("every other address stays, the one it leads to and a copy of one version too", () => {
  for (const at of [NEW, "http://localhost:3000/", "https://abc123-plain-site.someone.workers.dev/"]) expect(open(at)).toBeUndefined();
});

test("a copy that is published at such an address doesn't lead to itself", () => {
  expect(open("https://plain-site.someone.workers.dev/", "https://plain-site.someone.workers.dev")).toBeUndefined();
});
