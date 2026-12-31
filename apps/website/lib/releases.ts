/*
 * Release notes and release files. A pull request adds a note to
 * .changes/unreleased/, and a release turns the notes into
 * content/releases/<version>.md. The changelog page, check:consistency and
 * scripts/release.ts all read them here.
 *
 * scripts/release.ts runs with plain node and no install, so this file
 * imports nothing but node's own modules.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const NOTES_DIR = ".changes/unreleased";
export const RELEASES_DIR = "content/releases";
/** The title, the picture and the introduction of the next release, while it is being made. */
export const NEXT_FILE = ".changes/next-release.md";
/** The pictures of the changelog, each in light and dark. `pnpm changelog:picture` makes them. */
export const PICTURES_DIR = "public/changelog";

/** What package.json and lib/site.ts say until there is a release. */
export const UNRELEASED = "0.0.0";

/** The note types, in the order they are listed, with the heading each gets. Internal notes are never published. */
export const NOTE_TYPES = { breaking: "Breaking", new: "New", improved: "Improved", fixed: "Fixed", internal: "Internal" } as const;
export type NoteType = keyof typeof NOTE_TYPES;

/** A note with a title has a picture too. It stands large at the top of its release. */
export type Note = { type: NoteType; text: string; pr?: number; title?: string; image?: string };
/** `unseen` says that there is nothing to show a picture of (`image: none`). */
export type NoteFile = Note & { path: string; unseen?: boolean };

/** Registry items by what happened to them since the last release. */
export type Items = { added: string[]; changed: string[]; removed: string[] };

/** `from` is the commit the release was written on, so writing it again always changes the file. */
export type Release = { version: string; date: string; from: string; title: string; image?: string; intro?: string; notes: Note[]; items: Items };
export type NextRelease = Pick<Release, "title" | "image" | "intro">;

const ITEMS_HEADING = "Registry items";
const ITEM_LABELS = { added: "Added", changed: "Changed", removed: "Removed" } as const;
const TYPES = Object.keys(NOTE_TYPES) as NoteType[];

/** The two files of a picture, by the name a note gives it. */
export const pictureFiles = (name: string) => (["light", "dark"] as const).map((mode) => `/changelog/${name}-${mode}.webp`);

/* A note about one thing of the library starts with the link to it, and is listed with its small picture. */
const ITEM = /^\[([^\]]+)\]\((\/(?:products|screens|blocks|components|gradients|skills)\/[a-z0-9/-]+)\)(?:: *| (?!and \[))/;

/** The thing of the library a note is about, and what it says after the name. */
export function itemOf({ text }: Note) {
  const found = text.match(ITEM);
  if (!found) return;
  const rest = text.slice(found[0].length);
  return { name: found[1], href: found[2], text: rest.charAt(0).toUpperCase() + rest.slice(1) };
}

/** People can see this change, and the note has no picture of it. */
export const lacksPicture = (note: NoteFile) => ["new", "improved"].includes(note.type) && !note.image && !note.unseen && !itemOf(note);

export const isVersion = (value: string) => /^\d+\.\d+\.\d+$/.test(value);

/** Sorts versions from old to new. */
export function compareVersions(a: string, b: string) {
  const left = a.split(".").map(Number);
  const right = b.split(".").map(Number);
  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
}

/* `---`, `key: value` lines, `---`, then the body. */
function frontmatter(source: string, file: string) {
  const match = source.replaceAll("\r\n", "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: it has to start with a --- block`);
  const fields: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const field = line.match(/^([a-z]+): *(.+)$/);
    if (!field) throw new Error(`${file}: "${line}" is not a "name: value" line`);
    fields[field[1]] = field[2].trim();
  }
  return { fields, body: match[2].trim() };
}

function only(fields: Record<string, string>, names: string[], file: string) {
  for (const name of Object.keys(fields)) if (!names.includes(name)) throw new Error(`${file}: "${name}" is not a field. Use ${names.join(" and ")}`);
}

function checkText(text: string, file: string) {
  if (!text) throw new Error(`${file}: it has no text`);
  if (/[–—]/.test(text)) throw new Error(`${file}: no en or em dashes`);
  for (const [, href] of text.matchAll(/\]\(([^)]*)\)/g))
    if (!/^(\/|https:\/\/)/.test(href)) throw new Error(`${file}: the link ${href} has to start with / or https://`);
}

