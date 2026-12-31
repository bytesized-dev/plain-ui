<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# The website of Plain UI

This folder is the website at https://plainui.dev and its MCP server. The free kit it shows is at the root of
this repository. How agents work with the maintainer, finish a job and name a branch is in the `AGENTS.md` at the root. Read it first: all of it holds here too.

Read `DESIGN.md` before building or restyling anything. `README.md` has the layout and the commands. `docs/PRODUCT.md`
says who Plain is for and what wins when a task leaves you a choice.

- Run every command of the website in this folder. It has packages of its own.
- Every merge into `main` goes to staging by itself. Never release, or prepare a release, until the maintainer asks.
- A risky change gets a separate reviewer. That is signing in, the account, paying, or a part many
  pages use, as `docs/BROWSER-TESTS.md` says. Step 5 of the `verify` skill has how.

## The kit is at the root

The components, screens, icons, tokens, their lists, guides, demos and examples, and what installs them, are made
at the root. The website uses copies of them, which git ignores. `scripts/kit-files.mjs` lists them.

- Never change one of those copies: change the file at the root, with the rules there. The rules about components below hold there too.
- `pnpm kit:sync` brings what changed. Every command runs it first, and `pnpm dev` keeps looking.
- `components/docs/` holds what the kit has in its `docs/`. `.changes/` is a copy too: a note goes in the one at the root.
- Nothing in `registry.json` may come from this folder. A test holds that.

## The pictures of Plain Pro

They are not in this repository, but for the small ones of the search and those of the changelog. `pictures.json` names the packs the website uses, and `pnpm pro:files` brings them from
the address Plain Pro publishes them at. The build and the tests run it first. After new pictures, `pnpm pro:files --save` puts them in Plain Pro. Merge that first.

## Where things live

`docs/CODE-MAP.md` says what each file and folder does, and has rules for some of them. Read
it before you change code, and keep it up to date. Keep this file under 32 KB: Codex reads no
more than that.

## Rules

- `pnpm lint` also holds the design rules as errors (`eslint.design.mjs`, with `@shadcn/lint`): tokens for every colour, the
  radius steps by name, only classes that exist, pill buttons and badges, and no looks in inline styles. Fix what it says.
  Where a line is right to break a rule, say why on it: `// eslint-disable-next-line shadcn/<rule> -- why`. The kit's
  files are checked at the root, so they are left out here.
- Use tokens through Tailwind (`bg-fill`, `text-ink-2`, `rounded-full`,
  `border-line`, `h-control`, `shadow-pop`), never raw hex values. The two
  exceptions are the provider logos, and the `look` at the top of a screen that
  has its own.
- The components and the site are white and black with one blue
  accent, `--brand`. `DESIGN.md` says where it goes. The main button stays ink.
  An app sets `--brand` for a colour of its own. There is no `data-brand`, and
  don't add colour presets back.
- The MCP server is read only and stateless. A new tool goes in
  `lib/mcp-tools.ts` (the docs page lists it from there) and in `lib/mcp.ts`.
  Anything a tool reads from disk must be listed for `/mcp` under
  `outputFileTracingIncludes` in `next.config.ts`.
- Icons are Plain's own. Never add `lucide-react` or another icon package, not
  even for one icon. If one is missing, draw it: a 16 grid, a line of 1, real
  proportions with one `stone`, and a motion from `icon-motion.ts` that takes less
  than a second. The styles come by themselves. `DESIGN.md` has the rules. Then add it to the
  four places above.
- A component or screen that uses an icon lists `@plain-ui/icon-<name>`
  under `registryDependencies`.
- Provider logos (Claude, ChatGPT, Grok Build and so on) live in
  `components/site/brand-icons.tsx` in their own colours. A logo whose real
  colour is black uses `currentColor`, so it turns white in dark mode.
- The prompt the "open in" buttons hand over is `componentPrompt` in
  `lib/agent.ts`. Keep it in Plain's words and pointing at Plain's URLs.
- In `components/ui`, `components/blocks` and `components/screens` write the
  sizes, corners and shadows in the form a class merger knows:
  `h-(--control)`, `min-h-(--row)`, `rounded-full`, `rounded-(--card-radius)`,
  `shadow-(--elev-card)`. `cn("h-control", "h-9")` keeps both and the wrong one
  wins, so a `className` on the component would do nothing.
  `pnpm check:consistency` fails on the short names there. They are fine in an
  app and on the site.
- Focus is `focus-ring` or `focus-ring-inset`, never a ring utility.
- A component that takes `ref`, `onClick`, `onKeyDown` or another handler it
  also needs itself merges the two: the caller's runs first, and the
  component's own only if the event was not prevented. A button inside a
  component has `type="button"`.
