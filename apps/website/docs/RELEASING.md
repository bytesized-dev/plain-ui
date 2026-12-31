# Releasing Plain UI

Run Test website on `main` manually to update https://staging.plainui.dev. Production, https://plainui.dev, changes only
when the maintainer asks for a release: the site, the registry and the MCP server, small fixes included.

The maintainer starts a release with `/release` in Claude Code, or by telling an agent to
release. The agent follows
[.claude/skills/release/SKILL.md](../.claude/skills/release/SKILL.md), which has
every command. This page explains the parts.

## The parts

| Part | What it does |
| --- | --- |
| `.changes/unreleased/`, at the root of the repository | The notes for every change since the last release. [How to write one](../../../.changes/README.md) |
| `.changes/next-release.md` | The title, the picture and the introduction of the next release |
| `public/changelog/` | The pictures of the changelog, in light and dark. `pnpm changelog:picture` makes them |
| `content/releases/<version>.md` | One file for each release: the changelog entry and the GitHub release |
| `scripts/release.ts` | Proposes the version, writes the release, and runs the checks below |
| `ci.yml` | Checks the note and the version on every pull request, and the kit and the website |
| `live-site.yml` | Builds, asks if the complete browser test passed on the same files, moves `production`, publishes to Cloudflare and looks at the live site |
| `release.yml` | Calls `live-site.yml`, checks the live site, makes the tag and the GitHub release |
| `production` branch | What is live |
| `production` environment | Keeps the key of the live site, for `main` and `production` only |

## The version

| Bump | When |
| --- | --- |
| Major | A breaking note. An item, an installed file or a token was removed or renamed |
| Minor | A new note. An item or a token was added, or a token has a new value |
| Patch | Everything else |

The script takes the highest one from the notes and from comparing `public/r/`
with the last tag. The maintainer can go higher, never lower. The number counts from the
last tag.

## A release

1. `node scripts/release.ts plan` shows the notes, the changed items and the
   version. The maintainer confirms the version.
2. `write` makes the release on `release/<version>`: the release file, the version
   in `package.json` and `lib/site.ts`, and the used notes deleted.
3. The push of that branch starts Browsers on GitHub: every step of every screen in three browsers.
   The agent merges the pull request when every check is green, `Works in every browser` too. Nothing else is merged in between.
4. The Release workflow waits for CI on that commit. That takes about a minute when the files are the ones
   its pull request was checked with (`scripts/ci-plan.ts`), and else everything is checked again. Then `scripts/release-tested.ts` asks if that run
   passed on exactly the same files. If the result is missing, red or still running, nothing goes live. Once it is
   green, run the failed job again. If something else was merged before the release, the files differ and that does
   not help: prepare the release again from the newest `main`, which costs another complete test.
5. It moves `production` to the commit and publishes it.
6. It waits until `/mcp` reports the version and the changed files in `/r` match
   the commit. Then it makes the tag `v<version>` and the GitHub release.

Until step 5 nothing is live. Until step 6 nothing is announced.

## When something goes wrong

- **A step failed.** Run the failed job again from the Actions page. Every step
  can run twice. Moving `production` to where it already is does nothing, and a
  published release is left alone.
- **The maintainer turns it down on staging.** Fix it on `main` with a note and prepare the
  release again. There is no tag, so the new one takes over the version, or a
  higher one if the fix needs it.
- **The maintainer decides not to release after all.** Before step 5, cancel the
  run and revert the release commit on `release/<version>-withdraw`. The version
  and the notes are back as they were, and the next release takes them. The
  check allows this only while there is no tag and `production` does not have
  the release.
- **A note reached `main` just before the release was merged.** The workflow
  stops, because the release would ship a change it doesn't list. Prepare the
  release again.
- **The live site is broken.** In Cloudflare roll the Worker `plain-live` back to the
  version before (Deployments), then ship a hotfix. Never move or delete a tag: people pin the registry
  to it.

## A hotfix

It branches from `production` as `hotfix/<version>` and goes back into
`production`. The merge starts `release.yml`, which calls Live website and does step 6. If a
release already has the next patch number, waiting on `main` or in an open pull
request, the hotfix takes the one after it, and that release gets a new number
later. Then
`production` is merged into `main` through `hotfix/<version>-back`, with a merge
commit. Until that is done the next release is refused, so it can't drop the
fix.

## What the checks refuse

- A pull request that changes what people get and has no note, or a note that
  is not valid or shows no picture.
- A new version from any branch but `release/<version>` into `main` or
  `hotfix/<version>` into `production`, or from a fork. Only
  `release/<version>-withdraw` may take one back.
- A release with no release file, with notes left over, or with a smaller
  version than its changes need.
- `package.json`, `KIT_VERSION` and the newest release that are not the same
  version (`pnpm check:consistency`).
