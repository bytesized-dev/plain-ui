# The website of Plain UI

The website at https://plainui.dev and its MCP server. The free kit it shows is at the root of this
repository: change components, screens and icons there.

## Run it

You need Node 24 and pnpm (the version is pinned in `packageManager`). Run everything in this folder. Only `pnpm dev`
also works at the root, after `pnpm install` there: it installs this folder and starts the website.

```bash
cd apps/website
pnpm install         # also copies the kit into this folder
pnpm dev             # http://localhost:3000, and it follows what you change in the kit
pnpm lint
pnpm typecheck
pnpm check:consistency  # the registry, the lists, the demos, the notes and the tokens agree
pnpm test            # the MCP server, the site and the components (vitest)
pnpm build           # checks the types, then builds the site
pnpm check           # all of the above
pnpm test:browsers   # opens the build in the engines of Chrome, Safari and Firefox (docs/BROWSER-TESTS.md)
```

You need no key and no account for any of it. For the browser tests set `NEXT_PUBLIC_ACCOUNTS=1` for the build and for the
tests, as the checks on GitHub do.

- **The kit.** `pnpm kit:sync` copies its files here, and git ignores the copies. Every command runs it first.
- **The pictures of Plain Pro.** They are not in this repository, but for the small ones of the search and those of the changelog. `pnpm pro:files` brings them from the web once, about
  360 MB, before a build or the tests. `pnpm dev` brings only the few it needs and shows the others from the live site.
- **Plain Pro itself** is a separate, paid product. Its code is private and never here. Signing in and buying are answered
  by a server that is not here either (`docs/ACCOUNTS.md`).

To try an install against your own copy, set `NEXT_PUBLIC_SITE_URL=http://localhost:3000` and point the test project's
`components.json` at `http://localhost:3000/r/{name}.json`.

## What is where

```
app/(site)/            the home page, Pro and Pricing
app/(app)/             everything else, in one app shell
components/site/       the parts the pages share
components/docs/       the docs
lib/                   the lists and helpers behind the site and the MCP server
lib/docs/              what the docs say, as data
app/mcp/               the MCP server, at /mcp
content/pro/           names and texts of Plain Pro, written by scripts
content/releases/      one file for each release
scripts/               the checks, the release script and what copies the kit
tests/, e2e/           the tests, and the browser tests
DESIGN.md              the visual rules of the site
AGENTS.md              the rules for working here, for people and for coding agents
docs/                  the code map, the threat model, how it is published and how a release works
```

[docs/CODE-MAP.md](docs/CODE-MAP.md) says what each file does.

## Contributing

[CONTRIBUTING.md](../../CONTRIBUTING.md) at the root has the steps, and [SECURITY.md](../../SECURITY.md) says how to report a
security problem privately. `main` is what comes next, and https://plainui.dev changes only with a release.

## License

The website is open to read, to run on your computer and to improve with a pull request. It is not free to publish as
your own: see [LICENSE](LICENSE). The kit has the [MIT license](../../LICENSE), so use that in your products.
