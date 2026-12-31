/*
 * Puts the id of the database of emails into wrangler.jsonc, right before the live site is published. The id is not a
 * secret, but it is nobody's business, so it is a variable of the environment `production` and not in this repository.
 *
 *   EMAILS_DATABASE_ID=<id> node --no-warnings scripts/wrangler-ids.ts
 */
import { readFileSync, writeFileSync } from "node:fs";

const FILE = "wrangler.jsonc";
const id = process.env.EMAILS_DATABASE_ID ?? "";

if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) {
  console.error("EMAILS_DATABASE_ID is not set, or is not the id of a database. docs/CLOUDFLARE.md says where it belongs.");
  process.exit(1);
}
const before = readFileSync(FILE, "utf8");
const after = before.replaceAll('"database_id": "EMAILS_DATABASE_ID"', `"database_id": "${id}"`);
if (after === before) {
  console.error(`${FILE} has no place for the id, so nothing was changed.`);
  process.exit(1);
}
writeFileSync(FILE, after);
console.log(`The id of the database is in ${FILE}. Don't commit it.`);
