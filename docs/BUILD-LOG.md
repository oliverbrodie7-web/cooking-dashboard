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

## Step 9: iPad landscape and touch (29/12/2026)

- Built: larger ingredients and timer button on the cooking screen, room for the iPad's status bar and home bar, new layered icons for the browser tab and the iPad home screen, and the home screen name "Recipes".
- Checked in a browser with touch at 1180 x 746, 1024 x 694, 1440 x 900, 375 x 780 and iPad portrait (820 x 1100): fresh screenshots of the home, recipe, cooking, meat and missing recipe pages, each one looked at. No sideways scrolling anywhere.
- Measured on every page: everything you tap is at least 44px high, all text has a contrast of at least 4.5 to 1, and headings are in order. At both iPad sizes the first two recipe groups and the meat row show without scrolling, and so do the recipe title, Start cooking, first ingredients and first steps.
- Opened all 93 cooking steps again with two timers running at 1180 x 746, 1024 x 694 and 820 x 1100. They all fit.
- Used the site with only a keyboard: search, filters, opening a recipe, ticks, timers and the cooking screen all work, with a clear outline.
- Choices: on the cooking screen the step and its ingredients are 28px or larger. The step names along the top, Close, and the timer bar labels are 18px, and the Start timer button is 22px, so they do not crowd the step. On a phone the ingredients are 20px. The meat guide's "Take off at" column is wider than the mockup's so "Just under 58°C" stays on one line.
- The starter's `favicon.ico` was replaced with the new artwork, because browsers still ask for that file.
- Not tested: a real iPad. The status bar and home bar spacing was checked with a browser setting that imitates it.

## Step 10: Final check and handover (29/12/2026)

- Leftovers: the starter's placeholder text is gone. The only starter text left was in the README, which is now rewritten. No unused files or styles of mine were found. The starter's own `src/hooks/use-mobile.tsx` stays because `src/components/ui/` uses it.
- Awkward cases, tested in a browser at 1180 x 746 and 375 x 780 by changing the snapshot for a few minutes: a photo that works, no photo, a dead photo link, a note in the photo column instead of a link, no serves, a recipe listed with no tab, and a new type called Breakfast. The dead link and the note fall back to the artwork. The recipe with no tab is left off the list and its address shows the missing recipe page. The new type gets its own group and filter. All the other recipes kept working.
- The snapshot was put back exactly, and `git diff src/data/sheet-snapshot.json` is empty.
- No sheet link, sheet ID or key is in the repo. No long dashes are in any file written for this build.
- All CHECKS pass in a fresh copy of the project in a temporary folder (67 tests, 0 lint errors).

### Could not be tested here

- A real iPad: the beep, silent mode, the screen staying on, and the feel of touch.
- The live Google Sheet, which is connected in Lovable as the next job.
- The site as published by Lovable.

## Live sheet connection (29/12/2026)

- Added: `src/lib/sheet-source.server.ts` now reads the recipes from a Google Apps Script inside the sheet, using two private settings kept in Lovable's Secrets. If they are missing, or the sheet cannot be read, the site shows the last good reading or the saved copy.
- Checked: both files match the checksums supplied with them. 10 new tests cover a good reading, missing settings, a wrong key, a sign in page, errors, an empty sheet and keeping the key out of the logs. All CHECKS pass (77 tests). The setting names and the script's address do not appear in the files sent to the browser. With no settings, the home page still shows all 14 recipes and "Showing the copy saved on 29/12/2026."
- Not tested yet: the real sheet. It needs the two secrets, which Ollie adds in Lovable.

## Not cooked before label and switch, and Drive photos (29/12/2026)

- Added: a yellow "Not cooked before" label on the home page for recipes marked "Not yet" in the sheet's Cooked before column, a switch on each recipe page that saves "Not yet" or "Yes" in that column, and Google Drive photo links that show the picture.
- Checked: the change matches the checksum supplied with it. 16 new tests, and all CHECKS pass (93 tests). No private setting names appear in the files sent to the browser. With no settings, the saved copy shows no label and no switch.
- Also tried in a browser at all four sizes with a pretend script in place of the real one: the labels and switch show, a tap saves and is still there after a reload, and when the script refuses, the switch goes back and says "That didn't save. Try again." The switch is 44px high and nothing scrolls sideways.
- Worth knowing: the site has no login, so anyone with its link can use the switch. It can change only the Cooked before column.
- Not tested yet: the real sheet, which needs Ollie's updated script, and a real photo from Google Drive.

## Add photo button and private Drive photos (29/12/2026)

