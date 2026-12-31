# Contributing to Plain UI

Thanks for helping. Plain UI is a white and black UI kit for web apps: tokens,
components, screens and icons built on Radix and shipped as a shadcn
registry. The kit is at the root of this repository. The website at https://plainui.dev and its
MCP server are in `apps/website`.

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
To report a security problem, follow [SECURITY.md](SECURITY.md) instead of
opening an issue.

## Before you start

- For a bug, a request for a component or screen, or a problem with
  the MCP server, open an issue with the matching template first. For a
  larger change, wait until we agree on the shape in the issue, so your work
  is not wasted.
- Small fixes (typos, broken links, an obvious bug) can go straight to a
  pull request.

## Set up

You need Node 24 (the version CI uses) and pnpm. The pnpm version is pinned in
`packageManager` in `package.json`; `corepack enable` picks it up.

1. Press Fork on [the repository](https://github.com/cjjutba/plain-ui), then clone your fork:

   ```bash
   git clone https://github.com/<you>/plain-ui.git
   cd plain-ui
   git switch -c fix/select-focus
   pnpm install
   pnpm dev:kit   # http://localhost:3000
   ```

2. Open http://localhost:3000. It lists everything in the kit, with a search, and each part opens live.
3. Change a part, such as `components/ui/select.tsx`. Its page follows when you save.
4. Run `pnpm check`, commit, `git push -u origin fix/select-focus`, and open a pull request.

Every component is at `/components/<name>`, every screen at `/view/<name>`, every part of the forms
app at `/parts/<name>` and every icon at `/icons`. The lists come from `lib/`, so a new part shows up
once it is [added there](#adding-things).

For the website, run `pnpm dev` here at the root. It installs the website's packages and starts it at the same
address. It follows what you change in the kit. You need no key and no account. Its
[README](apps/website/README.md) has the rest.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm lint` | ESLint. It keeps what it found, so only the first run is slow. A new worktree starts from what another one kept |
| `pnpm typecheck` | The types, with TypeScript 7. ESLint and Next need the older `typescript` beside it |
| `pnpm check:consistency` | Checks that `registry.json`, `public/r/` and the lists of components, screens, icons, demos, examples and tokens agree |
| `pnpm test` | The tests (vitest) |
| `pnpm registry:build` | Writes `public/r/` from `registry.json` |
| `pnpm build` | `registry:build` and `typecheck`, then the preview app |
| `pnpm check` | All of the above, in order. CI runs the same |
| `pnpm test:browsers` | Opens the built website (`pnpm --dir apps/website build` first) in the engines of Chrome, Safari and Firefox and walks the kit's main flows. `-g button` runs only what has that name |
| `pnpm test:install` | Installs Plain into a fresh Next app, the way a user would, and builds it. It takes minutes |

Run `pnpm check` before you open a pull request. CI also fails if the build changes a
committed file. The usual cause is an old `public/r/`: run `pnpm registry:build` and
commit `public/r/` with your change.

[DESIGN.md](DESIGN.md) has the visual rules. Read it before you build or restyle
anything. [AGENTS.md](AGENTS.md) has all the rules for working here. It is written for
coding agents, and people follow the same list.

## Adding things

This is a summary. AGENTS.md has the details, and `pnpm check:consistency`
fails if you miss a place.

- **A component** goes in `components/ui/` and imports `cn` from
  `@/lib/utils`. Add it to `registry.json` with the Plain parts it needs
  under `registryDependencies` as `@plain-ui/<name>`, then run
  `pnpm registry:build`. Add an entry in `lib/catalog.ts`, a demo in
  `docs/demos/`, a guide in `lib/details/` and two to
  four examples in `docs/examples/`.
- **A screen** is one file in `components/screens/`, named `<name>-screen`
  and built from components. It needs an item in `registry.json`, an entry in
  `lib/screens.ts` and a demo in `docs/screen-demos/`.
  Never name another company's product as its reference.
- **An icon** is Plain's own drawing, never from an icon package. DESIGN.md
  has the measures and the rules for the motion. Add it in four places: a file
  in `components/icons/`, `lib/icons.ts`,
  `docs/icon-drawings.ts` and an `icon-<name>` item in
  `registry.json`. Anything that uses an icon lists `@plain-ui/icon-<name>`
  under `registryDependencies`.

A few rules that catch people out:

- Use tokens through Tailwind (`bg-fill`, `text-ink-2`, `border-line`),
  never raw hex values.
- Plain ships white and black with one accent, `--brand`. Don't add colour presets.
- Radix is the primitive library. Use Base UI only for a part Radix does not
  have. Don't add a library before checking that CSS or Radix cannot do it.
- Kit components animate with CSS only.
- Never copy code from paid kits. MIT sources like shadcn may be adapted.
- Prose in the guides and the comments uses plain words and sentence case, with
  no em or en dashes.

## Add a change note

If people who use Plain will notice your change, add a small file in
`.changes/unreleased/`. [.changes/README.md](.changes/README.md) says what goes in it.
Don't change the version.

## Check it in the browser

Every component works in light, dark and both densities. Look at each page you changed
in all of them, and at phone width. The two buttons at the top of the preview app switch
the mode and the density.

## Pull requests

1. Fork the repository and make a branch, such as `fix/select-focus`. The types are under
   Branches in [AGENTS.md](AGENTS.md).
2. Keep each pull request to one change. Write the title in sentence case, saying what
   it does, such as "Add a rating component".
3. Fill in the template, and link the issue it closes.
4. CI must pass and a maintainer must approve before it is merged.

## License

By contributing to the kit you agree that your contribution is licensed under the
[MIT License](LICENSE). A change to the website goes under [the license of the website](apps/website/LICENSE).