- Built-in words (Close, Clear, Remove) are props with English defaults.
- Write the interface font size as `text-[length:var(--fs-ui)]`. A named size
  like `text-ui` looks like a colour to `cn()`, which then drops the real text
  colour.
- Components import `cn` from `@/lib/utils`. Add every new one to
  `registry.json`, npm packages with a range such as `cmdk@^1`, with the Plain parts it needs under `registryDependencies`
  as `@plain-ui/<name>`, then run `pnpm registry:build`.
- A new component also needs an entry in `lib/catalog.ts` and a demo in
  `components/docs/demos/`. Its page, its search result
  and the counts come from those two. Then give it a guide in `lib/details/`
  and two to four examples in `components/docs/examples/`.
- Every callback that saves something may be async and is awaited. It fails by
  throwing or by answering `{ error: "Say why" }`, which `attempt` in
  `lib/block-utils.ts` reads. Any other answer means it worked, so its type is
  `SaveAnswer`. On failure the screen puts back what it showed and says so. A
  create may answer the saved item, so the server's id is used. A control whose
  callback is missing is not drawn.
- `lib/block-utils.ts` also has the shared link handler, initials, money, dates
  and ids. Use it instead of copying them.
- A new screen is a file in `components/screens/`, an item in `registry.json`
  listing every component it imports, an entry in `lib/screens.ts`
  and a demo in `screen-demos/`. Build it from the components. It never ships
  sample people, bills or messages: data props start empty and the samples live in
  `components/docs/samples/`. Call back on every change so an app can save it.
- Never name a company or product as the reference of a design: not in code, comments, descriptions, docs, notes, tests, branch
  names, commits or pull requests. `pnpm check:consistency` fails on the usual phrases, but it can't know every name. Names of
  tools Plain works with, sign in providers, and licence notices stay.
- A screen covers the whole flow, with its errors, waits and last step,
  not only the first page. One install brings all of it.
- Never ship another company's name, logo, pictures, copy or paid font. The brand on a screen is Plain, so its demo passes
  `PlainMark` as the logo and never a shape of its own. The
  registry name says what it looks like (`pill-auth-screen`).
- Its look is a list of Plain's tokens set again on the screen's outer
  element, light and dark, with `data-density` on that element so the derived
  tokens follow. Parts from the kit then take the look with no change. A font
  comes from an `@fontsource-variable` package, imported in the screen's file
  and listed under `dependencies`, so it never touches the app's own font.
  Set `mode` in `lib/screens.ts` to the mode its preview starts in.
- Every component and screen in this repository is free. Every block on the site is a part of a Pro product. Don't put one
  behind Pro.
- Never put anything from Plain Pro here but its names, descriptions, search
  words, pictures, addresses and where the links on a picture lead: no source, props, usage, registry file or compiled code, on
  any branch. This repository is public. `tests/pro.test.ts` checks the files.
- Everything from Pro has `ProBadge` wherever it is listed or shown, `small` where it repeats: each row
  of the search, each card and each name in a list, also when the whole list is Pro. Only the
  names at the top of the signed in home have it once, beside the title of their column. The title of the products page has none: its line says that the code comes with Pro. The pictures of the search on the landing page have none either. What is free has no badge and no
  "Free" label. Only the access filters say Free. Someone who has Pro sees no badge and no price: `docs/ACCOUNTS.md` says how. A list that is all Pro, such as Blocks, has no filter.
- A Pro preview runs the real app for every visitor, from a site of its own that is built in Plain Pro.
  Only where that is not set (`NEXT_PUBLIC_PRO_URL`) or closed, it is a picture. No text explains which one it is.
- A new docs or design system page is a folder under `app/(app)/(docs)/` plus one
  line in `DOC_PAGES` or `DESIGN_PAGES` in `lib/pages.ts`. Its title, sidebar link, search
  result and previous and next links come from that line. What it says goes in `lib/docs/`, under its address, and its
  `page.tsx` is `DocPage` with that address. `tests/docs.test.ts` checks both.
- Marketing pages have no frame lines, section rules or background textures.
  Don't add a border that is not part of a card or a control.
- A card that is a link has no hover effect: no zoom, lift, shadow or colour. Its arrow
  moves only when it is pointed at itself (`data-icon-trigger` around it), or has `play="none"`. Icon cards still play their icon. A card on `/components` has its name under it, and
  only a line around its preview on hover.
- Don't move a highlight between items with `layoutId`. Inside the sticky bar
  it re-measures on scroll and jumps. Place it from `offsetLeft`, as
  `useSpot` in `components/site/main-nav.tsx` does.
- Radix is the primitive library. Use Base UI (`@base-ui/react`) only for a
  part Radix does not have: combobox, autocomplete, number field, meter.
  Don't add another library for a component before checking that CSS or
  Radix cannot do it. The carousel is CSS scroll snap, the board and the
  event calendar drag with pointer events, and the data table has
  no table library.
