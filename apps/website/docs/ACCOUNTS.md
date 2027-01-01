# Accounts and buying

The pages where people see their license key and land after paying: `/account` and `/welcome`.
Joining and signing in is always a window over a page, never a page. The free kit never needs an account. `/privacy`, `/license`, `/terms` and
`/refunds` are in `app/(app)/(legal)/` and always there. They say what the server does, so
change them with it.

## Off on the live site while Pro is not on sale

Pro is on sale, so they are on: `ON_SALE` in `lib/pricing.ts` is `true` (`docs/CLOUDFLARE.md`, "When Pro goes on sale"). The rest of this part is how it is while it is `false`.

Until the maintainer approves selling, these pages answer 404 on the live site, and nothing links to
them. They are built everywhere else, so tests and previews have them.
`NEXT_PUBLIC_ACCOUNTS=1` in the build turns them on. Staging has it. It also shows "Join free", the button
to save a page and the buttons that lead to the checkout, which are off everywhere without it. The switch is in `lib/accounts.ts`.

Until then the buttons of Pro on the live site say "Get notified" and lead to `/notify` (`NOTIFY` in `lib/accounts.ts`). An email
left there goes on a list that the live site keeps (`docs/CLOUDFLARE.md`).

## The icons by email

The icons page can email all free icons as one download (`components/plain-icons/send-icons.tsx`). It needs no
account, but the server sends the email, so the card that asks for it is only where accounts are on (`ICONS_BY_EMAIL` in
`lib/accounts.ts`). The email links to `/downloads/plain-icons.zip`, which the build writes (`lib/icons-zip.ts`).
The live site needs that server connected before it can have the card.

## The Pro icons on the icons page

The site has only the names and pictures of the Pro icons. Their drawings come from the account server, at
`GET /api/pro-icons`, to someone who is signed in and has Pro, or with a license key that was pasted on the icons
page (`components/plain-icons/unlock.ts`). The key stays in that browser (`localStorage`), is sent only to that
address as `Authorization: Bearer`, and "Remove license key" at the end of the page forgets it. Once the drawings are
here the Pro icons are used like the free ones, and their SVG files are written in the browser
(`lib/drawing-svg.ts`). None of them is ever in a page or a file of this site.

## Join before buying

A visitor who presses a buy button joins first, in a window over the page, and then goes on to
the checkout of that plan. `JOIN_BEFORE_BUYING` in `lib/accounts.ts` turns that off: then people
pay first, and paying makes the account. The plan waits in the browser (`Wish` in
`components/site/account/api.ts`), so it survives Google and the link in the email.

## A sale

`SALE` in `lib/pricing.ts` is the only place for a lower price: its name, price and end, and `on`. Every page has both
prices in it, and `lib/sale.ts` shows the normal one from the end on, with no release. The checkout takes the lower
price from a discount in the payment service. Its price and its end have to be the same as in `SALE`:

1. Change the discount there: the name, what it takes off, no limit of uses, and the end as `SALE.ends` says it. Its
   page may show another time zone.
2. Release the site right after. Until then the old words are on it.

The form that leads to the checkout says which price its page showed (`sale`, `on` or `over`). When the page showed the
lower price and the discount is over, no checkout opens. The person comes back to `/pricing?buy=ended`, which has the
normal price. So nobody pays more than the page said. A checkout that was opened before the end keeps its price while it
is open, which is one day at most.

## Who answers

This repository has the pages only. A server that is not here keeps the accounts, talks to
the payment service and gives out the paid files. The site passes some addresses on to it,
so its cookies belong to this site. `FORWARDED` in `lib/accounts.ts` lists them.

The docs and the icons have addresses of their own (`lib/addresses.ts`), where those cookies don't go. From there the
browser asks the site's address for a few things only: who is signed in, signing out, saving an icon, and the icons by email
(`lib/address-account.ts`). Joining from there opens the sign in of the site, which leads back.

| Where | How |
| --- | --- |
| Cloudflare | The `ACCOUNTS` service in `wrangler.jsonc`. That Worker has to be deployed first |
| Your computer | `ACCOUNTS_URL=http://localhost:8788 pnpm dev`, with that server running |

A new address goes in `FORWARDED` and in `run_worker_first` in `wrangler.jsonc`.
`tests/cloudflare.test.ts` checks that they match.

## Rules

- A key is only in the answers of that server. Never in an address, a log or a saved page.
- `/welcome` shows a key only in the browser that paid. Anywhere else it asks to sign in.
- There is no page to sign in. `join()` in `components/site/account/who.ts` opens the window over any page. `/signin` is an address
  for emails, Google, old links and a visitor at `/account`: it shows the library with that window over it
  (`sign-in-arrival.tsx`), and closing leads to `/library`. Never build a form to sign in into a page.
- The code in an email link is after the `#`, so no server sees it, and it waits for a press.
- The picture and name come from Google, and only for someone who used it. The header keeps the
  picture and the first letters in the browser (`components/site/account/face.tsx`), and forgets
  them after signing out.
- A page is a file, the same for everyone. `MEMBER_SCRIPT` in `lib/member-script.ts` puts who is signed
  in on `<html>` before the first paint, from a cookie that opens nothing. Show or hide with the
  classes `member:hidden`, `visitor:hidden`, `not-free:hidden`, `pro:hidden` and `not-pro:hidden`, not with `useWho` alone, or the
  wrong one shows until the code has loaded. The session is in a cookie no script can read.
- **Nobody who is signed in sees the landing page.** `/library` is their home page, and there is no link, menu row or address
  that shows them the landing page. Don't add one: the maintainer decided this. What keeps it: `useHome` and
  `HomeLink` have the right address, so never link to `/` by hand. `MEMBER_SCRIPT` leads from `/` to the library before the first
  paint. `member-home.tsx` does it for Back and for signing in from another tab, and `arrive()` after joining on the landing page.
  The bar and the light of the landing page are only drawn for a visitor. Signing out brings it back. "Landing pages" in the menu is
  something else: the websites that come with the products. `tests/member-home.test.ts` and `e2e/accounts.spec.ts` hold the rule.
- Nobody who has Pro is asked to buy it. A `ProBadge` hides itself for them, and a price or a button to one
  takes `pro:hidden`. On the page of something in Pro, `ProInstall` is in its place. The browser asks the account again after half a day, so
  all of it comes back when a plan ends.
- After signing in only a page of this site opens (`ownPage` in `components/site/account/api.ts`).

## Tests

`e2e/accounts.spec.ts` walks all of it with a small stand-in for the server. It can't see
that the real server answers the same, so try a change to an answer with both running.
