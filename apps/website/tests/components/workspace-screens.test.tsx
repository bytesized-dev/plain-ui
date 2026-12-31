import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { CounterOrdersScreen, type Order } from "@/components/screens/counter-orders-screen";
import { PastelCalendarScreen } from "@/components/screens/pastel-calendar-screen";
import { RecordCrmScreen } from "@/components/screens/record-crm-screen";
import { StoneFilesScreen } from "@/components/screens/stone-files-screen";
import { ThreadIssueScreen } from "@/components/screens/thread-issue-screen";
import { TooltipProvider } from "@/components/ui/tooltip";

const soon = () => act(async () => void (await new Promise((yes) => setTimeout(yes, 20))));
/* jsdom has none, and the box of the chat calls it when it starts. */
document.execCommand ??= () => false;
document.queryCommandState ??= () => false;

const press = async (el: Element) => {
  await act(async () => void fireEvent.click(el));
  await soon();
};

/* ------------------------------------------------------------ Calendar */

async function typeEvent(words: string) {
  const onCreateEvent = vi.fn();
  render(<PastelCalendarScreen me={{ id: "jo", name: "Jo" }} people={[{ id: "jose", name: "José Lima" }, { id: "plus", name: "C++ guild" }]} now="2026-12-15T10:00" calendars={[{ id: "work", name: "Work", tone: "blue" }]} onCreateEvent={onCreateEvent} />, { wrapper: TooltipProvider });
  const box = screen.getByLabelText("Add an event or a todo in plain words");
  await act(async () => void fireEvent.change(box, { target: { value: words } }));
  await act(async () => void fireEvent.keyDown(box, { key: "Enter" }));
  await soon();
  return onCreateEvent.mock.calls[0]?.[0];
}

test.each([
  ["Party fri 10pm to 1am", "2026-12-18T22:00", "2026-12-19T01:00"],
  ["Party fri 10 to 1am", "2026-12-18T22:00", "2026-12-19T01:00"],
  ["Brunch fri 11 to 1pm", "2026-12-18T11:00", "2026-12-18T13:00"],
])("the calendar reads %s", async (words, start, end) => {
  expect(await typeEvent(words)).toMatchObject({ start, end });
});

test("a guest with an accent in the name is found, and signs in a name do no harm", async () => {
  expect(await typeEvent("Lunch with José fri 1pm")).toMatchObject({ guests: [expect.objectContaining({ who: "jose" })] });
});

/* -------------------------------------------------------------- Orders */

test("the words of an edited comment stay in the box when they could not be saved", async () => {
  const order: Order = { id: "o", number: "#1", date: "2026-12-24T09:00:00", lines: [], events: [{ id: "e", date: "2026-12-24T09:10:00", who: "jo", comment: "Old words" }] };
  render(<CounterOrdersScreen me={{ id: "jo", name: "Jo" }} staff={[{ id: "jo", name: "Jo" }]} now="2026-12-24T10:00:00" defaultOrders={[order]} defaultPlace={{ page: "order", id: "o" }} onUpdate={async () => ({ error: "No" })} />, { wrapper: TooltipProvider });
  await act(async () => void fireEvent.keyDown(screen.getByRole("button", { name: "More for this comment" }), { key: "Enter" }));
  await press(await screen.findByRole("menuitem", { name: "Edit" }));
  const box = screen.getByRole("textbox", { name: "Edit comment" });
  await act(async () => void fireEvent.change(box, { target: { value: "New words" } }));
  await press(within(box.closest("article")!).getByRole("button", { name: /save|post/i }));
  expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Edit comment" }).value).toBe("New words");
});

/* --------------------------------------------------------------- Files */

test("Undo on the message is not run a second time by the keys", async () => {
  const onRestore = vi.fn();
  const items = ["a", "b"].map((id) => ({ id, name: `${id}.txt`, kind: "doc" as const, modified: "2026-12-20T10:00", by: "jo" }));
  render(<StoneFilesScreen items={items as never} people={[{ id: "jo", name: "Jo" }] as never} me="jo" now="2026-12-24T10:00" onDelete={vi.fn()} onRestore={onRestore} />, { wrapper: TooltipProvider });
  const row = document.querySelector('[data-id="a"]')!;
  for (const key of ["Home", "Delete", "Delete"]) {
    await act(async () => void fireEvent.keyDown(key === "Home" ? row : document.body, { key }));
    await soon();
  }
  await press(screen.getByRole("button", { name: "Undo" }));
  await act(async () => void fireEvent.keyDown(document.body, { key: "z", ctrlKey: true }));
  await soon();
  expect(onRestore.mock.calls).toEqual([[["b"]], [["a"]]]);
});

