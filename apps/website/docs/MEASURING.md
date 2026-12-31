# Counting visits and errors

PostHog counts what people do on plainui.dev and which errors they hit, so we see where someone stops on the way to
buying Pro. Only the build of the live site has the key, so it is off everywhere else. Nothing is in the kit, in Pro or in the demos: only the
website counts, and the key server its installs and errors.

## What is sent

| Event | When | With it |
| --- | --- | --- |
| `$pageview` | A page opens | Its path. On the first one the site someone came from and `utm_source`, `utm_medium` and `utm_campaign` |
| `install copied` | An install command was copied, alone or in a longer text such as the prompt for an agent. Not "Copy page" | The names of the items, if one is Pro, and `command` or `text` |
| `demo opened` | A live demo opens in its own tab | Which one |
| `join opened` | The window to join opens | If it was to buy, to save or only to join |
| `signed in` | Someone signed in | The same |
| `checkout started` | Someone was sent to the checkout. Now and then it doesn't open: the key server reports that as an error | `once` or `yearly` |
| `pro bought` | The page after paying shows the key | The plan. Polar has the real numbers |
| `search empty` | A search in the window of the search found nothing, 1.5 seconds after the last letter | The words, only if they are letters and spaces. The privacy page says so |
| `$exception` | An error nobody caught, or one an error page shows | Its kind, its cleaned words (`clean` in `lib/measure.ts`) and where in our files |

Each one also has the browser's name and version, the kind of device and the host.

## What is never sent

An email, a license key, a code, an amount, what someone types in a form, or what is after `?` or `#` in an address, but for the
three `utm_` words. There are no recordings and no other clicks. An address that is not like one of our pages is sent as `/other`.

## How it stays calm

- **No cookie and nothing kept in the browser.** PostHog makes a number from the visitor's address, browser and the day. It changes
  each night, so someone who comes back tomorrow counts as new, and there is no country. A cookie would need a yes first.
- **A no is a no.** Nothing is sent with Do Not Track or Global Privacy Control.
- **Our own small sender, not PostHog's library.** Theirs is 60 KB or more and can load more code from their server.
- **Late.** It loads when the page is done. If PostHog is blocked or down the site works the same. Many developers block it, so
  the numbers are lower than the truth. Compare them with each other, not with Polar.
- **Only at the address of the build.** Not on a computer, a preview or in browser tests.

## Where it is set

- **PostHog**: EU Cloud. In its settings, under Web analytics, **Cookieless tracking** has to stay on. Without it PostHog
  throws every event away without a word. Session replay stays off, and "Discard client IP data" on. It stops at the free limit.
- **The key**: `NEXT_PUBLIC_POSTHOG_KEY` in `.github/workflows/build-site.yml`, for the live site alone. It starts with `phc_` and is public
  in every page. A key that starts with `phx_` is private and never goes in a file. To turn all of this off, take the line away and publish.
- **Staging has none**, so test visits never mix with real ones. The free plan has one project.
- **To try it**, build with the key and `NEXT_PUBLIC_SITE_URL=http://localhost:3170`, start the site on that port and use it. The events have
  that host, so leave them out with a filter on `$host`.

## Where to look

The dashboard is Plain UI in PostHog, which only the maintainer can open. Every chart on it counts only the host `plainui.dev`.
"Steps to buying Pro" is a funnel within one day: `$pageview` where the path is `/pro` or `/pricing`, then `checkout started`, then
`pro bought`. `join opened` is not a step, because people who are signed in skip it.

## A new event

Add it to `Notes` in `lib/note.ts`, call `note()` where it happens, and add its line above. If it says something new about people,
change `/privacy` in the same pull request.
