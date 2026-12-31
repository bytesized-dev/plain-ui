import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DateRibbon } from "@/components/ui/date-ribbon";
import { DownloadButton } from "@/components/ui/download-button";
import { HoldDelete } from "@/components/ui/hold-delete";
import { InvitePeople } from "@/components/ui/invite-people";
import { OpenHours } from "@/components/ui/open-hours";
import { PasswordField } from "@/components/ui/password-field";
import { PhotoViewer } from "@/components/ui/photo-viewer";
import { PromoCode } from "@/components/ui/promo-code";
import { QuickAdd } from "@/components/ui/quick-add";
import { QuietDial } from "@/components/ui/quiet-dial";
import { ResponseBars } from "@/components/ui/response-bars";
import { SwipeRow } from "@/components/ui/swipe-row";
import { SyncPill } from "@/components/ui/sync-pill";
import { UndoSend } from "@/components/ui/undo-send";
import { VerifyCode } from "@/components/ui/verify-code";
import { VoteList } from "@/components/ui/vote-list";
import { Face } from "@/lib/motion-parts";

/* With less motion each part jumps to where it ends, so nothing here waits for a frame. */
beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce"), addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("shows the letters of a person whose picture does not load", () => {
  const { container } = render(<Face person={{ name: "Ana Ruiz", src: "/nobody.webp" }} />);
  fireEvent.error(container.querySelector("img")!);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByText("AR")).toBeTruthy();
});

describe("UndoSend", () => {
  it("sends only after the time to take it back", () => {
    vi.useFakeTimers();
    const onSend = vi.fn();
    render(<UndoSend seconds={3} onSend={onSend} />);
    fireEvent.click(screen.getByRole("button"));
    act(() => void vi.advanceTimersByTime(2000));
    expect(onSend).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(1500));
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it("does not send what was taken back", () => {
    vi.useFakeTimers();
    const onSend = vi.fn();
    const onUndo = vi.fn();
    render(<UndoSend seconds={3} onSend={onSend} onUndo={onUndo} />);
    fireEvent.click(screen.getByRole("button"));
    act(() => void vi.advanceTimersByTime(1000));
    fireEvent.click(screen.getByRole("button"));
    act(() => void vi.advanceTimersByTime(9000));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(onSend).not.toHaveBeenCalled();
  });

  it("still sends when its page is hidden", () => {
    vi.useFakeTimers();
    const onSend = vi.fn();
    const page = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <UndoSend seconds={3} onSend={onSend} />
      </Activity>
    );
    const { rerender } = render(page("visible"));
    fireEvent.click(screen.getByRole("button"));
    rerender(page("hidden"));
    act(() => void vi.advanceTimersByTime(4000));
    expect(onSend).toHaveBeenCalledTimes(1);
  });
});

describe("VerifyCode", () => {
  it("sends by itself with the last number, and says why a code is wrong", async () => {
    const onVerify = vi.fn(async () => ({ error: "Too old." }));
    render(<VerifyCode digits={4} onVerify={onVerify} />);
    await userEvent.type(screen.getByRole("textbox"), "1234");
    expect(onVerify).toHaveBeenCalledWith("1234");
    expect(await screen.findByText("Too old.")).toBeTruthy();
  });
});