- Added: an Add photo button on each recipe page. The browser shrinks the photo, and Ollie's script keeps it in his private Google Drive folder and puts its link in the sheet. The site shows Drive photos through its own `/photos/` address, so they no longer need to be shared by link.
- Checked: the change matches the checksum supplied with it. 6 new tests, and all CHECKS pass (99 tests). No private setting names appear in the files sent to the browser. With no settings, there is no photo button.
- Also tried in a browser at all four sizes with a pretend script in place of the real one: a 4000 x 3000 photo was shrunk to 1600 x 1200, saved, shown on the recipe and home pages, and was still there after a reload. When the script refuses, the page says "That photo didn't save. Try again." An unknown photo address gives a "not found" answer.
- Small thing noticed and left alone: on a phone with something ticked, "All recipes" wraps onto two lines while a photo is saving, then goes back.
- The site has no login, and Ollie has decided not to add a PIN.
- Not tested yet: the real script and Drive folder, and taking a photo on a real iPad or iPhone.

## Natural shape for recipe photos (29/12/2026)

- Changed: a recipe photo is now a square beside the title on an iPad or laptop, and a 4 by 3 picture across the width of a phone. Before, it sat in a wide, short banner. Only `src/styles.css` changed. Recipes with no photo look the same as before.
- Checked: all CHECKS pass (99 tests). Looked at three recipes at six screen sizes, using a test picture of circles, which stay round. Nothing scrolls sideways. Not tested with Ollie's own photos.

## Goes well with (30/12/2026)

- Added: a "Goes well with" section under the ingredients, read from the Goes with column in the Recipe List tab. Links work both ways, and a "Back to" link returns to the recipe the reader came from. A name that matches no recipe is skipped and noted in the server log.
- Checked: the change matches the checksum supplied with it. 7 new tests, and all CHECKS pass (106 tests). Tried by touch at 1180 x 746, 1024 x 694 and 375 x 780 with a pretend sheet: links open, the way back works, a recipe with no match shows nothing, and nothing scrolls sideways.
- Not tested yet: the real sheet's Goes with column.

## Shopping list (30/12/2026)

- Added: a Shopping list button beside the first ingredients heading. Everything starts ticked, Ollie unticks what he doesn't need, then emails the list to himself or copies it. The words come from the sheet and the script decides the address, so a list can go nowhere else.
- Checked: the change matches the checksum supplied with it. 10 new tests, and all CHECKS pass (116 tests). No private setting names appear in the files sent to the browser.
- Also tried in a browser at 1180 x 746, 1024 x 694 and 375 x 780. On the saved copy there is no email button, which is correct. With a pretend script, the email button sends the right list, and an older script gives "That didn't send. Try again, or copy the list." Unticking a row crosses out only that row, Copy works, the recipe's own ticks are not touched, and nothing scrolls sideways.
- Not tested yet: a real email, which needs Ollie's updated script, and Copy on a real iPad.

## Change the batch size (30/12/2026)

- Added: a recipe whose tab has a "Makes" row, such as "2 pizzas (25 cm)", now has minus and plus buttons under the Ingredients heading. Every amount follows: ingredients, steps, the cooking screen and the shopping list. "Makes 4 pizzas" replaces the Serves line. The size is remembered on the device, ticks are kept, and "Back to 2" returns to the sheet's size.
- A recipe with no "Makes" row looks the same as before. Times and step wording never change, so the sheet should not put a total in a step's words.
- Checked: 9 new tests, 125 in all, plus a browser at 1180 x 746, 1024 x 694, 820 x 1100 and 375 x 780. Nothing scrolls sideways.
- Not tested yet: the live site, and a real shopping list email at a changed size.

## Latest recipes in the background (30/12/2026)

- Fixed: the sheet often takes about 10 seconds to answer, so the site gave up, showed its saved copy and never tried again. Newer recipes went missing. A page now waits 4 seconds at most. If it has to show an older copy, the browser fetches the latest recipes in the background and swaps them in. A new recipe says "Getting your latest recipes" while they load, not "That recipe isn't in the book".
- Checked: the change matches the checksum supplied with it. 8 new tests, and all CHECKS pass (133 tests). No private setting names appear in the files sent to the browser.
- Also tried in a browser with a pretend sheet that takes 10 seconds and has a pizza recipe the saved copy does not. The home page showed the saved copy after about 5 seconds, and the pizza appeared by itself after about 17. Opening the pizza's own address worked the same way. After that, pages opened at once. No errors in the browser.
- Not tested yet: the real sheet on the live site.

## New name (30/12/2026)

- Changed: the site is now called "Recipe Book", on the home page, in the browser tab and in link previews. The saved copy of the sheet still has the old name in its first cell, because it must match the sheet. The site does not show that cell.
- Checked: all CHECKS pass (133 tests), and the home page was looked at on an iPad and a phone size.

