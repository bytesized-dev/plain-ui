import { DOCS_SECTIONS, SECTIONS, type Section, type SectionId } from "@/lib/find";
import type { Entry } from "@/lib/library";
import { DOCS_START, START, type Start } from "@/lib/search-start";
import { loadAll, loadDocs } from "@/lib/use-library";

/*
 * One search window, and what it looks in at each place. The website searches everything. A place of
 * its own, such as the docs, searches what people come there for, and its last row goes on with the
 * same words in everything.
 */
export type SearchScope = {
  /** The name of the window and its field. */
  label: string;
  placeholder: string;
  /** The way back from everything: "Back to docs". */
  back: string;
  /** The first of the filters, which leaves nothing out. */
  all: string;
  /** The other filters, and how the results are grouped. */
  sections: Section[];
  /** The results are one list, and a filter only narrows it. */
  flat?: boolean;
  /** The group that stays under the others, however good its matches are. */
  last?: SectionId;
  load: () => Promise<Entry[]>;
  /** What it shows before anyone types: these pages, until something was opened if `viewed` is on. */
  start: Start;
  viewed?: boolean;
  /** Words to try, before anyone types. Each one has to find something good. */
  words: string[];
  /** Words to try when nothing fits. */
  ideas: string[];
  /** See `find`. */
  docs?: boolean;
  /** A pick happens on the page itself, without leaving it. What it answers runs once the window is closed. */
  pick?: (entry: Entry) => () => void;
  /** Entries that are not listed here, and are only counted when they match. */
  beyond?: Entry[];
  /** A line at the bottom of the window. `more` is how many of `beyond` match. `close` closes it, and runs what it is given after that. */
  foot?: (more: number, close: (then?: () => void) => void) => React.ReactNode;
  /** What it says when no entry fits, before the words that were typed. */
  nothing?: string;
};

export const SEARCH_ALL: SearchScope = {
  label: "Search",
  placeholder: "Search by name or need",
  back: "Back",
  all: "All",
  sections: SECTIONS,
  load: loadAll,
  start: START,
  viewed: true,
  words: ["Sign in", "Checkout", "Onboarding", "Calendar", "Settings", "Data table"],
  ideas: ["sign in", "checkout", "calendar"],
};

export const SEARCH_SCOPES = {
  all: SEARCH_ALL,
  docs: {
    label: "Search docs",
    placeholder: "Search the docs",
    back: "Back to docs",
    all: "All",
    sections: DOCS_SECTIONS,
    last: "components",
    load: loadDocs,
    start: DOCS_START,
    words: [],
    ideas: ["install", "dark mode", "keyboard"],
    docs: true,
  },
} satisfies Record<string, SearchScope>;
export type ScopeId = keyof typeof SEARCH_SCOPES;
