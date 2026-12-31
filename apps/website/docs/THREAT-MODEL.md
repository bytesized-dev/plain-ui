# Threat model

What we protect and what we accept, so a review neither misses a real problem
nor hardens a public page as if it held secrets. To report a problem, see
[SECURITY.md](../../../SECURITY.md).

## What there is

- A public site and a read only MCP server. Its pages are files, the same for everyone. Accounts and
  buying are answered by a server of Plain Pro that is not here (`ACCOUNTS.md`).
- A registry: files that developers and agents copy into their own apps.
- The names, descriptions, search words and pictures of Plain Pro. Its code is in
  a private repository.
- A GitHub repo, where a workflow that someone with write access starts by hand moves `production` and publishes it to Cloudflare.

## What matters most

1. **The code people install.** A bad file in `public/r/` runs in other people's
   apps. This is the worst thing that can happen here. The site puts a screen and its
   parts into one file (`lib/whole-screen.ts`), made only from those files.
2. **The way to `production`.** Workflows, branch rules, the release script and
   npm packages all lead there.
3. **What agents read.** MCP answers, `/llms.txt` and the `.md` pages end up in a
   model's context, so words that didn't come from this repo must never reach
   them.
4. **The code of Plain Pro.** This repo is public and keeps its history, so Pro code
   pushed here once can't be taken back.
5. **The site staying up.** An outage is annoying, not dangerous.

## Who might attack it

- Someone with a pull request that hides code in a registry file, a script, a
  lockfile or a workflow.
- Someone who takes over an npm package or a GitHub Action we use.
- Someone sending odd input to `/mcp`, to read files or to use up the server.

## What to hold

- A name from a request is looked up in the catalog before it picks a file. It
  never becomes part of a path.
- Nothing from Plain Pro is here but names, descriptions, search words, pictures and
  addresses: no source, props, usage, registry file or compiled code, on any branch.
  The pictures come from the address of Plain Pro in the build, each checked against its hash in `pictures.json`.
  `tests/pro.test.ts` checks the files.
- `/mcp` stays read only and stateless, with its limits on body size, batches
  and time.
- A workflow asks for the fewest permissions. A job that can write runs only
  Node's own modules, and no code from a pull request. The job that publishes the
  test website runs Wrangler too, so its key can change that one Worker and nothing
  else, and only `main` can use it.
- `dangerouslySetInnerHTML` takes text from this repo only. In a component we
  ship, the docs say what the caller must make safe.
- Blocks and screens leave every check to the app's server, and never suggest
  that the check in the browser is enough.
- A block gives a link from the app's data to `href` as it is. React 19 stops
  `javascript:` addresses there. `onNavigate` gets the same address unchecked, so
  the app has to check it before it goes there.
- Only the branches `main` and `production` can reach the key of the live site, and nothing goes live before every
  browser test passed. No person approves a run, so write access is the right to publish: only people the maintainer
  trusts with that get it, and everyone else sends pull requests from a fork. An agent starts a run only when the
  maintainer asks for a release.
- A pull request from a fork runs with no secret, on GitHub's machines. No machine of our own ever serves this repository.

- What is counted on the site ([MEASURING.md](MEASURING.md)) never has a key, an email, a code or what is after `?` or `#` in an address, but for where a campaign came from.
  Only the events in `lib/note.ts` are sent, field by field, and no script of another company runs on our pages.

## What we accept

Don't report or fix these without a new reason:

- `/mcp` answers any origin with no key. Everything in it is public.
- No CSRF tokens or audit log here. The server that signs people in has its own.
- The `Content-Security-Policy` covers framing only. The page needs a small
  inline script to set the look before the first paint.
- Sample names, emails and keys in the demos. They are made up.
- The built apps of Plain Pro are open to everyone at `PRO_URL`, so people can try them. The
  built files can be saved. They hold no source maps and only sample data.
