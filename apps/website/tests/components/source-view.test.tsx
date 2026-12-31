/* The Code tab of a screen: the file is not in the page, and comes when someone opens the tab. */
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";

import { SourceView } from "@/components/docs/source-view";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

afterEach(() => vi.restoreAllMocks());

const FILE = '<pre class="shiki" tabindex="0"><code><span class="s">const</span> a &lt; b &amp;&amp; c;</code></pre>';
const answer = () => new Response(FILE);

/* What was asked for outlives a page, so every test has an address of its own. */
function show(address: string) {
  return render(
    <Tabs defaultValue="preview">
      <TabsList>
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="code">Code</TabsTrigger>
      </TabsList>
      <TabsContent value="preview">The screen</TabsContent>
      <TabsContent value="code">
        <SourceView address={address} />
      </TabsContent>
    </Tabs>,
  );
}

test("nothing is asked for until someone opens Code, and then once", async () => {
  const user = userEvent.setup();
  const asked = vi.spyOn(globalThis, "fetch").mockImplementation(async () => answer());
  show("/api/source/once");
  expect(asked).not.toHaveBeenCalled();
  await user.click(screen.getByRole("tab", { name: "Code" }));
  await waitFor(() => expect(screen.getByRole("tabpanel", { name: "Code" }).querySelector("pre")!.textContent).toBe("const a < b && c;"));
  await user.click(screen.getByRole("tab", { name: "Preview" }));
  await user.click(screen.getByRole("tab", { name: "Code" }));
  expect(asked).toHaveBeenCalledTimes(1);
});

test("the keyboard opens it, and it says that it waits", async () => {
  const user = userEvent.setup();
  let arrive: (file: Response) => void;
  vi.spyOn(globalThis, "fetch").mockImplementation(() => new Promise((done) => { arrive = done; }));
  show("/api/source/keys");
  act(() => screen.getByRole("tab", { name: "Preview" }).focus());
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("status").textContent).toBe("Loading the code");
  arrive!(answer());
  await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
  expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Code" }));
});

test("a connection that drops can be tried again, and focus goes on to the code", async () => {
  const user = userEvent.setup();
  const asked = vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
  show("/api/source/drops");
  await user.click(screen.getByRole("tab", { name: "Code" }));
  expect((await screen.findByRole("alert")).textContent).toBe("The code did not load.");
  const again = screen.getByRole("button", { name: "Try again" });
  await user.click(again);
  await waitFor(() => expect(again.textContent).toBe("Try again"));
  expect(document.activeElement).toBe(again);
  /* A page that is an error is not the code. */
  asked.mockResolvedValueOnce(new Response("Gone", { status: 500 }));
  await user.click(again);
  await waitFor(() => expect(again.textContent).toBe("Try again"));
  asked.mockResolvedValue(answer());
  await user.click(again);
  await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  expect(document.activeElement?.tagName).toBe("PRE");
});