## iPad home screen app (30/12/2026)

- Added: the site can go on the iPad's home screen as an app called Recipes. It opens full screen, at once, and works without internet. Each device keeps the last live recipes it showed.
- The supplied change was written before the site was renamed, so the name "Recipe Book" was put in it by hand. Nothing else in it was altered.
- Checked: 3 new tests, and all CHECKS pass (136 tests). No private setting names appear in the files sent to the browser. The home page, a recipe, the cooking screen and the meat guide load with no errors.
- Also tried the finished build in a browser set to act as a home screen app, with a pretend sheet. With the server stopped and no internet, the home page, a recipe, the cooking screen and the meat guide all opened, and a tick was remembered. A normal browser tab does not get the offline part.
- Good to know: the app keeps the site's fonts from the second time it is opened. Without internet, photos may be missing, and saving, emailing and adding photos need internet.
- Not tested yet: a real iPad, or the live site.

## New home page (01/01/2027)

- Changed: the home page is now a contents list, with every recipe on one line under its type. Tapping the large title opens a full screen of types, and tapping a heading opens that one type with larger pictures. Search looks through every type. The five meat boxes are now one "Meat temps" link, which slides the guide down over the page. The name "Recipe Book" still shows in the browser tab and in link previews, but the top of the page now says "All recipes" or the type chosen.
- Checked: the change matches the checksum supplied with it. All CHECKS pass (140 tests). No private setting names appear in the files sent to the browser.
- Also tried in a browser at four sizes, from a phone to a large screen: choosing a type from the title and from a heading, "Show all recipes", searching for honey, opening and closing the meat guide, and opening a recipe. Nothing ran off the side and there were no errors.
- Not tested yet: a real iPad, or the live site.

## Eat at button (02/01/2027)

- Added: a recipe section such as "For a 6:30 pm dinner" has a button to choose another dinner time. Every time in that section and its heading moves to suit. The choice stays on the device until the end of the day of that dinner. Nothing is written to the sheet.
- Checked: the change matches the checksum supplied with it. 16 new tests, and all CHECKS pass (156 tests).
- Also tried in a browser at iPad, phone and large screen sizes on Smoked brisket: moving the time, loading the page again, Reset, and the note shown when it is too late to start. Pan seared steak has no button, which is correct.
- Not tested yet: a real iPad, or the live site.

## Whose recipe (02/01/2027)

- Added: each recipe shows whose it is, from the Whose dish column in the Recipe List tab. Blank means Ollie. The home page can show one person's recipes once the sheet has more than one name. The contents list only names people other than Ollie, to save space. Nothing is written to the sheet.
- Checked: the change matches the checksum supplied with it. 6 new tests, and all CHECKS pass (162 tests). No private setting names appear in the files sent to the browser.
- Also tried in a browser at four sizes with a pretend sheet that has two people in it: the filter, one person's types, the names on larger recipes and the name on a recipe page.
- Good to know: the saved copy of the sheet has no Whose dish column, so it says Ollie for every recipe and shows no filter. That is correct.
- Not tested yet: the real sheet's column, a real iPad, or the live site.

## Eat at beside Start cooking (02/01/2027)

- Changed: the Eat at button is now at the top of the recipe page, to the right of Start cooking. It opens a panel that folds away, with the dinner time, buttons to change it, and the plan, which moves as the time changes. The separate "For a 6:30 pm dinner" section is gone from lower on the page, so the plan is in one place.
- Checked: the change matches the checksum supplied with it. All CHECKS pass (163 tests). No private setting names appear in the files sent to the browser.
- Also tried in a browser at five sizes, from a small phone to a large screen, on Smoked brisket: both buttons sit on one line, every time in the plan moves, going back to 6:30 pm works, the panel closes, and nothing runs off the side. Pan seared steak has no Eat at button, which is correct.
- Not tested yet: a real iPad, or the live site.

## Day and Night looks (02/01/2027)

- Added: two looks, with a Day and Night switch at the top of the home page. Day is white with a drawing of every dish. Night is dark and reads like a restaurant menu. Day shows first, and each device remembers its own choice. Everything the site did before is still there.
- The drawings are made by `scripts/pictures/make.mjs`, which is only needed again if a drawing changes. It made 504 pictures, about 8 MB in all. The tools it uses are not part of the site.
- The version before this is commit `394f26a`. It was tagged `before-new-look`, but GitHub refused the tag from this session, so look for the commit instead. To undo this look, revert the commit called "Add the Day and Night looks".
- Checked: the change matches the checksum supplied with it. All CHECKS pass (172 tests). No private setting names appear in the files sent to the browser.
- Also tried in a browser at iPad and phone sizes in both looks: the home page, choosing a type, Meat temps, a recipe, ticks, the shopping list, Eat at, the cooking screen and a timer. Nothing ran off the side and there were no errors. Night stays on after loading the page again. With no internet, the home screen app still shows its pictures in both looks.
- Not tested yet: a real iPad, or the live site.

