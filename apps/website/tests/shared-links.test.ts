import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { proxy } from "@/proxy";

const asked = (path: string) => proxy(new NextRequest(new URL(path, "http://localhost"))).status;

describe("the picture of a product's shared link", () => {
  it("is under the address of the product", () => {
    expect(asked("/products/booking-app/opengraph-image-1a2b3c")).toBe(200);
  });

  it("is not there for a product that does not exist", () => {
    expect(asked("/products/nothing/opengraph-image-1a2b3c")).toBe(404);
  });
});
