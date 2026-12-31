---
name: release
description: Release Plain, which puts main live at plainui.dev, from the tests to a look at the live site. Also covers a release with a version, a hotfix and a bad release. Use only when the maintainer asks for a release or to put something live.
argument-hint: "[patch | minor | major | hotfix]"
disable-model-invocation: true
---

# Release Plain UI

Run this only when the maintainer asks for a release in this conversation, or the brief you
work from has their own words for it. Finished work, a merged pull request or waiting notes
are not a request.

They say it once, and you finish it. Don't ask them to click on GitHub. GitHub doesn't stop you
either, so one ask is one release, and nothing else is a reason to start one. Never push to `main` or
`production`, or make a tag yourself. If a step fails, say what failed and stop. Don't work around it.

## Which release

Every release has a version. The maintainer confirms the number, and you do everything else. One that names no version
is still a release: propose the number that `plan` gives.

`docs/RELEASING.md` explains the setup. The commands are the same in the shell
on macOS and in Git Bash on Windows. They need `git`, `gh` and Node 24, and no
`pnpm install`.

## 1. A worktree of its own

Never switch branches, pull, stash or commit in the checkout the maintainer works in. It
often has work in progress. From the root of any clone of the repo, these leave
its files alone:

```bash
git fetch origin --tags
git worktree add --detach ../plain-release origin/main
```

With no clone at hand, use `git clone https://github.com/bytesized-dev/plain-ui.git plain-release`.
Give git relative paths, as here: in Git Bash on Windows it can misread `~` and
`/c/...`.

If `../plain-release` is already there, look inside. With nothing uncommitted and
nothing unpushed, remove it with `git worktree remove ../plain-release` and start
again. Otherwise ask the maintainer.

Run everything below in `plain-release/apps/website`. Each command may start in a new shell,
so `cd` there first in each one. The notes and the registry are at the root of the repository, two folders up.

## 2. Look, and write nothing

```bash
sha=$(git rev-parse HEAD)
gh api "repos/bytesized-dev/plain-ui/commits/$sha/check-runs?per_page=100" --jq '.check_runs[] | "\(.name): \(.conclusion // .status)"'
gh run list --workflow test-site.yml --branch main --commit "$sha" --limit 1 --json status,conclusion,url
gh api "repos/bytesized-dev/plain-ui/pulls?state=open&per_page=100" --jq '.[] | select(.head.ref | test("^(release|hotfix)/")) | "\(.number) \(.head.ref)"'
node --no-warnings scripts/release.ts plan
```

The checks and Test website must have succeeded on this exact main commit.
Staging is published after each merge. When merges come close together only the newest
commit gets it. If either result is missing, failed or pending, or another
release is open, say so and stop. Never substitute an earlier run.

`plan` prints the notes, the registry items that changed since the last tag and
the proposed version. It can't judge the words, so read them yourself:

1. **Notes that contradict each other.** Two notes on the same thing, where the
   later one undoes, replaces or renames what the earlier one announces. Look at
   the pull requests if you are not sure. Name each pair, say which is true now
   and what the release should say.
2. **Changes nobody announced.** Go through the changed items with
   `git diff v<last> HEAD -- :/components :/registry :/apps/website/lib/mcp.ts :/apps/website/lib/mcp-tools.ts`. The script sees removed
   items, files and tokens. It does not see a removed or renamed export, prop,
   prop value, MCP tool or argument, a prop that became required, or a default
   that changed. `.changes/README.md` lists what is breaking. If you find one
   without a breaking note, the release is a major and the note is missing.
3. **Notes that read badly**, or don't match the change.

A wrong or missing note is fixed in a normal pull request to `main` before the
release. Two notes that contradict each other can be fixed in step 4.

## 3. Ask the maintainer

Show them:

- the proposed version, and the reasons for it
- the notes by type, with the internal ones marked as not published
- the registry items added, changed and removed
- each contradiction or gap you found, with your fix
- the title, the picture and the introduction in `.changes/next-release.md`. If it is not there, write it
  (`.changes/README.md`)
- the notes that `plan` lists under "No picture", each with a picture or `image: none`
- the changelog on staging, which shows all of it as "Next release"

If they asked for a patch, minor or major up front and the script asks for more,
explain why. The script refuses a smaller number. A larger one it allows is their
choice.

Then stop and wait. **Until they name the version, make no branch, file, commit
or pull request.**

## 4. Write it

```bash
git switch -C release/<version>
node --no-warnings scripts/release.ts write <version>
```

It writes `content/releases/<version>.md`, sets the version in `package.json` and
`lib/site.ts`, and deletes the notes it used. The title, picture and introduction come from
`.changes/next-release.md`. In the release file, make only the
edits the maintainer agreed to, such as the contradictions. Keep one line for each note, and a title, a picture and
a text for each one that has them.

```bash
git add -A :/
git commit -m "Release <version>"
node --no-warnings scripts/release.ts check
git push -u origin release/<version>
```

