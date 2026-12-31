# Plain UI design rules

Plain UI is a white and black UI kit for web apps, with one accent. Every value
lives in `registry/plain/tokens.css`. Use the token, never a raw hex.

They cover the components and the site. Some screens
have a look of their own, set at the top of the file, and there that look
wins over the rules on colour, shape and type below. The rules on focus,
errors, motion and contrast still hold. How to make one is in `AGENTS.md`.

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
- Weights: 400 for text, 500 for labels and active items, 600 for headings. The large titles of the landing page, Pro and Pricing are 500 and come from `components/site/landing/look.ts`: at most 52px at the top of a page, 40px over a section and 26px on a card.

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

- The active item is a `raised` pill with `shadow-raised`. On a white sidebar
  (Floating shell) it falls back to `hover`.
- Inactive items use `ink` at 70%. Section labels use `ink-2`.
- The collapse button sits top right, beside the workspace switcher. Collapsed,
  the sidebar becomes a 64px icon rail: counts turn into dots, section labels
  into short dividers, and the Getting started card hides.
- Icons never move when it collapses. The right edge slides in and the labels
  fade. Nothing recentres and no row changes height.
- On the rail the collapse button merges into the workspace avatar. Hover or
  focus the avatar and it turns into the expand button.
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
- A card sits on `canvas`. With no card (`bare`), the page is `page`.
- One password box with an eye, never a second box to confirm it, unless a
  screen with a look of its own has one.
- An error shows under the thing that caused it, and focus goes there.

## Density

- Comfortable: 32px controls, 42px rows, 34px nav items, 14px text. Use for chat, start pages
  and settings.
- Compact: 28px controls, 34px rows, 30px nav items, 13px text. Use for long lists and tables.
  Switch with `data-density="compact"` on any container.

## Icons

Plain has its own set in `components/icons`. Nothing in the kit or on the site
uses another one. Provider logos are the only exception.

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
- On the website, the preview of a flow or a part grows out of its card in 440ms and goes back into it in 320ms,
  while the page turns into plain `page` behind it. It is one picture that gets larger, so nothing
  is stretched. It can turn around halfway, and for less motion it only fades. Its own page, which a reload
  or a shared link opens, has the same things around it, beside the sidebar.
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
- A card on the website that is a link stands still under the mouse: no zoom,
  lift, shadow or change of colour, and the arrow in it has `play="none"`. Only
  the cards of the icon list play their icon. The focus ring stays.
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

## Shells

Four layouts share one sidebar and page: Flat (default, hairline split),
Inset (page on a rounded panel), Floating (sidebar as a card) and Island
(sidebar set into a grey panel).

## Modes

- Every token has a light and a dark value. Dark mode is the `dark` class.
- Put `dark` and `data-density` on `<html>` when they apply to
  the whole app. Menus, selects, tooltips and dialogs render into `<body>`,
  so a wrapper further down does not reach them.

## The Plain UI site

The site (`app/(site)/` and `app/(docs)/`) is built from the kit and follows
the same rules, plus a few of its own:

- Dark first. The site opens dark, and the visitor's choice of mode and
  density is saved (see `lib/look.ts`).
- The bar, the lists, the home page and the footer run across the whole window, with a small
  gutter at the sides (`GUTTER` in `components/site/frame.tsx`), up to 1440px (`WIDTH`). A larger window,
  or one that is zoomed out, has empty sides and the page in the middle. A list has three cards in a row at most.
  The docs are the exception: a dashboard over the whole window, with no largest width. Only backgrounds, lines and the moving row of screens go on to the edges.
  What is read or compared stays in a 1392px column in the middle (`COLUMN`): prices, Pro,
  the account, and on the home page the film, the five cards of the library and the talk with an agent. Docs prose keeps its own width.
  The preview of a product keeps a steady size, in the middle of a quiet card that runs from side to
  side like the title and the tabs. The picture never lies alone in the middle under a title at the side.
- Marketing pages have no rails, rules or grid behind
  them. Sections are set apart by space alone. The only borders on a
  marketing page belong to cards and controls.
