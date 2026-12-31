import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

/* The browser then works out every element of the page again each time a style of any of them changes, so all that moves gets slow. */
test("no style of the site asks for the style of an element inside of :has()", () => {
  for (const file of ["app/site.css", "app/search.css", "app/globals.css", "registry/plain/tokens.css"]) {
    const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css.match(/:has\([^{]*\[style[^{]*/g), file).toBeNull();
  }
});
