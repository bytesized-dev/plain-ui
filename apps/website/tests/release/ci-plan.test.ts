import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { CHECKS, checked, halves, plan } from "@/scripts/ci-plan";
import type { Ask } from "@/scripts/release-tested";

const REPO = { repo: { full_name: "us/kit" } };
const PULL = { number: 9, merged_at: "2026-12-30T00:00:00Z", merge_commit_sha: "live", head: { ref: "release/2.0.0", sha: "tried", ...REPO }, base: REPO };
const RUN = { id: 7, run_number: 3, event: "pull_request", head_sha: "tried", head_branch: "release/2.0.0", head_repository: REPO.repo, status: "completed", conclusion: "success" };
const JOBS = CHECKS.map((name) => ({ name, conclusion: "success" }));

function github({ pull = PULL, live = "files", runs = [RUN], jobs = JOBS }: { pull?: object; live?: string; runs?: object[]; jobs?: object[] } = {}): Ask {
  return async (path) => {
    if (path === "commits/live/pulls") return [pull];
    if (path === "commits/live") return { commit: { tree: { sha: live } } };
    if (path === "commits/tried") return { commit: { tree: { sha: "files" } } };
    if (path.startsWith("actions/workflows/ci.yml/runs?")) return { workflow_runs: runs };
    if (path.startsWith("actions/runs/7/jobs?")) return { jobs };
    throw new Error(`GitHub answered 404 for ${path}.`);
  };
}

describe("which half a change reaches", () => {
  it.each([
    [["apps/website/app/page.tsx"], "site"],
    [["apps/website/lib/site.ts", ".changes/unreleased/a.md"], "site"],
    [["preview/app/page.tsx", "tests/icons.test.ts", "AGENTS.md"], "kit"],
    [["components/ui/button.tsx"], "kit site"],
    [["apps/website/app/(forms)/layout.local.tsx"], "kit site"],
    [["apps/website/app/view/[name]/page.tsx"], "kit site"],
    [["preview/app/parley/page.tsx"], "kit site"],
    [["README.md"], "kit site"],
    [[".github/workflows/ci.yml"], "kit site"],
    [["pnpm-lock.yaml"], "kit site"],
    [["something/new.txt"], "kit site"],
    [["preview/app/page.tsx", "apps/website/README.md"], "kit site"],
    [[], "kit site"],
  ])("%j: %s", (files, both) => {
    const { kit, site } = halves(files);
    expect([kit && "kit", site && "site"].filter(Boolean).join(" ")).toBe(both);
  });
});

describe("what is checked", () => {
  const pull = { name: "pull_request", headRef: "release/2.0.0", headSha: "tried", fork: false };
  const files = () => ["apps/website/README.md"];
  const never: Ask = async () => {
    throw new Error("nothing to ask");
  };

  it("is the commit of its branch, and everything, for the pull request of a release or a hotfix", async () => {
    for (const headRef of ["release/2.0.0", "hotfix/2.0.1"]) expect(await plan({ ...pull, headRef }, files, never)).toEqual({ kit: true, site: true, release: true, ref: "tried", reuse: false });
  });

  it("is what the change reaches for any other, and for a fork that calls its branch a release", async () => {
    const other = { kit: false, site: true, release: false, ref: "", reuse: false };
    for (const one of [{ headRef: "fix/a-bug" }, { headRef: "release/2.0.0-withdraw" }, { headRef: "hotfix/2.0.1-back" }, { fork: true }]) expect(await plan({ ...pull, ...one }, files, never)).toEqual(other);
  });

  it("is everything after a merge, at night and by hand", async () => {
    for (const name of ["push", "schedule", "workflow_dispatch"]) expect(await plan({ name, sha: "live" }, files, never)).toEqual({ kit: true, site: true, release: false, ref: "", reuse: false });
  });

  it("is nothing again after the merge of a release with the same files", async () => {
    expect(await plan({ name: "push", sha: "live" }, files, github())).toMatchObject({ reuse: true });
    await expect(checked(github(), "live")).resolves.toBe("tried");
  });

  it.each([
    ["other files", { live: "more files" }],
    ["no run", { runs: [] }],
    ["a run of a push", { runs: [{ ...RUN, event: "push" }] }],
    ["a run that is not done", { runs: [{ ...RUN, status: "in_progress", conclusion: null }] }],
    ["a newer run that failed", { runs: [RUN, { ...RUN, run_number: 4, conclusion: "failure" }] }],
    ["only the run of a fork with the same commit and branch name", { runs: [{ ...RUN, head_repository: { full_name: "stranger/kit" } }] }],
    ["a check that is missing", { jobs: [JOBS[0]] }],
    ["a check that was skipped", { jobs: [JOBS[0], { ...JOBS[1], conclusion: "skipped" }] }],
    ["a branch that is no release", { pull: { ...PULL, head: { ...PULL.head, ref: "fix/a-bug" } } }],
    ["a branch of a stranger", { pull: { ...PULL, head: { ...PULL.head, repo: { full_name: "stranger/kit" } } } }],
  ])("is everything again after %s", async (_, answers) => {
    expect(await plan({ name: "push", sha: "live" }, files, github(answers))).toMatchObject({ kit: true, site: true, reuse: false });
  });
});

