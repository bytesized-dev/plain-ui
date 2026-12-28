import { createHash } from "node:crypto";

import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { encodeQr, QrCode, type QrLevel } from "@/components/ui/qr-code";

const LEVELS: QrLevel[] = ["L", "M", "Q", "H"];
const version = (rows: number[][] | null) => (rows ? (rows.length - 17) / 4 : null);

/** The level and the mask, as a reader gets them from beside the top left corner square. */
function readFormat(rows: number[][]) {
  const bits = [...[0, 1, 2, 3, 4, 5, 7, 8].map((y) => rows[y][8]), rows[8][7], ...[5, 4, 3, 2, 1, 0].map((x) => rows[8][x])];
  const format = bits.reduce((sum, bit, i) => sum | (bit << i), 0) ^ 0x5412;
  return { level: "MLHQ"[format >> 13], mask: (format >> 10) & 7 };
}

it("picks the smallest version that holds the value, at the limits of the standard", () => {
  /* [version, bytes it holds at L, M, Q and H] */
  const limits = [
    [1, 17, 14, 11, 7],
    [2, 32, 26, 20, 14],
    [7, 154, 122, 86, 64],
    [9, 230, 180, 130, 98],
    [10, 271, 213, 151, 119],
    [20, 858, 666, 482, 382],
    [32, 1952, 1538, 1112, 842],
  ];
  for (const [at, ...bytes] of limits) {
    bytes.forEach((most, i) => {
      expect(version(encodeQr("a".repeat(most), LEVELS[i]))).toBe(at);
      expect(version(encodeQr("a".repeat(most + 1), LEVELS[i]))).toBe(at + 1);
    });
  }
});

it("counts bytes, not letters", () => {
  expect(version(encodeQr("é".repeat(7)))).toBe(1);
  expect(version(encodeQr("é".repeat(8)))).toBe(2);
});

/* Each of these was read back by ZXing when it was written. Together they use the eight masks, and blocks of even and uneven length. */
it.each([
  [0, 7, "H", 1, 1, "8ec5b05fd8bf5309"],
  [0, 19, "Q", 2, 7, "66423e3a701d68d3"],
  [0, 57, "Q", 5, 4, "e3ab52886f3e8ae2"],
  [0, 116, "M", 7, 6, "110f9868eb4d89c9"],
  [1, 112, "H", 10, 3, "b5af858448448615"],
  [3, 430, "L", 14, 5, "d93889eb39d1e785"],
  [16, 483, "Q", 21, 2, "563b9fb90f24c853"],
  [80, 1457, "M", 32, 0, "9d3ed5c7ed72045d"],
] as const)("ticket %i cut at %i letters, level %s, is version %i with mask %i", (ticket, length, level, at, mask, hash) => {
  const rows = encodeQr(`Ticket ${ticket} for Zoë `.repeat(200).slice(0, length), level)!;
  expect(version(rows)).toBe(at);
  expect(readFormat(rows)).toEqual({ level, mask });
  expect(createHash("sha256").update(rows.flat().join("")).digest("hex").slice(0, 16)).toBe(hash);
});

it("is an image named by its label, with the quiet zone in the drawing", () => {
  const { rerender } = render(<QrCode value="PLN-4821" label="QR code for ticket PLN-4821" className="size-40" />);
  const tile = screen.getByRole("img", { name: "QR code for ticket PLN-4821" });
  expect(tile.className).toContain("size-40");
  expect(tile.className).not.toContain("size-32");
  expect(tile.querySelector("svg")!.getAttribute("viewBox")).toBe("-4 -4 29 29");
  rerender(<QrCode value="PLN-4821" label="Ticket" quietZone={1} />);
  expect(tile.querySelector("svg")!.getAttribute("viewBox")).toBe("-1 -1 23 23");
});

it("says so when the value is too long", () => {
  expect(encodeQr("a".repeat(2332))).toBeNull();
  render(<QrCode value={"a".repeat(3000)} label="Guest list" />);
  expect(screen.queryByRole("img")).toBeNull();
  expect(screen.getByText("Too long for a QR code")).toBeTruthy();
});
