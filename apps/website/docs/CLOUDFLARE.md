# The site on Cloudflare

The site runs on Cloudflare, twice:

| Address | Worker | What it is | When it changes |
| --- | --- | --- | --- |
| https://plainui.dev | `plain-live` | Production, for visitors | Only when the maintainer asks for a release |
| https://staging.plainui.dev | `plain-site` | Staging, for trying things | Every push to `main`, by the workflow Test website |

Staging has a "Staging" sign in the corner and in the title of its tab, and search engines stay away.
Its accounts and buying are in test mode.

Every page is a file, made once in the build. Cloudflare sends files for free with
no daily limit. Only `/mcp`, the videos, the pages of the icons and those of the parts of a product run code, in `cloudflare-worker.ts`. That Worker also passes the
addresses of accounts and buying on to the Worker `plain-pro`, which has to be deployed
first (`docs/ACCOUNTS.md`).

## Commands

```bash
pnpm build:cloudflare      # writes out/ (the files) and .cloudflare/ (the MCP server)
pnpm preview:cloudflare    # runs both at http://localhost:8787
E2E_URL=http://localhost:8787 pnpm test:browsers --project=chromium
```

These variables are read in the build:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The address of the copy, with no slash at the end. Install commands and links use it |
| `NEXT_PUBLIC_DOCS_URL` | The address of the docs, when they have one of their own (`lib/addresses.ts`). Without it they are at the site's |
| `NEXT_PUBLIC_ICONS_URL` | The same for the icons |
| `NEXT_PUBLIC_PRO_URL` | Where the apps of Plain Pro run, `https://demos.plainui.dev`. Without it their pictures show |
| `NEXT_PUBLIC_ACCOUNTS` | `1` turns on accounts and buying (`docs/ACCOUNTS.md`) |
| `NEXT_PUBLIC_POSTHOG_KEY` | Counts visits and errors with this key of a PostHog project ([MEASURING.md](MEASURING.md)). Without it nothing is counted |
| `NEXT_PUBLIC_PREVIEW` | `1` on every copy that is not the live site. It asks search engines to stay away and shows the staging sign |

## How the two builds differ

`PLAIN_STATIC=1` turns on Next's static export in `next.config.ts`. An export has no
server, so `scripts/cloudflare.ts` does those parts:

- A file named `route.server.ts` is only in the normal build. The script writes the
  same answers as files: the markdown pages, `/api/library`, `/api/more`, `/api/icon-shapes`, `/api/docs-search`, the cards of the library, the code of each
  screen in `/api/source/`, each screen in `/r/` with all its parts in one file and `/llms.txt`. A new
  route needs a line in the script, or a place in `cloudflare-worker.ts`.
- `redirects()` becomes `_redirects`. A rule Cloudflare can't say stops the build.
- `headers()` becomes `_headers`. The rule for every path is copied. Any other rule has to
  be added to the script by hand.
- Next writes the frame and the sidebar of each page as files next to it. Where all pages of
  a kind have the same ones, the script keeps one in `out/parts/` and `_redirects` sends the
  others to it. That saves about 2,800 files.
- An icon makes seven files plus its MP3 preview where there is one, and a flow, a screen or a part of a product four, and a gradient seven. They are put into
  packs in `out/packs/`, eight pages in one. The Worker takes a file out of its pack at the address
  it always had (`lib/packs.ts`). Such a page adds an eighth of a file, so thousands more fit. The
  headers are in the pack with each file.
- A Worker that slept runs all of its code before its first answer, whatever is asked. So the script
  puts the list of the pages in packs, and the drawings of the icons, in it finished
  (`FINISHED`). A large list or a package that `/mcp` starts to use makes every
  first answer slower, so look at the size of `.cloudflare/worker.js` after such a change.
- Cloudflare sends a file whole, and Safari plays a video only from a server that sends parts. So the
  Worker answers for the videos (`lib/ranges.ts`). A new folder with videos needs a line in `wrangler.jsonc`.
  The small films of the products go past the Worker: `components/site/product-film.ts` loads each one whole. The large one on the page of a product comes in parts.
  The films of the screens and the blocks are not here at all. There are a thousand, so the demos give them (`lib/films.ts`), also for free.
- The free plan runs the Worker 100,000 times a day for all sites of the account together. After that, what runs code answers 429
  until midnight UTC. The home page, the docs and `/icons` are files and stay up, and a test holds that. What a page loads ahead for its links (`__next.*.txt`) goes past the Worker, with the lines
  that start with `!` in `wrangler.jsonc`. A new product with parts needs its line there, and a test says so.
- A cloud machine whose network writes `!` as `%21` sees redirects that go round for those files. People don't get them (checked in
  three browsers from another network), so count the requests of a visit from a machine of GitHub.
- A page that doesn't exist answers 404 without `proxy.ts`, because there is no file.
- Cache Components and Partial Prefetching are off, because an export doesn't
  support them. So a link that comes into view would load its whole page. The links of long lists
  don't (`WHOLE_PAGES` in `lib/ahead.ts`): a page loads when someone rests on its link.
- Never ask Next for a page ahead with `kind: "full"` or `prefetch={true}` here. In an export it gets the HTML
  instead of the page's files, and then a click on that link does nothing. `WHOLE` in
  `components/site/near.tsx` has the right one for each build, and `build-site.yml` clicks through a few cards before it publishes.

## How production is published

`.github/workflows/live-site.yml` does it, and never by itself after a merge.

