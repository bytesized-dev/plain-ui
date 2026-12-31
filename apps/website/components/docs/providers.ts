import { toast } from "@/components/ui/toast";
import { ChatGPTIcon, ClaudeIcon, CursorIcon, GeminiIcon, V0Icon } from "@/components/site/brand-icons";

/*
 * Where each "open in" button goes. The prompt rides in the URL where the
 * product reads one, and it is always on the clipboard too, because not every
 * product fills its box from a link. Gemini has no such link at all.
 */
export const PROVIDERS = [
  { id: "claude", label: "Claude", icon: ClaudeIcon, href: (q: string) => `https://claude.ai/new?q=${q}` },
  { id: "chatgpt", label: "ChatGPT", icon: ChatGPTIcon, href: (q: string) => `https://chatgpt.com/?q=${q}` },
  { id: "grok-build", label: "Grok Build", icon: CursorIcon, href: (q: string) => `https://cursor.com/link/prompt?text=${q}` },
  { id: "gemini", label: "Gemini", icon: GeminiIcon, href: () => "https://gemini.google.com/app" },
  { id: "v0", label: "v0", icon: V0Icon, href: (q: string) => `https://v0.app/chat?q=${q}` },
] as const;

/** Puts text on the clipboard, and says if that worked. The text may still be on its way. */
export async function copy(text: string | Promise<string>, done: string) {
  let missing = false;
  try {
    if (typeof text === "string") await navigator.clipboard.writeText(text);
    else {
      /* A promise inside the item keeps the write tied to the click, which Safari requires. */
      const blob = text.then((t) => new Blob([t], { type: "text/plain" }));
      blob.catch(() => (missing = true));
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
    }
    toast.success(done);
  } catch {
    toast.error(missing ? "Could not load it. Check your connection and try again" : "Could not reach the clipboard");
  }
}
