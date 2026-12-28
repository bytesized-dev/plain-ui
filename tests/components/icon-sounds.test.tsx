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