/* ----------------------------------------------------------------- CRM */

test("a task has no delete button without its callback, and undo opens it again", async () => {
  const onTaskSave = vi.fn();
  render(<RecordCrmScreen me={{ id: "jo", name: "Jo" } as never} members={[{ id: "jo", name: "Jo" }] as never} now="2026-12-24T10:00:00" defaultPlace={{ page: "tasks" } as never} tasks={[{ id: "t", text: "Call them", who: "jo" }] as never} onTaskSave={onTaskSave} />, { wrapper: TooltipProvider });
  expect(screen.queryByRole("button", { name: "Delete Call them" })).toBeNull();
  await press(screen.getByRole("checkbox", { name: "Done: Call them" }));
  await act(async () => void fireEvent.keyDown(document.body, { key: "z", ctrlKey: true }));
  await soon();
  expect(onTaskSave).toHaveBeenLastCalledWith(expect.objectContaining({ id: "t", done: false }));
});

/* ------------------------------------------------------------ One of a repeating event */

async function moveOne(answers: { update?: () => unknown; create?: () => unknown }) {
  const onUpdateEvent = vi.fn(answers.update as () => void);
  const onCreateEvent = vi.fn(answers.create as () => void);
  render(
    <PastelCalendarScreen
      now="2026-12-15T10:00"
      calendars={[{ id: "work", name: "Work", tone: "blue" }]}
      events={[{ id: "e", title: "Standup", calendar: "work", start: "2026-12-14T09:00", end: "2026-12-14T10:00", repeat: "day" }]}
      onUpdateEvent={onUpdateEvent}
      onCreateEvent={onCreateEvent}
      onDeleteEvent={vi.fn()}
    />,
    { wrapper: TooltipProvider },
  );
  await soon();
  const shown = () => document.querySelectorAll("[data-entry]").length;
  const before = shown();
  const entry = document.querySelector<HTMLElement>('[data-entry*="2026-12-16"]')!;
  entry.focus();
  await act(async () => void fireEvent.keyDown(entry, { key: "ArrowDown", altKey: true }));
  await soon();
  return { onUpdateEvent, onCreateEvent, before, after: shown() };
}

test("a day of a repeating event comes back when its new time could not be saved", async () => {
  const { onUpdateEvent, before, after } = await moveOne({ create: () => ({ error: "No" }) });
  expect(onUpdateEvent.mock.calls).toEqual([["e", { skip: ["2026-12-16"] }], ["e", { skip: null }]]);
  expect(after).toBe(before);
});

test("nothing new is made when the day could not be taken out of a repeating event", async () => {
  const { onCreateEvent, before, after } = await moveOne({ update: () => ({ error: "No" }) });
  expect(onCreateEvent).not.toHaveBeenCalled();
  expect(after).toBe(before);
});

test("one day of a repeating event moves when both are saved", async () => {
  const { onUpdateEvent, onCreateEvent, before, after } = await moveOne({ create: () => ({ id: "server" }) });
  expect(onUpdateEvent).toHaveBeenCalledTimes(1);
  expect(onCreateEvent).toHaveBeenCalledTimes(1);
  expect(after).toBe(before);
});

/* ------------------------------------------------------------ Issues */

test("a new issue opens under the id from the server", async () => {
  render(<ThreadIssueScreen issues={[]} me={{ id: "jo", login: "jo", name: "Jo" }} defaultView="new" onCreateIssue={(issue) => ({ ...issue, id: "server" })} onUpdateIssue={vi.fn()} />, { wrapper: TooltipProvider });
  await act(async () => void fireEvent.change(screen.getByPlaceholderText("Title"), { target: { value: "Door sticks" } }));
  await press(screen.getAllByRole("button", { name: /^create/i })[0]);
  await soon();
  expect(document.body.textContent).not.toContain("This issue is not here");
  expect(screen.getByRole("heading", { name: /Door sticks/ })).toBeTruthy();
});
