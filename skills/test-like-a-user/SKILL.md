---
name: test-like-a-user
description: Test a page in a real browser the way people use it - with the keyboard, on a phone, in light and dark, with a slow or failing network. Use after building or changing anything people see, before saying it is done, and when asked to test, check or try a page.
---

# Test like a real user

Types, lint and a build say that the code is code. They don't say that someone can use
it. Open the page and use it, then report what you saw.

## 1. Start it

Run the built app if you can, because the development server hides some errors and adds
others. Use a test account and test data. Know what the buttons do before you press
them: never send real emails, charge a card or delete real things.

## 2. Let the script walk through it

`<skill>` is the folder this file is in.

```bash
node <skill>/scripts/walk.mjs http://localhost:3000/bookings
```

It opens the page on a phone and a computer, in light and dark, goes through it with the
Tab key, follows its links and takes pictures into `.walk` (keep that folder out of
git). It finds sideways scroll, cut off content, faint text, controls without a name or a
focus mark, fields that make a phone zoom, tiny buttons, dead links and errors.

Then press each main button:

```bash
node <skill>/scripts/walk.mjs <url> --press "Confirm" --press "Delete INV-1041"
```

That uses the keyboard, twice and fast, and says where the focus went and whether it was
sent twice. It really presses, so mind the test data.

For a page behind a sign in, save the session once with Playwright's `storageState` and
give the file with `--state`.

**Look at every picture.** The script can't see that something is ugly, empty or in the
wrong place. For each one: is the first thing you see the most important one? Is
anything squeezed, cut, doubled or left alone in a big space?

If Playwright can't be installed, do the same by hand in the browser you have, and say
that you did.

## 3. Do what the script can't

Write a few lines of Playwright, or use the browser yourself:

- **The whole job.** Start where a person starts and go on until it is done. On a phone
  too.
- **Only the keyboard.** Tab, Enter, Space, arrows, Escape. After each key, can you
  see where you are? After a dialog closes or a row goes away, where are you?
- **It fails.** `--fail "**/api/**"` for the first load. Then let one save fail. Does
  it say what happened, is what you typed still there, and does trying again work? If
  the calls don't go over the network yet, make them throw for a moment, and put them
  back.
- **It is slow.** Three seconds on every call. Is there something to see, and can you
  press twice?
- **Nothing, and a lot.** No items, one, 200, and a name of 80 letters without a space.
- **People change their mind.** Escape halfway, the back button, reload in the middle,
  two tabs with the same page.
- **Zoom.** At 200% everything can still be read and reached.

Try to break it. When you find something, look for the same mistake elsewhere.

## 4. Fix, then test that again

Fix the cause. Run the script again, and the one step that failed. When a finding is
not a real problem, say why instead of changing the page to please the script.

## 5. Report

Short, the worst first:

- **Broken**: what you did, what you saw, what should happen. Fixed or not.
- **Works**: what you tried yourself, by name.
- **Not tested**: always fill this in. One Chromium is not Safari, a small window is
  not a phone in a hand, and no script is a screen reader.

Never write "tested" for something you only read in the code.
