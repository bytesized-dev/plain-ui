import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Gradient } from "@/components/ui/gradient";

const box = () => document.querySelector<HTMLElement>('[data-slot="gradient"]')!;

/* There is no WebGL here, so this is what someone without it gets. The drawing itself is tested in e2e/gradient.spec.ts. */
describe("Gradient", () => {
  it("shows its colours in CSS and what is inside it, and hides the picture from screen readers", () => {
    render(<Gradient colors={["red", "blue"]} shape="linear">Hello</Gradient>);
    expect(box().style.background).toContain("linear-gradient(135deg, red, blue)");
    expect(box().textContent).toBe("Hello");
    expect(box().querySelector("canvas")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("takes one colour, none, and more than six", () => {
    const { rerender } = render(<Gradient colors={["red"]} shape="linear" />);
    expect(box().style.background).toContain("red, red");
    rerender(<Gradient colors={[]} shape="linear" />);
    expect(box().style.background).toContain("var(--brand)");
    rerender(<Gradient colors={["red", "blue", "red", "blue", "red", "blue", "lime"]} shape="linear" />);
    expect(box().style.background).not.toContain("lime");
  });

  it("covers the calm side only when asked", () => {
    const { rerender } = render(<Gradient />);
    expect(box().children).toHaveLength(1);
    rerender(<Gradient calm="start" />);
    expect(box().children).toHaveLength(2);
  });
});
