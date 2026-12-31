/*
 * The docs and design system pages of the site, and what its sidebar lists. It is apart from
 * lib/catalog.ts, which holds only what the kit has.
 */
import { CHANGELOG } from "@/lib/site";

/** `words` also find the page in the search and the sidebar, on top of its title. */
export type DocLink = { href: string; title: string; text: string; words?: string };

/* The guides under /docs, in reading order. */
export const DOC_PAGES: DocLink[] = [
  { href: "/docs", title: "Introduction", text: "What Plain UI is and how the pieces fit.", words: "overview start about" },
  { href: "/docs/installation", title: "Installation", text: "Four steps with the shadcn CLI.", words: "install setup shadcn cli registry update updating upgrade monorepo alias providers tooltip toast" },
  { href: "/docs/first-page", title: "Build your first page", text: "From an empty folder to a working login.", words: "tutorial quickstart login auth nextjs" },
  { href: "/docs/components", title: "Using components", text: "Files you own, with props and classes.", words: "props classname variants translate labels import" },
  { href: "/docs/screens", title: "Using screens", text: "Whole pages: your data, actions and name.", words: "blocks pages flows callbacks logo appname onboarding login templates" },
  { href: "/docs/icons", title: "Using icons", text: "Install, style and animate Plain UI's icons.", words: "svg variant styles animation play aria label" },
  { href: "/docs/theming", title: "Theming", text: "Your colours, radius and accent, in your own CSS.", words: "brand colour color fonts radius tokens css variables customize" },
  { href: "/docs/dark-mode", title: "Dark mode", text: "One class, and a script to stop the flash.", words: "light theme system color-scheme flash" },
  { href: "/docs/accessibility", title: "Accessibility", text: "What the kit handles for you, and what is still yours.", words: "a11y keyboard contrast rtl right to left screen reader wcag focus" },
  { href: "/docs/ai-agents", title: "Using with AI agents", text: "Give Plain UI to a coding agent or a chat.", words: "llms markdown prompt rules claude chatgpt" },
  { href: "/docs/mcp", title: "MCP server", text: "One URL that gives your coding agent the whole kit.", words: "claude codex vscode gemini cursor grok devin tools" },
  { href: "/docs/pro", title: "Free and Pro", text: "What is free, what is paid, and the license.", words: "license licence mit price pricing refund skills license key account" },
  { href: "/docs/faq", title: "FAQ", text: "Short answers to common questions.", words: "help support bug report contribute browsers figma questions" },
  ...(CHANGELOG ? [{ href: "/docs/changelog", title: "Changelog", text: "What is new in Plain UI.", words: "releases versions updates news what is new" }] : []),
];

/* The design system under /design-system. What each page says is in lib/docs. */
export const DESIGN_PAGES: DocLink[] = [
  { href: "/design-system", title: "Overview", text: "The rules behind the kit, and the tokens that carry them." },
  { href: "/design-system/colour", title: "Colour and depth", text: "Every colour, the shadows, and what sits above what.", words: "color dark light surfaces accent shadows layers z-index overlay" },
  { href: "/design-system/typography", title: "Type and spacing", text: "Fonts, sizes, density, spacing and corners.", words: "typography fonts weight text size density compact grid radius corners rounded" },
  { href: "/design-system/motion", title: "Motion", text: "Short, and only where it explains something." },
  { href: "/design-system/iconography", title: "Icons and focus", text: "Plain UI's own icons, and the outline that shows keyboard focus.", words: "iconography ring keyboard outline" },
];

/** What the sidebar of the docs lists, without the texts of the pages. */
export type NavIndex = Record<"docs" | "design", { href: string; title: string; words?: string }[]>;

export const navIndex = (): NavIndex => ({
  docs: DOC_PAGES.map(({ href, title, words }) => ({ href, title, words })),
  design: DESIGN_PAGES.map(({ href, title, words }) => ({ href, title, words })),
});
