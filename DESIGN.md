# Plain UI design rules

Plain UI is a white and black UI kit for web apps, with one accent. Every value lives in `registry/plain/tokens.css`. Use the token, never a raw hex.

These rules cover the components. Some screens have a look of their own, set at
the top of the file, and there that look wins over the rules on colour, shape
and type below. The rules on focus, errors, motion and contrast still hold. How
to make one is in `AGENTS.md`.

## Colour

- The interface is white and black. Primary buttons use `ink` on `page`, and
  flip in dark mode.
- Colour means state. `ok` marks done, `warn` marks in progress, `danger`
  marks destructive actions. Label dots on pills are the only decorative
  colour. A normal state is grey: amber is for what needs attention.
- Each state colour has two values. `ok`, `warn` and `danger` are for dots,
  tints, bars and borders, at 3 to 1. `ok-ink`, `warn-ink` and `danger-ink`
  are for words and icons, at 4.5 to 1. White text sits on `danger-fill`.
- `ink-2` is for anything people read: times, counts, codes, hints, table
  headers. `ink-3` is for placeholders, decoration and icons.
- `tests/tokens.test.ts` holds these numbers in both modes.
- `brand` is the one accent, a blue. It marks what is selected, linked or in
  progress: focus outlines, links, switches, checkboxes, progress, the main line
  of a chart, the selected row, the open tab of the `line` look, today in a
  calendar and the unread dot. It never fills a button, and headings, cards and
  the sidebar stay grey. An app sets `--brand` for its own. There are no presets.
- Text in `brand` is 4.5 to 1 on every surface and on its own tint.

## Surfaces

- Sidebar and app background: `canvas`. Main content: `page`.
- In dark mode `line-soft` is the same grey as `surface`, so dividers inside
  a card use `line`.
- Cards, settings groups, menus and the composer use `surface` with a 1px
  `line` border and `shadow-card`. The composer's border is
  `line-strong`. They are never filled grey.
- Pills, tabs, chips, label badges and tool buttons use `fill` with no border.
- Inputs use `field` with a 1px `line-field` border. An empty checkbox, radio or
  switch uses `edge`, which is 3 to 1.
- An error turns the border `danger` with a soft ring. Focus is an outline, so
  a field with an error shows both.
- Data rows on the page are split by `line-soft`. Table uses `line`, because
  it often sits inside a card. Group headers carry no fill.

## Shape

- Buttons, tabs, chips and badges are pills (`rounded-full`).
- Inputs, menu items, nav items and small controls use `--radius` (10px). Menu
  panels use 14px.
- Cards use `rounded-(--card-radius)` (18px). The composer uses
  `rounded-(--composer-radius)` (26px). The short names `rounded-card`,
  `rounded-composer` and `rounded-pill` exist too, but `cn()` does not know
  them, so in `className` on a kit component they may lose.

## Type

- Instrument Sans for the interface. Base size is `--fs-ui` (`text-[length:var(--fs-ui)]` in Tailwind): 14px, or 13px
  in compact density.
- Geist Mono only for data: IDs, dates, times, file names and keyboard keys.
  Large numbers use Instrument Sans with tabular figures, not mono.
- Weights: 400 for text, 500 for labels and active items, 600 for headings.

## Focus

One mark for everything: a solid 2px outline in `focus`, which follows the
accent. An outline keeps to the corners, is never covered by a border or a
shadow, and stays in Windows high contrast.

- `focus-ring` on anything that takes focus. It sits 2px away.
- `focus-ring-inset` on fields, and on parts whose box is clipped.
- `focus-outline` and `focus-outline-inset` are the bare outline, for a box that
  draws it for what it holds: `has-[input:focus-visible]:focus-outline-inset`.
- A menu or list item shows `hover` instead, because the focus moves with the
  arrow keys and one row is always marked.

## Sidebar

- The active item is a `raised` pill with `shadow-raised`.
- Inactive items use `ink` at 70%. Section labels use `ink-2`.
- Collapsed, the sidebar becomes a 64px icon rail: counts turn into dots and
  section labels into short dividers.
- Icons never move when it collapses. The right edge slides in and the labels
  fade. Nothing recentres and no row changes height.
- Rail tooltips open with no delay, because they are the labels. Everywhere
  else a tooltip waits 250ms.
- Search shows a `⌘K` hint. Nav items show no shortcut numbers.

## Components

- Buttons: ink for the one main action on a view, `secondary` (grey) or
  `outline` for the rest, `ghost` inside toolbars and menus. `destructive` is
  an outline button with red text. A solid red button only appears inside the
  dialog that confirms a delete.
- Button sizes: `xs` 24px, `sm` 28px, `default` 32px (follows density),
  `md` 36px, `lg` 40px, each with a matching icon size.