1. Wait until Test website has published the commit on `main`, and verify it before reviewing https://staging.plainui.dev.
2. The maintainer asks an agent for a release, which starts the workflow on `main`. By hand: on GitHub open Actions, Live website, and press "Run workflow".
3. It builds the site and tries everything in three browsers. If one test fails, nothing goes live. A release with a
   version was tried on its branch already (`docs/RELEASING.md`), and goes live only if that passed on the same files.
4. It moves the branch `production` to that commit and publishes it. GitHub refuses that when the checks of the commit
   are not green. If publishing fails, visitors still see the build before it: run the failed job again.
5. It asks https://plainui.dev for what visitors and agents need first (`scripts/live-check.ts`). If that fails, the run is red but the new build is live: go back.

Nobody has to click anything after step 2.

**To go back:** in Cloudflare open the Worker `plain-live`, Deployments, and roll back to the version before. It takes
seconds. An agent can do it through the API, with a new deployment of the version before
(`/accounts/<account>/workers/scripts/plain-live/deployments`). Then fix it on `main` and publish again.

## When Pro goes on sale

`ON_SALE` in `lib/pricing.ts` is the one switch. While it is `false`, the live site has no accounts and Pro buttons lead to
`/notify`. When it is `true`, the live build has the account pages and buying, and it is published as `live-sale` in
`wrangler.jsonc`, which passes `/api` on to the Worker `plain-pro-live`. So before the release that turns it on, that
server has to be deployed with its secrets (`server/README.md` in Plain Pro) and Polar has to have approved the account. A
real purchase can only be tried once that release is live, so try one right after it, with a 100% discount code.

**To stop new sales:** in Polar, under Products, archive the two products of Pro. Nothing is deployed. No new checkout
opens, and `/pricing` says that the checkout didn't open and nothing was charged. People who bought keep their account,
their key and, on a yearly plan, their renewals. Unarchive the two to sell again. Don't turn `ON_SALE` back to `false`
for this: that also takes the account pages off the live site.

## One address

The docs and the icons are at the site's own address, `/docs` and `/icons`. The build takes an address of their own for
either (`NEXT_PUBLIC_DOCS_URL` and `NEXT_PUBLIC_ICONS_URL`, `lib/addresses.ts`), and nothing sets one. The names they
once had, `docs.` and `icons.` in front of the site's, lead to the same page of the site while they point at the Worker: a script in `<head>` does it (`retiredScript`), and the
Worker for the pages in packs.

The names `plainui.dev` and `www.plainui.dev` are set in Cloudflare by hand, in the Worker's Settings under Domains &
Routes. `www` leads to `plainui.dev` by a redirect rule of the domain.

### The list of emails

While Pro is not on sale, people who want to hear about it leave their email at `/notify`, and take it off again at `/notify/leave`. The live
Worker answers both (`lib/email-list.ts`) and keeps the emails in a D1 database, bound as `EMAILS`. Staging has accounts in place of it. No page shows
the list. The maintainer sees it in Cloudflare: Storage & databases, D1, the database, Explore data, the table `people`. Its emails can't
be brought back, so nobody deletes that database.

### Set up once

The environment `production` on GitHub needs the secret `CLOUDFLARE_API_TOKEN` and the variables
`CLOUDFLARE_ACCOUNT_ID` and `EMAILS_DATABASE_ID`, the id of that database, which `scripts/wrangler-ids.ts` puts into
`wrangler.jsonc` right before publishing. Only the branches `main` and `production` may use it. It has no reviewer, so that a release finishes by itself. A rule on the branch `production` may require the two
checks of `ci.yml`, and never `Works in every browser`: that one runs before the merge, so the commit on `main` doesn't have it and `production` could not move. The token is one of its own, for the Worker `plain-live` alone, with the role Editor.

## How staging is published

`.github/workflows/test-site.yml` does it after every push to `main`, or when someone starts it there. GitHub builds the site (`build-site.yml`, the same for
both), and Cloudflare only keeps the files.

The name `staging.plainui.dev` is set in Cloudflare by hand, in the Worker's Settings under
Domains & Routes, because the key below can't set a domain. `demos.plainui.dev` and the address of each
product are set by the deploy of Plain Pro's demos.

The Worker's first address, `plain-site.<account>.workers.dev`, still answers. Its pages lead to the same page at
`NEXT_PUBLIC_SITE_URL` (`lib/moved-script.ts`), because nobody can sign in there. Install files, `/mcp` and `/api` stay.

- Builds are published one at a time, and one that is older than what is online is left out.
- The job that builds runs the code of every package, so it has no key. The next job has the
  key, and runs only Wrangler.
- Only `main` can use the key, because it belongs to the environment `test-site`. A pull
  request can't read it.

To publish by hand, press "Run workflow" on the page of that workflow on GitHub.

### Set up once

1. In Cloudflare, under Manage account, Account API tokens, create a token for the Worker
   `plain-site` alone, with the role Editor.
2. On GitHub, under Settings, Environments, make the environment `test-site`. Let only the
   branch `main` use it. Add the token as the secret `CLOUDFLARE_API_TOKEN`, and the id of the
   Cloudflare account as the variable `CLOUDFLARE_ACCOUNT_ID`.

A token can only be made for a Worker that exists, so publish a new one from a computer
first, with `pnpm build:cloudflare` and `npx wrangler deploy`.

To close the copy to strangers, open the Worker, then the Access tab, and choose
to protect this Worker. That covers its files too.

## Keep it small

- Cloudflare takes 20,000 files for one site, each up to 25 MB. `pnpm build:cloudflare` counts them and stops above 19,500, so there is time to put more pages into packs (`lib/packs.ts`) before a build is refused.
- Keep what runs code short and rare. A page loads ahead only when someone rests on its link, and `@plain-ui/icons` holds every
  icon in one file. A new route that can be a file is a file.