- Docs and design system pages are full width: the nav on top, a
  264px sidebar on `canvas`, and the content in a centred column. A press on the name of a group folds it, and it stays folded. There is no breadcrumb.
  Design system pages list tokens as rows: a small picture of the value, its
  name and class, what it is for, and the value. Prose stays within 760px. Below 1024px the sidebar moves into the menu
  sheet, under the page links, with 40px rows. Here the bar and the sidebar keep their hairlines.
- The sidebar of the app shell lists the guides, the prices and every section of the library. Under a section are
  its groups with their counts, never every item: the apps of Products, the kinds of Screens, the products of
  Blocks, the categories of Components and Icons, and the surfaces of Gradients. Skills has none. One section is
  open at a time, the one you are in, and its arrow opens another. A group that narrows its page is in the address,
  and the sidebar and the row on the page always agree.
- Every page of the library opens the same way: a title, one line that counts what is there, and under them
  the row of filters, which stays while the list scrolls (`collection-bar.tsx`). On the left are a menu
  of categories and a search of the page, and `/` goes to it. On the right are menus for what else narrows or
  orders the list, and a button where the page has one. The title has no button to buy Pro: the bar above has it.
  In the sidebar the icons show one number: the free ones, or all of them for who has Pro. A menu with something picked is filled. On a phone the
  menus on the right are behind one Filter button. A page has only the controls that do something there.
- On `/icons` the right has the style, the size and the sound. A line over the cards says how many icons show,
  which is not the number in the title. The icons stand on cards of their own, a soft fill and no line, and the
  name of one shows for the mouse and the keyboard on it. The picked card has a line in the accent, and a bar
  comes at the bottom with the icon, its name, the install line, Copy SVG and one button that names the style,
  "Download outline". The rest is in a small menu. A press plays the icon and its sound.
- The search is one dialog in the middle of the window, in the same place on every page. It is as tall as what
  is in it. Before anyone types it has three quiet groups at most: recent searches, words to try and four pictures.
  Results are a row each, with a small picture, the name, where it is from and at most one Pro badge at the end.
  The kinds are a filter only when more than one has matches, and one kind alone shows large pictures. It grows
  out of the button in the bar in 460ms and goes back into it in 320ms, with what is in it fading in on the way. Where
  no button shows it rises. It opens at its final height and never past it. The page behind is dark under a soft blur. On
  the Screens and Blocks pages it is lighter and sharp, because the page follows the words. A phone is all search, and only fades.
- Resting the pointer on a flow or a screen of a product in the sidebar shows its picture
  beside the list, after 350ms. It is hidden from screen
  readers, and never on touch, on the phone or when the
  visitor saves data. Leaving, scrolling and Escape close it.
- Screens and Blocks have the menu of their groups, each a page of its own, a search, Free and Pro, and the
  order, Latest or A to Z. A block in the list of all of them has its product across from its name. The pictures
  come 24 at a time while someone scrolls.
- A card on the components page is a preview at 4 by 3 with the name under it, three in a row at most, as the
  products are. The animated ones are squares. The component stands at its own size where it fits and is drawn
  smaller where it does not, to three quarters at least, and then it is cut off and fades. Button and Gradient
  show a few of their variants. A card is only to look at: a press anywhere opens the large view, where the
  component works, and closing takes it back. What goes round in it waits for the mouse or the keyboard, and a
  component of Pro runs only then. The row has the categories, a search, the type (Basic or Animated) and Free
  and Pro. Each narrows the list on its own.
- The large view of a component or a screen has a stage with Preview and Code over it. Beside a component is a panel with
  its name, one line, light and dark, the density and its examples, and the install command under them. All
  about it follows below: when to use it, options, keyboard. The rules for AI are only in the markdown and the MCP server.
- A list shows screens and blocks as pictures, taken from the real thing, so it stays quick.
  A press on a free screen grows its picture out of its place into the middle of the window, on the background of the page,
  and there it runs. The bar at the top fades, the address becomes the one of the screen, and closing takes it back
  into its card. For less motion it only fades. A live frame is a whole page to load, so it is only there.
- A screen preview is a window of its own (`/view/<name>`), laid out at 1280,
  768 or 390px and scaled down to fit, so its breakpoints are real.