- Fields (input, textarea, select trigger) share one look from `fieldClasses`
  in `components/ui/input.tsx`.
- Popups (dropdown menu, select menu) share one panel from
  `menuPanelClasses`: `surface`, 1px `line` border, 14px corners,
  `shadow-pop`. Items are 32px with a `hover` highlight and icons in `ink-2`.
  Shortcuts are in mono.
- Tooltips are an ink chip with the shortcut in mono, no arrow.
- Dialogs are a card (18px, `surface`, `shadow-pop`) on the `overlay` tint.
  Actions sit bottom right, Cancel first. No grey footer band.
- Tabs come in three looks. `pill` (default) switches views above a list,
  `segmented` picks small settings and ranges, `line` splits a page into
  sections. The selected segment is `raised` with `shadow-raised`, so it reads
  as raised in both modes. Never `page`, which looks pressed in dark.
- Checkboxes and switches fill with the accent when on.
- Badges: grey with a colour dot for labels, tinted for status.

## Auth pages

- The form is 400px wide at most. Its inputs are 40px, the height of its
  buttons.
- The ink button is the form's own. Providers are always `outline`.
- A card sits on `canvas`. With no card, the page is `page`.
- One password box with an eye, never a second box to confirm it, unless a
  screen with a look of its own has one.
- An error shows under the thing that caused it, and focus goes there.

## Density

- Comfortable: 32px controls, 42px rows, 34px nav items, 14px text. Use for chat, start pages
  and settings.
- Compact: 28px controls, 34px rows, 30px nav items, 13px text. Use for long lists and tables.
  Switch with `data-density="compact"` on any container.

## Icons

Plain has its own set in `components/icons`. Nothing in the kit uses
another one. Provider logos are the only exception.

- Slim and precise. The line is 1 on a 16 grid at every size, with round caps and
  joins. Lines lie on the half, so at 16px every edge falls on a whole pixel. A thicker
  line is only for a tick or an arrow under 16px.
- One set of measures. A square is 11 or 13 wide, a wide box 13 by 11, a full circle has
  a radius of 6.5. Circles are true circles. The drawing reaches from 1.5 to 14.5.
- Real proportions and real parts: the door of the house, the flap of the envelope, the
  wheels of the truck. One or two details an icon, and air around them. A corner starts to
  bend slowly, so it is soft and not round.
- The stone is the one part that carries the meaning, and the accent colour: the door,
  the clapper of the bell, the head of an arrow. Every icon marks one with `stone`.
- Things stand straight. A plane and a rocket may climb. A dot is there only where the
  thing has one, such as a keyhole. Never add a loose dot as decoration.
- Nothing overlaps. Parts that join are one clean line: where one runs into another it ends
  there and never sticks out on the far side. Parts that don't join leave at least 0.5 clear in
  every style. Both stay true while the icon moves, and `tests/icon-joints.test.ts` checks it.
- Two icons that say yes and no are one drawing: the bell and the eye that are off are the
  same bell and eye under a line.
- An icon is drawn once, as a list of shapes from back to front, and `icon-styles.tsx`
  paints that list in every style. Never draw a style by hand. A shape is a `body` (closed,
  can be filled), a `line` or a `dot`, and says how it lies:
  - `cut`: a detail on a body. It is a hole in a body at full strength, and stands dark on
    one that steps back. `through` makes it a hole in every filled style. It comes right
    after its body in the list.
  - `over`: in front. It hides what is behind it in the line styles, and keeps a gap of
    0.9 in the filled ones.
  - `joined`: other lines run into it. They stop at its edge where their colour differs, so
    no colour shows on the wrong side. It comes after them in the list. A line that lies
    along a body that is `low` comes after that body, or tonal cuts it to half its thickness.
  - `fill`: the closed shape of a body whose line is open, such as a house under its roof.
  - `low`: it steps back in tonal, and stands behind the pane in glass.
  - `lined` and `filled`: only in the styles with lines, or only in the filled ones. The
    flap of an envelope is a line in one and a body of its own in the other.
- A style changes the paint and never the size. An icon has the same width, height, place
  and line thickness in all six, so it can change its style without a jump.
- Solid is a filled shape with the details cut out. An icon of lines looks as it does in outline.
  Holes are masks, so a see-through text colour stays even and a detail moves in solid the
  way it does in outline.
- Duotone is the outline over a tint, with a shaded side away from the light. Tonal has two
  tones: the `low` parts and the rest. So split a body into its real parts, the cover and
  the pages of a book, and never by a line that is not there. In glass the front is a
  frosted pane with a lit edge, a soft shade and a soft shadow under it, and what is behind
  it shows through out of focus. Accent is the
  outline with its stone in `--icon-accent`, or `--brand` when that is not set. In an icon
  of lines the stone stays dark and the rest steps back.
