# Browser tests

`e2e/` opens the built site in the engines of Chrome, Safari and Firefox and uses
it the way a person would. The kit at the root has browser tests of its own, in its `e2e/`. GitHub runs both, in
`.github/workflows/browsers.yml` at the root.

| When | What opens | Where |
| --- | --- | --- |
| A pull request | What the change reaches, and the flows | Chrome |
| A risky pull request | The same | All three |
| Release and hotfix branches, every night, manual runs and before going live | Every step of every screen | All three |

A change is risky when it touches signing in, the account or paying, a file under 12 or more
screens, or something on every page, such as the bar at the top, the tokens or a package. The
browser plan prints which browsers it chose and why. `e2e/changed.ts` has the
rules. Changes to documentation alone open nothing.

Ordinary pull requests use `PLAIN_QUICK_BUILD=1` (see `lib/ahead.ts`). The server
makes icon pages, product parts and share pictures on demand. Main and release
builds generate them ahead of time.

A push to `release/<version>` or `hotfix/<version>` starts the complete run, and nothing goes live unless it passed on
the same files. It uses 18 of GitHub's own machines, which are free for a public repository. At night, with the 18 of the
kit, both took 27 minutes together, because only 20 run at once. The pull request of that branch tests nothing again: `Works in every browser` on it is the answer of
that push. A new push stops the run before it, so push such a branch once.

A change to the kit is tried in the website too, because the website uses its files. `scripts/ci-plan.ts` says which half a change
reaches. No machine of our own may ever run these tests: a stranger's pull request could run on it.

To run everything by hand, open **Actions, Browsers, Run workflow** on GitHub. Pick the branch,
or leave it on `main`.

```bash
pnpm build
pnpm test:browsers --project=chromium                       # what you changed, and the flows
pnpm test:browsers --project=chromium -g wave-auth-screen   # one screen, all the steps this run has
pnpm test:browsers --project=chromium flows                 # only the whole flows
pnpm test:browsers --last-failed --trace=on                 # what failed, recorded
```

It starts the build in `.next` by itself, on port 3210, and stops it again. It never
uses a server that is already running, so build again after a change.

| Setting | What it does |
| --- | --- |
| `E2E_STEPS=first` | Opens every page, and the first step of each screen |
| `E2E_STEPS=all` | Opens every step of every screen, at both sizes in both modes |
| `E2E_BASE=<commit>` | What your change is compared with. `origin/main` by default |
| `E2E_PORT=3300` | Another port, when a second checkout is testing too |
| `E2E_URL=http://...` | Tests a site that is already up, and starts nothing |
| `E2E_CHROMIUM=<path>` | A Chromium that is already installed, when Playwright can't find its own |

A new screen or step is found by itself, from `lib/screens.ts`,
and the list of steps in its demo.

## Which browsers you have

In a cloud session Chromium is there: use `--project=chromium`. If Playwright says
it is missing, add `E2E_CHROMIUM=/opt/pw-browsers/chromium`. The other two can't be
downloaded there, but Playwright's own image has them. Start `dockerd` if Docker does
not answer, start the built site on port 3210, then:

```bash
docker run --rm --init --network host --ipc=host -v $PWD:$PWD -w $PWD \
  -e E2E_URL=http://localhost:3210 mcr.microsoft.com/playwright:v<version of @playwright/test>-noble \
  npx playwright test --project=webkit
```

On your own computer `pnpm exec playwright install` gets all three. GitHub runs the tests
in the same image, in the version of `@playwright/test` that is installed.

"WebKit" is Safari's engine on Linux. It finds most of what breaks in Safari, but it
is not Safari on a Mac or an iPhone. Say "Safari's engine" when you report it.

That engine draws the films of the products with the processor alone, which made every test take
twice as long. So they are stills there, except in a test with `{ tag: "@films" }`. Give a test
that needs a film to play that tag. In Chromium and Firefox they play in all of them.

## What is covered

- **Opening** (`open.spec.ts`): the site's pages, blocks, screens and component pages
  that a change reaches, 1280 wide in light and 390 wide in dark. Full runs open all of them at
  both sizes in both modes. Each has to load without an error in the
  console or a missing file, show words, pictures and fonts, and not scroll sideways.
- **Accessibility** (also in `open.spec.ts`): an axe scan of each page while it is open on a
  desktop in Chromium. Then the page turns dark and its colours are scanned again. Full
  runs repeat the whole scan in dark too. `KNOWN` in the file lists what we have not fixed.
- **Flows** (`flows.spec.ts`): sign up with a password and a wrong and a right code;
  a whole onboarding with Back and Forward, an address that is taken and an invite
  that fails; an icon picked from a list; an issue changed, deleted and brought back. Each by keyboard alone, with
  a mouse, and at the size of a phone. By keyboard, everything is reached with Tab
  or Shift and Tab, and has to show its focus.
- **The site** (`site.spec.ts`): the links at the top, the search and the
  list pages that follow it, copying a command and
  pasting it, the saved mode, and the menu on a phone.
- **Accounts** (`accounts.spec.ts`): signing in, the account and paying, with a small
  stand-in for the server.

Not covered: a real iPhone, Android or Mac, a screen reader, compact density, how a
page looks, and the flows inside the other screens.

## When it fails

Open the run on GitHub. The job's name says which half and which browser. Its log has the error, and
under "What was on the page" the text of the page at that moment, which is as far as an
agent in a cloud session gets:
`gh api repos/cjjutba/plain-ui/actions/jobs/<id>/logs`. At the bottom of the run's page
is a file with `first-run`, the pictures of what failed, and `test-results`, a
recording of a second run. Open a recording with
`pnpm exec playwright show-trace <trace.zip>`. The second run only records: it can't
turn the check green.

- Fix the page, not the test, unless the page is right.
- Never add a retry, a fixed wait or a skip to get it green. Wait for something that
  is on the page. `ready` and `settled` in `e2e/test.ts` do the usual waiting.
- A test that fails only sometimes found a race. Look at the recording first.

## Known bugs

None that the flows step around. `KNOWN` in `open.spec.ts` lists what the scan
found and we left as it is.