- The bar above a component preview: Preview and Code, then the Claude,
  ChatGPT, Grok Build, Gemini and v0 logos in their own colours as ghost icon
  buttons, MCP, Copy, a menu with the rest, and the sun and moon pair.
  Below 768px the marks, MCP and Copy fold into the menu.
- The nav holds Library, Pro, Pricing and Docs in one bar in the middle, with the logo
  on the left and search, the sun and moon pair and Get started on the right. The bar and
  those controls are `surface` with a 1px `line` and a thin light edge on top. The
  highlight is `fill`: it glides to the link that is pointed at and back to the page you are on.
- Someone who is signed in has their picture there, and beside it Unlock Pro in ink with an arrow in its right end.
  Unlock Pro goes to the prices. The picture and the arrow open one menu, by pointing or with a press: 40px rows with
  Unlock Pro first, then the theme, then the name and email. The sun and moon button is not in the bar then. Someone who
  has Pro has only the picture.
- Library opens the bar itself. It grows into the panel as one shape in `--motion-slow` and
  back in `--motion-base`, on the curve the icons move on, with the same 22px corners, and it can turn around halfway. The links stay where
  they are and nothing is scaled, so no letter moves or blurs. The panel has five small
  drawings, the same app from far to near, each with a name and a number. A drawing has one
  thing in the accent. It moves for as long as its tile is pointed at, in rounds as long as
  a swing of the icons, with their curve, that start and end at rest. It opens by pointing at it, with a
  press or with the down arrow. What is beside the bar fades when the panel needs its room.
- The bar moves with the page, pixel for pixel, like the bar of an app on a phone: away on the
  way down and back on the way up. It never leaves by itself. Left half way it goes to the nearest side in
  `--motion-slow` once the page is still and no finger is down, and near the top of the page
  always back. What rests under it moves with it. It stays while something in it is open, while the
  keyboard is in it, and on every page with a sidebar on screen: the two are one frame there.
  With less motion asked for, the last bit changes at once.
- The menu on a phone grows out of its button in the same way, and its close button lies
  where that button was.
- In the app shell the way in, or the picture, is at the top right, with the sidebar open and shut and on a phone. It is
  not in the sidebar or the phone menu too. The name and the plan are in the menu of the picture.
- The app shell has no footer, so a short page and a long one end alike. The legal pages are one small
  line at the foot of the sidebar and of the phone menu.
- On the landing page a beam of light in `brand` falls from Join free onto a window that shows the library. It, its twin at
  the footer and the glass over $0 are the only light on the site. They stand still for less motion and on a computer that can't
  draw them in time (`components/site/landing/too-slow.ts`). The middle price has a thin edge of `brand` that never moves.
- The cards of the landing page, Pro and Pricing are of two kinds, all with corners of 20px. A card that leads somewhere or shows a set has one of the six
  colours of the `data-tone` steps, with dark words. A card that explains is a quiet gray with one `line` around it.
  No card is a list of ruled rows or a table: show the real things with their number.
- Pro opens on a desktop: a window with three lights that work, and a dock. The icons grow near the mouse, the name of one is over it, and a
  dot is under the open app. The wallpaper is our own and takes the colour of the app. On a phone the dock is a row to swipe.
- Filters and tabs are the pills of `filter-row.tsx`: a `line` around each, and the picked one filled with `ink`. A choice with more
  than about six answers is a menu, not a row of pills. A switch inside a view is `Seg`.
- Section headings are in `ink`. On the Pro page they are two-tone: the claim in
  `ink`, the detail after it in `ink-2`, in one sentence run.
- No textures but the light of the landing page, Pro and Pricing. A component preview sits on plain `page`, so nothing competes
  with the component. No gradients, glows, grids, dots or blurred blobs. The one exception is the gradients themselves: on
  `/gradients`, on the page of the component and in their row on the Pro page. They are what is shown there, and never lie behind a page.
- Live components, not mock-ups. The cards on the components page and the preview
  on every page of something free are the real thing, and respond to the mode and
  density switches. No mock app windows. A whole app only shows up as one of the
  screens the kit ships.
