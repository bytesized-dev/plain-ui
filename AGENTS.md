# Plain UI

Plain UI is a white and black UI kit (tokens, components, screens and icons), shipped as a
shadcn registry and built on Radix. The kit is at the root of this repository. The website at
https://plainui.dev and its MCP server are in `apps/website/`, with packages, checks and an `AGENTS.md` of their own: read
that one too before you change something there.

Read `DESIGN.md` before building or restyling anything. `README.md` has the folders and
the commands.

`preview/` runs on a version of Next.js that is newer than what you may know. Read the guide in
`node_modules/next/dist/docs/` before you change how it works.

## The kit and the website

- The kit never uses anything from `apps/`, and no item of `registry.json` comes from there. A test holds that.
- The website uses copies of the kit's files, which git ignores there. So change a component, a screen, an icon or a list here,
  and the website has it.
- The kit has the MIT license. The website has one of its own, `apps/website/LICENSE`: people may read it and improve it, not
  publish it as their own. So never move code from the website into the kit without the maintainer.
- A change that touches both is one pull request.

## Where things live

- `registry/plain/tokens.css`: every colour, corner and density value.
- `components/ui/`: the components. Each one is an item in `registry.json`.
- `components/screens/`: the screens, one file each, built from `components/ui/`. Their names
  end in `-screen`, so they never clash with a component.
- `components/blocks/`: what several screens share, which is the sign in buttons and the logo.
- `components/parley/`: the free forms app, with its `ui/`, `blocks/`, `screens/` and `app/`. Its pages are in
  `preview/app/parley/`, and an install puts them in `app/parley/`. `lib/form-*.ts` is what it knows about forms.
- `lib/product-parley.ts`: the flows and parts of that app, and `lib/free-products.ts` lists the free apps. The demos of
  its parts are in `docs/product-demos/`, and the preview app shows each at `/parts/<name>`.
- `components/icons/`: the animated icons, one file each. An icon is one list of shapes and a
  motion. `icon-frame.tsx` plays it, `icon-styles.tsx` paints it in every style, `icon-motion.ts`
  has the moves, and `icon.tsx` brings them together.
- `components/icons/sounds/`: the recordings the icons play, one file each, an MP3 as text. `icon-scores.ts` says which ones an
  icon plays and when, by the name in its `data-sound`. `icon-player.ts` plays them, and `icon-sounds.tsx` is what an app puts in its layout. `DESIGN.md` has the rules.
- `registry.json`: what an install brings. `pnpm registry:build` writes `public/r/` from it. Never run `shadcn build` alone: `scripts/registry-build.ts` says why.
- `lib/catalog.ts`, `lib/screens.ts`, `lib/icons.ts`: every component, screen and icon, with its
  description, usage and props. `lib/details/` has the longer guide of each component.
  `lib/design-tokens.ts` lists the tokens. The website prints them, and so does the MCP server.
- `lib/utils.ts`, `block-utils.ts`, `block-hooks.ts`, `use-saved-list.ts`, `read-number.ts`,
  `event-time.ts`, `code-tokens.ts`, `use-drag.ts`: the helpers that ship with the parts.
- `lib/install.ts`: the install steps, and the file names Plain shares with shadcn.
- `lib/whole-screen.ts`: a screen with all its parts in one file, as the website serves it.
- `docs/demos/`: one live demo for each component. `docs/examples/`: two to four examples of
  each. `docs/screen-demos/`: the demo of each screen, with its sample data in `docs/samples/`.
- `docs/icon-drawings.ts`: maps the name of each icon to its drawing.
- `skills/`: the free skill for coding agents, "Test like a real user". `e2e/test-skill.spec.ts` tries its script.
- `.changes/`: a note for each change since the last release, of the kit and of the website.
- `preview/`: a small app to try the parts in. It has no design and is never deployed.

## Rules

- Use tokens through Tailwind (`bg-fill`, `text-ink-2`, `rounded-full`, `border-line`,
  `h-control`), never raw hex values. The two exceptions are the logos of sign in providers, and
  the `look` at the top of a screen that has its own.
- White and black with one blue accent, `--brand`. `DESIGN.md` says where it goes. The main
  button stays ink. Don't add colour presets.
- In `components/` write sizes, corners and shadows in the form a class merger knows:
  `h-(--control)`, `rounded-(--card-radius)`, `shadow-(--elev-card)`. `cn("h-control", "h-9")`
  keeps both, so a `className` on the component would do nothing.
- Write the interface font size as `text-[length:var(--fs-ui)]`. A named size like `text-ui`
  looks like a colour to `cn()`, which then drops the real one.
- Focus is `focus-ring` or `focus-ring-inset`, never a ring utility.
- A component that takes `ref`, `onClick` or another handler it also needs itself merges the two:
  the caller's runs first, and its own only if the event was not prevented. A button inside a
  component has `type="button"`.
- Built-in words (Close, Clear, Remove) are props with English defaults.
- Every callback that saves something may be async and is awaited. It fails by throwing or by
  answering `{ error: "Say why" }`, which `attempt` in `lib/block-utils.ts` reads. On failure the
  part puts back what it showed and says so. A control whose callback is missing is not drawn.
