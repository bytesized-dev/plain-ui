# Change notes

A pull request that changes what people get adds a note: one small file in
`.changes/unreleased/`, written by whoever makes the change, in the same pull
request. A release turns the waiting notes into
`apps/website/content/releases/<version>.md`, which is the changelog entry and the GitHub
release.

Never change the version yourself. Only a release does that.

## The file

Name it after the change, such as `.changes/unreleased/select-focus-ring.md`:

```md
---
type: fixed
---

[Select](/components/select) keeps its focus ring when the menu closes.
```

| `type` | When | Next version |
| --- | --- | --- |
| `breaking` | Someone who installs the item again has to change their code. Say what to change | major |
| `new` | A new component, block, screen, icon, optional prop, variant, token or MCP tool, or a new value for a token | minor |
| `improved` | Something that was there works or reads better | patch |
| `fixed` | Something broken works now | patch |
| `internal` | Nobody using Plain would notice. Not published | patch |

These are breaking:

- An item, export, prop, prop value, token, MCP tool, tool argument or field in
  a tool's answer is removed or renamed, or an optional prop becomes required.
- An item installs its file at another path.
- A callback passes something new that existing handlers don't cover.
- A default changes what the user sees or does.
- A shared part changes so that older copies of other items stop working.
- A higher React or Tailwind major is needed, or a primitive is swapped and
  its props change.
- The `/r`, `/mcp` or `.md` addresses change.

These are not: a refactor with the same props and look, a new npm package that
the CLI installs, or a stricter type that only rejects code that never worked.

## Its picture

People look before they read, so a `new` or `improved` note shows what it is about. Pick one:

- **It is about one thing of the library.** One note for each thing. Start the text with the link to it, such as
  `[Data grid](/components/data-grid): typed cells you edit in place.` The changelog lists it with
  its small picture, its name and its Pro badge. That picture comes from `pnpm search:pictures`.
- **It is large news.** Give it a `title` and an `image`. It stands large at the top of its release:

  ```md
  ---
  type: new
  title: Icons that move
  image: icons
  ---
  ```

  Then make the picture, in `apps/website`: `pnpm changelog:picture icons /icons` takes a page of the running site, and
  `pnpm changelog:picture sign-in pill-auth-screen` uses pictures we have. It writes both modes to
  `apps/website/public/changelog/`. Look at both. Only real pictures of Plain, and never code of Pro. Don't use a name again:
  an older release still shows that picture.
- **There is nothing to see,** such as a faster build or an MCP tool. Say `image: none`.

A release also has a title, a picture and an introduction of its own. They wait in
`.changes/next-release.md`: a `title`, an `image`, and one or two sentences as the text.

## Writing it

- Say what the reader notices, not what the code does. One or two sentences,
  one change in each file. Ten renames are ten notes, so each is easy to find.
- Plain words, sentence case, a period at the end, no en or em dashes.
- `` `code` `` and `[links](/components/button)` work. Nothing else does.
- Leave the pull request number out. The release takes it from the commit. Only
  a note written later, for a change that already merged, says `pr: 12` under
  `type`.
- If your change undoes or replaces one that is still waiting, edit or delete
  that note instead of adding a second one that contradicts it.

## What checks it

The Release note check fails when a pull request changes what people get, in the kit or in the website, without touching a note, and when a note is not
valid, has no picture and doesn't say why, or names a picture that is not there. Run it on your commits with `node scripts/release.ts check` in `apps/website`.

[RELEASING.md](../apps/website/docs/RELEASING.md) has the release itself.
