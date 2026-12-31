import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { KeyReveal } from "@/components/ui/key-reveal";
import { SetupSteps } from "@/components/ui/setup-steps";
import { UploadTray } from "@/components/ui/upload-tray";

/* With less motion each part jumps to where it ends, so nothing here waits for a frame. */
beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce"), addEventListener() {}, removeEventListener() {} }));
});

describe("KeyReveal", () => {
  const letters = () => [...document.querySelectorAll('[data-slot="key-reveal"] .font-mono.absolute')].map((tile) => tile.textContent).join("");

  it("keeps the letters off the page until someone asks for them, and hides them again", () => {
    vi.useFakeTimers();
    try {
      render(<KeyReveal prefix="live_" secret="abcdefghij" hideAfter={3} />);
      expect(letters()).toBe("");
      expect(document.body.textContent).not.toContain("abcdef");
      fireEvent.click(screen.getByRole("button", { name: "Show the key" }));
      expect(letters()).toBe("abcdefghij");
      expect(screen.getByText("The key is live_abcdefghij")).toBeTruthy();
      act(() => void vi.advanceTimersByTime(3000));
      expect(screen.getByRole("button", { name: "Show the key" })).toBeTruthy();
      act(() => void vi.advanceTimersByTime(800));
      expect(letters()).toBe("");
    } finally {
      vi.useRealTimers();
    }
  });

  it("asks once more before it makes a new key, and says why when that fails", async () => {
    const onRoll = vi.fn(async () => ({ error: "Only an owner can do that." }));
    render(<KeyReveal secret="abcdefghij" onRoll={onRoll} />);
    await userEvent.click(screen.getByRole("button", { name: "New key" }));
    /* A double click is over before anyone can read the question. */
    await userEvent.click(screen.getByRole("button", { name: "Stop the old key?" }));
    expect(onRoll).not.toHaveBeenCalled();
    await waitFor(() => {
      fireEvent.click(screen.getByRole("button", { name: "Stop the old key?" }));
      expect(onRoll).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText("Only an owner can do that.")).toBeTruthy();
    expect(letters()).toBe("");
  });

  it("has no button for a new key without onRoll", () => {
    render(<KeyReveal secret="abc" />);
    expect(screen.queryByRole("button", { name: "New key" })).toBeNull();
  });
});

describe("SetupSteps", () => {
  const steps = ["one", "two", "three"].map((id) => ({ id, title: `Title ${id}`, text: `Text ${id}`, action: `Do ${id}` }));

  it("goes back to a step that was skipped, then moves the focus to the closing words", async () => {
    const onClose = vi.fn();
    render(<SetupSteps steps={steps} defaultDone={["one"]} onDo={async () => {}} onClose={onClose} />);
    await userEvent.click(screen.getByRole("button", { name: "Next step" }));
    await userEvent.click(screen.getByRole("button", { name: "Do three" }));
    expect(await screen.findByText("Title two")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Do two" }));
    const end = await screen.findByText("You are all set");
    expect(screen.getByText("3 of 3 done")).toBeTruthy();
    expect(document.activeElement).toBe(end);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("stays on a step that failed and says why", async () => {
    render(<SetupSteps steps={steps} onDo={() => ({ error: "Not yet." })} />);
    await userEvent.click(screen.getByRole("button", { name: "Do one" }));
    expect(await screen.findByText("Not yet.")).toBeTruthy();
    expect(screen.getByText("0 of 3 done")).toBeTruthy();
  });

  it("follows the steps the app says are done, and moves the focus to the end when the app is faster", async () => {
    const { rerender } = render(<SetupSteps steps={steps} done={[]} />);
    rerender(<SetupSteps steps={steps} done={["one", "two"]} />);
    expect(screen.getByText("Title three")).toBeTruthy();
    const onDo = () => rerender(<SetupSteps steps={steps} done={["one", "two", "three"]} onDo={onDo} />);
    rerender(<SetupSteps steps={steps} done={["one", "two"]} onDo={onDo} />);
    screen.getByRole("button", { name: "Do three" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toBe(await screen.findByText("You are all set"));
    rerender(<SetupSteps steps={steps} done={[]} onDo={onDo} />);
    expect(screen.getByText("Title one")).toBeTruthy();
  });

  it("draws nothing without steps", () => {
    render(<SetupSteps steps={[]} />);
    expect(document.querySelector('[data-slot="setup-steps"]')).toBeNull();
  });
});

describe("UploadTray", () => {
  const input = () => document.querySelector<HTMLInputElement>('[data-slot="upload-tray"] input')!;
  const file = (name: string, type = "text/plain") => new File(["words"], name, { type });

  it("sends a file, shows why it failed and sends it again", async () => {
    const onUpload = vi.fn().mockResolvedValueOnce({ error: "The connection was lost." }).mockResolvedValueOnce(undefined);
    render(<UploadTray onUpload={onUpload} />);
    await userEvent.upload(input(), file("a.txt"));
    expect(await screen.findByText("The connection was lost.")).toBeTruthy();
    expect(screen.getByText("1 did not arrive")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Try a.txt again" }));
    expect(await screen.findByText("1 file, 1 KB")).toBeTruthy();
    expect(onUpload).toHaveBeenCalledTimes(2);
  });

  it("stops the request of a file that is taken away while it uploads", async () => {
    let signal: AbortSignal | undefined;
    render(<UploadTray onUpload={(_, tools) => new Promise<void>(() => (signal = tools.signal))} />);
    await userEvent.upload(input(), file("a.txt"));
    await userEvent.click(screen.getByRole("button", { name: "Stop a.txt" }));
    expect(signal?.aborted).toBe(true);
    await waitFor(() => expect(screen.queryByText("a.txt")).toBeNull());
  });

  it("puts a file back when it could not be removed, and leaves out the wrong ones", async () => {
    const onUpload = vi.fn();
    render(<UploadTray accept="image/*" defaultFiles={[{ id: "x", name: "x.png", size: 10 }]} onUpload={onUpload} onRemove={() => ({ error: "Still in use." })} />);
    await userEvent.click(screen.getByRole("button", { name: "Remove x.png" }));
    expect(await screen.findByText("Still in use.")).toBeTruthy();
    expect(screen.getByText("1 file, 1 KB")).toBeTruthy();
    fireEvent.drop(document.querySelector('[data-slot="upload-tray"]')!, { dataTransfer: { types: ["Files"], files: [file("notes.txt")] } });
    expect(await screen.findByText("notes.txt is of another kind.")).toBeTruthy();
    expect(onUpload).not.toHaveBeenCalled();
  });

  it("sends three at a time, and takes one away by the id the server gave it", async () => {
    const ends: ((answer: unknown) => void)[] = [];
    const onUpload = vi.fn(() => new Promise((end) => ends.push(end)));
    const onRemove = vi.fn();
    render(<UploadTray accept="*/*" onUpload={onUpload} onRemove={onRemove} />);
    await userEvent.setup({ applyAccept: false }).upload(input(), ["a", "b", "c", "d", "e"].map((name) => file(name, "image/png")));
    expect(onUpload).toHaveBeenCalledTimes(3);
    await act(async () => ends[0]({ id: 42 }));
    expect(onUpload).toHaveBeenCalledTimes(4);
    await userEvent.click(screen.getByRole("button", { name: "Stop b" }));
    expect(onUpload).toHaveBeenCalledTimes(5);
    await userEvent.click(screen.getByRole("button", { name: "Remove a" }));
    expect(onRemove).toHaveBeenCalledWith({ id: "42", name: "a", size: 5 });
  });

  it("sends the files again that were cut off when its page was hidden", async () => {
    const ends: (() => void)[] = [];
    const signals: AbortSignal[] = [];
    const onUpload = vi.fn((_: File, { signal }: { signal: AbortSignal }) => new Promise<void>((end) => void (ends.push(end), signals.push(signal))));
    const page = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <UploadTray onUpload={onUpload} />
      </Activity>
    );
    const { rerender } = render(page("visible"));
    await userEvent.upload(input(), ["a.txt", "b.txt", "c.txt", "d.txt"].map((name) => file(name)));
    rerender(page("hidden"));
    expect(signals.map((signal) => signal.aborted)).toEqual([true, true, true]);
    await act(async () => ends.forEach((end) => end()));
    expect(onUpload).toHaveBeenCalledTimes(3);
    rerender(page("visible"));
    expect(onUpload.mock.calls.slice(3).map(([sent]) => sent.name)).toEqual(["a.txt", "b.txt", "c.txt"]);
    await act(async () => ends[3]());
    await act(async () => ends.slice(4).forEach((end) => end()));
    expect(screen.getByText("4 files, 1 KB")).toBeTruthy();
    expect(onUpload.mock.calls.slice(3).map(([sent]) => sent.name)).toEqual(["a.txt", "b.txt", "c.txt", "d.txt"]);
  });

  it("keeps the focus in the row of a file that is tried again", async () => {
    const onUpload = vi.fn().mockResolvedValueOnce({ error: "Lost." }).mockReturnValue(new Promise(() => {}));
    render(<UploadTray onUpload={onUpload} />);
    await userEvent.upload(input(), file("a.txt"));
    (await screen.findByRole("button", { name: "Try a.txt again" })).focus();
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Stop a.txt" }));
  });

  it("moves the focus to the file beside the one that is removed", async () => {
    render(<UploadTray defaultFiles={[{ id: "x", name: "x.png", size: 10 }, { id: "y", name: "y.png", size: 10 }]} onUpload={() => {}} onRemove={() => {}} />);
    screen.getByRole("button", { name: "Remove y.png" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove x.png" }));
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Add files" }));
  });
});
