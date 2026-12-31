/*
 * The list of people who want to hear when Pro is on sale. The live site answers it itself (cloudflare-worker.ts) and
 * keeps it in a database of Cloudflare. No email is ever in an address or a log.
 */

/** The part of the database of Cloudflare that this uses. */
export type EmailDatabase = { prepare: (sql: string) => { bind: (...values: unknown[]) => { first: () => Promise<unknown>; run: () => Promise<unknown> } } };
/** Counts how often a key was seen in the last minute. Cloudflare keeps the count, and nothing of it reaches the database. */
export type TryLimit = { limit: (one: { key: string }) => Promise<{ success: boolean }> };
export type EmailList = { EMAILS: EmailDatabase; TRIES: TryLimit };

/** An email is far smaller. */
const LARGEST = 8_000;

const say = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const refuse = (status: number, error: string) => say({ error }, status);

/** What a person typed as a clean email, or nothing when it can't be one. */
export function emailOf(given: unknown) {
  if (typeof given !== "string") return;
  const email = given.trim().toLowerCase();
  /* It starts with a letter or a number, so a spreadsheet never reads it as a formula. */
  const looksRight = /^[\p{L}\p{N}_][^\s@,;:"'<>()[\]\\]*@[\p{L}\p{N}](?:[\p{L}\p{N}-]*\.)+[\p{L}\p{N}-]{2,}$/u.test(email);
  return looksRight && email.length <= 254 && !email.includes("..") && !email.includes(".@") ? email : undefined;
}

/** Where a request comes from. One home has a whole block of the new long addresses, so only the part that stays the same counts. */
export function placeOf(request: Request) {
  const address = request.headers.get("CF-Connecting-IP") ?? "unknown";
  if (!address.includes(":")) return address;
  const [start, end] = address.split("::");
  const first = start ? start.split(":") : [];
  const last = end ? end.split(":") : [];
  const all = end === undefined ? first : [...first, ...Array(Math.max(0, 8 - first.length - last.length)).fill("0"), ...last];
  return all.slice(0, 4).join(":");
}

async function bodyOf(request: Request): Promise<Record<string, unknown> | undefined> {
  if (!request.headers.get("Content-Type")?.startsWith("application/json")) return;
  const text = await request.text();
  if (text.length > LARGEST) return;
  try {
    const body: unknown = JSON.parse(text);
    return body && typeof body === "object" ? (body as Record<string, unknown>) : undefined;
  } catch {}
}

/** Puts an email on the list, or takes it off. */
export async function answerList(request: Request, { EMAILS, TRIES }: EmailList, leaving: boolean) {
  if (request.method !== "POST") return refuse(405, "Not allowed.");
  /* A page of someone else can't put a visitor on the list. */
  if (request.headers.get("Origin") !== new URL(request.url).origin) return refuse(403, "Do this on our own page.");
  try {
    if (!(await TRIES.limit({ key: placeOf(request) })).success) return refuse(429, "That was a lot of tries. Wait a minute and try again.");
    const body = await bodyOf(request);
    const email = emailOf(body?.email);
    if (!email) return refuse(400, "That email doesn't look right. Check it and try again.");
    if (leaving) {
      /* The answer never says who was on the list. */
      await EMAILS.prepare("DELETE FROM people WHERE email = ?1").bind(email).run();
      return say({ left: true });
    }
    /* People never see this field. A program that fills in everything thinks that it worked. */
    if (body?.website) return say({ joined: true });
    const added = await EMAILS.prepare("INSERT INTO people (email, joined_at) VALUES (?1, ?2) ON CONFLICT DO NOTHING RETURNING email").bind(email, Date.now()).first();
    return say({ joined: added !== null });
  } catch (error) {
    /* What went wrong, without what the person typed. */
    console.error("The list of emails:", error instanceof Error ? error.message : "failed");
    return refuse(500, "Something went wrong on our side. Try again in a minute.");
  }
}