/* The last job of each workflow decides, so it is run here as GitHub runs it. */
describe("the checks that main requires", () => {
  const ends = (file: string, job: string, env: Record<string, string>) => {
    const text = readFileSync(`../../.github/workflows/${file}.yml`, "utf8");
    const script = text.split(`\n  ${job}:\n`)[1].match(/      - run: \|\n((?:          .*\n|\n)+)/)![1].replace(/^ {10}/gm, "");
    return spawnSync("bash", ["-e", "-c", script], { env: { NODE_ENV: "test", PATH: process.env.PATH, ...env } }).status === 0;
  };
  const GREEN = "success success success success";
  const ci = { GITHUB_EVENT_NAME: "pull_request", PLAN: "success", REUSE: "", KIT: "1", SITE: "1", NOTE: "success", KIT_JOBS: "success", SITE_JOBS: GREEN };

  it("are green when everything that was planned is", () => {
    for (const env of [{}, { KIT: "", KIT_JOBS: "skipped" }, { SITE: "", SITE_JOBS: "skipped skipped skipped skipped" }, { GITHUB_EVENT_NAME: "push", NOTE: "skipped" }, { GITHUB_EVENT_NAME: "push", NOTE: "skipped", REUSE: "1", KIT_JOBS: "skipped", SITE_JOBS: "skipped skipped skipped skipped" }]) expect(ends("ci", "check", { ...ci, ...env }), JSON.stringify(env)).toBe(true);
    for (const env of [{ RESULT: "success" }, { KIT: "", RESULT: "skipped" }, { REUSE: "1", RESULT: "skipped" }]) expect(ends("ci", "install", { ...ci, ...env }), JSON.stringify(env)).toBe(true);
  });

  it("are red when a planned one failed, was skipped or was stopped, and when there is no plan", () => {
    for (const env of [{ PLAN: "failure" }, { PLAN: "skipped" }, { NOTE: "failure" }, { NOTE: "skipped" }, { KIT_JOBS: "failure" }, { KIT_JOBS: "skipped" }, { SITE_JOBS: "success success cancelled success" }, { SITE_JOBS: "skipped skipped skipped skipped" }, { KIT: "", SITE: "", KIT_JOBS: "skipped" }]) expect(ends("ci", "check", { ...ci, ...env }), JSON.stringify(env)).toBe(false);
    for (const env of [{ RESULT: "failure" }, { RESULT: "skipped" }, { RESULT: "success", PLAN: "failure" }, { KIT: "", SITE: "", RESULT: "skipped" }]) expect(ends("ci", "install", { ...ci, ...env }), JSON.stringify(env)).toBe(false);
  });

  it("are the same for the browsers", () => {
    const all = { PLAN: "success", RELEASE: "", WANT_KIT: "1", WANT_SITE: "1", KIT: "success", SITE: "success" };
    for (const env of [{}, { WANT_KIT: "", KIT: "skipped" }, { RELEASE: "1", KIT: "skipped", SITE: "skipped" }]) expect(ends("browsers", "passed", { ...all, ...env }), JSON.stringify(env)).toBe(true);
    for (const env of [{ PLAN: "failure" }, { KIT: "failure" }, { SITE: "skipped" }, { SITE: "cancelled" }, { WANT_KIT: "", WANT_SITE: "" }]) expect(ends("browsers", "passed", { ...all, ...env }), JSON.stringify(env)).toBe(false);
    const half = { BUILD: "success", E2E_STEPS: "all", BROWSERS: '["chromium","webkit","firefox"]', RESULT: "success" };
    for (const env of [{}, { E2E_STEPS: "changed", BROWSERS: "[]", RESULT: "skipped" }, { E2E_STEPS: "changed", BROWSERS: '["chromium"]' }]) expect(ends("browser-tests", "passed", { ...half, ...env }), JSON.stringify(env)).toBe(true);
    for (const env of [{ BUILD: "failure" }, { BROWSERS: '["chromium"]' }, { BROWSERS: "[]", RESULT: "skipped" }, { RESULT: "failure" }, { RESULT: "skipped" }]) expect(ends("browser-tests", "passed", { ...half, ...env }), JSON.stringify(env)).toBe(false);
  });

  it("are red when the script of the plan breaks", () => {
    for (const file of ["ci", "browsers"]) expect(readFileSync(`../../.github/workflows/${file}.yml`, "utf8")).toMatch(/shell: bash\n        run: node --no-warnings apps\/website\/scripts\/ci-plan\.ts \| tee/);
  });

  it("have the names that the rules of main and production ask for", () => {
    const text = readFileSync("../../.github/workflows/ci.yml", "utf8");
    for (const name of CHECKS) expect(text).toContain(`    name: ${name}\n`);
  });
});