function checkImage(name: string, file: string) {
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`${file}: image is the name of a picture, such as icons`);
}

export function parseNote(source: string, file: string): Note & { unseen?: boolean } {
  const { fields, body } = frontmatter(source, file);
  only(fields, ["type", "pr", "title", "image"], file);
  if (!TYPES.includes(fields.type as NoteType)) throw new Error(`${file}: type has to be ${TYPES.join(", ")}`);
  if (fields.pr && !/^\d+$/.test(fields.pr)) throw new Error(`${file}: pr is a number, such as 12`);
  const text = body.replace(/\s+/g, " ");
  checkText(text, file);
  if (!text.endsWith(".")) throw new Error(`${file}: end the note with a period`);
  const { title, image } = fields;
  const unseen = image === "none";
  if (image && !unseen) checkImage(image, file);
  if (Boolean(title) !== Boolean(image && !unseen)) throw new Error(`${file}: a title and an image go together`);
  /* What someone has to act on is a line under Breaking, never a piece of news. */
  if (title && !["new", "improved"].includes(fields.type)) throw new Error(`${file}: only a new or improved note has a title and an image`);
  if (title) checkText(title, file);
  return { type: fields.type as NoteType, text, ...(fields.pr && { pr: Number(fields.pr) }), ...(unseen ? { unseen } : image && { title, image }) };
}

/** `.changes/next-release.md`: a title, a picture, and the introduction as its text. */
export function parseNext(source: string, file: string): NextRelease {
  const { fields, body } = frontmatter(source, file);
  only(fields, ["title", "image"], file);
  if (!fields.title) throw new Error(`${file}: it has no title`);
  if (fields.image) checkImage(fields.image, file);
  const intro = body.replace(/\s+/g, " ");
  checkText(`${fields.title} ${intro}`, file);
  return { title: fields.title, ...(fields.image && { image: fields.image }), ...(intro && { intro }) };
}

