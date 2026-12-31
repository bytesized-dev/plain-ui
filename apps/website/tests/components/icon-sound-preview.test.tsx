import { fireEvent, render, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { drawingOf } from "@/components/docs/icon-outlines";
import { play, setVolume } from "@/components/icons/icon-player";
import { IconsApp } from "@/components/plain-icons/app";
import { useProIcons } from "@/components/plain-icons/unlock";
import { ICON_CATEGORIES } from "@/lib/icons";

vi.mock("@/components/plain-icons/unlock", () => ({ useProIcons: vi.fn() }));
vi.mock("@/components/icons/icon-player", () => ({ play: vi.fn(), prepare: vi.fn(), setVolume: vi.fn(), hush: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({}), useSearchParams: () => new URLSearchParams(), usePathname: () => "/icons" }));

test("an unlocked icon plays its own preview once", async () => {
  const category = ICON_CATEGORIES[0].id;
  const icon = { name: "example", title: "Example", category, words: "", sheet: { category, at: 0, version: "one" } };
  const pro = { by: "account" as const, key: "", icons: { example: drawingOf("bell") } };
  vi.mocked(useProIcons).mockReturnValue({ pro, wait: undefined, retry: vi.fn() });
  const { container } = render(<IconsApp listed={[icon]} outlines={{}} total={1} free={0} />);
  const link = container.querySelector("a[data-cell]")!;
  expect(link.querySelector("svg")?.dataset.sound).toBe(icon.name);
  await waitFor(() => expect(setVolume).toHaveBeenCalled());
  fireEvent.click(link);
  await waitFor(() => expect(play).toHaveBeenCalledWith(icon.name, expect.objectContaining({ file: "/icon-sounds/example.mp3" })));
  expect(play).toHaveBeenCalledTimes(1);
});
