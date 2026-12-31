/*
 * Did the complete browser test pass on exactly these files? live-site.yml asks before it publishes a release
 * or a hotfix, and stops unless the answer is yes.
 *
 * A push to the branch of the release starts .github/workflows/browsers.yml, which tries every step in three browsers.
 * The merge makes a new commit, so what is compared is the tree of the whole repository: the same tree is the same files. An answer that is
 * missing, unclear or not there yet is a no.
 *
 * It imports nothing but node's own modules: node --no-warnings scripts/release-tested.ts
 */
import { pathToFileURL } from "node:url";

export const WORKFLOW = "browsers.yml";
/** The last job of that workflow. It is green only when the build and every browser are. */
export const CHECK = "Works in every browser";

/** The step of that workflow that runs the tests. */
export const TEST = "Test";

export type Ask = (path: string) => Promise<unknown>;
type Run = { id: number; run_number: number; event: string; head_sha: string; head_branch: string; status: string; conclusion: string | null };
type Job = { name: string; conclusion: string | null; steps?: { name: string; conclusion: string | null }[] };
type Pull = { number: number; merged_at: string | null; merge_commit_sha: string | null; head: { ref: string; sha: string; repo: { full_name: string } | null }; base: { repo: { full_name: string } } };

const tree = async (ask: Ask, sha: string) => ((await ask(`commits/${sha}`)) as { commit?: { tree?: { sha?: string } } }).commit?.tree?.sha;

/** The pull request of the release or hotfix that this commit is the merge of. Throws unless its branch had exactly the same files. */
export async function mergeOf(ask: Ask, sha: string) {
  const pulls = (await ask(`commits/${sha}/pulls`)) as Pull[];
  const from = pulls.filter((one) => one.merged_at && one.merge_commit_sha === sha && one.head.repo?.full_name === one.base.repo.full_name && /^(release|hotfix)\/[\d.]+$/.test(one.head.ref));
  if (from.length !== 1) throw new Error(`${sha} is not the merge of one release or hotfix, so no complete browser test belongs to it.`);
  const [{ number, head }] = from;
  const [live, tried] = [await tree(ask, sha), await tree(ask, head.sha)];
  if (!live || live !== tried) throw new Error(`The files of ${sha} are not the ones that were tested in pull request ${number} (${head.sha}). Something else was merged in between, so running this again does not help: prepare the release again from the newest main (docs/RELEASING.md).`);
  return { number, head };
}

/** Says which commit was tested. Throws, with the reason, when nothing may be published. */
export async function tested(ask: Ask, sha: string) {
  const { head } = await mergeOf(ask, sha);
  /* Only a push to that branch counts: a run for a pull request tries less, and other files than these. */
  const { workflow_runs } = (await ask(`actions/workflows/${WORKFLOW}/runs?event=push&branch=${encodeURIComponent(head.ref)}&head_sha=${head.sha}&per_page=100`)) as { workflow_runs: Run[] };
  const [run] = workflow_runs.filter((one) => one.event === "push" && one.head_sha === head.sha && one.head_branch === head.ref).sort((one, other) => other.run_number - one.run_number);
  const state = !run ? "missing" : run.status !== "completed" ? run.status : run.conclusion;
  if (!run || state !== "success") throw new Error(`The complete browser test is ${state} on ${head.sha}. It has to pass before this goes live.`);
  const { jobs } = (await ask(`actions/runs/${run.id}/jobs?filter=latest&per_page=100`)) as { jobs: Job[] };
  const checks = jobs.filter((one) => one.name === CHECK);
  if (checks.length !== 1 || checks[0].conclusion !== "success") throw new Error(`"${CHECK}" is ${checks[0]?.conclusion ?? "missing"} on ${head.sha}. It has to pass before this goes live.`);
  /* Failed jobs can be run again when a machine was lost before or after the tests. Tests that began and did not all pass may not pass on a second try, also when they were stopped half way: one can have failed before that. */
  const { total_count, jobs: tries } = (await ask(`actions/runs/${run.id}/jobs?filter=all&per_page=100`)) as { total_count: number; jobs: Job[] };
  if (total_count !== tries.length) throw new Error(`The complete browser test was tried too often to read on ${head.sha}. Push the release again.`);
  const red = tries.find((one) => one.steps?.some((step) => step.name === TEST && step.conclusion !== "success" && step.conclusion !== "skipped"));
  if (red) throw new Error(`The tests did not all pass in "${red.name}" on ${head.sha}, and running them again does not count. Read its log: fix a test that failed, and when only the machine or its connection was lost, change nothing. Then push the release again.`);
  return head.sha;
}

/** GitHub itself, about this repository. */
export const github: Ask = async (path) => {
  const { GITHUB_REPOSITORY, GH_TOKEN } = process.env;
  if (!GITHUB_REPOSITORY || !GH_TOKEN) throw new Error("GITHUB_REPOSITORY and GH_TOKEN have to be set.");
  const response = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/${path}`, { headers: { accept: "application/vnd.github+json", authorization: `Bearer ${GH_TOKEN}` } });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}.`);
  return response.json();
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { GITHUB_SHA } = process.env;
  try {
    if (!GITHUB_SHA) throw new Error("GITHUB_SHA has to be set.");
    console.log(`Every step passed in three browsers on ${await tested(github, GITHUB_SHA)}, which has the same files.`);
  } catch (error) {
    console.error(`::error::${(error as Error).message}`);
    process.exit(1);
  }
}
