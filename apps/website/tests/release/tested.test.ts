import { readFileSync, readdirSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { CHECK, TEST, tested, type Ask, WORKFLOW } from "@/scripts/release-tested";

const PULL = { number: 9, merged_at: "2026-12-30T00:00:00Z", merge_commit_sha: "live", head: { ref: "release/2.0.0", sha: "tried", repo: { full_name: "us/kit" } }, base: { repo: { full_name: "us/kit" } } };
const RUN = { id: 7, run_number: 3, event: "push", head_sha: "tried", head_branch: "release/2.0.0", status: "completed", conclusion: "success" };
const JOBS = [{ name: "webkit 1/6", conclusion: "success" }, { name: CHECK, conclusion: "success" }];

/** GitHub, with one thing different from a release that may go live. */
function github({ pulls = [PULL], live = "files", tried = "files", runs = [RUN], jobs = JOBS, tries = jobs, count = tries.length }: { pulls?: unknown[]; live?: string; tried?: string; runs?: unknown[]; jobs?: unknown[]; tries?: unknown[]; count?: number } = {}): Ask {
  return async (path) => {
    if (path === "commits/live/pulls") return pulls;
    if (path === "commits/live") return { commit: { tree: { sha: live } } };
    if (path === "commits/tried") return { commit: { tree: { sha: tried } } };
    if (path.startsWith(`actions/workflows/${WORKFLOW}/runs?`)) return { workflow_runs: runs };
    if (path.startsWith("actions/runs/7/jobs?filter=latest")) return { jobs };
    if (path.startsWith("actions/runs/7/jobs?filter=all")) return { total_count: count, jobs: tries };
    throw new Error(`GitHub answered 404 for ${path}.`);
  };
}

describe("what may go live", () => {
  it("is a release or a hotfix whose complete test passed on the same files", async () => {
    await expect(tested(github(), "live")).resolves.toBe("tried");
    await expect(tested(github({ pulls: [{ ...PULL, head: { ...PULL.head, ref: "hotfix/2.0.1" } }], runs: [{ ...RUN, head_branch: "hotfix/2.0.1" }] }), "live")).resolves.toBe("tried");
  });

  it.each(["failure", "cancelled", "timed_out", "skipped", "neutral", "startup_failure", "action_required", null])("is nothing when the test ended with %s", async (conclusion) => {
    await expect(tested(github({ runs: [{ ...RUN, conclusion }] }), "live")).rejects.toThrow(`is ${conclusion} on tried`);
  });

  it.each(["queued", "in_progress", "waiting"])("is nothing while the test is %s", async (status) => {
    await expect(tested(github({ runs: [{ ...RUN, status, conclusion: null }] }), "live")).rejects.toThrow(`is ${status} on tried`);
  });

  it("goes by the newest run", async () => {
    const newer = { ...RUN, id: 8, run_number: 4, conclusion: "failure" };
    for (const runs of [[RUN, newer], [newer, RUN]]) await expect(tested(github({ runs }), "live")).rejects.toThrow("is failure on tried");
    await expect(tested(github({ runs: [{ ...newer, run_number: 2 }, RUN] }), "live")).resolves.toBe("tried");
  });

  it("is nothing without a run of the push to that branch", async () => {
    for (const runs of [[], [{ ...RUN, event: "pull_request" }], [{ ...RUN, head_sha: "other" }], [{ ...RUN, head_branch: "main" }]]) await expect(tested(github({ runs }), "live")).rejects.toThrow("is missing on tried");
  });

  it("is nothing when the check at the end of the run is missing or not green", async () => {
    await expect(tested(github({ jobs: [JOBS[0]] }), "live")).rejects.toThrow("is missing on tried");
    await expect(tested(github({ jobs: [JOBS[0], { name: CHECK, conclusion: "skipped" }] }), "live")).rejects.toThrow("is skipped on tried");
  });

  it("counts a second try after a lost machine, and never after tests that began and did not all pass", async () => {
    const first = (step: string, conclusion: string) => ({ name: "webkit 1/6", conclusion: "failure", steps: [{ name: step, conclusion }] });
    for (const lost of [first("Set up job", "failure"), { ...first("Upload results", "failure"), steps: [{ name: TEST, conclusion: "success" }, { name: "Upload results", conclusion: "failure" }] }, first(TEST, "skipped")]) await expect(tested(github({ tries: [lost, ...JOBS] }), "live")).resolves.toBe("tried");
    for (const seen of ["failure", "cancelled", "timed_out"]) await expect(tested(github({ tries: [first(TEST, seen), ...JOBS] }), "live")).rejects.toThrow("running them again does not count");
    await expect(tested(github({ count: 120 }), "live")).rejects.toThrow("tried too often");
  });

  it("is nothing when other files were tested, or the files are not known", async () => {
    await expect(tested(github({ live: "more files" }), "live")).rejects.toThrow("are not the ones that were tested");
    await expect(tested(github({ live: "", tried: "" }), "live")).rejects.toThrow("are not the ones that were tested");
  });

  it("is nothing that did not come from a merged release", async () => {
    for (const pulls of [[], [{ ...PULL, merged_at: null }], [{ ...PULL, merge_commit_sha: "other" }], [{ ...PULL, head: { ...PULL.head, ref: "feat/release/x" } }], [{ ...PULL, head: { ...PULL.head, ref: "hotfix/2.0.1-back" } }], [{ ...PULL, head: { ...PULL.head, repo: { full_name: "stranger/kit" } } }], [{ ...PULL, head: { ...PULL.head, repo: null } }]]) await expect(tested(github({ pulls }), "live")).rejects.toThrow("is not the merge of one release");
  });

  it("is nothing when GitHub does not answer", async () => {
    await expect(
      tested(async () => {
        throw new Error("GitHub answered 503.");
      }, "live"),
    ).rejects.toThrow("503");
    await expect(tested(async () => ({}), "live")).rejects.toThrow();
  });
});

const WORKFLOWS = "../../.github/workflows";
const workflow = (name: string) => readFileSync(`${WORKFLOWS}/${name}.yml`, "utf8");

describe("the workflow that publishes", () => {
  it("needs that answer for a release, and the browsers of its own run when it is started by hand", () => {
    const live = workflow("live-site");
    expect(live).toContain("needs: [build, tested, browsers]");
    expect(live).toContain("run: node --no-warnings apps/website/scripts/release-tested.ts");
    expect(live).toMatch(/!cancelled\(\) && needs\.build\.result == 'success' &&\s+\(\(github\.event_name == 'workflow_dispatch' && needs\.browsers\.result == 'success'\) \|\|\s+\(github\.event_name != 'workflow_dispatch' && needs\.tested\.result == 'success'\)\)/);
  });

  it("puts the id of the database in before it publishes", () => {
    const live = workflow("live-site");
    expect(live.indexOf("run: node --no-warnings scripts/wrangler-ids.ts")).toBeGreaterThan(0);
    expect(live.indexOf("run: node --no-warnings scripts/wrangler-ids.ts")).toBeLessThan(live.indexOf("wrangler deploy --env"));
  });

  it("is followed by the tag, also though one of its jobs is always skipped", () => {
    expect(workflow("release")).toContain("if: ${{ !cancelled() && needs.due.result == 'success' && needs.production.result == 'success' }}");
  });

  it("asks for the run that a push to the branch of a release starts", () => {
    const [browsers, tests] = [workflow("browsers"), workflow("browser-tests")];
    expect(WORKFLOW).toBe("browsers.yml");
    expect(browsers).toContain('  push:\n    branches: ["release/[0-9]+.[0-9]+.[0-9]+", "hotfix/[0-9]+.[0-9]+.[0-9]+"]\n');
    /* Only a pull request may open less than everything. */
    expect(browsers.match(/steps: .*/g)).toEqual(Array(2).fill("steps: ${{ github.event_name == 'pull_request' && 'changed' || 'all' }}"));
    expect(browsers).toContain(`|| '${CHECK}' }}\n    needs: [plan, kit, site]\n    if: always()`);
    expect(tests).toContain(`- name: ${TEST}\n        id: test\n        run: pnpm test:browsers`);
    expect(tests).toContain(`[ "$BROWSERS" != '["chromium","webkit","firefox"]' ]; then exit 1`);
    /* Once for the build and once for the tests, which are other machines. */
    expect(tests.match(/ON_SALE = true;' lib\/pricing\.ts; then echo NEXT_PUBLIC_ACCOUNTS=1/g)).toHaveLength(2);
    for (const name of ["live-site", "release"]) expect(workflow(name)).toMatch(/actions: read\n      contents: \w+\n(      issues: write\n)?      pull-requests: read/);
  });
});

/* This repository is public, so anyone can open a pull request with code of their own in it. */
describe("a pull request by a stranger", () => {
  const all = readdirSync(WORKFLOWS).map((file) => [file, readFileSync(`${WORKFLOWS}/${file}`, "utf8")] as const);

  it("never runs on a machine of ours", () => {
    for (const [file, text] of all) for (const [, machine] of text.matchAll(/runs-on: (.*)/g)) expect(["ubuntu-latest", "ubuntu-24.04", "${{ matrix.os || 'ubuntu-latest' }}"], file).toContain(machine);
  });

  it("runs only actions that are named by commit, so nobody can change what is in them later", () => {
    const actions = ["kit", "website"].map((name) => readFileSync(`${WORKFLOWS}/../actions/${name}/action.yml`, "utf8"));
    for (const [, used] of [...all.map(([, text]) => text), ...actions].join("\n").matchAll(/uses: ([^.\s].*)/g)) expect(used).toMatch(/^[\w/-]+@[0-9a-f]{40} # v\d+$/);
  });

  it("gets no key and no right to write", () => {
    const called = ["ci.yml", "browsers.yml", "browser-tests.yml", "nightly-install.yml"];
    for (const [file, text] of all) {
      expect(text, file).not.toMatch(/pull_request_target|workflow_run|issue_comment/);
      expect(text, file).toMatch(/^permissions:\n  contents: read$/m);
      if (/^  pull_request:/m.test(text)) expect(called).toContain(file);
      if (called.includes(file)) expect(text, file).not.toMatch(/secrets\.|secrets: inherit|contents: write|\benvironment:/);
      /* A key is only in a job that names its environment, which only main and production can use. */
      if (/secrets\./.test(text)) expect(text, file).toMatch(/environment:\n      name: (test-site|production)\n/);
    }
  });
});