describe("PromoCode", () => {
  it("takes the code off the total, and gives it back", async () => {
    const onRemove = vi.fn();
    render(<PromoCode item={{ name: "Bowl", detail: "Grey" }} price={6400} onApply={async () => ({ off: 1920, says: "30% off" })} onRemove={onRemove} />);
    await userEvent.click(screen.getByRole("button", { name: "Add a code" }));
    await userEvent.keyboard("NEWYEAR{Enter}");
    expect(await screen.findByText("$44.80")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Remove NEWYEAR" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("$44.80")).toBeNull();
  });
});

describe("HoldDelete", () => {
  const items = [
    { id: "1", name: "One", detail: "" },
    { id: "2", name: "Two", detail: "" },
  ];
  it("does nothing on a short press", async () => {
    const onDelete = vi.fn();
    render(<HoldDelete items={items} hold={60_000} onDelete={onDelete} />);
    await userEvent.click(screen.getByRole("button", { name: "Hold to delete One" }));
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("deletes after the whole hold", async () => {
    const onDelete = vi.fn();
    render(<HoldDelete items={items} hold={60} onDelete={onDelete} />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Hold to delete Two" }), { key: "Enter" });
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith("2"));
  });
});

describe("SwipeRow", () => {
  it("does both actions without a swipe, and brings a message back that failed", async () => {
    const onAction = vi.fn(async () => ({ error: "Offline." }));
    render(<SwipeRow messages={[{ id: "1", from: { name: "Ana Ruiz" }, subject: "Glaze", text: "Monday", when: "9:00" }]} onAction={onAction} />);
    await userEvent.click(screen.getAllByRole("button")[1]);
    expect(onAction).toHaveBeenCalledWith("1", "archive");
    expect(await screen.findByText("Offline.")).toBeTruthy();
    expect(screen.getByText("Ana Ruiz").closest("li")!.hasAttribute("inert")).toBe(false);
  });
});

describe("InvitePeople", () => {
  it("refuses what is not an email, and keeps the ones that bounced", async () => {
    const onInvite = vi.fn(async (emails: string[]) => emails.slice(0, 1));
    render(<InvitePeople onInvite={onInvite} />);
    const field = screen.getByRole("textbox");
    await userEvent.type(field, "nobody{Enter}");
    expect(screen.getByText("That is not an email address.")).toBeTruthy();
    await userEvent.clear(field);
    await userEvent.type(field, "ana@norte.example{Enter}leo@norte.example{Enter}");
    await userEvent.click(screen.getByRole("button", { name: "Invite 2" }));
    expect(onInvite).toHaveBeenCalledWith(["ana@norte.example", "leo@norte.example"]);
    expect(await screen.findByText("ana@norte.example could not be reached.")).toBeTruthy();
  });
});

describe("QuietDial and OpenHours", () => {
  it("moves an end of the night with the keys and puts it back when saving fails", async () => {
    const onChange = vi.fn(async () => ({ error: "Offline." }));
    render(<QuietDial defaultFrom={1320} defaultTo={420} onChange={onChange} />);
    const end = screen.getAllByRole("slider")[1];
    fireEvent.keyDown(end, { key: "ArrowRight" });
    fireEvent.keyUp(end, { key: "ArrowRight" });
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(1320, 435));
    expect(await screen.findByText("Offline.")).toBeTruthy();
    expect(screen.getAllByRole("slider")[1].getAttribute("aria-valuenow")).toBe("420");
  });

  it("closes a day by its letter", async () => {
    const onChange = vi.fn();
    render(<OpenHours defaultValue={Array.from({ length: 7 }, () => ({ from: 9, to: 17, open: true }))} onChange={onChange} />);
    await userEvent.click(screen.getByRole("switch", { name: "Open on Monday" }));
    expect(onChange.mock.calls[0][0][0].open).toBe(false);
    expect(screen.getByRole("switch", { name: "Open on Monday" }).getAttribute("aria-checked")).toBe("false");
  });
});

describe("SyncPill", () => {
  it("sends what waits one after another when the line is back", async () => {
    const sent: string[] = [];
    const changes = ["1", "2"].map((id) => ({ id, name: `Change ${id}`, what: "New" }));
    const onSend = async (id: string) => void sent.push(id);
    const { rerender } = render(<SyncPill online={false} changes={changes} onSend={onSend} />);
    expect(sent).toEqual([]);
    rerender(<SyncPill online changes={changes} onSend={onSend} />);
    await waitFor(() => expect(sent).toEqual(["1", "2"]), { timeout: 4000 });
  });
});

describe("QuickAdd and DownloadButton", () => {
  it("keeps the words when saving fails", async () => {
    render(<QuickAdd kinds={[{ id: "note", name: "Note", icon: null, placeholder: "Write" }]} onAdd={async () => ({ error: "Offline." })} />);
    await userEvent.click(screen.getByRole("button", { name: "Add something" }));
    /* The first line takes the focus a frame later. A browser ignores that once the line is inert, and jsdom doesn't. */
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Note" })));
    await userEvent.click(screen.getByRole("button", { name: "Note" }));
    await userEvent.type(screen.getByPlaceholderText("Write"), "Hello{Enter}");
    expect(await screen.findByText("Offline.")).toBeTruthy();
    expect((screen.getByPlaceholderText("Write") as HTMLTextAreaElement).value).toBe("Hello");
  });

  it("moves the focus at once, and never back a moment later", async () => {
    /* A slow machine: the next frame comes when the person is typing already. */
    const late: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((call) => late.push(call));
    render(<QuickAdd kinds={["Note", "Task"].map((name) => ({ id: name, name, icon: null, placeholder: `Write a ${name}` }))} onAdd={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Add something" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Note" }));
    fireEvent.click(screen.getByRole("button", { name: "Task" }));
    const field = screen.getByPlaceholderText("Write a Task");
    act(() => late.splice(0).forEach((call) => call(0)));
    expect(document.activeElement).toBe(field);

    fireEvent.keyDown(field, { key: "Escape" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Task" }));
  });

  it("opens the file once it is there", async () => {
    const onOpen = vi.fn();
    render(<DownloadButton name="Report.pdf" size="2 MB" onDownload={async (report) => report(1)} onOpen={onOpen} />);
    await userEvent.click(screen.getAllByRole("button")[0]);
    await waitFor(() => {
      fireEvent.click(screen.getAllByRole("button")[0]);
      expect(onOpen).toHaveBeenCalled();
    }, { timeout: 4000 });
  });
});

describe("PhotoViewer and DateRibbon", () => {
  it("opens a photo and closes it with Escape", async () => {
    render(<PhotoViewer photos={[{ id: "1", src: "/a.webp", alt: "A bowl" }, { id: "2", src: "/b.webp", alt: "A vase" }]} />);
    await userEvent.click(screen.getAllByRole("button")[0]);
    const photo = await screen.findByRole("dialog");
    await waitFor(() => expect(photo.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(photo.hasAttribute("inert")).toBe(true));
  });

  it("never lets a stay run over a day that is taken", async () => {
    const onChange = vi.fn();
    render(<DateRibbon defaultValue={{ from: "2027-03-01", to: "2027-03-02" }} taken={["2027-03-12"]} onChange={onChange} />);
    const day = (n: number) => screen.getByRole("button", { name: new RegExp(`March ${n}\\b`) });
    fireEvent.click(day(10), { detail: 0 });
    fireEvent.click(day(15), { detail: 0 });
    for (const [stay] of onChange.mock.calls) expect(stay.from < "2027-03-12" && stay.to > "2027-03-12").toBe(false);
  });
});

describe("VoteList, ResponseBars and PasswordField", () => {
  it("lets an idea climb with a vote, and puts it back when the vote fails", async () => {
    const answers = [undefined, { error: "Sign in to vote." }];
    render(<VoteList ideas={[{ id: "a", title: "First", votes: 5 }, { id: "b", title: "Second", votes: 5 }]} onVote={async () => answers.shift()} />);
    const order = () => screen.getAllByRole("button").map((one) => (one.textContent!.includes("Second") || one.getAttribute("aria-label")?.includes("Second") ? "b" : "a")).join("");
    expect(order()).toBe("ab");
    await userEvent.click(screen.getByRole("button", { name: /Second/ }));
    await waitFor(() => expect(order()).toBe("ba"));
    await userEvent.click(screen.getByRole("button", { name: /First/ }));
    expect(await screen.findByText("Sign in to vote.")).toBeTruthy();
    expect(order()).toBe("ba");
  });

  it("adds the new check at the end", async () => {
    render(<ResponseBars name="api" checks={[{ id: "1", ms: 40, when: "9:00" }, { id: "2", ms: 50, when: "9:01" }]} onCheck={async () => ({ id: "3", ms: 77, when: "9:02" })} />);
    await userEvent.click(screen.getByRole("button", { name: "Check now" }));
    expect(await screen.findByText("77")).toBeTruthy();
  });

  it("says strong only when every rule is met, and suggests one that is", async () => {
    const onChange = vi.fn();
    render(<PasswordField onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("New password"), "short");
    expect(onChange.mock.lastCall).toEqual(["short", false]);
    await userEvent.click(screen.getByRole("button", { name: "Suggest a password" }));
    expect(onChange.mock.lastCall![1]).toBe(true);
  });
});