export function formatRelease({ date, from, title, image, intro, notes, items }: Release) {
  const parts = [`---\ndate: ${date}\nfrom: ${from}\ntitle: ${title}\n${image ? `image: ${image}\n` : ""}---`];
  if (intro) parts.push(intro);
  for (const type of TYPES) {
    const group = notes.filter((n) => n.type === type && type !== "internal");
    if (!group.length) continue;
    const said = (n: Note) => `${n.text}${n.pr ? ` (#${n.pr})` : ""}`;
    const lines = group.filter((n) => !n.title).map((n) => `- ${said(n)}`);
    parts.push(`## ${NOTE_TYPES[type]}`, ...group.filter((n) => n.title).flatMap((n) => [`### ${n.title}`, `![](${pictureFiles(n.image!)[0]})`, said(n)]));
    if (lines.length) parts.push(lines.join("\n"));
  }
  const listed = (Object.keys(ITEM_LABELS) as (keyof Items)[]).filter((key) => items[key].length);
  if (listed.length) parts.push(`## ${ITEMS_HEADING}`, listed.map((key) => `- ${ITEM_LABELS[key]}: ${items[key].map((i) => `\`${i}\``).join(", ")}`).join("\n"));
  return `${parts.join("\n\n")}\n`;
}

export function parseRelease(source: string, version: string, file: string): Release {
  if (!isVersion(version)) throw new Error(`${file}: the file name has to be a version, such as 1.2.0.md`);
  const { fields, body } = frontmatter(source, file);
  only(fields, ["date", "from", "title", "image"], file);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.date ?? "")) throw new Error(`${file}: date has to look like 2026-12-31`);
  if (!/^[0-9a-f]{40}$/.test(fields.from ?? "")) throw new Error(`${file}: from has to be a commit`);
  if (!fields.title) throw new Error(`${file}: it has no title`);
  checkText(fields.title, file);
  if (fields.image) checkImage(fields.image, file);

  const [intro, ...sections] = body.split(/^## /m);
  const release: Release = { version, date: fields.date, from: fields.from, title: fields.title, ...(fields.image && { image: fields.image }), notes: [], items: { added: [], changed: [], removed: [] } };
  if (intro.trim()) {
    release.intro = intro.trim().replace(/\s+/g, " ");
    checkText(release.intro, file);
  }
  for (const section of sections) {
    const [heading, ...rest] = section.trim().split("\n");
    const type = TYPES.find((t) => NOTE_TYPES[t] === heading && t !== "internal");
    if (!type && heading !== ITEMS_HEADING) throw new Error(`${file}: "${heading}" is not a section of a release`);
    const lines = rest.filter((l) => l.trim());
    for (let at = 0; at < lines.length; at++) {
      const line = lines[at];
      /* A title, its picture and its text, a line each. */
      if (type && line.startsWith("### ")) {
        const image = lines[at + 1]?.match(/^!\[\]\(\/changelog\/([a-z0-9-]+)-light\.webp\)$/)?.[1];
        const said = lines[at + 2]?.match(/^(?!- |#)(.*?)(?: \(#(\d+)\))?$/);
        if (!image || !said) throw new Error(`${file}: "${line}" needs its picture on the next line and its text on the one after`);
        checkText(said[1], file);
        release.notes.push({ type, title: line.slice(4), image, text: said[1], ...(said[2] && { pr: Number(said[2]) }) });
        at += 2;
        continue;
      }
      if (!line.startsWith("- ")) throw new Error(`${file}: "${line}" has to be one line that starts with "- "`);
      if (type) {
        const [, text, pr] = line.match(/^- (.*?)(?: \(#(\d+)\))?$/)!;
        checkText(text, file);
        release.notes.push({ type, text, ...(pr && { pr: Number(pr) }) });
      } else {
        const key = (Object.keys(ITEM_LABELS) as (keyof Items)[]).find((k) => line.startsWith(`- ${ITEM_LABELS[k]}: `));
        if (!key) throw new Error(`${file}: "${line}" has to start with Added, Changed or Removed`);
        release.items[key] = [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
      }
    }
  }
  if (!release.notes.length) throw new Error(`${file}: it has no notes`);
  return release;
}

/**
 * The notes people read. The first release has nothing before it to compare
 * with, so it lists only what is new.
 */
export const published = <T extends Note>(notes: T[], first: boolean) => notes.filter((n) => (first ? n.type === "new" : n.type !== "internal"));

const markdownIn = (dir: string) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")).sort() : []);

/** The notes waiting for a release, grouped by type. */
export function readNotes(root = process.cwd()): NoteFile[] {
  return markdownIn(join(root, NOTES_DIR))
    .map((file) => {
      const path = `${NOTES_DIR}/${file}`;
      return { ...parseNote(readFileSync(join(root, path), "utf8"), path), path };
    })
    .sort((a, b) => TYPES.indexOf(a.type) - TYPES.indexOf(b.type));
}

/** What the next release says about itself, once someone wrote it. */
export function readNext(root = process.cwd()): NextRelease | undefined {
  const file = join(root, NEXT_FILE);
  return existsSync(file) ? parseNext(readFileSync(file, "utf8"), NEXT_FILE) : undefined;
}

/** The pictures that are named somewhere and are not there. */
export function missingPictures(named: { image?: string }[], root = process.cwd()) {
  return named.flatMap(({ image }) => (image ? pictureFiles(image) : [])).filter((file) => !existsSync(join(root, "public", file)));
}

/** Every release that has a file, newest first. */
export function readReleases(root = process.cwd()): Release[] {
  return markdownIn(join(root, RELEASES_DIR))
    .map((file) => {
      const path = `${RELEASES_DIR}/${file}`;
      return parseRelease(readFileSync(join(root, path), "utf8"), file.replace(/\.md$/, ""), path);
    })
    .sort((a, b) => compareVersions(b.version, a.version));
}
