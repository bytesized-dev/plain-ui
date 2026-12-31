/*
 * What the checks of this commit have to look at, for ci.yml and browsers.yml. It runs at the root of the repository, before
 * anything is installed, so it imports nothing but node's own modules: node --no-warnings apps/website/scripts/ci-plan.ts
 *
 * Prints, the way GitHub reads the answer of a step:
 *   kit, site     1 when that half is checked. A change to the kit is checked in the website too, which uses its files
 *   release       1 for the pull request of a release or a hotfix. The push to its branch starts the complete browser test
 *   ref           for such a pull request the commit of its branch, so that what is checked is what goes live
 *   reuse         1 when the merge of a release has exactly the files that its pull request was checked with
 */
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

import { inSite } from "./kit-files.mjs";
import { github, mergeOf, type Ask } from "./release-tested.ts";

/** The two checks of ci.yml that main requires. */
export const CHECKS = ["Lint, types, lists, tests and build", "Install every item into a fresh Next app"];
export const RELEASE = /^(release|hotfix)\/\d+\.\d+\.\d+$/;

/** What only the kit reads. Any other file outside apps/ can change the website. */
const KIT_ONLY = /^(preview|e2e|tests|skills|\.claude|\.agents)\/|^(?!README)[^/]+\.md$|^(playwright|vitest)\.config\./;
/** What only the website reads. The notes are for both, and the website checks them. */
const SITE_ONLY = /^(apps|\.changes)\//;
/** What of the website the kit's browser tests open (e2e/), and what builds it. */
const KIT_OPENS = /^apps\/website\/(app\/(view|\(forms\))\/|app\/layout\.tsx$|lib\/site-look\.ts$|components\/site\/part-toasts\.tsx$|next\.config\.ts$|package\.json$|pnpm-lock\.yaml$)/;

export function halves(files: string[]) {
  /* A change with no files is one we can't read. */
  if (!files.length) return { kit: true, site: true };
  return { kit: files.some((file) => !SITE_ONLY.test(file) || KIT_OPENS.test(file)), site: files.some((file) => !KIT_ONLY.test(file) || inSite(file) !== undefined) };
}

/** Throws, with the reason, unless ci.yml passed on the pull request of this release, with the same files. */
export async function checked(ask: Ask, sha: string) {
  const { head } = await mergeOf(ask, sha);
  const home = head.repo?.full_name;
  if (!RELEASE.test(head.ref)) throw new Error(`${head.ref} is not the branch of a release`);
  const { workflow_runs } = (await ask(`actions/workflows/ci.yml/runs?event=pull_request&head_sha=${head.sha}&per_page=100`)) as { workflow_runs: { id: number; run_number: number; event: string; head_sha: string; head_branch: string; head_repository: { full_name: string } | null; status: string; conclusion: string | null }[] };
  /* A fork can open a pull request with the same commit and the same branch name. */
  const [run] = workflow_runs.filter((one) => one.event === "pull_request" && one.head_sha === head.sha && one.head_branch === head.ref && home && one.head_repository?.full_name === home).sort((one, other) => other.run_number - one.run_number);
  if (run?.status !== "completed" || run.conclusion !== "success") throw new Error(`the checks of ${head.sha} are ${run?.conclusion ?? run?.status ?? "missing"}`);
  const { jobs } = (await ask(`actions/runs/${run.id}/jobs?filter=latest&per_page=100`)) as { jobs: { name: string; conclusion: string | null }[] };
  for (const name of CHECKS) if (jobs.filter((one) => one.name === name && one.conclusion === "success").length !== 1) throw new Error(`"${name}" is not green on ${head.sha}`);
  return head.sha;
}

type Event = { name?: string; headRef?: string; headSha?: string; fork?: boolean; sha?: string };

export async function plan(event: Event, files: () => string[], ask: Ask) {
  if (event.name === "pull_request") {
    /* A fork can name its branch anything, so its name counts for nothing. */
    if (!event.fork && event.headSha && RELEASE.test(event.headRef ?? "")) return { kit: true, site: true, release: true, ref: event.headSha, reuse: false };
    return { ...halves(files()), release: false, ref: "", reuse: false };
  }
  const everything = { kit: true, site: true, release: false, ref: "", reuse: false };
  if (event.name !== "push" || !event.sha) return everything;
  try {
    console.error(`These are the files that were checked as ${await checked(ask, event.sha)}, so they are not checked again.`);
    return { ...everything, reuse: true };
  } catch (error) {
    /* Any doubt means that everything runs. */
    console.error(`Everything is checked: ${(error as Error).message}`);
    return everything;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { GITHUB_EVENT_NAME, HEAD_REF, HEAD_SHA, FORK, GITHUB_SHA } = process.env;
  /* The checkout is the pull request merged into its base, and the first parent is that base. */
  const files = () => execFileSync("git", ["diff", "--name-only", "--no-renames", "-z", "HEAD^1", "HEAD"], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\0").filter(Boolean);
  const answer = await plan({ name: GITHUB_EVENT_NAME, headRef: HEAD_REF, headSha: HEAD_SHA, fork: FORK !== "false", sha: GITHUB_SHA }, files, github);
  for (const [name, value] of Object.entries(answer)) console.log(`${name}=${value === true ? 1 : value || ""}`);
}