- Outline is the default. Solid marks the selected item. The others are for larger icons:
  one style for the whole page, never in a menu or a button. Every icon has every style
  in `ICON_STYLES`, so a style is never offered for only some of them.
- Each icon acts out its own job, once, and is at rest again after about a second. The
  main move is over in half of that. It starts at rest
  and ends at rest, so nothing jumps on the first frame. It plays when its
  control is hovered, tapped or focused with the keyboard. A play that has
  started always finishes.
- A motion is made of the moves in `icon-motion.ts`: `act`, `nudge`, `hop`, `swing`, `pop`
  and so on. A move is a few numbers: how far, the point it turns on, and the curve that takes
  it there and home. The curves have the weight in them: a wind-up before it goes, a little too
  far on the way home, a slow turn at the top of a jump. The frame works out one step for each
  1/60 of a second from the curve, so nothing starts, turns or stops hard. Use a move before
  you write frames by hand. Small dots that go in turn use `wave`, because a knock on a dot
  looks like jitter.
- Tell one small story, from what the thing does. The body leads and the stone follows: it
  starts 40 to 80ms later or goes a little further. So do parts that take turns. What something
  lands on gives with `settle`, and what hangs on another part is late with `trail`.
- A part can have a list of moves. The first carries the ones after it, the way an arm carries
  a hand. So a part that is joined to another gets the moves of that one, and then its own.
- A part that grows evenly keeps its line as thin as it was. A squash stays under a tenth.
- A joint stays where it is. What stands on something turns or grows from the point where it
  stands, and a line that holds two things together is never wiped away.
- A tick is drawn with `draw`, and does nothing else.
- A move is at least 1 on the grid, so it shows at 16px, and at most about 2.5.
- A part that turns ends where it looks the same as at the start, with its stone in the
  same place. So a cross makes half a turn and not a quarter, and a
  part that looks the same only one way up goes all the way round. `tests/icon-motion.test.ts` checks it.
- A line that is drawn has `draw`, and the browser measures it. The frame wipes it away from its
  start and draws it again, with no dot left behind. An icon that has just appeared
  is only drawn.
- Icon files are server components. `icon.tsx`, `icon-motion.ts` and
  `icon-styles.tsx` stay free of `"use client"`, or an icon can't call them there.
- `play="none"` for an icon that turns to show open or closed, for a separator
  and for a spinner. `play="mount"` for a tick that has just appeared.
- Nothing moves under `prefers-reduced-motion`.
- An icon in a menu or a sidebar plays when its row is pointed at. In a table,
  only the icon of the button under the pointer does.

## Sound

An icon can have a sound. It is cut from real recordings, never from an oscillator. The recordings are MP3s in
`components/icons/sounds/`, and `icon-scores.ts` says which of them an icon plays, and when. The files there with
the name of an icon only pass on a shared recording, for apps that import the old name. Nothing here uses them, and a new icon gets none.

- Off until the app or the visitor turns it on. Sound never says something that is not also seen.
- Only a click, a tap or a key plays it, never the pointer passing by.
- It is the thing itself: a shutter for the camera, a cup set down for the coffee. A person can name it within a second.
  No rush of air, no melody and no note of an instrument that is not in the picture.
- Every thing is heard inside the same small wooden box. That is how Plain sounds. The wood is already in the
  recordings, so an icon made from them has it too.
- Where an icon has one movement it may bounce once as it settles: the main recording again, much softer and a little lower.
- Icons of one family share a material, and no two of them sound the same. Each has a recording, a place or a rhythm of its
  own, so a person can tell them apart with their eyes closed. All arrows are cards, and every arrow is another card.
- The direction is heard. What goes left travels to the left (`from` and `pan`), and what goes right to the right. What lifts off is light and
  what lands is heavy (`weight`), because one speaker has no up and down.
- The room around the box is small too. Its echo is over in less than half a second and stays on the side it came from.
- Every movement has its part of the sound. An icon that goes out and comes back is heard twice,
  the second time softer, and the hit is within 35 milliseconds of the moment the part gets there.
  Measure the motion, don't guess it. `tests/icon-scores.test.ts` finds a hit that is far from every movement, and only
  a measured or slowed down look shows that it is the right one.
- It lasts about a second, with nothing harsh, and all sounds are equally loud.
- Hold it to a phone: a tone under 200 Hz needs something above it, or a small speaker plays nothing.
- Less motion is not less sound. The icon stands still, and the sound starts at once.
- A new icon gets its sound when it is drawn. Find its family in `icon-scores.ts`, take the material from there, and give it the
  recording of what it shows. Use one we have before you look for another. Put the hits on its movement, then compare it with the rest of its family.