Nothing else goes in this commit. `check` has to pass before you push. If the
push is refused because an earlier, merged `release/<version>` is still on
GitHub, delete that one with `git push origin --delete release/<version>`.

## 5. The pull request

Open it against `main`, with the release text as its description. Use your own
pull request tool if you have one, or:

```bash
gh pr create --base main --title "Release <version>" --body "$(node --no-warnings scripts/release.ts body <version>)"
```

Wait for its checks. All of them have to be green, `Works in every browser` too: nothing goes live without it. Right before you merge, run
`git fetch origin main && git merge-base --is-ancestor origin/main HEAD`. If it fails, `main` moved: take the new `main` and do
step 4 again, because only the files that were tested may go live. Then tell the maintainer:

- It is ready, with the link, and you squash merge it now.
- Best to merge nothing else into `main` until it is live. Staging would
  show it, but this release would not have it.

If `main` gets a new note while the pull request is open, the release would miss
it. Take the new `main` and do step 4 again on a fresh branch from it, with the maintainer's
yes if the version changes.

## 6. After the merge

Find the run with `gh run list --workflow release.yml --branch main --limit 3`. It
waits for CI, asks if the complete browser test passed on the same files, moves `production`, waits until the live site serves the version, then
makes the tag and the GitHub release. When it is done, check it yourself:

```bash
gh release view v<version>
git fetch origin --tags && git rev-parse v<version> origin/production
```

The two commits are the same, and https://plainui.dev/docs/changelog shows
the version at the top.

Tell the maintainer it is live, then clean up from the clone you
started in: `git worktree remove ../plain-release` and
`git branch -D release/<version>`.

| What failed | What to do |
| --- | --- |
| CI on the release commit | Nothing is live. If it was a fluke, run CI again, then the Release run. If not, treat it as turned down |
| The maintainer turns it down on staging | Nothing is live. Fix it on `main` in a normal pull request with a note, then start this skill again. The next release takes over the version, the notes and the release file |
| The maintainer decides not to release after all | Nothing is live. Cancel the run with `gh run cancel <id>`. On `release/<version>-withdraw`, from the latest `main`, run `git revert --no-edit <release commit>` and `check`, then open it into `main`. Start no release again until they ask |
| "is missing notes that reached main before it" | Nothing is live. Start this skill again. It takes those notes in |
| "production did not move" | Nothing is live. If a hotfix was not merged back, do step 5 of the hotfix, then start this skill again. If a branch rule refused the push, show the maintainer the rule, then run the failed job again |
| "Did the complete browser test pass on these files" | Nothing is live. If the run Browsers of the branch was still running, wait for it and run the failed job again. If the files differ, `main` moved before the merge: start this skill again |
| The live check | The new code may be live, but nothing is announced. Look at the job "Put it live" of the same run. If something failed there, run the failed jobs again. If the release itself is broken, go back in Cloudflare (`docs/CLOUDFLARE.md`), and treat it as turned down: there is no tag, so the next one takes the same number |
| The tag step | Run the failed job again. It skips what is done |

## Hotfix

For something broken on the live site that can't wait for what is on `main`. It
is always a patch.

1. Make the worktree from `origin/production` in place of `origin/main`. Look for
   open release pull requests with the `gh api` command from step 2 above.
   An open one doesn't stop a hotfix, but it keeps its number. Tell the maintainer the fix and
   the version you expect, and wait for their yes. It is the next patch after the
   live version, or the one after that if a release has the number already, waiting
   on `main` or in an open pull request.
2. `git switch -C hotfix/<version>`. Make the fix, or
   `git cherry-pick -x <commit>` if it is on `main` already. Only the fix. Add its
   note unless it came with the commit. If it touches the registry, run
   `pnpm install && pnpm registry:build`. Commit.
3. Run `plan`. It has to propose a patch. If it wants more, stop and tell the maintainer.
   Then `write` and commit as in step 4 above, run
   `BASE_REF=production node --no-warnings scripts/release.ts check`, push, and
   open the pull request **into `production`**.
4. Wait for the run Browsers of the push to the hotfix branch too. The pull request starts a smaller one, which is not enough. The merge starts the Release run on `production`. It asks if that passed, puts the hotfix live,
   checks the live site and makes the tag. Check it as in step 6.
5. Bring it back to `main` after the tag exists. The next release can't go out
   without this.

   ```bash
   git fetch origin --tags
   git switch -C hotfix/<version>-back origin/production
   git merge origin/main
   ```

   Keep the higher version, every release file, and the notes that wait on
   `main`. If the fix was on `main`
   first, delete its note there, because it has shipped. Open this one into
   `main`, and tell the maintainer to choose **Create a merge commit**. After a squash,
   `production` can't move forward to the next release.

## A bad release

1. The maintainer goes back first: in Cloudflare, the Worker `plain-live`, Deployments, roll back to
   the version before.
2. Then fix it forward with a hotfix. Never move or delete a tag or a GitHub
   release, because people install from it.