## Kitchen and Bistro views (02/01/2027)

- Changed: the Day and Night switch is now two view buttons called Kitchen and Bistro, each with an icon. They work the same way, and each device keeps the choice it already had. In the code they are still called day and night.
- Changed: in Kitchen, the recipes sit under a heading for each type, with the number of recipes beside it. Small types share a line where they fit. Meat temps has a thermometer icon, at the end of the row of types on a wide screen and as a button on a smaller one. On a phone the title sits a little lower, clear of the clock.
- Checked: the change matches the checksum supplied with it. All CHECKS pass (173 tests). No private setting names appear in the files sent to the browser.
- Also tried in a browser in both views at four sizes, from a small phone to an iPad on its side: the view stays after loading the page again, every heading has the right number, choosing one type shows no repeated heading, Meat temps opens, and nothing runs off the side. There were no errors.
- Good to know: with one type chosen, the pictures are larger on an iPad on its side. On an upright iPad and a phone, a type with six recipes keeps the same size pictures as the full list.
- Not tested yet: a real iPad or iPhone, or the live site.

## Every ingredient in view, and Eat at on every recipe (02/01/2027)

- Fixed: on an iPad, the end of the ingredient list was hidden on most recipes. The list now moves up with the page until its last line shows, then stays beside the steps.
- Changed: ingredients sit in even rows, with the detail in smaller letters under the name. The top of the page is shorter, no picture is cut off, and long recipe names use smaller letters.
- Added: the Eat at button is on every recipe with a set time, and also shows when to start. A recipe with its own dinner plan in the sheet still uses it. For the rest, the plan is worked out from the recipe's Time, using the longest time it gives.
- Checked: the change matches the checksum supplied with it. 25 new tests, and all CHECKS pass (198 tests). No private setting names appear in the files sent to the browser.
- Also tried in a browser on all 14 recipes in the saved copy, in Kitchen and Bistro, at both iPad sizes and a phone size: the last ingredient and the gluten check can be seen, no drawing is cut off, and nothing runs off the side. Pan seared steak shows 6:20 pm for a 6:30 pm dinner, and both move together. Smoked brisket still shows the sheet's own plan.
- Not tested yet: the newer recipes that are only in the real sheet, a real iPad, or the live site.

## Update button and circles for ticking (02/01/2027)

- Added: when the site has been updated since it was opened, a button says "New version, tap to update", in the iPad app and in a browser. It never shows on the cooking screen. Ticks, timers and dinner times are kept.
- Added: every ingredient and step has a circle beside it, which fills in with a tick when tapped. Clear ticks sits level with the first steps heading, so the page no longer moves when it appears.
- Checked: the change matches the checksum supplied with it. 7 new tests, and all CHECKS pass (205 tests). No private setting names appear in the files sent to the browser.
- Also tried in a browser at three sizes in Kitchen and Bistro: every ingredient and step has a circle, tapping fills it in, and Clear ticks empties them without the page moving.
- Also tried publishing a second build while the first was open. The button appeared in the app and in a browser, one tap loaded the new version on the same page, and a tick was kept. In the app a running timer was kept too, and the new version then opened without internet.
- Good to know: in a browser, opening the cooking screen on an old page after an update loads the new version without the button, because the old files are gone. Ticks are kept.
- Good to know: the version before this has no button, so the app has to be opened twice after this update.
- Not tested yet: a real iPad, or the live site.

## Open the newest version when the app starts (02/01/2027)

- Changed: when the home screen app starts, it asks the site which version is newest before it opens, and opens a new one straight away. Before, it was one start behind.
- Kept: with no internet, slow internet or a site that is down, it still opens from the saved copy.
- Added: coming back to the list of recipes loads a new version by itself. On a recipe, or while a timer is running, the button shows and waits for a tap. This part works the same in a browser.
- Checked: the change matches the checksum supplied with it. 2 new tests, and all CHECKS pass (207 tests). No private setting names appear in the files sent to the browser.
- Also tried with finished builds in a browser set up to act like the home screen app, by publishing a second version. Starting the app opened the new version. With no internet or the site down, the saved copy opened in under half a second. When only the new page was slow, it took about 4 seconds to give up and open the saved copy.
- Good to know: the version before this still opens one start behind, so its button has to be tapped once. The new way takes over a few seconds after that tap. In one test the app was closed about 3 seconds after the tap, and the next update opened one start behind.
- Not tested yet: a real iPad or iPhone, or the live site.
