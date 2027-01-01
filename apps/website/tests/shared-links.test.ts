import { existsSync } from "node:fs";
import { join } from "node:path";

import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { PRODUCT_CARDS } from "@/lib/showcase";
import { proxy } from "@/proxy";

const asked = (path: string) => proxy(new NextRequest(new URL(path, "http://localhost"))).status;

describe("the picture of a product's shared link", () => {
  it("is under the address of the product", () => {
    expect(asked("/products/booking-app/opengraph-image-1a2b3c")).toBe(200);
  });

  it("is not there for a product that does not exist", () => {
    expect(asked("/products/nothing/opengraph-image-1a2b3c")).toBe(404);
  });

  it("lets no other address through", () => {
    expect(asked("/products/booking-app/opengraph-imagexyz")).toBe(404);
    expect(asked("/products/booking-app/opengraph-image-fresh-and-long")).toBe(404);
    expect(asked("/products/booking-app.md/opengraph-image")).toBe(404);
  });

  /* A picture that is not there would be left out without a word. */
  it("has a screen to show for every product", () => {
    for (const { slug, pictures } of PRODUCT_CARDS) expect(existsSync(join("public", pictures.dark?.src ?? "none")), slug).toBe(true);
  });
});