- Use only recordings that are free for everyone to pass on and whose author is known, and add them to `sounds/LICENSE.ts`.

## Gradients

[Gradient](components/ui/gradient.tsx) is the one part that fills a large area with colour. An app puts it
behind a title or on a cover. No other component uses it by itself, and it never lies behind a form or a table.

- The colours go from the background to the brightest light, and are mixed in OKLab, so none turns grey on the way.
- Most of the area is the background. The light takes less than half.
- Words lie on the calm side.
- It stands still unless the app asks for motion. It drifts, and never pulses or flashes.
- A page has one WebGL canvas for all of them. A new surface is a `GradientSurface`, not another canvas.

## Motion

Plain moves fast and lands soft. Motion shows what changed and where it came
from. It never decorates. Icons are the one part that moves on hover alone, and
they have their own rules above. Kit components animate with CSS only, from the
tokens in `tokens.css`.

- Durations: `--motion-fast` (120ms) for presses, hovers and closing,
  `--motion-base` (180ms) for menus, switches and tabs, `--motion-slow`
  (260ms) for dialogs and sheets.
- Easing: `ease-plain` (`--motion-out`) for almost everything. `ease-spring`
  (`--motion-spring`, about 4% overshoot) only for things the user pushes or
  flicks: a switch thumb, a press. Overlays never overshoot.
- Closing is faster than opening and moves less.
- Buttons shrink to `--motion-press` (0.97) in 120ms while held and spring
  back on release. Link buttons do not. Buttons keep `will-change: scale`,
  so Chrome draws the label on the same pixel grid at rest and pressed and
  the text never jumps.
- `ripple` on a button spreads a ring of the text colour from the press
  point, at 22% and fading over 800ms. Use it for a few large, standalone
  actions, not for every button in a toolbar.
- The switch thumb stretches 4px while held and springs across.
- Tabs share one indicator that slides to the active trigger, in all three
  looks. It is placed from `offsetLeft` and `offsetTop`, never `layoutId`.
- Menus and selects grow from 95% out of their trigger and close at 98%.
- Dialogs rise 8px and grow from 95% while the tint fades in.
- The copy button trades its icon for a check that draws the way a hand
  does, down the short arm and up the long one. A text label rolls letter by
  letter into "Copied" and back: shared letters stay, the old ending rises
  and blurs out, the new one rises from below. Both directions roll upward.
  The button's width follows the word as it rolls.
- Checkboxes and radios press to `--motion-press-sm` (0.88). The tick draws
  like the copy check, the dash draws left to right, and the radio dot grows
  from the centre on the spring. Toggles press like buttons. The slider
  thumb grows to 115% while held.
- Single toggle groups slide one raised segment, like tabs. Multiple toggle
  groups fade each segment.
- Recipes, so things of one kind move alike:
  - Pop: menus, selects, popovers, hover cards and the Base UI lists grow
    from 95% over 180ms and close at 98% over 120ms. Base UI parts use
    `data-starting-style` and `data-ending-style` for the same values.
  - Tip: tooltips grow from 96% over 120ms. A second tooltip within the skip
    window opens with no animation.
  - Modal: dialog, alert dialog and command dialog rise 8px and grow from
    95% over 260ms, close in 120ms. The tint fades 260ms in, 180ms out.
  - Sheet: slides from its edge over 260ms, back over 180ms.
  - Disclose: accordion and collapsible open by height over 260ms and close
    over 180ms. The command list follows its results' height over 180ms.
  - Arrive: things added while you work pop from 90% on the spring (tags,
    OTP characters, the search clear button) or drop 4px and fade (files,
    tree rows under a branch you opened, field and form errors). Anything on
    the first paint stays still, and removals are instant.
  - Fill: progress, meter, stepper lines and the sidebar rail move over
    260ms with `ease-plain`.
- Every hover colour change takes `--motion-fast`. The highlighted menu or
  list item changes at once, so the keyboard never waits.
- The calendar slides the weeks 24px toward the month you moved to and pops
  the selected day. The data table's sort arrow turns rather than swapping.
  Stat values roll digit by digit when they change. Avatar images fade in
  over the grey circle once loaded.
- Panels that use `animate-in` carry `transition-none`. Otherwise the
  duration also animates `transform-origin` and the panel drifts as it opens.
- Drawer keeps Vaul's own slide and drag physics.
- Under `prefers-reduced-motion` nothing scales, travels or overshoots, and
  presses stop shrinking. Things fade, and the indicators jump.

## Modes

- Every token has a light and a dark value. Dark mode is the `dark` class.
- Put `dark` and `data-density` on `<html>` when they apply to
  the whole app. Menus, selects, tooltips and dialogs render into `<body>`,
  so a wrapper further down does not reach them.
