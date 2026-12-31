# Plain UI

Plain UI is a white and black UI kit for web apps, with one accent colour. Tokens and components built on Radix,
installed with the shadcn CLI, restyled with a few CSS variables.

The kit is free and open source under the MIT license. The website, with every
part to try, is at https://plainui.dev, and its code is here too, in [apps/website](apps/website).

## What's in it

- **Tokens.** One file, `registry/plain/tokens.css`, holds every colour (light
  and dark), radius and density size, plus `--brand`, the accent, blue
  until you set your own.
- **95 components.** Actions: button, button group, copy button, toggle, toggle
  group, kbd. Forms: field, input, textarea, label, select, checkbox, radio
  group, switch, slider, number field, money input, input OTP, input group, search field,
  combobox, autocomplete, tag input, composer, calendar, date picker, file
  upload, form. Overlays: dialog, alert dialog, sheet, drawer, popover, hover
  card, dropdown menu, context menu, tooltip, command menu, toast. Navigation:
  tabs, breadcrumb, pagination, navigation menu, menubar, stepper, sidebar.
  Data and layout: badge, avatar, card, alert, accordion, collapsible, code
  block, log view, diff view, code editor, JSON tree, data grid, skeleton,
  separator, scroll area, table, data table, spinner, progress, meter, empty
  state, stat, trend chart, QR code, timeline, tree view, carousel, resizable. Animated: key reveal,
  setup steps, upload tray, photo viewer, quiet hours, swipe inbox, compare photos, date ribbon,
  quick add, download button, open hours, verify code, sync pill, promo code, hold to delete,
  undo send, invite people, response time, feature votes, new password.
- **Screens.** Whole pages, each with a look of its own: ten sign in and sign
  up flows, fifteen onboarding flows and eight workspace screens (a board,
  an issue, a calendar, a CRM, support, files, orders and a home page), two
  checkouts and a personal budget. Installing one brings every part it uses.
- **A whole app.** Forms and surveys, with every page: 43 screens to build a form,
  share it, read the answers, invite a team and pay for a plan. It runs on a
  sample server that you swap for your own. For Next.js, as `parley-app`, or
  take its parts one by one.
