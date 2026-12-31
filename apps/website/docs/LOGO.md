# Changing the logo

The logo is drawn once, in `components/blocks/plain-mark.tsx`. The header, the footer,
shared links, every screen and its preview take it from there.

1. Put the new paths in `MARK`, on a 32 grid. `small` is the cut for 24 pixels and under. It can be the same drawing. Use only curves (`M`, `C` and `Z`).
2. Run `pnpm logo`. It draws the icon of the browser tab and of a phone again.
3. Run `pnpm registry:build`, so an install brings the new one.
4. Look at `/`, `/view/wave-auth-screen` and `/view/deck-onboarding-screen` in light and dark.

Saved pictures and films can't follow by themselves. One command takes all of them again:

1. Bring the new logo into Plain Pro (its `docs/LOGO.md`), then build and start its kit on port 3001.
2. Start this site on port 3000.
3. The films need an `ffmpeg` with the `libaom-av1` encoder. Not every build has it.
4. Run `pnpm logo:pictures <path to plain-pro/kit>`. The pictures take about an hour and the films some hours more.
   With `pictures` or `films` at the end it does only those.

`pnpm check:consistency` fails when a preview draws a logo of its own, when step 2 of the first list was
forgotten, or while the saved pictures or films show an older logo. `content/logo-pictures.json` says which logo they show.
