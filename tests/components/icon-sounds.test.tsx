/* The settings of the icon sounds: off until someone turns them on, kept for the next visit, and nothing on a server. */
import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, test, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});
const open = () => import("@/components/icons/icon-sounds");

test("it is off at first, and a change is kept", async () => {
  const { setIconSounds, useIconSounds } = await open();
  const Show = () => <p>{JSON.stringify(useIconSounds())}</p>;
  render(<Show />);
  screen.getByText('{"on":false,"volume":0.7}');
  act(() => setIconSounds({ on: true, volume: 0.4 }));
  screen.getByText('{"on":true,"volume":0.4}');
  expect(JSON.parse(localStorage.getItem("plain-icon-sounds")!)).toMatchObject({ on: true, volume: 0.4 });
});

test("broken settings from the browser count as off", async () => {
  localStorage.setItem("plain-icon-sounds", '{"on":"yes","volume":9}');
  const { useIconSounds } = await open();
  const Show = () => <p>{JSON.stringify(useIconSounds())}</p>;
  render(<Show />);
  screen.getByText('{"on":false,"volume":0.7}');
});

test("a server renders nothing for it, and a browser without audio still works", async () => {
  const { IconSounds, playIconSound } = await open();
  expect(renderToString(<IconSounds on />)).toBe("");
  render(<IconSounds on />);
  playIconSound("heart");
  render(<button type="button">Press</button>);
  screen.getByRole("button").click();
});

test("sounds of your own are asked for when the sound is turned on, and losing them is no error", async () => {
  const { IconSounds } = await open();
  const more = vi.fn(() => Promise.reject(new Error("No network")));
  const { rerender } = render(<IconSounds on={false} more={more} />);
  expect(more).not.toHaveBeenCalled();
  rerender(<IconSounds on more={more} />);
  expect(more).toHaveBeenCalledTimes(1);
  rerender(<IconSounds on volume={0.3} more={more} />);
  expect(more).toHaveBeenCalledTimes(1);
});

test("a change in another tab counts here too", async () => {
  const { useIconSounds } = await open();
  const Show = () => <p>{JSON.stringify(useIconSounds())}</p>;
  render(<Show />);
  localStorage.setItem("plain-icon-sounds", '{"on":true,"volume":0.2}');
  act(() => void window.dispatchEvent(new StorageEvent("storage", { key: "plain-icon-sounds" })));
  screen.getByText('{"on":true,"volume":0.2}');
});

test("an icon that a press does not play has no sound, such as the tick of a menu", async () => {
  const { CheckIcon } = await import("@/components/icons/check");
  const { container } = render([<CheckIcon key="a" />, <CheckIcon key="b" play="mount" />, <CheckIcon key="c" play="none" />]);
  expect([...container.querySelectorAll("svg")].map((svg) => svg.getAttribute("data-sound"))).toEqual(["check", null, null]);
});
