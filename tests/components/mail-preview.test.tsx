// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { ParleyMailPreview } from "@/components/parley/blocks/mail-preview";
import { START_THEME } from "@/lib/form-model";

const mail = (text: string, language = "en") => ({ to: [], subject: "Welcome", text, rows: [], by: "Fernhill Studio", theme: START_THEME, language });

/* Loading the frame again for each letter loses the last one in Safari. */
it("shows a new email without loading the frame again", () => {
  const { rerender } = render(<ParleyMailPreview mail={mail("Your shelf")} />);
  const frame = screen.getByTitle<HTMLIFrameElement>("Your email, as it arrives");
  const loaded = frame.getAttribute("srcdoc");
  rerender(<ParleyMailPreview mail={mail("Your shelf is ready.", "de")} />);

  expect(frame.getAttribute("srcdoc")).toBe(loaded);
  expect(frame.contentDocument!.querySelector("p")!.textContent).toBe("Your shelf is ready.");
  expect(frame.contentDocument!.documentElement.lang).toBe("de");
});

it("waits for a frame that has no page in it yet, and then shows the newest email", () => {
  const { rerender } = render(<ParleyMailPreview mail={mail("Your shelf")} />);
  const frame = screen.getByTitle<HTMLIFrameElement>("Your email, as it arrives");
  frame.contentDocument!.documentElement.remove();
  rerender(<ParleyMailPreview mail={mail("Your shelf is ready.")} />);
  expect(frame.contentDocument!.documentElement).toBeNull();

  frame.contentDocument!.append(frame.contentDocument!.createElement("html"));
  fireEvent.load(frame);
  expect(frame.contentDocument!.querySelector("p")!.textContent).toBe("Your shelf is ready.");
});
