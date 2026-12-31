/* The look at the live site before the tag, against a small server that answers as the site does. */
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";

import { expect, test } from "vitest";

import { wholeScreen } from "@/lib/whole-screen";

import { commit, firstOut, item, note, read, release, root, write } from "./repo";

const SCREEN = "pill-auth-screen";

/* What `release.ts live` says first, with `screen` as the site's answer for the screen. */
async function live(screen: () => string) {
  const server = createServer((request, response) => {
    if (request.url === "/mcp") return void response.end('{"result":{"serverInfo":{"name":"plain","version":"1.1.0"}}}');
    response.end(request.url === `/r/${SCREEN}.json` ? screen() : read(`public${request.url}`));
  }).listen(0, "127.0.0.1");
  await once(server, "listening");
  const script = spawn(process.execPath, ["--no-warnings", join(process.cwd(), "scripts/release.ts"), "live", "1.1.0"], {
    cwd: root,
    env: { ...process.env, NEXT_PUBLIC_SITE_URL: `http://127.0.0.1:${(server.address() as AddressInfo).port}` },
  });
  try {
    const [said] = await once(script.stdout, "data");
    return String(said).trim();
  } finally {
    script.kill();
    server.close();
  }
}

test("a screen is live when the site has it with all its parts in one file", async () => {
  firstOut();
  item("button", "button 2");
  write(`public/r/${SCREEN}.json`, JSON.stringify({ name: SCREEN, registryDependencies: ["@plain-ui/button"], files: [{ path: "screen.tsx", content: "screen" }] }));
  note("screen", "new");
  commit("Screen (#5)");
  expect(release(["write", "1.1.0", "A title"])).toMatchObject({ ok: true });

  const apart = () => read(`public/r/${SCREEN}.json`);
  expect(await live(() => JSON.stringify(wholeScreen(SCREEN, (name) => JSON.parse(read(`public/r/${name}.json`)))))).toContain("serves 1.1.0");
  expect(await live(apart)).toContain(`/r/${SCREEN}.json does not match the release`);
});
