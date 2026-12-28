# Build log

One entry per step of `docs/RECIPE-DASHBOARD-BUILD-PLAN.md`. Dates are DD/MM/YYYY.

## Step 0: Check the repo (29/12/2026)

- Right repo: `oliverbrodie7-web/cooking-dashboard`, on `main`, with nothing uncommitted.
- It is the untouched Lovable starter. All the expected files are there and Supabase is not installed.
- `AGENTS.md` and this plan agree with each other.
- Tests, types, lint (0 errors, the 6 known warnings) and build all passed before any change.
- `main` has no branch protection, so every step is pushed straight to `main`.

## Step 1: Add the prepared files (29/12/2026)

- Built: copied the 8 prepared files out of the plan with its script. 8 written, 0 damaged.
- Copied the plan into `docs/`.
- Checked: used every screen of `docs/mockup.html` in a real browser at all four sizes. "honey" shows 3 recipes and Under 30 min shows 8. All CHECKS pass, with 11 tests.
- Noticed: in the mockup, a long amount such as "60 to 100 g" can overlap the ingredient name beside it in the small step lists. The real pages will not copy that.

## Step 2: Show real recipes on the page (29/12/2026)

- Built: a plain list of all 14 recipes with their short times, new page title, description and author, `en-AU` language, `noindex`, and a `robots.txt` that turns search engines away.
- Checked: all 14 are in the HTML the server sends (checked with `curl`). `membrane off the bone` is not in any file in `.output/public`, only in the server files. No console errors at any of the four sizes. All CHECKS pass.
- Note for testing: this machine has no IPv6, so the dev server was started with `bun run dev --host 127.0.0.1`. Nothing in the repo changed for that.

## Step 3: Design foundation (29/12/2026)

- Built: Sofia Sans fonts, the plan's colours, one light theme, 3px corners, the main button and link styles, reduced motion, and the `RecipeArt` component.
- Checked: both fonts load, artwork shows for all 14 recipes, no console errors and no sideways scrolling at any of the four sizes. 3 new tests: artwork with no photo, photo when there is one, artwork again when a photo fails. All CHECKS pass (14 tests).
- Choices: kept one line in `styles.css` called `@custom-variant dark`. Two shared components use dark mode classes, and without that line they would follow the iPad's dark mode. Restyled the starter's "not found" and "didn't load" pages to match.

## Step 4: Home page (29/12/2026)

- Built: title, search, type and time filters, recipes grouped by type, the "nothing matches" message, the saved copy line, and a simple recipe page with a title and a link back.
- Checked in a browser at all four sizes and against the mockup: "honey" shows 3, the time filters show 8, 4 and 2, they work together, typing adds no history entries, and Back and "All recipes" both return to the same list and scroll position. No sideways scrolling, no console errors. 9 new tests. All CHECKS pass (23 tests).
- Choices: "All recipes" goes back in the browser history when you came from the list, so your search is still there. Opened any other way, it goes to the full list. Changing a filter replaces the address too, so one press of Back always leaves the list. The mockup's laptop size matches its iPad landscape rules, so both share one layout.

## Step 5: Recipe page (29/12/2026)

- Built: title, facts, Start cooking button (does nothing yet), artwork strip, ingredients beside Prep and Method, the ingredients used in each step, and every information section in sheet order.
- Checked: compared every cell of all 14 recipe tabs with the text in a real browser, at all four sizes. Nothing missing, no sideways scrolling, no console errors. Ingredients stay in view while the steps scroll, and a long list scrolls on its own. An unknown recipe shows a friendly page and returns a 404. 17 new tests, one for each recipe plus three more. All CHECKS pass (40 tests).
- Choices: a plain number in Serves shows as "Serves 4". "16 pieces" shows as it is. "Depends on ham size" shows as "Serves: depends on ham size". Very long times, such as "20 to 28 min at 2 cm", wrap onto a second line so the step text keeps its room.

## Step 6: Tick offs and timers (29/12/2026)

- Built: real round checkboxes on every ingredient and step, Clear ticks, timers with a bar at the bottom of every page, Check it now, and three gentle beeps.
- Checked with touch in a browser at all four sizes: tapping anywhere on a row ticks it, tapping Start timer does not tick the step, ticks and two timers survive a reload, the bar carries over to the home page, a finished timer shows Check it now and plays exactly three beeps, and the bar never covers the end of a page. 10 new tests, using fake timers. All CHECKS pass (50 tests).
- Choices:
  - Clear ticks sits at the top right, level with "All recipes", so nothing jumps when it appears.
  - The button reads "Timer running" and cannot be pressed twice. After a timer finishes it can be started again.
  - A ticked row fades to 62% instead of the mockup's 40%, so it is still dark enough to read back.
  - On a phone, Tips and tables put the words under their label, because three columns were too squashed.
- Good to know: an iPad on silent mode may mute the beeps, and a sleeping iPad cannot beep. The time left is still right when it wakes. This could not be tested on a real iPad here.

## Step 7: Cooking screen (29/12/2026)

- Built: one large step at a time, with every step's name along the top, the ingredients on the right in landscape, large Back and Next buttons, arrow keys, Escape, and the screen kept on.
- Checked with touch in a browser at all four sizes: cooked Smoked Pork Ribs from start to finish with only the large buttons, jumped between steps, reloaded on the same step, and saw the ticks back on the recipe page. One press of Back returns to the recipe. Opened all 93 steps of all 14 recipes with two timers running at 1180 x 746, 1024 x 694 and 820 x 1100: every one fits without scrolling. On a phone the longest steps scroll. 6 new tests. All CHECKS pass (56 tests).
- Choices: the right arrow key ticks the step and moves on, like Next, but it stops at the last step. Only the Finished button leaves. If every step is already ticked, Start cooking opens the first one. The ingredients column is a little wider than the mockup's so nothing sticks out of it.
- Not tested: keeping the screen on was checked with a stand in, not a real iPad.

## Step 8: Meat guide (29/12/2026)

- Built: the Meat temps and times row on the home page, and a guide page for Beef, Lamb, Pork, Chicken and Sausages. The Safety and Thermometer notes show in full above the tables.
- Checked: all 39 rows show, and every time and temperature was compared with the snapshot by a test. One tap on Beef shows the steak temperatures. No sideways scrolling and no console errors at any of the four sizes. 11 new tests. All CHECKS pass (67 tests).
- Choices: added the word "Thermometer." in front of that note, to match "Safety." On a phone the big red number has "take off at" beside it, because the column headings do not fit there.
- Temperatures: nothing was changed. The sheet itself notes two places where sources disagree, and both notes show on the page: pork steak at 63°C (the Food Safety Information Council says 70°C) and whole chicken at 75°C (Ingham's says 82°C).
