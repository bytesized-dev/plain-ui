import { act, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

import { GradientControls } from "@/components/site/gradients/controls";
import { GradientStage } from "@/components/site/gradients/stage";

const DEMOS = "https://demos.plain.test";
vi.mock("@/lib/site", async (real) => ({ ...(await real<object>()), PRO_URL: "https://demos.plain.test", PRO_LOCAL: false }));

const frame = () => document.querySelector("iframe")!;
const says = (data: object) => act(() => window.dispatchEvent(new MessageEvent("message", { data, origin: DEMOS, source: frame().contentWindow })));
const LOOK = { shape: "linear", colors: ["#050506", "#ffffff"], texture: 0.35, seed: 3, angle: 0, shaped: true };
const press = (name: string) => act(() => screen.getByRole("button", { name }).click());

beforeEach(() => {
  vi.stubGlobal("fetch", async () => Response.json({ open: true, addresses: {} }));
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
});

/* Its own page, where the live one starts at once. */
async function opened(name: string, title: string) {
  const { unmount: close } = render(
    <>
      <GradientStage name={name} title={title} pro />
      <GradientControls name={name} />
    </>,
  );
  await vi.waitFor(() => expect(frame()).not.toBeNull());
  const sent = vi.spyOn(frame().contentWindow!, "postMessage");
  const last = () => sent.mock.lastCall![0];
  return { sent, last, close };
}

test("one of Pro plays over its picture and is set like a free one, and its code is never here", async () => {
  const { sent, last, close } = await opened("mercury", "Mercury");
  /* Until it is drawn there is only the picture, and nothing to press that would do nothing. */
  expect(screen.queryByRole("button", { name: "Pause" })).toBeNull();
  says({ hello: true });
  says({ gradients: { mercury: LOOK, tangerine: LOOK } });
  says({ gradient: "tangerine" });
  expect(screen.queryByRole("button", { name: "Pause" }), "Another one is drawn").toBeNull();
  says({ gradient: "mercury" });
  expect(last()).toMatchObject({ gradient: { name: "mercury", speed: 1, look: { colors: LOOK.colors } } });

  press("Pause");
  expect(last().gradient.speed).toBe(0);
  press("Play");
  expect(last().gradient.speed).toBe(1);
  expect(screen.queryByRole("button", { name: "Reset" }), "Nothing is changed").toBeNull();
  press("Red");
  expect(last().gradient.look.colors).not.toEqual(LOOK.colors);
  press("Style");
  press("Ribbed");
  expect(last().gradient.look.surface).toBe("ribbed");
  press("Shuffle");
  /* Its own surface has no name here, so none is said. */
  expect(last().gradient.look).not.toHaveProperty("surface");
  press("Reset");
  expect(last().gradient.look.colors).toEqual(LOOK.colors);
  expect(JSON.stringify(sent.mock.calls)).not.toContain("vec3");

  /* The next preview of Pro is in the same frame, and that one is for the keyboard too. */
  const shared = frame();
  expect(shared.tabIndex).toBe(-1);
  close();
  expect(shared.getAttribute("tabindex")).toBeNull();
});

test("where the live one breaks the picture stays, and it says that it is a still one", async () => {
  await opened("tangerine", "Tangerine");
  says({ failed: true });
  expect(screen.getByRole("img", { name: "The Tangerine gradient" })).toBeTruthy();
  expect(screen.getByText(/A still picture of it/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Pause" })).toBeNull();
});
