/* In its Base UI style the shadcn CLI rewrites asChild to render, which Radix doesn't have. The install files keep it from that. */
import { readdirSync, readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { keepAsChild } from "@/scripts/registry-build";

test.each([
  ["<A.Close asChild>\n  <Button />\n</A.Close>", "<A.Close {...{ asChild: true }}>\n  <Button />\n</A.Close>"],
  ["<Link asChild={asChild && !off} {...props}>x</Link>", "<Link {...{ asChild: asChild && !off }} {...props}>x</Link>"],
  ["<A asChild><B asChild={true}><i /></B></A>", "<A {...{ asChild: true }}><B {...{ asChild: true }}><i /></B></A>"],
  ["<A icon={<B asChild>x</B>} asChild>y</A>", "<A icon={<B {...{ asChild: true }}>x</B>} {...{ asChild: true }}>y</A>"],
])("%s", (code, kept) => {
  expect(keepAsChild(code)).toBe(kept);
  expect(keepAsChild(kept)).toBe(kept);
});

test("what the CLI leaves alone stays", () => {
  const code = 'function A({ asChild = false }: { asChild?: boolean }) {\n  /* asChild> */\n  return asChild ? <Item asChild={asChild} /> : "asChild"\n}';
  expect(keepAsChild(code)).toBe(code);
});

test("no install file has an asChild that the CLI rewrites", () => {
  const wrong = readdirSync("public/r").filter((name) => {
    const item: { files?: { content?: string }[] } = JSON.parse(readFileSync(`public/r/${name}`, "utf8"));
    return item.files?.some(({ content }) => content && keepAsChild(content) !== content);
  });
  expect(wrong).toEqual([]);
});
