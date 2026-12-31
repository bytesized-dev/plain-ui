/*
 * The changelog, from the release files and the notes that wait for the next release
 * (lib/releases.ts). components/docs/changelog.tsx draws it. Its markdown and the search of the
 * docs come from the same entries. Nothing here reads the library: the MCP server loads lib/docs,
 * and must not carry what Pro has. The page looks each row up itself.
 */
import { NOTE_TYPES, itemOf, published, readNext, readNotes, readReleases, type Note, type Release } from "@/lib/releases";

import type { Block, DocContent } from "./types";

export type Row = { name: string; text: string; href: string };
type Highlight = { title: string; image: string; text: string };
export type ChangelogEntry = {
  id: string;
  /** Without these it is what the next release brings. Only staging has that. */
  version?: string;
  date?: string;
  title: string;
  image?: string;
  intro?: string;
  highlights: Highlight[];
  /** The things of the library it brings or changes, by kind. */
  groups: { id: string; title: string; rows: Row[] }[];
  /** Everything else, as lines. */
  lists: { id: string; title: string; lines: string[] }[];
};

/* By the start of their addresses. */
const GROUPS = [
  ["products", "Products"],
  ["screens", "Screens"],
  ["blocks", "Blocks"],
  ["components", "Components"],
  ["gradients", "Gradients"],
  ["skills", "Skills"],
] as const;

/* A row is one link, so its text has no links or code of its own. */
const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replaceAll("`", "");

export const day = (date: string) => new Date(date).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function entryOf(id: string, { title, image, intro, notes, items }: Pick<Release, "title" | "image" | "intro" | "notes"> & { items?: Release["items"] }) {
  const rows: Row[] = [];
  const lines: Note[] = [];
  for (const note of notes) {
    if (note.title) continue;
    const item = itemOf(note);
    /* What broke or was fixed stays a line: there the words matter. */
    if (item && ["new", "improved"].includes(note.type)) rows.push({ ...item, text: plain(item.text) });
    else lines.push(note);
  }
  const names = items ? [["Added", items.added], ["Changed", items.changed], ["Removed", items.removed]].flatMap(([label, list]) => (list.length ? [`${label as string}: ${(list as string[]).map((name) => `\`${name}\``).join(", ")}.`] : [])) : [];
  return {
    id,
    title,
    image,
    intro,
    highlights: notes.flatMap(({ title, image, text }) => (title && image ? [{ title, image, text }] : [])),
    groups: GROUPS.flatMap(([kind, title]) => {
      const group = rows.filter((row) => row.href.startsWith(`/${kind}/`));
      return group.length ? [{ id: `${id}-${kind}`, title, rows: group }] : [];
    }),
    lists: [
      ...Object.entries(NOTE_TYPES).flatMap(([type, heading]) => {
        const group = lines.filter((note) => note.type === type).map((note) => note.text);
        return group.length ? [{ id: `${id}-${type}`, title: type === "new" && (rows.length || notes.length > lines.length) ? "Also new" : heading, lines: group }] : [];
      }),
      ...(names.length ? [{ id: `${id}-items`, title: "Registry items", lines: names }] : []),
    ],
  };
}

export function changelogEntries(): ChangelogEntry[] {
  const releases = readReleases();
  /* A release empties the folder, so the live site never shows what waits. */
  const waiting = published(readNotes(), releases.length === 0);
  const next = readNext();
  return [
    ...(waiting.length ? [entryOf("next", { title: next?.title ?? "What comes next", image: next?.image, intro: next?.intro, notes: waiting })] : []),
    ...releases.map((release) => ({ ...entryOf(`v${release.version.replaceAll(".", "-")}`, release), version: release.version, date: release.date })),
  ];
}

/** The same as text, for its markdown and the search. */
export function changelog(): DocContent {
  return {
    sections: changelogEntries().map(({ id, version, date, title, intro, highlights, groups, lists }) => ({
      id,
      title,
      blocks: [
        version ? `${version}, ${day(date!)}.` : "Coming with the next release.",
        ...(intro ? [intro] : []),
        ...highlights.map((one, n): Block => ({ sub: one.title, id: `${id}-highlight-${n + 1}`, blocks: [one.text] })),
        ...groups.map((group): Block => ({ sub: group.title, id: group.id, blocks: [{ list: group.rows.map(({ name, text, href }) => `[${name}](${href}): ${text}`) }] })),
        ...lists.map((list): Block => ({ sub: list.title, id: list.id, blocks: [{ list: list.lines }] })),
      ],
    })),
  };
}