- Plain Pro runs from an address of its own. Lists and cards show it in pictures. A picture is AVIF, follows the site's mode or keeps
  the mode of a screen with its own look, and is never touched up. On a phone it is
  the page at phone width.
- One card on the site is filled with the accent: the one-time price of Pro. It wears
  the `light` class, so its blue is the deep one in both modes, and its words, its
  button and its focus outline are white. No other card or button gets this.
- Everything that comes with Pro has the Pro badge beside its name: the word "Pro" in a
  soft blue pill with a thin bright edge and a little glow, and no icon. It goes on titles,
  headings and pictures. Where it repeats, in the sidebar, the search, cards and lists of
  names, it is a smaller pill (`small`) with no glow. Each item has its own, also on a page
  that is all Pro, so nobody has to look up to know. Only the names at the top of the signed
  in home have it once, beside the title of their column. Nothing has a "Free" badge.
- Products come before parts. The products page starts with a whole product, and on
  the landing page they are the film and the first
  tile. The products page shows products only: one full picture of a
  page each, with no box around it and only its name and the Pro badge under it. Its title says what they are, with one line that counts them and one button to the prices. Above the pictures are a menu of categories and a menu for the order. Three stand in a
  row on a computer or a tablet and two on a phone, all the same size. A product's own page has no
  sidebar: the name, one line and one button, lined up on the left, then tabs with the preview
  first. The preview stands at a steady size on a card from side to side, with its controls under it and its other
  pages as a row of small pictures. A block or a component stands on its own background colour, so
  there is no box inside a box. The pages of its parts have the sidebar. A set of Pro screens is a
  group on the screens page, like the free groups.
- Light and dark show side by side where the page is about modes. A `light`
  or `dark` class on a wrapper sets the mode for everything inside it.
- Someone who is signed in opens the library in place of the landing page: five
  columns of small grey names under their titles, which a phone leaves to its menu, tabs, and pictures three in a row with only their name under them. At the
  end a row of skeletons and "Loading more" stand for half a second, and then twelve more are there. After
  240 it waits for a press, so the footer can be reached. It has no search field of its own, because the search is in the bar above. Under the headline a visitor sees a film instead: four
  products of Pro in use, 15 seconds, no sound, going round. A phone has the same one, in a smaller file. The first picture of the film is part of the page, and the film starts from it once the page has loaded. Nothing is written on it, so it has no Pro badge.
- Motion does six jobs. On the landing page the film under the headline plays while it is in the window, and a row of screens moves from left to right all the
  time, about 45px a second. A search over it types something else every 4 seconds in a random order, after it deletes the last words a letter at a time, and with the first
  letter the row begins to fade, in 0.7 seconds, into what it finds. The end of the title over it turns with that letter to what an app needs then: the old words lift away and the new ones rise a letter at a time, never blurred. A reload goes on where it was. The rings behind the headline move slower. In the headline two pills take turns, one change every 2.6 seconds: the old word lifts away, the new one rises a letter at a time, and the pill and the words beside it glide to the new width in 0.6 seconds. Each tile under it has a move of its own: products glide by, a screen rises over the last one, a block fades into the next, components use themselves, and icons play one at a time. No edge or background ever wipes across something. It has
  no button to stop it: it always plays. The search waits while the mouse or the keyboard is on the row, the row while the keyboard is, and nothing moves where nobody sees it or for less motion.
  The video of a product is longer, so a press anywhere on it pauses it. While it plays its icon shows only under the mouse, for the keyboard and for a moment after a press. The talk with an agent plays once. A section fades up 16px the first time it scrolls
  into view, and the fan at the end of the home page opens the same way, once. The highlight glides between the nav links, and the bar grows into its panel.
  An animated icon moves when its control is used. Overlays keep the kit's own
  open and close. Nothing bounces, and nothing else moves on a loop.
- The home page ends like it starts: one short column in the middle. Over it is a fan of
  five free screens, which opens once when it comes into view.
- Under `prefers-reduced-motion` the pill jumps instead of sliding, and
  sections only fade. Everything on the landing page and the footer stand still. With JavaScript off, every section is
  visible from the start.