- Radix is the primitive library. Use Base UI only for a part Radix does not have. Don't add a
  library before checking that CSS or Radix cannot do it. Components animate with CSS only.
- Every component works in light, dark and both densities, with the keyboard, and with less motion.
- Icons are Plain's own. Never add an icon package. If one is missing, draw it: `DESIGN.md` has
  the grid, the line and the motion.
- Never copy code from paid kits. MIT sources like shadcn may be adapted.
- Never name a company or product as the reference of a design, in code, comments, docs, tests,
  branch names or pull requests. No name, logo, picture, copy or paid font of another company ships.
- A screen never ships sample people, bills or messages. Its data props start empty, and the
  samples live in `docs/samples/`. The brand on it is Plain.
- Plain Pro is a separate, private product, and none of its code belongs in this repository, on any branch. The website has
  only its names, texts and the addresses of its pictures.
- Plain words and sentence case in everything people read. No em or en dashes.
- The brand is Plain UI, two words. Write it in titles, headings, the logo and the first mention on a
  page. "Plain" is fine after that. The app name a screen shows is "Plain UI" too, and its sample
  addresses are at plainui.dev. The paid product is Plain Pro. The registry is still `@plain-ui`.

## Branches

Name a branch the way an engineering team does: a type, a slash, then two to five words that say
what changes, such as `fix/select-focus-ring`. The types are `feat/` (something new), `fix/` (a
bug), `hotfix/` (an urgent fix), `chore/` (upkeep), `docs/`, `refactor/`, `perf/` (speed or size)
and `test/`. Never start a branch with `claude/`. A cloud session is often handed such a name:
don't use it, make one by this rule.

## Working with the maintainer

- An agent that works for the maintainer merges its own pull request into `main` once it is
  ready, it recommends the merge and the checks pass, and then says what was merged. Anyone
  else only opens the pull request.
- Never release, or name a version, unless the maintainer asks.
- Ask the maintainer before anything that costs money, or deletes what can't be recovered.
- Several agents work here at once. Start from the latest `main` on a branch of your own, look
  at the open pull requests first, open yours as a draft at your first push, and never push to
  a branch you did not make.

## Finishing a job reliably

- **Start with a done list.** Before you change anything, write two to seven lines that say what is
  true when the job is done and what must not change. Each one can be checked. How you plan to get there is only a
  guess and may change. The list may not: if it has to, say so in the pull request. A small fix needs one line.
- Put the list in the description of the pull request when you open it, so it is still there if the
  session ends.
- **End with proof.** Give each line its proof: the test, the page you opened or the output. Then say
  what was not tested. Proof is for the commit you checked, so check again what a later commit
  touches. Work that is blocked or half done is never called done.
- **After a crash, a timeout or an unclear answer, look before you repeat.** The action may have
  worked. Check the pull request, the branch, the deploy or the message first, and go on from what
  you find.
- **After two failed fixes of the same problem, stop and rethink the cause.** Say what the two tries
  showed, and check the setup and the test too. Don't try a third version of the same idea.
- **A risky change gets a separate reviewer.** That is a sign in screen, a checkout, or anything else
  `e2e/changed.ts` calls risky. Start one new agent that did not build it. Give it only the
  done list, the diff and how to run the change, and ask whether each line is met, with evidence. Check what it finds
  and fix what is real. Other changes don't get one, to save tokens. If your agent can't start another, say so in the
  pull request.

## Adding something

`pnpm check:consistency` fails when a place is missed.

- **A component:** a file in `components/ui/`, an item in `registry.json` with the Plain parts it
  needs as `@plain-ui/<name>` and its npm packages with a range, an entry in `lib/catalog.ts`, a demo in
  `docs/demos/`, a guide in `lib/details/` and two to four examples in `docs/examples/`. Add its line
  to `docs/demos/index.tsx` and `docs/example.tsx`.
- **A screen:** a file in `components/screens/`, an item in `registry.json`, an entry in
  `lib/screens.ts` and a demo in `docs/screen-demos/`. It covers the whole flow, with its errors, waits
  and last step. Its look is a list of Plain's tokens set again on its outer element. A font comes
  from an `@fontsource-variable` package.
- **A part of the forms app:** a file in `components/parley/`, an item in `registry.json` that `parley-app` lists too,
  a line in `lib/product-parley.ts` and a demo in `docs/product-demos/`.
- **An icon:** a file in `components/icons/`, and its line in `lib/icons.ts`,
  `docs/icon-drawings.ts` and `registry.json`. What uses it lists `@plain-ui/icon-<name>`.

Then run `pnpm registry:build` and commit `public/r/`.

## Before calling work done

1. Run `pnpm check`. While you are still fixing, run only the part that fails.
2. Try to break what you changed in the preview app: light, dark, compact, 390 pixels wide, only
   the keyboard, no data, a very long name, a save that fails.
3. Run the browser tests of it: `pnpm test:browsers --project=chromium -g <name>`. Never make a
   test pass with a retry, a fixed wait or a skip.
4. If people who use Plain will notice, add a note in `.changes/unreleased/`.
   `.changes/README.md` has the types. Never change the version. Only a release does.
5. Every change goes through a pull request into `main`, one change in each.