- **300 icons.** Drawn for Plain in six styles, and they move when they are
  used. Install one with `@plain-ui/icon-<name>`, or all of them with `@plain-ui/icons`.
  Each has a sound, which is off until you turn it on: see
  [Sound for the icons](#sound-for-the-icons).
- **Two densities.** `data-density="compact"` on `<html>` or any container.
- **An MCP server.** `https://plainui.dev/mcp` gives a coding agent
  every component, screen and icon: search, props, usage, source and
  the install command. No key. There is also `/llms.txt`, and each page as
  markdown, for example `/components/<name>.md` and `/screens/<name>.md`.

Radix handles focus and keyboard behaviour. Base UI sits under the four
parts Radix does not have: combobox, autocomplete, number field and meter.
A few components bring one small library each: `input-otp`,
`react-day-picker`, `vaul`, `react-resizable-panels`, `cmdk` and `sonner`.
The data table and the carousel have none.

## See all of it on your computer

You need [Node 24](https://nodejs.org) and [pnpm](https://pnpm.io/installation).

```bash
git clone https://github.com/bytesized-dev/plain-ui.git
cd plain-ui
pnpm install
pnpm dev
```

Open http://localhost:3000. It lists every component, screen, icon and part of the forms app, with a
search, and each one opens live. Change a file and the page follows, so you see your own work
right away. To send it to us, see [Contributing](#contributing).

## Use it in a project

The project needs React 19, Tailwind v4 and shadcn set up.

**Already using shadcn components? Commit first.** Plain replaces files with the
same name: 49 of its components, Button, Dialog and Select among them, share one
with shadcn. Sidebar, Form and Carousel have a different API, and twelve others,
Field, Popover and Combobox among them, leave out parts that shadcn's files
export. The CLI asks about each file. `--dry-run` lists what a command would write, and `--diff` shows
the changes. [The names and the differences](https://plainui.dev/docs/installation#existing).

1. Add the registry, once per project:

   ```bash
   npx shadcn@latest registry add "@plain-ui=https://plainui.dev/r/{name}.json"
   ```

2. Add pieces by name. Each one brings what it depends on, the tokens included:

   ```bash
   npx shadcn@latest add @plain-ui/select @plain-ui/dialog
   ```

3. Import the tokens in your global stylesheet, after the other imports. The CLI
   writes them to `styles/plain.css`, beside `package.json`:

   ```css
   @import "tailwindcss";
   @import "tw-animate-css";
   @import "shadcn/tailwind.css";
   @import "../styles/plain.css"; /* "../../styles/plain.css" from src/app */
   ```

4. Set the fonts. The registry installs none. The site uses Instrument Sans and
   Geist Mono, and [the docs](https://plainui.dev/docs/installation#install) have the lines for Next.js.

To change a colour, the radius or the accent, write your own value below that
import and leave `styles/plain.css` alone, so you can take a newer one later:

```css
:root,
.light {
  --brand: #7a35e0;
}
.dark {
  --brand: #b18cff;
}
:root:root {
  --radius: 6px; /* twice, to win over the one shadcn init writes */
}
```

`npx shadcn@latest add @plain-ui/button --diff` shows what an update would change.
Take the new `styles/plain.css` first (`add @plain-ui/tokens`): every component
needs the tokens in it.

Each release has a git tag. To stay on one, use
`https://raw.githubusercontent.com/bytesized-dev/plain-ui/v<version>/public/r/{name}.json`
as the registry URL.

Put `class="dark"` on `<html>` for dark mode. The full guide is at
https://plainui.dev/docs.

To let a coding agent find and install any part of the kit, connect the MCP server.
For Claude Code:

```bash
claude mcp add --transport http plain https://plainui.dev/mcp
```

https://plainui.dev/docs/mcp has the setup for Grok Build (formerly
Cursor), VS Code, Codex, Devin Desktop, Gemini CLI, Claude and ChatGPT.

## Sound for the icons

`npx shadcn@latest add @plain-ui/sounds`, then put it in your layout once:

```tsx
import { IconSounds } from "@/components/icons/icon-sounds"

<IconSounds />
```

It is silent until someone turns it on. A switch of your own does that, and the
choice stays in the browser:

```tsx
const { on } = useIconSounds()

<Switch checked={on} onCheckedChange={(on) => setIconSounds({ on })} />
```

`setIconSounds` also takes a `volume` from 0 to 1. `sounds` on `<IconSounds />`
replaces a sound by its name with a file of yours, or silences it with `false`.
`data-silent` keeps a part of the page quiet, and `playIconSound("check")` plays
one without an icon. The code in your page is about 1 KB. Once sound is on, the player loads
the few recordings an icon needs on demand, about 3 KB each.

## A skill for your agent

[Test like a real user](skills/test-like-a-user/SKILL.md) teaches a coding agent to try a page in a real
browser before it says the page is done: with the keyboard, on a phone, in light and dark, and with a
network that fails. It works in any web project, with or without Plain.

```bash
npx skills add bytesized-dev/plain-ui --skill test-like-a-user
```

Or copy the folder into the place your agent reads, which is `.claude/skills` for Claude Code. Its script
needs Playwright once in the project, and also works without an agent:

```bash
npm i -D playwright && npx playwright install chromium
node .claude/skills/test-like-a-user/scripts/walk.mjs http://localhost:3000
```

## Work on the kit

[Clone it first](#see-all-of-it-on-your-computer). The version of pnpm is pinned in `packageManager`.

```bash
pnpm dev             # everything in the kit, at http://localhost:3000
pnpm check           # lint, types, the lists, the tests and the build, the same as CI
pnpm test:browsers   # opens the built preview in the engines of Chrome, Safari and Firefox
pnpm test:install    # installs Plain into a fresh Next app and builds it
```

The preview app shows each component at `/components/<name>`, each screen at
`/view/<name>` and every icon at `/icons`, with their sounds at `/icons?sound=on`. It is only for working on the kit.

The website has packages and commands of its own: see [apps/website](apps/website/README.md).

## What is where

```
components/ui/         the components
components/screens/    the screens, one file each
components/icons/      the animated icons, one file each
components/blocks/     what several screens share
lib/                   small helpers that ship with the parts, and the lists of everything there is
registry/plain/        tokens.css: every colour, corner and size
registry.json          what each install brings. pnpm registry:build writes public/r/ from it
public/r/              the install files
docs/                  a live demo and examples of each component, and the demos of the screens
preview/               the preview app
skills/                a skill for coding agents that tests a page like a person
apps/website/          the website and its MCP server, with a license of its own
tests/, e2e/           the tests, and the browser tests
scripts/               the check of the lists, and the install test
DESIGN.md              the visual rules
AGENTS.md              the rules for working here, for people and for coding agents
```

## Contributing

Bug reports, requests and pull requests are welcome. In short: fork, clone your fork, make a branch,
change a part, look at it with `pnpm dev`, run `pnpm check` and open a pull request. [CONTRIBUTING.md](CONTRIBUTING.md)
has the steps, and [SECURITY.md](SECURITY.md) says how to report a security problem
privately.

Plain Pro, the paid apps and screens, is a separate product and is not in this repository.

## License

The kit, which is everything outside `apps/website`, has the [MIT license](LICENSE). The website is open to read and to improve,
but not to publish as your own: see [its license](apps/website/LICENSE). The name and the logo are in
[TRADEMARK.md](TRADEMARK.md). Fonts and logos from other projects keep their own terms: see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
