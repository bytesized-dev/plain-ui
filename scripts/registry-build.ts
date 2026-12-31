/*
 * Writes public/r from registry.json, the way `shadcn build` does, in a form that lands unchanged in every project.
 *
 * Since 2026 `shadcn init` starts a project in its Base UI style. There the CLI rewrites each
 * element with an `asChild` attribute to `render`, in the files of every registry. The parts here are
 * built on Radix, which has no `render`, so they stopped compiling. The CLI only looks for the attribute, so
 * the install files spread it instead: `{...{ asChild: true }}` is the same prop. The source keeps `asChild`.
 *
 * pnpm registry:build. The website and Plain Pro each have a copy of this file.
 */
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import ts from "typescript";

/** The same code, with each asChild that the CLI would rewrite as a spread. An element that closes itself is never rewritten. */
export function keepAsChild(code: string) {
  if (!code.includes("asChild")) return code;
  const source = ts.createSourceFile("part.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: ts.JsxAttribute[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node))
      for (const attribute of node.attributes.properties)
        if (ts.isJsxAttribute(attribute) && attribute.name.getText(source) === "asChild") found.push(attribute);
    ts.forEachChild(node, visit);
  };
  visit(source);
  /* From the end, so what is still to change stays where it was. */
  return found
    .sort((a, b) => b.getStart(source) - a.getStart(source))
    .reduce((text, attribute) => {
      const value = attribute.initializer;
      const is = value && ts.isJsxExpression(value) && value.expression ? value.expression.getText(source) : "true";
      return `${text.slice(0, attribute.getStart(source))}{...{ asChild: ${is} }}${text.slice(attribute.end)}`;
    }, code);
}

function main() {
  const { status } = spawnSync("shadcn", ["build"], { stdio: "inherit", shell: process.platform === "win32" });
  if (status !== 0) process.exit(status ?? 1);
  let changed = 0;
  for (const name of readdirSync("public/r")) {
    if (!name.endsWith(".json")) continue;
    const path = join("public/r", name);
    const before = readFileSync(path, "utf8");
    if (!before.includes("asChild")) continue;
    const item: { files?: { content?: string }[] } = JSON.parse(before);
    for (const file of item.files ?? []) if (file.content) file.content = keepAsChild(file.content);
    const after = JSON.stringify(item, null, 2) + (before.endsWith("\n") ? "\n" : "");
    if (after === before) continue;
    writeFileSync(path, after);
    changed += 1;
  }
  console.log(`asChild is a spread in ${changed} items`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
