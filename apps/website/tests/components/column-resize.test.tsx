/*
 * Dragging the edge of a column. A variable on the whole table would style
 * every cell again for each move, so until the pointer lets go only the parts
 * that the column sizes may change.
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { RecordCrmScreen } from "@/components/screens/record-crm-screen";
import { DataGrid } from "@/components/ui/data-grid";
import { TooltipProvider } from "@/components/ui/tooltip";

const pointer = (type: string, clientX: number) => new MouseEvent(type, { bubbles: true, cancelable: true, clientX, button: 0 });
const press = (edge: Element, x = 100) => void fireEvent(edge, pointer("pointerdown", x));
const move = (edge: Element, x: number) => void fireEvent(edge, pointer("pointermove", x));
const styled = (el: Element) => [el, ...el.querySelectorAll("*")].map((one) => one.getAttribute("style"));

beforeEach(() => void vi.spyOn(Element.prototype, "setPointerCapture").mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

const columns = ["a", "b", "c"].map((id) => ({ id, type: "text" as const, width: 100 }));
const rowsOf = (count: number) => Array.from({ length: count }, (_, n) => ({ id: `${n}`, a: "x", b: "y", c: "z" }));
function grid(props: Partial<React.ComponentProps<typeof DataGrid<ReturnType<typeof rowsOf>[number]>>> = {}, count = 3) {
  const ui = (n: number) => <DataGrid aria-label="Things" columns={columns} rows={rowsOf(n)} rowId={(row) => row.id} resizable {...props} />;
  const { rerender } = render(ui(count));
  const el = screen.getByRole("grid");
  const cells = (c: number) => [...el.querySelectorAll<HTMLElement>(`[role=columnheader][data-c="${c}"], [role=gridcell][data-c="${c}"]`)];
  return { el, cells, edge: (c: number) => el.querySelectorAll("[data-resize]")[c], more: (n: number) => rerender(ui(n)) };
}

test("the data grid sizes only that column while it is dragged, and the whole grid once at the end", () => {
  const onWidthsChange = vi.fn();
  const { el, cells, edge } = grid({ onWidthsChange });
  const before = styled(el);
  press(edge(1));
  move(edge(1), 130);
  expect(cells(1)).toHaveLength(4);
  for (const cell of cells(1)) expect(cell.style.getPropertyValue("--g-w1")).toBe("130px");
  for (const cell of [...cells(0), ...cells(2)]) expect(cell.style.getPropertyValue("--g-w1")).toBe("");
  expect(el.style.getPropertyValue("--g-w1")).toBe("100px");
  /* The head and the body are as wide as their columns. */
  expect([...el.children].filter((part) => (part as HTMLElement).style.maxWidth.includes("+ 30px"))).toHaveLength(2);
  expect(onWidthsChange).not.toHaveBeenCalled();

  fireEvent(edge(1), pointer("pointerup", 130));
  expect(onWidthsChange.mock.calls).toEqual([[{ b: 130 }]]);
  expect(el.style.getPropertyValue("--g-w1")).toBe("130px");
  expect(styled(el).slice(1)).toEqual(before.slice(1));
});

test("the data grid moves the pinned columns after it, and keeps the least width", () => {
  const { cells, edge } = grid({ pinned: 2 });
  press(edge(0));
  move(edge(0), -500);
  for (const cell of [...cells(0), ...cells(1)]) expect(cell.style.getPropertyValue("--g-w0")).toBe("60px");
  for (const cell of cells(2)) expect(cell.style.getPropertyValue("--g-w0")).toBe("");
});

test("rows that come into the data grid during a drag have the new width", async () => {
  const { cells, edge, more } = grid();
  press(edge(2));
  move(edge(2), 150);
  more(5);
  await act(async () => {});
  expect(cells(2)).toHaveLength(6);
  for (const cell of cells(2)) expect(cell.style.getPropertyValue("--g-w2")).toBe("150px");
  fireEvent(edge(2), pointer("pointercancel", 150));
  for (const cell of cells(2)) expect(cell.style.getPropertyValue("--g-w2")).toBe("");
});

test("the records set the columns on their rows while one is dragged, also on rows that scroll in", async () => {
  render(
    <RecordCrmScreen
      now="2026-12-24T10:00:00Z"
      fields={{ companies: [{ id: "it", name: "Detail", type: "text" }] }}
      views={[{ id: "all", name: "All", object: "companies", layout: "table", columns: [{ field: "it", width: 200 }], sorts: [], filters: [] }]}
      companies={Array.from({ length: 500 }, (_, n) => ({ id: `c${n}`, name: `Company ${n}`, values: {}, createdAt: "2026-12-01T10:00:00Z" }))}
      defaultPlace={{ page: "companies", view: "all" }}
      onUpdate={() => {}}
    />,
    { wrapper: TooltipProvider },
  );
  const el = screen.getByRole("grid");
  const tracks = () => new Set([...el.querySelectorAll<HTMLElement>("[role=row]")].map((row) => row.style.gridTemplateColumns.replace(", ", ",")));
  const table = el.style.getPropertyValue("--cols");
  const edge = el.querySelectorAll("[role=separator]")[1];
  press(edge);
  move(edge, 150);
  const wide = table.replace("200px", "250px");
  expect(wide).not.toBe(table);
  expect(tracks()).toEqual(new Set([wide]));
  expect(el.style.getPropertyValue("--cols")).toBe(table);

  el.scrollTop = 300 * 36;
  act(() => void fireEvent.scroll(el));
  await act(async () => {});
  expect(el.querySelector('[data-row="c300"]')).toBeTruthy();
  expect(tracks()).toEqual(new Set([wide]));

  fireEvent(edge, pointer("lostpointercapture", 150));
  expect(tracks()).toEqual(new Set([""]));
  expect(el.style.getPropertyValue("--cols")).toBe(wide);
});
