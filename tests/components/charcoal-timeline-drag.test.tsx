import { act, fireEvent, render } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { CharcoalTimelineScreen, type TimelineTask } from "@/components/screens/charcoal-timeline-screen";
import { TooltipProvider } from "@/components/ui/tooltip";

const SECTIONS = [{ id: "now", title: "Now" }];
const TASKS: TimelineTask[] = ["a", "b", "c", "d"].map((id) => ({ id, sectionId: "now", name: id, start: "2026-03-02", due: "2026-03-06" }));

const bars = () => [...document.querySelectorAll<HTMLElement>("[data-bar]")];
const bar = (id: string) => bars().find((one) => one.dataset.bar === id)!;
const shifted = () => bars().filter((one) => one.style.getPropertyValue("--dx") || one.style.getPropertyValue("--dy")).map((one) => one.dataset.bar);

function open() {
  const onTaskUpdate = vi.fn();
  render(<CharcoalTimelineScreen project={{ id: "p", name: "Site" }} today="2026-03-04" defaultView="timeline" defaultSections={SECTIONS} defaultTasks={TASKS} onTaskUpdate={onTaskUpdate} />, { wrapper: TooltipProvider });
}
/* jsdom has no PointerEvent with these, so they are put on by hand. */
const point = (target: Element | Window, type: string, x: number, y: number) =>
  act(async () => void fireEvent(target, Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }), { pointerId: 1, isPrimary: true, pointerType: "mouse" })));
const grab = (id: string) => point(bar(id).querySelector("[data-open]")!, "pointerdown", 100, 100);

test("a drag moves only the bars it holds, so the styles of the others stay as they are", async () => {
  open();
  await grab("b");
  await point(window, "pointermove", 160, 104);
  expect(shifted()).toEqual(["b"]);
  expect([bar("b").style.getPropertyValue("--dx"), bar("b").style.getPropertyValue("--dy")]).toEqual(["60px", "4px"]);
  expect(bar("b").style.translate).toBe("var(--dx, 0px) var(--dy, 0px)");
  /* Said on anything around the bars, each of them would get its styles worked out again at every step. */
  for (let up = bar("b").parentElement; up; up = up.parentElement) expect(up.style.getPropertyValue("--dx")).toBe("");
  await point(window, "pointermove", 130, 90);
  expect(bar("b").style.getPropertyValue("--dx")).toBe("30px");
  await point(window, "pointerup", 130, 90);
  expect(shifted()).toEqual([]);
});

test("a drag that Escape stops leaves nothing on the bar", async () => {
  open();
  await grab("c");
  await point(window, "pointermove", 160, 104);
  expect(shifted()).toEqual(["c"]);
  await act(async () => void fireEvent.keyDown(window, { key: "Escape" }));
  expect(shifted()).toEqual([]);
  expect(bar("c").style.translate).toBe("");
});

test("every picked bar moves with the one that is dragged", async () => {
  open();
  for (const id of ["a", "c"]) await act(async () => void fireEvent.click(bar(id).querySelector("[data-open]")!, { shiftKey: true }));
  await grab("c");
  await point(window, "pointermove", 160, 104);
  expect(shifted()).toEqual(["a", "c"]);
  await point(window, "pointerup", 160, 104);
  expect(shifted()).toEqual([]);
});