- A part of the page that comes in its own file goes through `later` in `lib/later.tsx`, not `React.lazy` or
  `next/dynamic` alone. They hold it back for 0.3 s after its file is here.
- Client components never import from `lib/catalog.ts` or `lib/pages.ts`. A layout or page
  calls `navIndex()` and passes the result down as props, so the long usage
  strings stay on the server.
- The nav is on every page, so what it opens (search, phone menu, tooltips)
  loads through `useOnDemand` in `components/site/on-demand.ts`. Don't import
  `motion.tsx`, `section.tsx`, a dialog or a tooltip in the nav or in `frame.tsx`.
- Site motion goes through `components/site/motion.tsx` (`motion/react`).
  Put `Calm` from it around a part that moves by itself. The layout has none, so a page without such a part stays lighter.
  Kit components animate with CSS only, so they install without it.
- A route with a dynamic segment reads `params` inside `<Suspense>`, and so
  does any client part that calls `usePathname`. See
  `app/(app)/(library)/components/[name]/page.tsx` and `components/site/nav.tsx`.
- Every component works in light, dark and both densities. Check its page
  under `/components` in each before calling it done.
- Switches that change the look call `useLook()` from
  `components/site/look.tsx`. Don't keep mode or density in local
  state.
- Never copy code from paid kits. MIT sources like shadcn may be adapted.
- The site shows real apps only. Don't add a made-up app, customer or quote.
- The products in Pro are the ones in `lib/showcase.ts`. Only a finished one is
  added. The sets are screens, not products, so don't count them as products or
  promise a server with them.
- The price of Pro is in `lib/pricing.ts`. `ON_SALE` there says if it is sold. `app/(app)/(legal)/` has the privacy, terms, refunds and license
  pages. The text of the license is `LICENSE.md` in Plain Pro, and `pnpm pro:sync` brings it. They say only what was decided and what the checkout really does. Where `ON_SALE` is `false`, nothing may look
  like a checkout.
- Prose on the site and in docs: plain words, sentence case, no em or en
  dashes.
- The brand is Plain UI, two words. Write it in the logo, titles, headings, shared links and the
  first mention on a page. "Plain" is fine after that. The app name a screen or product shows is
  "Plain UI" too, and its sample addresses are at plainui.dev. The paid product is Plain Pro. The registry is `@plain-ui`.
- Keep the site short. A title has at most six words, and one sentence of at most
  twelve goes under it, or nothing. A section heading is one short sentence. A
  card with a preview shows only its name, but for the ones on `/products`, which also say what the app does and how many screens it has. A longer `description` is for agents and
  search engines, so give it a `summary` for the page.
  `pnpm check:consistency` counts the words of that line.

## Skills

The steps for work that comes back often are in `.claude/skills/<name>/SKILL.md`.
Before you start, read every one that fits the request or the code you change, without being asked.

- `verify`: check your own change. Run it every time.
- `land`: bring a branch up to date, merge it and clean up.
- `release`: release Plain, only when the maintainer asks.

## Change notes and releases

- A change to what people get (the site, the registry or the MCP server) adds a
  note in `.changes/unreleased/` at the root, in the same pull request.
  `.changes/README.md` has the types and what counts as breaking. What people can see also needs a picture
  in its note. A required check fails without one.
- If your change undoes one whose note is still waiting, edit or delete that
  note.
- Don't name a coming version on the site, in the docs, in a note or in a pull request.
- Never change the version in `package.json` or `lib/site.ts`, or add a file to
  `content/releases/`. Only a release does.
- Put something live only when the maintainer asks for a release in their own words. A merge, finished work or an
  older yes is not that. GitHub doesn't stop you, so this rule has to. Then follow
  `.claude/skills/release/SKILL.md` to the end without asking them to click. `docs/RELEASING.md` explains it.

## Before calling work done

Every time you change a file in this repo, run the `verify` skill
(`.claude/skills/verify/SKILL.md`) before you say the work is done, commit it or
open a pull request. Don't wait to be asked. It picks the steps from what you
changed. It runs the same checks as `pnpm check`, but lint, typecheck,
consistency and tests at the same time, and leaves the full build and the page sizes to
GitHub, so don't run `pnpm check` as well.

CI runs the same steps and fails if the build changes a committed file, so commit
`public/r/` after `pnpm registry:build`. Never make a browser test pass with a retry,
a fixed wait or a skip.

## Deploy

`main` is staging, at staging.plainui.dev, and updates by itself after each merge (the workflow Test website). `production` is live, at plainui.dev,
and changes only by the workflow Live website (`docs/CLOUDFLARE.md`), site and docs
fixes included. Both run on Cloudflare. Start that workflow only when the maintainer asks for a release, once for each time
they ask, and never push to `production` yourself.
