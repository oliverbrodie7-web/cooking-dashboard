# Recipe dashboard: build plan for Claude Code

Repo: `oliverbrodie7-web/cooking-dashboard`
Version 01, 29/12/2026

---

## READ THIS FIRST

You are building a recipe website for Ollie. He is not a programmer and **he will not be watching**, so do not stop to ask him questions unless a STOP rule below says so.

There are 11 steps, numbered 0 to 10. **Build them one at a time, in order.**

For every step, do exactly this:

1. Read only that step.
2. Build only that step. Never start work that belongs to a later step.
3. Run the CHECKS (below) and the step's own "Done when" list. Look at the result in a real browser for every visual step.
4. Fix anything that fails.
5. Add an entry to `docs/BUILD-LOG.md`: step number, what you built, what you checked, any choice you made.
6. Commit with the message given in the step, then push.
7. Only then read the next step.

**Do not combine steps. Do not write all the code first and test at the end.** One finished, tested, committed step at a time is the whole point of this plan.

If your session restarts, read `docs/BUILD-LOG.md` and `git log` first, then carry on from the first step that is not finished.

### Stop reading at the line that says APPENDIX

Below that line are long files that Step 1 copies into the repo with a script. Do not read them from here and never retype them.

---

## RULES FOR EVERY STEP

**The repo**
- Work only in `oliverbrodie7-web/cooking-dashboard`. Check with `git remote -v` before the first change of every step.
- If you can push to `main`, commit and push to `main`. Lovable follows `main`, and nothing goes live until Ollie presses Publish, so this is safe.
- If you cannot push to `main`, use the branch you were given, push every step to it, and open one pull request into `main` after Step 10. Do not merge it yourself.
- Before each push, run `git pull --rebase` only if the remote has new commits that you do not have and yours are not pushed yet. Never force push. Never amend, squash or rebase commits that are already pushed. It destroys Ollie's history in Lovable.
- Follow `AGENTS.md`. If it disagrees with this plan, `AGENTS.md` wins. Write the difference in the log.

**What not to touch**
- No Supabase, no Lovable Cloud, no database, no login. The Google Sheet is the database.
- Do not edit `src/routeTree.gen.ts` by hand. The dev server and the build regenerate it. Do commit it when it changes.
- Do not change `vite.config.ts`, `src/server.ts`, `src/start.ts`, `bunfig.toml` or anything in `src/components/ui/`.
- Do not add packages. Everything needed is already installed. Browser test tools go outside the repo.
- Never put keys, passwords, the Google Sheet link or the Google Sheet ID in the repo.
- Never write to the Google Sheet.

**No guessing**
- Use the real names in the code. Open the file and look before you use a function, type or route.
- Do not invent recipes, amounts, times or temperatures. Everything on screen comes from the sheet data.
- Never change a cooking temperature, time or safety note. If one looks wrong, leave it and write it in the log.

**Writing**
- Australian English: colour, centre, grey. The page language is `en-AU`.
- No em dashes or en dashes anywhere, including code comments and commit messages. Ranges use "to".
- Plain words on screen. No emoji.

### CHECKS

Run all of these at the end of every step:

```sh
bun install
bun run test
bunx tsc --noEmit
bun run lint
bun run build
```

- Tests, types and build must pass.
- Lint must show **0 errors**. The starter already shows 6 warnings from `src/components/ui`. Those are fine. Do not add new ones.
- To look at the site, use `bun run dev`. **Do not use `bun run preview`: it is broken in this starter**, because the build goes to `.output` and preview looks in `dist`. Do not try to fix that.
- Take browser screenshots at **1180 x 746** and **1024 x 694** (iPad landscape), **1440 x 900** (computer) and **375 x 780** (phone). Compare them with `docs/mockup.html` open at the same size.
- There must be no sideways scrolling at any of those sizes and no errors in the browser console.
- If you have no browser available, install Playwright in a temporary folder outside the repo. If that is impossible, say so in the log and carry on.

### STOP RULES

Stop work, write the reason in `docs/BUILD-LOG.md` if you are in the right repo, and tell Ollie in plain words, only if:

1. You are in the wrong repo, or Step 0 finds something unexpected.
2. You cannot push anywhere.
3. The same check still fails after three real attempts to fix it. Go back to the last good commit first with `git revert` or by discarding uncommitted work, so the repo is left working.
4. Going on would need a password, a key, a payment or a new package.

For anything else, pick the simplest option that matches the mockup, write it in the log, and keep going.

---

## WHAT IS BEING BUILT

A fast, view only recipe website, used mostly on an **iPad in landscape, in the kitchen, with messy hands**.

- **Home:** all recipes, search, filter by type and by time, and one tap access to the meat guide
- **Recipe page:** ingredients beside the steps, with tick offs and timers
- **Cooking screen:** one large step at a time
- **Meat guide:** internal temperatures and cooking times by cut

`docs/mockup.html` (created in Step 1) is the approved design. It is a working page. **Match its layout, spacing, sizes, colours and wording.** Rebuild it properly as React components. Do not paste its script into the app.

How the data flows:

```
Google Sheet  ->  src/lib/sheet-source.server.ts  ->  recipe-book.functions.ts  ->  pages
                  (the only file that knows            (server only)
                   where recipes come from)
```

For this whole build `sheet-source.server.ts` returns a saved copy of the sheet. After you finish, Lovable swaps in the live connection by changing that one file. So **no other file may care whether the data is live or saved**, and you must not build the live connection yourself.

---

## STEP 0: Check the repo. Change nothing

1. Run `git remote -v`, `git status`, `git branch -a` and `git log --oneline -10`.
2. Confirm the remote is `oliverbrodie7-web/cooking-dashboard`.
3. Confirm these exist: `AGENTS.md`, `src/routes/index.tsx`, `src/routes/__root.tsx`, `src/styles.css`, `src/lib/utils.ts`.
4. Confirm `package.json` lists `@tanstack/react-start` and `@tanstack/react-query`, and does not list Supabase.
5. Read `AGENTS.md`, `src/routes/README.md`, `src/routes/__root.tsx`, `src/router.tsx` and the comments at the top of `src/styles.css`.
6. Run the CHECKS on the untouched starter. They should all pass.
7. Work out whether you can push to `main` or only to another branch.

**Expected:** a Lovable starter whose home page says "Ready when you are." Commits by Lovable, and possibly this plan file, are fine.

**STOP if** it is a different repo, if it already contains a finished app that is not this one, or if the untouched starter fails its checks.

Nothing to commit in this step.

---

## STEP 1: Add the prepared files

These were written and tested against this exact repo before the plan was sent.

1. Find the path of this plan file and set it. If the plan was pasted into the chat and is not a file on disk, STOP and ask Ollie to attach the file.

```sh
PLAN="/path/to/RECIPE-DASHBOARD-BUILD-PLAN.md"
```

2. From the root of the repo, run this exactly. It copies each file out of the appendix and checks it arrived undamaged.

```sh
PLAN="$PLAN" node -e '
const fs=require("fs"),p=require("path"),c=require("crypto");
const t=fs.readFileSync(process.env.PLAN,"utf8").replace(/\r\n/g,"\n");
const re=/^=====FILE (\S+) (\w{64})=====\n([\s\S]*?)\n=====END FILE=====$/gm;
let m,n=0,bad=0;
while((m=re.exec(t))){const body=m[3]+"\n";
const ok=c.createHash("sha256").update(body).digest("hex")===m[2];
if(!ok){bad++;console.log("DAMAGED",m[1]);continue}
fs.mkdirSync(p.dirname(m[1]),{recursive:true});fs.writeFileSync(m[1],body);n++;console.log("ok",m[1])}
console.log(n+" files written, "+bad+" damaged");process.exit(bad||n!==8?1:0)'
```

It must end with **8 files written, 0 damaged**. If not, STOP.

| File | What it does |
|---|---|
| `docs/mockup.html` | The approved design |
| `src/data/sheet-snapshot.json` | Saved copy of the Google Sheet |
| `src/lib/recipe-sheet.ts` | Turns sheet rows into recipes and the meat guide. Also search, time filter and timer lengths |
| `src/lib/recipe-sheet.test.ts` | Tests for the above |
| `src/lib/ingredient-colours.ts` | Each ingredient's colour, and the layered artwork |
| `src/lib/sheet-source.server.ts` | Where the data comes from |
| `src/lib/recipe-book.functions.ts` | Server function `getRecipeBook` |
| `src/lib/recipe-book.query.ts` | Shared query `recipeBookQuery` |

3. Read all of them except the snapshot. Open `docs/mockup.html` in a browser and use every screen: search, filters, a recipe, ticks, a timer, Start cooking, and the meat guide.
4. Create `docs/BUILD-LOG.md` with entries for Steps 0 and 1.
5. If this plan file is inside the repo, move it to `docs/`. If it is not, copy it there.

**Done when:** all CHECKS pass and the test run shows 11 tests passing. The site itself looks unchanged.

Commit: `Add recipe data, sheet reader and approved mockup`

---

## STEP 2: Show real recipes on the page

Prove the data reaches the page before designing anything.

1. In `src/routes/index.tsx`, replace the starter content. Use a `loader` with `context.queryClient.ensureQueryData(recipeBookQuery)` and read it in the component with `useSuspenseQuery(recipeBookQuery)`.
2. Show a plain, unstyled list of recipe titles with their short times.
3. Update the page title and description, and the matching `og:` tags, in both `index.tsx` and `__root.tsx`: title `Ollie's Recipe Book`, description `Gluten free recipes, cooking times and a meat temperature guide.` Set the author to `Ollie`, and remove the `@Lovable` twitter tag.
4. Set `<html lang="en-AU">`.
5. Add a `robots` meta tag of `noindex` in `__root.tsx` and disallow everything in `public/robots.txt`, so the site stays out of search engines.

**Done when:**
- All 14 recipes are listed.
- They are in the HTML the server sends, not only added later by the browser. Check with `curl` against the dev server.
- After `bun run build`, no file in `.output/public` contains the text `membrane off the bone`. That proves the sheet data stays on the server.

Commit: `Load recipes from the sheet reader`

---

## STEP 3: Design foundation

1. **Fonts.** In `__root.tsx`, replace the Google Fonts link with `Sofia Sans` (400 to 700) and `Sofia Sans Extra Condensed` (700 and 800), with `display=swap`. In `src/styles.css`, point `--font-heading` at `"Sofia Sans Extra Condensed", "Arial Narrow", sans-serif` and `--font-body` at `"Sofia Sans", system-ui, sans-serif`.
2. **Colours.** The file requires `oklch`. Update the existing tokens in `:root` so the shared components follow the design:

| Use | Colour |
|---|---|
| Background | `oklch(1 0 0)` |
| Text and thick rules | `oklch(0.21 0.009 43)` |
| Quiet text | `oklch(0.478 0.014 51)` |
| Thin lines | `oklch(0.88 0.01 58)` |
| Red, for times, temperatures and the main button | `oklch(0.508 0.186 29)` |
| Red when pressed | `oklch(0.438 0.161 29)` |
| Quiet button | `oklch(0.938 0.008 56)` |
| Focus outline | `oklch(0.575 0.21 262)` |

3. **One light theme only.** Remove the `.dark` colour block if nothing needs it. Set `color-scheme: light`.
4. Set the radius to 3px. Remove starter styles that nothing uses (`app-card`, `icon-tile`, `coming-soon-pill`, the animation colours).
5. Body text is 17px. Headings are weight 800 with a line height near 0.96.
6. Every button and link that acts like a button is at least 44px high, has a clear focus outline, and uses `touch-action: manipulation`.
7. Turn off transitions under `prefers-reduced-motion`.
8. Create `src/components/recipe-art.tsx`. It draws the artwork from `artColours` and `artLayers` as an SVG, following the comment above `artLayers`. If the recipe has a `photoUrl`, show that photo instead, cropped to fill, with the recipe title as its alt text. If the photo fails to load, show the artwork. The artwork itself is hidden from screen readers.

**Keep the artwork small.** Ollie has already rejected large artwork.

**Done when:** the plain list from Step 2 uses the new fonts and colours, and `RecipeArt` renders for all 14 recipes. Add a test that the artwork shows with no photo, and the photo shows when there is one.

Commit: `Add design foundation and recipe artwork`

---

## STEP 4: Home page

Match the mockup's home screen.

1. Header: the title, a search box, the type filter and the time filter.
   - Types come from the recipes, in the order they first appear, starting with All.
   - Times: Any time, Under 30 min, 30 to 60 min, Slow. Use `matchesTime` and `matchesSearch`.
   - The chosen filter has a red underline and is announced to screen readers with `aria-pressed`.
2. Keep search, type and time in the page address as search params, checked with `zod`, and leave the default values out of the address. Going back from a recipe must bring back the same list and scroll position. Typing in search must not add a history entry for each letter.
3. Recipes are grouped under their type with a thick line above each group. Dinner is sorted quickest first. Types with a single recipe sit side by side in pairs on wide screens.
4. Each recipe is a link to `/recipes/$slug` with small artwork (76px square), title, short time in red, and main ingredients.
5. When nothing matches, show the mockup's message and a button that clears the search and filters.
6. When `from` is `"saved"`, show one quiet line at the bottom of the page: `Showing the copy saved on DD/MM/YYYY.` using `savedOn`. When it is `"live"`, show nothing. Do not add this anywhere else.
7. Create `src/routes/recipes/$slug/index.tsx` as a simple page with only the title and a link back, so the links work. The real page is Step 5.

**Do not add the meat guide yet.** That is Step 8.

**Done when:** searching "honey" shows 3 recipes. The time filters show 8, 4 and 2. Search and filters work together. Everything works with the keyboard. Add tests for the filtering and for the empty message.

Commit: `Build recipe home page`

---

## STEP 5: Recipe page

Match the mockup's recipe screen, in `src/routes/recipes/$slug/index.tsx`.

1. The loader finds the recipe by `slug`. If there is none, show a friendly "That recipe isn't in the book" page with a link home, and return a 404.
2. Set the browser title to the recipe name.
3. Top: a link back, the title, time, serves, what it is cooked on, a large red **Start cooking** button, and a thin strip of artwork. Leave out anything that is blank in the sheet. With a photo, show a medium picture in place of the strip.
4. Left: the ingredient groups. Each row is a colour dot, the amount and the name. Use `ingredientColour`.
5. Right: Prep, then Method. Each step shows its name, its text, its time in red, and underneath it **the ingredients used in that step** as small colour dots with amounts, from `uses`.
6. Below: every `info` section in sheet order, such as Tips, tables and Gluten check. **Never hide or shorten the Gluten check.** This family cooks for coeliac disease.
7. On wide screens the ingredients stay in view while the steps scroll. If the list is taller than the screen, it scrolls on its own.
8. For now the **Start cooking** button does nothing visible, and times are plain text.

**Done when:** all 14 recipe pages open with no errors and no missing text. Check Smoked Pork Ribs, Sweet and Sour Chicken (the longest list), Pan Seared Steak (extra tables) and Espresso Martini against the snapshot, line by line. Add a test that every recipe renders its title, every ingredient and its Gluten check.

Commit: `Build recipe page`

---

## STEP 6: Tick offs and timers

**Tick offs**
1. Tapping anywhere on an ingredient or step ticks it off. It fades and gets a line through it. Tapping again undoes it.
2. Use real checkboxes, so the keyboard and screen readers work. Tapping a timer button inside a step must not tick the step.
3. Remember ticks on the device with `localStorage`, stored per recipe slug. Wrap every read and write in `try/catch`. Read them after the page loads, so the server and browser HTML match.
4. If the recipe has changed since, ignore ticks that no longer match. Store a tick by the text of the row, not only its number.
5. Add a **Clear ticks** button that only shows when something is ticked.

**Timers**
1. Where `timerSeconds(time)` is above 0, show **Start timer** under the time.
2. Running timers show in a bar fixed to the bottom of every page, with the step name, the recipe name, the time left and a Stop button. Several can run at once. Put the state in a provider in `__root.tsx`.
3. Save the end time of each timer, not the seconds left, so it stays right if the iPad sleeps or the page reloads. Remember timers in `localStorage`.
4. At zero, show **Check it now** and a Done button, and play a short, gentle beep three times with Web Audio. Unlock the sound on the tap that starts the timer, because iPads block sound otherwise. If sound is not available, carry on without it.
5. Starting the same step's timer twice must not create two timers.
6. The page needs enough space at the bottom so the bar never covers content.

**Done when:** ticks and timers survive a reload, two timers run together, and a finished timer shows Check it now. Add tests with fake timers for: starting, stopping, finishing, and restoring after a reload.

Commit: `Add tick offs and kitchen timers`

---

## STEP 7: Cooking screen

One large step at a time, in `src/routes/recipes/$slug/cook.tsx`, matching the mockup.

1. **Start cooking** on the recipe page opens it at the first step that is not ticked.
2. The step number is in the page address, so a reload stays on the same step. Moving between steps replaces the address, so one press of the browser's back button returns to the recipe page.
3. Top: every step's name in a row, so any step can be opened in any order. Finished steps have a line through them. Prep steps with no name are "Prep 1", "Prep 2" and so on. There is a Close link.
4. Middle: the step name very large, the text large, the time in red with a **Start timer** button, and that step's ingredients. In landscape the ingredients sit in a column on the right.
5. Bottom: **Back** and **Next: [step name]**, at least 72px high. Next also ticks the step off. The last step says **Finished** and returns to the recipe.
6. The left and right arrow keys move between steps, and Escape closes.
7. Keep the screen on with the Wake Lock API while this page is open. Ask again when the page becomes visible after being hidden. If the device does not support it, carry on quietly.
8. The timer bar sits above the bottom buttons and never covers them or the text.

**Done when:** you can cook Smoked Pork Ribs from start to finish using only the large buttons, jump to any step, and see the ticks back on the recipe page. The longest step text in the book fits, or scrolls, at 1024 x 694 with two timers running. Add tests for next, back, finish and jumping.

Commit: `Add step by step cooking screen`

---

## STEP 8: Meat guide

Internal temperatures and cooking times. **It must be one tap from the home page.**

1. On the home page, under the filters, add the row from the mockup: **Meat temps and times** with a button for each meat. The buttons come from the data, in sheet order. Each opens the guide on that meat.
2. Create `src/routes/meat.tsx`. The chosen meat is a search param, checked against the data, using the first meat if it is missing or unknown.
3. Show the buttons at the top with the chosen one filled in.
4. Show the **Safety** and **Thermometer** notes in full, above the tables. Do not shorten them, and do not put them behind a tap.
5. Group rows by cut, size and heat. On the left: cut, size, how, heat, rest and notes. On the right: how done, time, take off at and after resting. **Take off at** is the largest thing in the row.
6. When "take off at" has no number in it, such as "Just before", show `Just under` and the first number from "after resting", such as `Just under 58°C`.
7. For every meat except chicken, when "after resting" starts below 63, add the small label `Below 63°C` under the doneness.
8. Show each group's source in small text at the bottom of the group.
9. If the sheet has no Meat Guide tab, leave the row off the home page, and show a short message at `/meat`.

**Done when:** all 39 rows show with exactly the numbers in the snapshot. Add a test that every row's time and temperature appears. Home to a steak temperature takes one tap.

Commit: `Add meat temperature and time guide`

---

## STEP 9: iPad landscape and touch pass

No new features. Make what exists right for its main use.

1. Go through every page at 1180 x 746 and 1024 x 694 with touch switched on. Compare each with the mockup, which already has the iPad landscape sizes in its styles.
2. At 1180 x 746, the first two groups of recipes and the meat guide row are visible on the home page without scrolling. On a recipe page, the title, Start cooking, the first ingredients and the first steps are all visible.
3. Everything you tap is at least 44px high with clear space around it. Nothing depends on hovering.
4. Text a cook reads from arm's length is at least 18px on the recipe page and at least 28px on the cooking screen.
5. Respect the iPad's safe areas with `viewport-fit=cover` and `env(safe-area-inset-*)`. Use `dvh` rather than `vh` for full height screens.
6. Search inputs are at least 16px, so the iPad does not zoom in.
7. Check iPad portrait (820 x 1100) and phone still work well.
8. Check with the keyboard only, check text contrast is at least 4.5 to 1, and check headings are in a sensible order.
9. Give the site a proper icon: a simple version of the layered artwork at `public/favicon.svg`, plus a 180 x 180 PNG `apple-touch-icon`, and link both in `__root.tsx`. Set the home screen name to `Recipes`.

**Done when:** you have fresh screenshots of every page at every size in CHECKS, and you have looked at each one.

Commit: `Tune for iPad landscape and touch`

---

## STEP 10: Final check and handover

1. Search for leftovers from the starter: "Blank Starter", "Ready when you are", unused files, unused styles. Remove them, but leave `src/components/ui/` alone.
2. Test the awkward cases by temporarily changing the snapshot, then **put it back exactly**: a recipe with no photo, one with a broken photo link, one with no serves, one listed with no matching tab, and a new recipe type. One bad recipe must never break the others.
3. Confirm the snapshot is unchanged with `git diff src/data/sheet-snapshot.json`.
4. Confirm no sheet link, sheet ID or key is in the repo: `git grep -nE "docs.google.com/spreadsheets|AIza|BEGIN PRIVATE KEY"` should find nothing in `src` or `public`.
5. Confirm there are no em dashes or en dashes in the files you wrote.
6. Rewrite `README.md` in plain words: what the site is, where recipes come from, and that `src/lib/sheet-source.server.ts` is the only file to change for the live connection. Keep the Lovable section.
7. Run every CHECK one last time from a fresh clone in a temporary folder.
8. Finish `docs/BUILD-LOG.md`.

Commit: `Finish recipe dashboard build`

If you worked on a branch, open the pull request into `main` now. Do not merge it.

### Then send Ollie this, in plain words

- Whether every step is finished, and any that are not
- Whether it is on `main` or waiting in a pull request, with the link
- Any choice you made that he may want to change
- Anything you could not test
- Then finish with: **"Next, paste the Lovable prompt to connect your live Google Sheet."**

---

# APPENDIX

**Claude Code: stop reading here.** Step 1 copies everything below into the repo with a script.

=====FILE docs/mockup.html 7497c54f2f38d5514f874f847870c8f1ea248af106952cccd1d95df9478f6aef=====
<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Recipe dashboard looks</title>
<meta name="claude:search" content="A clickable mockup of a gluten free recipe dashboard. Each recipe has a small piece of layered artwork in the colours of its own ingredients. Search, filter by type or time, open a recipe to see each step with the ingredients it uses, tick things off, start timers, cook one large step at a time, or look up meat temperatures and times.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sofia+Sans:wght@400..700&family=Sofia+Sans+Extra+Condensed:wght@700;800&display=swap">
<style>
:root{color-scheme:light;--ink:#1c1715;--soft:#645b56;--line:#ddd6d1;--red:#b8231a;--h:"Sofia Sans Extra Condensed","Arial Narrow",sans-serif}
*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
body{margin:0;background:#fff;color:var(--ink);font:17px/1.5 "Sofia Sans",system-ui,sans-serif;overflow-x:clip;padding-bottom:110px}
button,input{font:inherit;color:inherit}button{cursor:pointer;min-height:44px;background:none;border:0;padding:0;text-align:left}
:focus-visible{outline:3px solid #2b6ef2;outline-offset:3px}
h1,h2,h3,.n,.big{font-family:var(--h);font-weight:800;line-height:.96;margin:0;letter-spacing:-.005em}.big{color:var(--red)}
.w{max-width:1280px;margin:auto;padding-inline:clamp(16px,4vw,48px)}
.art{display:block;width:100%;height:100%}.ph{display:grid;place-items:center;height:100%;background:#eae4df;color:var(--soft)}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style></head><body>
<style>
#mock{background:#1c1715;color:#fff;font-size:15px}#mock .w{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:46px}#mock label{display:flex;gap:8px;align-items:center;min-height:44px;flex:none}#mock input{width:20px;height:20px}
#top .w{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,380px);gap:0 40px;align-items:end;padding-top:30px}
#top h1{font-size:clamp(44px,5vw,64px)}
#q{height:48px;border:0;border-bottom:2px solid;width:100%;background:none;border-radius:0}
#fs{grid-column:1/-1;display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 40px;margin-top:18px}
.f{display:flex;flex-wrap:wrap;gap:0 22px}.f button{border-bottom:3px solid transparent;white-space:nowrap}.f button[aria-pressed=true]{border-color:var(--red);font-weight:700}
@media(max-width:760px){#top .w{grid-template-columns:minmax(0,1fr)}.f{gap:0 18px;flex-wrap:nowrap;overflow-x:auto;max-width:100%}.f button{flex:none}}
.sec{border-top:2px solid;padding:14px 0 26px}.sec>h2{font-size:32px;margin-bottom:14px}
.g{display:grid;gap:22px 26px}
.c{display:grid;grid-template-columns:76px minmax(0,1fr);gap:0 14px;align-content:start;width:100%}.c .a{grid-row:1/4;height:76px;overflow:hidden;border-radius:3px;margin-top:3px}
.c .n{font-size:29px;text-wrap:balance}.c .big{font-size:25px;margin-top:3px}.c p{margin:3px 0 0;color:var(--soft);line-height:1.3;font-size:16px}
.c .ph{font-size:13px;text-align:center;line-height:1.2}
.c:hover .n{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:4px}
@media(min-width:640px){.g{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:960px){.sec{display:grid;grid-template-columns:130px minmax(0,1fr);gap:24px}.g{grid-template-columns:repeat(3,minmax(0,1fr))}.solo{display:grid;grid-template-columns:1fr 1fr;gap:0 40px}.solo:not(:has(.sec+.sec)){grid-template-columns:1fr}.solo .g{grid-template-columns:minmax(0,1fr)}}
#none{padding:40px 0 60px;font-size:20px}
</style>
<div id="mock"><div class="w"><span>Mockup, not the live site</span><label><input type="checkbox" id="pt">Show photo spaces</label></div></div>
<div id="home"><header id="top"><div class="w"><h1>Ollie's Recipe Book</h1><input id="q" type="search" placeholder="Search a recipe or ingredient" aria-label="Search a recipe or ingredient"><div id="fs"><div class="f" id="fy"></div><div class="f" id="ft"></div></div></div></header><nav class="w" id="mg" aria-label="Meat guide"><b>Meat temps and times</b><span id="mm"></span></nav><main class="w" id="list" style="padding-top:22px"></main></div>
<style>
#hd{display:grid;gap:20px 48px;padding-top:12px}#hd h2{font-size:clamp(54px,9vw,112px);line-height:.86;text-wrap:balance}
#hd .a{height:26px;border-radius:3px;overflow:hidden}#hd .a:has(.ph){height:220px}.meta{display:flex;flex-wrap:wrap;gap:0 28px;margin:16px 0 18px;font-size:18px;color:var(--soft)}.meta b{color:var(--ink)}.meta div{margin:2px 0}
.go{background:var(--red);color:#fff;font-weight:700;font-size:19px;padding:0 28px;min-height:56px;border-radius:3px}.go:hover{background:#971a12}
.ul{text-decoration:underline;text-underline-offset:4px}
#cols{display:grid;gap:40px;margin-top:32px}
#cols h3{font-size:36px;padding-bottom:10px;border-bottom:2px solid}#cols section{margin-bottom:36px}
.i{display:grid;grid-template-columns:30px 96px minmax(0,1fr);gap:10px;padding:9px 0;border-bottom:1px solid var(--line);cursor:pointer}.i b{font-weight:700}
input.k{appearance:none;width:26px;height:26px;margin:0;border-radius:50%;background:var(--k,#fff);box-shadow:inset 0 0 0 1.5px #0003;cursor:pointer;flex:none}
input.k:checked{background:var(--ink) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18' fill='none' stroke='white' stroke-width='2.2'%3E%3Cpath d='M4.5 9.5l3 2.8L13.5 6'/%3E%3C/svg%3E")}
.i:has(:checked)>:not(input),.s:has(input:checked) .tx{opacity:.4;text-decoration:line-through}
.s{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:4px 14px;padding:16px 0;border-bottom:1px solid var(--line)}.s .k{--k:#fff;box-shadow:inset 0 0 0 2px #8d827c}
.s h4{font:800 30px/1 var(--h);margin:0 0 4px}.s .tx{margin:0;max-width:60ch}
.t{text-align:right}.t .big{display:block;font-size:30px}.t .ul{font-size:16px}
.ch{display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:8px;font-size:16px}.ch span{display:flex;align-items:center;gap:7px}.ch b{white-space:nowrap}body.ck #now{padding-bottom:90px}.ch i{width:15px;height:15px;border-radius:50%;background:var(--k);box-shadow:inset 0 0 0 1px #0003;flex:none}
.kv{display:grid;grid-template-columns:minmax(0,8.5em) minmax(0,1fr) auto;gap:4px 14px;padding:9px 0;border-bottom:1px solid var(--line)}.kv i{font:800 24px/1.1 var(--h);color:var(--red);text-align:right}
@media(min-width:900px){#cols{grid-template-columns:minmax(0,360px) minmax(0,1fr);gap:64px}#in{position:sticky;top:20px;align-self:start}.s{grid-template-columns:30px 120px minmax(0,1fr) auto}.s.no{grid-template-columns:30px minmax(0,1fr) auto}}
@media(max-width:899px){.s .bd{grid-column:2}.s h4{grid-column:2}.s .t{grid-column:3;grid-row:1/3}}
</style>
<article id="rec" class="w" hidden></article><article id="meat" class="w" hidden></article>
<style>
#cook{position:fixed;inset:0;z-index:8;background:#fff;display:grid;grid-template-rows:auto minmax(0,1fr) auto}
#nav{display:flex;align-items:center;border-bottom:2px solid}#nav div{display:flex;overflow-x:auto;flex:1;padding-left:clamp(8px,3vw,36px)}#nav button{flex:none;padding:0 13px;min-height:56px;color:var(--soft);border-bottom:5px solid transparent}#nav button[aria-current]{color:var(--ink);font-weight:700;border-color:var(--red)}#nav .d{text-decoration:line-through}#nav #x{padding:0 clamp(14px,3vw,40px);color:var(--ink);text-decoration:underline;text-underline-offset:4px}
#now{overflow-y:auto;display:grid;align-content:center;padding:24px clamp(18px,6vw,90px)}#now>*{max-width:1080px}
#now h2{font-size:clamp(48px,8vw,104px)}#now p{font-size:clamp(25px,3.5vw,44px);line-height:1.22;margin:14px 0 0;text-wrap:pretty}
#now .ch{font-size:clamp(19px,2vw,26px);gap:8px 30px;margin-top:26px}#now .ch i{width:24px;height:24px}
#now .tr{display:flex;flex-wrap:wrap;gap:12px 26px;align-items:center;margin-top:28px}#now .big{font-size:clamp(44px,5vw,68px)}
#bf{display:grid;grid-template-columns:1fr 2fr;gap:10px;padding:12px clamp(12px,3vw,40px)}#bf button{min-height:72px;font-size:22px;font-weight:700;text-align:center;border-radius:3px;background:#efe9e5}#bf #nx{background:var(--ink);color:#fff}
#timers{position:fixed;inset:auto 0 0;z-index:9;background:#1c1715;color:#fff;display:flex;flex-wrap:wrap;gap:6px 34px;padding:8px 16px;justify-content:center}#timers div{display:flex;gap:14px;align-items:center}#timers strong{font:800 32px/1 var(--h);font-variant-numeric:tabular-nums;flex:none}#timers button{text-decoration:underline;text-underline-offset:4px;flex:none}
body.ck #timers{bottom:96px}
</style>
<style>
#mg{display:flex;flex-wrap:wrap;align-items:center;gap:6px 20px;margin-top:14px}#mg>b{font:800 26px/1 var(--h)}#mm{display:flex;flex-wrap:wrap;gap:8px}
.mb{border:2px solid var(--ink);border-radius:3px;padding:0 18px;font-weight:700;min-height:48px}.mb[aria-pressed=true]{background:var(--ink);color:#fff}
#meat h2{font-size:clamp(46px,6vw,72px);margin-bottom:14px}#meat .tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
#meat .sf{margin:0 0 6px;max-width:92ch}#meat .sf b{color:var(--red)}
.cut{border-top:2px solid;padding:14px 0 26px;display:grid;gap:10px 34px;margin-top:18px}.cut h3{font-size:34px}.cut .d{color:var(--soft);margin:5px 0 0;line-height:1.4}
.mr{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1.5fr) minmax(0,1.1fr) minmax(0,1.1fr);gap:2px 16px;padding:10px 0;border-bottom:1px solid var(--line);align-items:baseline;font-size:18px}.mr.hd{padding-top:0;font-size:15px;color:var(--soft)}
.mr>b{font-size:19px}.mr .big{font-size:34px}.mr .lo{display:block;font-size:14px;color:var(--soft);font-weight:400}
@media(min-width:900px){.cut{grid-template-columns:270px minmax(0,1fr)}}
@media(max-width:600px){.mr{grid-template-columns:minmax(0,1fr) auto}.mr.hd{display:none}.mr>:nth-child(2){grid-row:2}.mr>:nth-child(3){grid-row:1;grid-column:2}.mr>:nth-child(4){grid-row:2;grid-column:2;text-align:right}.mr>:nth-child(4)::before{content:"rested ";color:var(--soft)}.mr>:nth-child(4):empty::before{content:""}}
</style>
<style>
/* iPad landscape */
.s,.i{cursor:pointer}
@media(min-width:900px) and (orientation:landscape) and (max-height:1100px){
#top .w{padding-top:16px}#top h1{font-size:46px}#fs{margin-top:8px}#list{padding-top:14px!important}
.sec{padding:12px 0 18px;grid-template-columns:112px minmax(0,1fr)}.g{gap:16px 22px}.c .n{font-size:28px}
#rec{padding-top:0}#back{margin:4px 0 0!important}#hd{gap:0;padding-top:0}#hd>div:first-child{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 30px;align-items:end}#hd h2{font-size:clamp(50px,6vw,72px)}#hd .meta{margin:8px 0 14px;grid-row:2}#go{grid-column:2;grid-row:1/3;align-self:center;min-height:68px;font-size:22px;padding:0 34px}
#hd .a{height:14px}#cols{margin-top:18px;gap:44px;grid-template-columns:minmax(0,36%) minmax(0,1fr)}
#cols h3{font-size:32px;padding-bottom:7px}#cols section{margin-bottom:24px}#in{top:0;max-height:100vh;max-height:100dvh;overflow-y:auto;overscroll-behavior:contain;padding:10px 4px 90px 0}
.i{grid-template-columns:32px 92px minmax(0,1fr);padding:10px 0;font-size:18px}input.k{width:30px;height:30px}
.s{grid-template-columns:36px 104px minmax(0,1fr) auto;font-size:20px;line-height:1.4;padding:17px 0}.s.no{grid-template-columns:36px minmax(0,1fr) auto}.s h4{font-size:32px}.ch{font-size:18px}.t .big{font-size:32px}.t .ul{min-height:48px;padding-left:20px;font-size:18px}
#now{align-content:center;padding-block:16px}#now>*{max-width:none}#now.two{grid-template-columns:minmax(0,1fr) minmax(250px,31%);gap:0 48px}#now.two>*{grid-column:1}#now.two .ch{grid-column:2;grid-row:1/9;align-self:center;flex-direction:column;gap:13px;margin:0;border-left:2px solid;padding-left:30px;font-size:24px;flex-wrap:nowrap}
#now h2{font-size:clamp(56px,8vw,92px)}#now p{font-size:clamp(28px,3.1vw,38px)}#bf button{min-height:80px;font-size:25px}#nav button{min-height:60px;font-size:18px}
}
@media(hover:none){.c:hover .n{text-decoration:none}.c:active{opacity:.6}.go:active,#bf button:active{opacity:.75}}
button{touch-action:manipulation}
</style>
<div id="cook" role="dialog" aria-modal="true" aria-label="Cooking, one step at a time" hidden></div>
<div id="timers" hidden></div>
<script>{
const R=[{"t": "Smoked pork ribs", "y": "Slow cook", "s": "Serves 4", "m": "5 to 5.5 hours, plus overnight rub", "o": "Ninja Woodfire, Smoker 120°C", "b": "5 to 5.5 hours", "i": "Pork ribs, mustard, butter, BBQ sauce", "c": 18000, "g": [["Ingredients", [["2 racks", "pork ribs, about 1 kg each", "#8f3a26"], ["1 tbsp", "yellow mustard", "#dfa21f"], ["40 g", "butter, in lumps (20 g per rack)", "#f6d876"], ["60 to 100 g", "BBQ sauce or apple juice, for the foil", "#7a3018"], ["100 g", "BBQ sauce, for the glaze", "#5a1f14"], ["Full box", "wood pellets", "#b98b5a"]]], ["Dry rub", [["30 g", "brown sugar", "#a8693a"], ["15 g", "smoked paprika", "#c8401e"], ["10 g", "fine salt", "#e9e4dc"], ["1 tsp", "cracked black pepper", "#2f2a28"], ["1 tsp", "garlic powder", "#ead9ae"], ["1 tsp", "onion powder", "#d9b380"], ["1/2 tsp", "chilli powder (optional)", "#b5261b"]]]], "st": [["Prep", "", "Night before: pull the membrane off the bone side. Lift a corner with a blunt knife, grip with paper towel and pull.", "", []], ["Prep", "", "Pat dry, smear with mustard, then rub both sides, heavier on the meat side.", "", [["1 tbsp", "mustard", "#dfa21f"], ["15 g", "smoked paprika", "#c8401e"], ["10 g", "salt", "#e9e4dc"], ["1 tsp", "black pepper", "#2f2a28"], ["1 tsp", "garlic powder", "#ead9ae"], ["1 tsp", "onion powder", "#d9b380"], ["1/2 tsp", "chilli powder", "#b5261b"]]], ["Prep", "", "Fridge uncovered on a rack over a tray, bottom shelf, up to 24 hours. Short on time? 30 to 60 minutes at room temp.", "", []], ["Prep", "", "Take out 30 minutes before cooking. Fill the pellets to the top, set Smoker to 120°C and press start. No preheat.", "", [["Full box", "wood pellets", "#b98b5a"]]], ["Method", "Smoke", "Bone side down, unwrapped. Goal: 70 to 75°C", "2 hours", []], ["Method", "Wrap", "Butter and a splash of sauce or juice on the foil. Meat side down, wrap tight. Goal: 88 to 92°C", "2 hours", [["40 g", "butter", "#f6d876"], ["60 to 100 g", "BBQ sauce or apple juice", "#7a3018"]]], ["Method", "Sauce", "Unwrap, bone side down, brush the meat side with BBQ sauce. Goal: 90 to 95°C", "20 to 40 min", [["100 g", "BBQ sauce", "#5a1f14"]]], ["Method", "Rest", "Tent loosely in foil. Slice and eat.", "20 min", []]], "inf": [["Tips", [["Chef's secret", "Never rush the wrap. Time makes them tender, not heat."], ["Done when", "The probe slides in easily and the rack bends and cracks. Probe between two bones, not touching bone."], ["Sauce", "Glaze only at the end, or the sugar burns."], ["Done early?", "Wrap in a towel and hold in an esky for up to 2 hours."]]], ["Gluten check", [["Labels", "BBQ sauce, mustard and every spice must say gluten free. Watch for malt vinegar and wheat in BBQ sauce."], ["Spices", "Single spices only, no blends."], ["Kitchen", "Clean board, tray and brush."]]]], "art": ["#8f3a26", "#dfa21f", "#f6d876", "#7a3018", "#5a1f14", "#a8693a", "#c8401e"]}, {"t": "Smoked brisket", "y": "Slow cook", "s": "", "m": "7 to 9 hours, plus 1 to 2 hours rest", "o": "Ninja Woodfire, Smoker 120°C", "b": "7 to 9 hours", "i": "Point end brisket, salt, pepper, garlic powder", "c": 25200, "g": [["Ingredients", [["3 kg", "point end brisket, fat cap on", "#7a2e22"], ["Thin smear", "mustard, so the rub sticks", "#dfa21f"], ["Full box", "wood pellets, plus a second scoop if you want more smoke", "#b98b5a"]]], ["Dry rub", [["30 g", "coarse salt", "#e9e4dc"], ["20 g", "coarse black pepper", "#2f2a28"], ["10 g", "garlic powder", "#ead9ae"]]]], "st": [["Prep", "", "Night before: trim the fat to 5 mm, smear with mustard, add the rub and refrigerate uncovered.", "", [["Thin smear", "mustard", "#dfa21f"], ["30 g", "salt", "#e9e4dc"], ["20 g", "black pepper", "#2f2a28"], ["10 g", "garlic powder", "#ead9ae"]]], ["Prep", "", "Accessory frame in the bottom of the Ninja, then the Pro-Heat Pan, then the rack. Fill the smoke box to the top.", "", []], ["Method", "Smoke", "Smoker at 120°C, fat side up. Flip halfway.", "Flip at 3 to 4 hours", []], ["Method", "Wrap", "At about 74°C inside with a dark crust, wrap tightly in foil and return to 120°C.", "At 74°C", []], ["Method", "Probe", "From 90°C, probe in several spots. Pull it when there is no resistance.", "93 to 96°C", []], ["Method", "Rest", "Keep it wrapped, in a towel, in a dry esky. Keep the meat above 60°C.", "1 to 2 hours", []], ["Method", "Slice", "Across the grain, pencil thick.", "Now", []]], "inf": [["For a 6:30 pm dinner", [["7:00 am", "Brisket on"], ["12:30 pm", "Start checking for the wrap"], ["2:00 to 4:00 pm", "Likely done"], ["Until 6:30 pm", "Rest in the esky, above 60°C"]]], ["Tips", [["Chef's secret", "Cook to tenderness, not the clock. Tough brisket is usually undercooked."], ["Buying", "Skip 1 kg supermarket pieces, as they turn out chewy. Ninja lists point cut at 2.25 to 4 kg."], ["Probe", "Use a wireless meat probe. The oven has no hole for a wired one."]]], ["Gluten check", [["Labels", "Mustard and garlic powder must say gluten free."], ["Avoid", "Worcestershire or BBQ sauce containing malt vinegar."], ["Pellets", "No gluten statement found for Ninja's pellets, so ask Ninja."]]]], "art": ["#7a2e22", "#dfa21f", "#ead9ae"]}, {"t": "Crumbed sweet and sour chicken", "y": "Dinner", "s": "Serves 3 to 4", "m": "40 minutes", "o": "Deep fry at 170°C, then a hot wok", "b": "40 min", "i": "Chicken thigh, capsicum, onion, orange", "c": 2400, "g": [["Chicken", [["500 g", "chicken thigh", "#e9b283"], ["1/2 cup", "GF plain flour", "#f1e6cf"], ["2 tbsp", "GF maize cornflour (not wheaten)", "#f4ecd8"], ["1 tsp", "salt, plus a pinch of white pepper", "#e9e4dc"], ["2", "eggs, beaten with 1 tbsp water", "#f9c948"], ["1.5 cups", "GF breadcrumbs, panko style if you can", "#cf8c3c"], ["Fresh", "vegetable oil, for frying", "#e6c84a"]]], ["Veg and sauce", [["1 each", "red and green capsicum", "#d63a2b"], ["1", "brown onion", "#cf9a5c"], ["1", "carrot (optional)", "#ee7d22"], ["2", "spring onions", "#7fa445"], ["2 cloves", "garlic", "#efe0bb"], ["1 tsp", "grated ginger", "#dcb56a"], ["210 ml", "Ayam Sweet & Sour Sauce (whole bottle)", "#d8482a"], ["1", "orange, zest and juice (or half a lime and 1 tbsp water)", "#f59a23"], ["1 tsp", "rice vinegar", "#efe3ab"]]]], "st": [["Prep", "Chicken", "Trim the big fat, cut even 2.5 cm cubes.", "", [["500 g", "chicken", "#e9b283"]]], ["Prep", "Capsicum", "Cut off top and bottom, slice down one side, unroll flat, remove ribs and seeds, cut 2.5 cm squares.", "", [["1 red, 1 green", "capsicum", "#d63a2b"]]], ["Prep", "Onion", "Halve through the root, peel, cut each half into 6 wedges, trim the root and pull into petals.", "", [["1", "onion", "#cf9a5c"]]], ["Prep", "Carrot", "Thin 3 mm diagonal coins.", "", [["1", "carrot", "#ee7d22"]]], ["Prep", "Spring onion", "Diagonal slices, whites and greens apart.", "", [["2", "spring onions", "#7fa445"]]], ["Prep", "The rest", "Crush the garlic, grate the ginger, zest then juice the orange.", "", [["2 cloves", "garlic", "#efe0bb"], ["1 tsp", "ginger", "#dcb56a"], ["1", "orange", "#f59a23"]]], ["Method", "Crumb", "Pat dry. Flour mix, then egg, then crumbs. Fridge on a tray so the coat sets.", "10 min", [["1/2 cup", "GF plain flour", "#f1e6cf"], ["2 tbsp", "maize cornflour", "#f4ecd8"], ["1 tsp", "salt", "#e9e4dc"], ["2", "egg", "#f9c948"], ["1.5 cups", "GF breadcrumbs", "#cf8c3c"]]], ["Method", "Fry", "Oil at 170°C, small batches, turn once. Drain on a wire rack. Goal: 75°C inside", "5.5 to 6 min", [["500 g", "chicken", "#e9b283"], ["", "oil", "#e6c84a"]]], ["Method", "Veg", "Smoking hot wok, 1 tbsp oil. Onion and carrot 1 min, capsicum and spring onion whites 1 to 2 min, garlic and ginger 20 sec. Goal: charred, still crunchy", "3 min", [["1 tbsp", "oil", "#e6c84a"], ["1 red, 1 green", "capsicum", "#d63a2b"], ["1", "onion", "#cf9a5c"], ["1", "carrot", "#ee7d22"], ["2", "spring onions", "#7fa445"], ["2 cloves", "garlic", "#efe0bb"], ["1 tsp", "ginger", "#dcb56a"]]], ["Method", "Sauce", "Add the bottle, orange juice and zest, and vinegar. Bubble until glossy, taste, take off the heat.", "1 min", [["210 ml", "Sweet & Sour Sauce", "#d8482a"], ["1", "orange", "#f59a23"], ["1 tsp", "rice vinegar", "#efe3ab"]]], ["Method", "Serve", "Chicken on the plate, sauce spooned over at the table, spring onion greens on top.", "Now", []]], "inf": [["Tips", [["Chef's secret", "Never simmer the chicken in the sauce. Sauce goes on at the table, so the crunch lasts."], ["Done when", "The crumb is deep golden and the biggest piece is white all through with clear juices."], ["Oil", "Small batches keep it hot. Crowding makes greasy crumbs."], ["Drain", "Wire rack, not paper towel, or the bottom steams soft."], ["Prep ahead", "Cut the veg and crumb the chicken up to 4 hours ahead."]]], ["Gluten check", [["Labels", "Flour, cornflour and breadcrumbs labelled gluten free, ideally Coeliac Australia endorsed."], ["Sauce", "Ayam Sweet & Sour is Coeliac Australia endorsed. Adding soy? GF tamari only."], ["Vinegar", "Check the rice vinegar label. Never malt vinegar."], ["Kitchen", "Fresh oil never used for wheat crumbs. Clean board, wok and coating bowls."]]]], "art": ["#e9b283", "#f9c948", "#cf8c3c", "#d63a2b", "#cf9a5c", "#ee7d22", "#7fa445"]}, {"t": "Chicken schnitzel", "y": "Dinner", "s": "", "m": "About 30 minutes", "o": "Frying pan, oil at 170 to 180°C", "b": "30 min", "i": "Chicken breast or thigh, GF breadcrumbs, egg", "c": 1800, "g": [["Ingredients", [["As needed", "chicken breast, or thigh fillets", "#e9b283"], ["As needed", "GF plain flour", "#f1e6cf"], ["As needed", "eggs, beaten", "#f9c948"], ["As needed", "GF breadcrumbs", "#cf8c3c"], ["1 cm deep", "canola or rice bran oil, fresh", "#e6c84a"], ["To finish", "salt", "#e9e4dc"]]]], "st": [["Method", "Flatten", "Butterfly or pound to an even 1 cm.", "", [["", "chicken", "#e9b283"]]], ["Method", "Crumb", "Flour, then egg, then breadcrumbs.", "", [["", "GF plain flour", "#f1e6cf"], ["", "egg", "#f9c948"], ["", "GF breadcrumbs", "#cf8c3c"]]], ["Method", "Rest", "In the fridge, so the crumb sticks.", "15 min", []], ["Method", "Fry", "Oil at 170 to 180°C. A crumb should sizzle straight away. Flip once and don't crowd the pan. Goal: 75°C inside", "2 to 3 min a side", [["1 cm deep", "oil", "#e6c84a"]]], ["Method", "Drain", "On a rack, not paper towel. Salt immediately.", "Now", [["", "salt", "#e9e4dc"]]]], "inf": [["Frying times by cut", [["Breast, 1 cm", "170 to 180°C", "2 to 3 min a side"], ["Breast, 1.5 cm", "165°C", "3 to 4 min a side"], ["Strips", "170 to 180°C", "2 min a side"], ["Thigh, 1 cm", "170°C", "3 to 4 min a side"], ["Thigh, 1.5 to 2 cm", "160 to 165°C", "5 to 6 min a side"], ["Thigh pieces, 2 to 3 cm", "170 to 175°C", "2 to 3 min a side"]]], ["Tips", [["Chef's secret", "The 15 minute fridge rest. GF crumb has no gluten to hold it on, so the rest glues it to the chicken."], ["Thigh", "Safe at 75°C, but juicier at 80 to 85°C. Rest 3 minutes on a rack after frying."]]], ["Gluten check", [["Labels", "Flour and breadcrumbs labelled gluten free."], ["Avoid", "Regular cornflakes as a crumb. They contain barley malt."], ["Kitchen", "Fresh oil and a clean pan, never oil that has had wheat crumbs in it. Separate board and bowls."]]]], "art": ["#e9b283", "#f9c948", "#cf8c3c"]}, {"t": "Pan seared steak", "y": "Dinner", "s": "1 steak", "m": "About 10 minutes, plus preheat", "o": "Cast iron or carbon steel pan, high heat", "b": "10 min", "i": "Steak, butter, garlic, thyme", "c": 600, "g": [["Ingredients", [["1", "steak, 1.5 to 2 cm thick", "#a8322c"], ["Generous", "salt", "#e9e4dc"], ["1 tbsp", "rice bran or canola oil", "#e6c84a"], ["20 g", "butter", "#f6d876"], ["1 clove", "garlic, crushed", "#efe0bb"], ["A few sprigs", "thyme", "#6d8a45"]]]], "st": [["Method", "Dry", "Pat bone dry and salt generously. 1.5 cm goes in straight from the fridge. 2 cm comes out 20 minutes before.", "", [["", "salt", "#e9e4dc"]]], ["Method", "Heat", "Empty pan on high until a drop of water skitters and vanishes.", "4 min", []], ["Method", "Sear", "Oil in. When it just starts to smoke, lay the steak away from you. Flip once at the time below.", "See times", [["1", "steak", "#a8322c"], ["1 tbsp", "oil", "#e6c84a"]]], ["Method", "Baste", "Butter, garlic and thyme, spoon over the steak. Last 30 sec for 1.5 cm, last minute for 2 cm.", "30 to 60 sec", [["20 g", "butter", "#f6d876"], ["1 clove", "garlic", "#efe0bb"], ["A few sprigs", "thyme", "#6d8a45"]]], ["Method", "Rest", "Then slice across the grain.", "3 to 5 min", []]], "inf": [["Time per side", [["Rare", "1.5 cm: 1.5 min", "2 cm: 2 to 2.5 min"], ["Medium rare", "1.5 cm: 2 min", "2 cm: 3 min"], ["Medium", "1.5 cm: 2.5 to 3 min", "2 cm: 4 min"], ["Medium well", "1.5 cm: 3.5 min", "2 cm: 5 min"]]], ["Internal temperature", [["Rare", "After resting: 52°C", "Pull at 50°C"], ["Medium rare", "After resting: 55 to 57°C", "Pull at 53°C"], ["Medium", "After resting: 60 to 63°C", "Pull at 58°C"], ["Medium well", "After resting: 66 to 68°C", "Pull at 64°C"], ["Well done", "After resting: 71°C or more", "Pull at 69°C"]]], ["Tips", [["Chef's secret", "For a 1.5 cm steak, cook it straight from the fridge. The cold centre buys time for a deep crust."], ["Fat cap", "On sirloin or porterhouse, press the fat into the pan for 60 to 90 seconds first."], ["Probe", "Go in from the side, not the top."], ["Prep ahead", "Salt up to 24 hours ahead, uncovered on a rack in the fridge."]]], ["Gluten check", [["Safe", "Plain steak, salt, butter and fresh herbs."], ["Labels", "Check rubs, marinades, gravy powder and bottled steak sauce."], ["Kitchen", "Pan, tongs and board that haven't touched crumbed or floured food since they were washed."]]]], "art": ["#a8322c", "#f6d876", "#efe0bb", "#6d8a45"]}, {"t": "Reverse sear porterhouse", "y": "Dinner", "s": "1 steak", "m": "45 minutes, or salt overnight", "o": "Oven 95°C (80°C fan-forced), then a smoking pan", "b": "45 min", "i": "Porterhouse, butter, garlic, thyme", "c": 2700, "g": [["Ingredients", [["1", "porterhouse, 1.5 to 2 cm thick", "#a8322c"], ["Generous", "coarse salt", "#e9e4dc"], ["For the pan", "beef tallow, ghee, rice bran or grapeseed oil", "#e9d9ad"], ["A knob", "butter", "#f6d876"], ["1 clove", "garlic, smashed", "#efe0bb"], ["A few sprigs", "thyme", "#6d8a45"], ["To finish", "pepper and flaky salt", "#2f2a28"]]]], "st": [["Prep", "", "Score the fat cap at 1 cm intervals, through the fat only.", "", []], ["Prep", "", "Salt both sides. Rack over a tray, uncovered in the fridge, 45 minutes minimum. Overnight is better. No pepper yet.", "", [["", "salt", "#e9e4dc"]]], ["Method", "Oven", "Straight from the fridge, on a wire rack, middle shelf. 95°C conventional, 80°C fan-forced. Goal: 43°C for medium rare", "20 to 28 min at 2 cm", []], ["Method", "Dry", "Pan on high until it starts to smoke. Pat the steak bone dry.", "3 to 4 min", []], ["Method", "Fat cap", "Hold on its edge with tongs until golden.", "30 to 45 sec", [["", "fat for the pan", "#e9d9ad"]]], ["Method", "Sear", "Lay flat, one flip, don't press. Butter, garlic and thyme in the last 20 seconds.", "45 to 60 sec a side", [["A knob", "butter", "#f6d876"], ["1 clove", "garlic", "#efe0bb"], ["A few sprigs", "thyme", "#6d8a45"]]], ["Method", "Rest", "Warm plate, no foil. Pepper and flaky salt. Slice across the grain.", "2 to 3 min", [["", "black pepper", "#2f2a28"], ["", "salt", "#e9e4dc"]]]], "inf": [["Oven time to 43°C", [["1.2 cm", "Check at 10 min", "12 to 16 min"], ["1.5 cm", "Check at 13 min", "16 to 20 min"], ["2 cm", "Check at 17 min", "20 to 28 min"]]], ["Internal temperature", [["Rare", "On the plate: 50 to 52°C", "Pull at 38 to 40°C"], ["Medium rare", "On the plate: 54 to 56°C", "Pull at 42 to 44°C"], ["Medium", "On the plate: 60 to 62°C", "Pull at 48 to 50°C"], ["Medium well", "On the plate: 65 to 66°C", "Pull at 54 to 55°C"]]], ["Tips", [["Chef's secret", "Pull it early. The sear adds about 12°C to a steak this thin."], ["Under 1.5 cm?", "Skip the oven and sear hard for 60 to 90 seconds a side."], ["Safety", "Whole steaks only. Not for mince or needle tenderised meat."]]], ["Gluten check", [["Safe", "Plain steak, salt, pepper, butter and fresh herbs."], ["Kitchen", "Clean rack, pan, tongs and board."]]]], "art": ["#a8322c", "#f6d876", "#efe0bb", "#6d8a45"]}, {"t": "Philly cheesesteak", "y": "Dinner", "s": "Serves 4", "m": "25 minutes, plus 40 minutes freezing", "o": "Cast iron or heavy frying pan", "b": "25 min + freeze", "i": "Scotch fillet, onions, provolone, GF rolls", "c": 1500, "g": [["Ingredients", [["700 g", "scotch fillet, hard sinew trimmed, fat left on", "#a8322c"], ["2", "large brown onions, thinly sliced", "#cf9a5c"], ["2 tbsp", "beef tallow or rice bran oil", "#e9d9ad"], ["1.5 tsp", "fine salt", "#e9e4dc"], ["1 tsp", "ground black pepper", "#2f2a28"], ["8 slices", "provolone", "#f3dc8c"], ["4 slices", "processed cheese", "#f2a02f"], ["4", "GF long rolls or par-baked GF baguettes", "#d0954c"], ["40 g", "unsalted butter, softened, from a fresh block", "#f6d876"], ["2 tbsp", "whole egg mayonnaise", "#f3e9c0"], ["4 tbsp", "water, for steaming the cheese", "#c9dfe8"]]]], "st": [["Method", "Freeze", "Wrap the steak and freeze until firm at the edges, not solid.", "40 min", [["700 g", "scotch fillet", "#a8322c"]]], ["Method", "Slice", "Across the grain, 1 to 2 mm. Season and refrigerate.", "", [["1.5 tsp", "salt", "#e9e4dc"], ["1 tsp", "black pepper", "#2f2a28"]]], ["Method", "Onions", "Half the fat, medium heat, pinch of salt. Cook until deep golden, then set aside.", "10 to 12 min", [["2", "onion", "#cf9a5c"], ["1 tbsp", "tallow or oil", "#e9d9ad"]]], ["Method", "Rolls", "Bake as the pack says, usually 200°C (180°C fan-forced). Split with a hinge and pull out a little crumb.", "6 to 8 min", [["4", "GF rolls", "#d0954c"]]], ["Method", "Toast", "Butter the cut faces and toast in the onion pan. Spread with mayo. Wipe out the pan.", "1 to 2 min", [["40 g", "butter", "#f6d876"], ["2 tbsp", "mayonnaise", "#f3e9c0"]]], ["Method", "Sear", "High heat, rest of the fat, half the beef in one layer. Leave it to brown, flip, chop. Stop while some pink shows.", "60 to 90 sec", [["Half", "scotch fillet", "#a8322c"], ["1 tbsp", "tallow or oil", "#e9d9ad"]]], ["Method", "Cheese", "Make 2 piles, fold in half the onions. 2 provolone and 1 processed slice on each. Splash 2 tbsp water beside the meat and cover.", "45 to 60 sec", [["4 slices", "provolone", "#f3dc8c"], ["2 slices", "processed cheese", "#f2a02f"], ["2 tbsp", "water", "#c9dfe8"]]], ["Method", "Flip", "Lay an open roll face down on each pile, slide a long egg flip under and turn over. Repeat with the second batch.", "Now", []]], "inf": [["Tips", [["Chef's secret", "Slice the beef thinner than feels right. Tissue-thin beef browns more and stays tender."], ["Shortcut", "Plain shabu shabu beef skips the freezing and slicing."], ["Cheese", "Processed cheese melts creamy and stops the provolone going oily."], ["Prep ahead", "Slice the beef up to 24 hours ahead. Cook the onions up to 2 days ahead."]]], ["Gluten check", [["Labels", "Rolls, both cheeses and mayo."], ["Avoid", "Lea & Perrins Worcestershire, which is made with malt vinegar. Beerenberg's is gluten free."], ["Kitchen", "No shared toaster or sandwich press. Butter from a fresh block. Clean board, bread knife, pan and egg flips."]]]], "art": ["#a8322c", "#cf9a5c", "#f3dc8c", "#f2a02f", "#d0954c", "#f6d876", "#f3e9c0"]}, {"t": "Spaghetti carbonara", "y": "Dinner", "s": "Serves 4", "m": "25 minutes", "o": "Stovetop", "b": "25 min", "i": "GF spaghetti, pancetta, egg yolks, pecorino", "c": 1500, "g": [["Ingredients", [["400 g", "GF spaghetti", "#ecca74"], ["200 g", "guanciale or flat pancetta, in 1 cm batons", "#d9766c"], ["5", "egg yolks", "#f7ad22"], ["1", "whole egg", "#f9c948"], ["80 g", "Pecorino Romano, finely grated, plus extra", "#f1e4b4"], ["2 tsp", "black peppercorns, coarsely cracked", "#2f2a28"], ["1 tbsp", "salt, for the pasta water", "#c9dfe8"]]]], "st": [["Method", "Pork", "Cold wide pan, medium to low heat, until golden and crisp. Half the pepper in for the last 30 seconds. Heat off.", "10 min", [["200 g", "pancetta", "#d9766c"], ["1 tsp", "black pepper", "#2f2a28"]]], ["Method", "Egg paste", "Whisk yolks, egg, pecorino and the rest of the pepper. Whisk in 1 tbsp of warm pork fat.", "", [["5", "egg yolks", "#f7ad22"], ["1", "egg", "#f9c948"], ["80 g", "pecorino", "#f1e4b4"], ["1 tsp", "black pepper", "#2f2a28"]]], ["Method", "Pasta", "2.5 L salted water. Drain 1 to 2 minutes before the packet time. Save 250 ml of the water first.", "About 10 min", [["400 g", "GF spaghetti", "#ecca74"], ["1 tbsp", "salt", "#e9e4dc"]]], ["Method", "Toss", "Pasta into the pork pan off the heat with a splash of pasta water. Leave until the pan stops sizzling.", "1 min", []], ["Method", "Emulsify", "Whisk 2 tbsp hot pasta water into the egg paste, pour over and toss hard. Add water 1 tbsp at a time until glossy.", "", []], ["Method", "Serve", "Warm plates, extra pecorino and pepper.", "Now", [["Extra", "pecorino", "#f1e4b4"]]]], "inf": [["Tips", [["Chef's secret", "Whisk hot pasta water into the egg paste before it touches the pasta, so it thickens and doesn't scramble."], ["Too runny?", "Lowest heat for a few seconds at a time, tossing. Stop the moment it thickens."], ["Nervous?", "Do the final toss in a heatproof bowl over the simmering pasta pot."], ["Prep ahead", "Pork, cheese and egg paste up to 4 hours ahead in the fridge. Bring the paste back to room temp."]]], ["Gluten check", [["Pasta", "Must say gluten free. Nothing marked may contain."], ["Pancetta", "Cures vary, so check the label."], ["Cheese", "Grate it from the block."], ["Kitchen", "Fresh water, clean pot, colander and tongs."]]]], "art": ["#ecca74", "#d9766c", "#f7ad22", "#f9c948", "#f1e4b4"]}, {"t": "Maple, honey and macadamia ham", "y": "Christmas", "s": "", "m": "60 to 90 minutes in the oven", "o": "Oven 180°C (160°C fan-forced)", "b": "60 to 90 min", "i": "Leg ham, maple syrup, oranges, macadamias", "c": 3600, "g": [["Ingredients", [["1", "cooked leg ham, on the bone", "#e0858a"], ["1/2 cup", "pure maple syrup", "#9c4c1c"], ["1/4 cup", "honey", "#e8a317"], ["1/2 cup", "brown sugar", "#a8693a"], ["3 tbsp", "Dijon mustard", "#dfa21f"], ["2", "oranges, juiced", "#f59a23"], ["About 30", "whole cloves", "#4a2b1c"], ["150 g", "plain macadamias, roughly chopped", "#e5cc98"]]]], "st": [["Prep", "", "Take the ham out of the fridge 1 hour before cooking.", "", [["1", "ham", "#e0858a"]]], ["Prep", "", "Heat the oven to 180°C (160°C fan-forced), shelf at the bottom.", "", []], ["Prep", "", "Peel off the skin, leave the white fat. Score the fat in diamonds without cutting the meat.", "", []], ["Prep", "", "Lined baking dish, 1 cup of water. Wrap the shank in foil. Push a clove in where the cuts cross.", "", [["About 30", "cloves", "#4a2b1c"]]], ["Method", "Glaze", "Simmer maple, honey, sugar, Dijon and orange juice until it coats a spoon.", "8 to 10 min", [["1/2 cup", "maple syrup", "#9c4c1c"], ["1/4 cup", "honey", "#e8a317"], ["1/2 cup", "brown sugar", "#a8693a"], ["3 tbsp", "mustard", "#dfa21f"], ["2", "orange", "#f59a23"]]], ["Method", "Cool", "So it thickens. Set a few spoons aside for the nuts.", "5 to 10 min", []], ["Method", "Bake", "Brush with glaze and put in the oven. Brush again as you go. Foil over any dark patches.", "Every 15 min", []], ["Method", "Nuts", "Pull out every clove. Mix the macadamias with the saved glaze and press on top. Stop brushing.", "Last 20 min", [["150 g", "macadamias", "#e5cc98"]]], ["Method", "Rest", "Take out when the nuts are golden, then carve.", "30 min", []]], "inf": [["Total oven time, nuts included", [["4 kg", "Nuts on at 40 min", "60 min"], ["5 to 6 kg", "Nuts on at 55 min", "75 min"], ["7 to 8 kg", "Nuts on at 70 min", "90 min"]]], ["Tips", [["Nuts", "Check from 15 minutes. They burn quickly."], ["Little ones", "Plain slices without nuts for toddlers. No honey for babies under 12 months: use an extra 1/4 cup maple instead."], ["Leftovers", "Back in the fridge within 2 hours. Sliced ham keeps for 3 days."], ["Amounts", "The video gave no amounts except the 2 oranges. The rest are estimates."]]], ["Gluten check", [["Labels", "Ham and Dijon mustard labelled gluten free."], ["Nuts", "Plain macadamias from a sealed packet."]]]], "art": ["#e0858a", "#9c4c1c", "#e8a317", "#a8693a", "#dfa21f", "#f59a23", "#4a2b1c"]}, {"t": "Honey carrots and steamed broccolini", "y": "Side", "s": "", "m": "25 to 30 minutes", "o": "Oven 200°C fan-forced (220°C conventional) and stovetop", "b": "25 to 30 min", "i": "Carrots, broccolini, honey, lemon", "c": 1500, "g": [["Ingredients", [["As needed", "carrots, in 1 cm chunks", "#ee7d22"], ["To coat", "oil, salt and pepper", "#e6c84a"], ["To taste", "honey", "#e8a317"], ["A knob", "butter", "#f6d876"], ["A squeeze", "lemon, plus the zest", "#f5d72f"], ["As needed", "broccolini", "#3f7d3a"], ["To finish", "flaky salt, olive oil or butter", "#f6d876"]]]], "st": [["Method", "Roast", "Toss carrots in oil, salt and pepper. Single layer with space, toss once halfway.", "20 to 25 min", [["", "carrot", "#ee7d22"], ["", "oil", "#e6c84a"], ["", "salt", "#e9e4dc"], ["", "black pepper", "#2f2a28"]]], ["Method", "Honey", "Toss the carrots in honey, butter and lemon.", "Last 5 min", [["", "honey", "#e8a317"], ["A knob", "butter", "#f6d876"], ["A squeeze", "lemon", "#f5d72f"]]], ["Method", "Steam", "Broccolini goes on when the honey goes in. Full boil first, then lid on. Thick stems take 4 to 5 min.", "3 to 4 min", [["", "broccolini", "#3f7d3a"]]], ["Method", "Dress", "Broccolini out straight away, with oil or butter, flaky salt and lemon zest.", "Now", [["", "oil", "#e6c84a"], ["", "salt", "#e9e4dc"], ["Zest of", "lemon", "#f5d72f"]]]], "inf": [["Other carrot sizes", [["2 cm chunks", "Honey for the last 10 min", "25 to 30 min"], ["20 cm, whole", "Honey for the last 10 min", "35 to 40 min"]]], ["Tips", [["Chef's secret", "Honey goes in late, or it burns before the carrots are tender."], ["Crowding", "Use two trays if you need to. Crowded carrots steam."], ["Little ones", "No honey for babies under 12 months."]]], ["Gluten check", [["Labels", "Check any pre-mixed seasoning."], ["Kitchen", "Fresh baking paper if the tray has had crumbed food on it."]]]], "art": ["#ee7d22", "#e8a317", "#f6d876", "#f5d72f", "#3f7d3a"]}, {"t": "Sweet and sour sauce", "y": "Sauce", "s": "Serves 4 (about 400 ml)", "m": "10 minutes", "o": "Stovetop", "b": "10 min", "i": "Pineapple juice, tomato paste, rice vinegar", "c": 600, "g": [["Ingredients", [["1 tbsp", "rice bran or canola oil", "#e6c84a"], ["2 cloves", "garlic, finely grated", "#efe0bb"], ["10 g", "fresh ginger, finely grated", "#dcb56a"], ["40 g", "tomato paste", "#b92b1c"], ["250 ml", "pineapple juice, unsweetened", "#f5c731"], ["60 ml", "plain rice vinegar, for the base", "#efe3ab"], ["60 g", "brown sugar", "#a8693a"], ["1 tbsp", "GF tamari", "#3b1d14"], ["1/4 tsp", "sea salt", "#e9e4dc"], ["1 tbsp", "GF maize cornflour (not wheaten)", "#f4ecd8"], ["2 tbsp", "cold water", "#c9dfe8"], ["20 ml", "plain rice vinegar, to finish", "#efe3ab"]]]], "st": [["Method", "Aromatics", "Medium heat. Oil, garlic and ginger until fragrant, not coloured.", "30 sec", [["1 tbsp", "oil", "#e6c84a"], ["2 cloves", "garlic", "#efe0bb"], ["10 g", "ginger", "#dcb56a"]]], ["Method", "Tomato", "Add the paste and stir until brick red.", "1 to 2 min", [["40 g", "tomato paste", "#b92b1c"]]], ["Method", "Simmer", "Whisk in juice, 60 ml vinegar, sugar, tamari and salt.", "4 min", [["250 ml", "pineapple juice", "#f5c731"], ["60 ml", "rice vinegar", "#efe3ab"], ["60 g", "brown sugar", "#a8693a"], ["1 tbsp", "GF tamari", "#3b1d14"], ["1/4 tsp", "salt", "#e9e4dc"]]], ["Method", "Thicken", "Mix cornflour and water. Off the heat, whisk it in, then boil until glossy.", "1 min", [["1 tbsp", "maize cornflour", "#f4ecd8"], ["2 tbsp", "water", "#c9dfe8"]]], ["Method", "Finish", "Off the heat, stir in the last 20 ml of vinegar. Taste and adjust.", "Now", [["20 ml", "rice vinegar", "#efe3ab"]]]], "inf": [["Tips", [["Chef's secret", "Split the vinegar. The last splash off the heat brings back the bright tang."], ["Keeps", "5 days in the fridge in a clean, sealed jar."], ["Freezing", "Freeze before adding the cornflour, up to 3 months, then thicken on the day."]]], ["Gluten check", [["Cornflour", "Many Australian cornflours are wheaten. Buy 100% maize, labelled gluten free."], ["Tamari", "Labelled gluten free. Never regular soy sauce."], ["Vinegar", "Plain rice vinegar, never malt."], ["Kitchen", "Clean pan and silicone spatula, not a shared wooden spoon."]]]], "art": ["#efe0bb", "#dcb56a", "#b92b1c", "#f5c731", "#a8693a", "#3b1d14"]}, {"t": "Sweet and sour glaze", "y": "Sauce", "s": "About 200 ml, enough for 1 kg of meat", "m": "15 to 20 minutes", "o": "Stovetop, then oven 200°C fan-forced (220°C conventional) or grill", "b": "15 to 20 min", "i": "Pineapple juice, honey, tomato paste, tamari", "c": 900, "g": [["Ingredients", [["1 tsp", "rice bran or canola oil", "#e6c84a"], ["2 cloves", "garlic, finely grated", "#efe0bb"], ["10 g", "fresh ginger, finely grated", "#dcb56a"], ["40 g", "tomato paste", "#b92b1c"], ["250 ml", "pineapple juice, unsweetened", "#f5c731"], ["60 ml", "plain rice vinegar, for the base", "#efe3ab"], ["50 g", "brown sugar", "#a8693a"], ["2 tbsp", "honey", "#e8a317"], ["1 tbsp", "GF tamari", "#3b1d14"], ["1/4 tsp", "sea salt", "#e9e4dc"], ["10 ml", "plain rice vinegar, to finish", "#efe3ab"]]]], "st": [["Method", "Aromatics", "Medium heat. Oil, garlic and ginger until fragrant.", "30 sec", [["1 tsp", "oil", "#e6c84a"], ["2 cloves", "garlic", "#efe0bb"], ["10 g", "ginger", "#dcb56a"]]], ["Method", "Tomato", "Add the paste and stir until brick red.", "1 to 2 min", [["40 g", "tomato paste", "#b92b1c"]]], ["Method", "Reduce", "Add juice, 60 ml vinegar, sugar, honey, tamari and salt. Simmer briskly until reduced by half.", "10 to 12 min", [["250 ml", "pineapple juice", "#f5c731"], ["60 ml", "rice vinegar", "#efe3ab"], ["50 g", "brown sugar", "#a8693a"], ["2 tbsp", "honey", "#e8a317"], ["1 tbsp", "GF tamari", "#3b1d14"], ["1/4 tsp", "salt", "#e9e4dc"]]], ["Method", "Strain", "Through a clean fine sieve, so no bits burn.", "", []], ["Method", "Finish", "Off the heat, stir in the last 10 ml of vinegar. Too stiff? Add 1 tsp hot water.", "Now", [["10 ml", "rice vinegar", "#efe3ab"]]], ["Method", "Glaze", "Brush onto nearly cooked meat, 3 thin coats, one every 3 to 4 minutes.", "Last 10 to 15 min", []]], "inf": [["Tips", [["Chef's secret", "Several thin coats, not one thick one. A thick coat drips off and burns."], ["Serving", "Pour some into a separate bowl before brushing. Don't serve what's left in the glazing pot."], ["Keeps", "1 week in the fridge, 3 months in the freezer."], ["Little ones", "No honey for babies under 12 months."]]], ["Gluten check", [["Tamari", "Labelled gluten free. Never regular soy sauce."], ["Vinegar", "Plain rice vinegar, never malt."], ["Kitchen", "Clean silicone brush. Bristles hold old residue."]]]], "art": ["#efe0bb", "#dcb56a", "#b92b1c", "#f5c731", "#a8693a", "#e8a317", "#3b1d14"]}, {"t": "Macadamia and raspberry rocky road", "y": "Dessert", "s": "16 pieces", "m": "25 minutes, plus cooling and 45 minutes setting", "o": "Oven 160°C fan-forced, 20 cm square tin", "b": "25 min + setting", "i": "Dark chocolate, marshmallows, raspberries", "c": 1500, "g": [["Ingredients", [["300 g", "dark chocolate, 50 to 60% cocoa, finely chopped", "#3c1f16"], ["150 g", "milk chocolate, finely chopped", "#8a5433"], ["150 g", "marshmallows, large ones halved", "#f6cfd6"], ["130 g", "macadamias", "#e5cc98"], ["100 g", "GF shortbread biscuits, in 1.5 cm chunks", "#d8a45c"], ["35 g", "shredded coconut", "#f3ecdc"], ["15 g", "freeze-dried raspberries", "#c41f4b"], ["3/4 tsp", "sea salt flakes", "#e9e4dc"]]]], "st": [["Method", "Nuts", "Roast on a lined tray at 160°C fan-forced until deep golden.", "10 min", [["130 g", "macadamias", "#e5cc98"]]], ["Method", "Coconut", "Same tray, until lightly golden. Cool everything completely.", "3 min", [["35 g", "coconut", "#f3ecdc"]]], ["Method", "Melt", "Mix the chocolates and set one third aside. Melt the rest over barely simmering water.", "To 45°C", [["300 g", "dark chocolate", "#3c1f16"], ["150 g", "milk chocolate", "#8a5433"]]], ["Method", "Temper", "Off the heat, stir in the reserved chocolate a handful at a time. Remove any lumps.", "To 30 to 31°C", []], ["Method", "Fold", "Marshmallows, biscuits, nuts, coconut and two thirds of the raspberries.", "", [["150 g", "marshmallows", "#f6cfd6"], ["100 g", "GF shortbread", "#d8a45c"], ["130 g", "macadamias", "#e5cc98"], ["35 g", "coconut", "#f3ecdc"], ["10 g", "raspberries", "#c41f4b"]]], ["Method", "Set", "Into the lined tin, top with the last raspberries and salt, then chill.", "45 min", [["5 g", "raspberries", "#c41f4b"], ["3/4 tsp", "salt", "#e9e4dc"]]], ["Method", "Cut", "Rest at room temp for 10 minutes, then cut into 16 with a hot, dry serrated knife.", "10 min", []]], "inf": [["Tips", [["Chef's secret", "Stirring in the last third of chocolate off the heat gives gloss and snap, with no butter or cream."], ["Keeps", "1 week airtight somewhere cool. Biscuits soften after day 3."], ["Little ones", "Whole nuts and marshmallows are choking hazards for under 5s. Set some plain chocolate with coconut and crushed raspberry."]]], ["Gluten check", [["Labels", "Both chocolates, marshmallows, biscuits and raspberries must say gluten free. Avoid malt and may contain."], ["Nuts and coconut", "Sealed packets, never bulk bins."], ["Kitchen", "Clean board, knife and spatula, fresh baking paper."]]]], "art": ["#3c1f16", "#8a5433", "#f6cfd6", "#e5cc98", "#d8a45c", "#f3ecdc", "#c41f4b"]}, {"t": "Espresso martini", "y": "Drink", "s": "1 drink", "m": "5 minutes, plus 10 minutes freezing the glass", "o": "Shaker", "b": "5 min", "i": "Vodka, coffee liqueur, espresso", "c": 300, "g": [["Ingredients", [["45 ml", "plain vodka", "#cfe0e4"], ["30 ml", "coffee liqueur (Mr Black, or Kahlúa for sweeter)", "#2c1610"], ["30 ml", "fresh espresso", "#5b3421"], ["10 ml", "sugar syrup (5 ml with Kahlúa)", "#ecd8a6"], ["Tiny pinch", "fine salt", "#e9e4dc"], ["3", "coffee beans", "#3a2015"], ["Lots", "large, hard ice cubes", "#d5e6ec"]]]], "st": [["Method", "Freeze", "Martini or coupe glass in the freezer.", "10 min", []], ["Method", "Espresso", "Pull it and use it within a minute.", "", [["30 ml", "espresso", "#5b3421"]]], ["Method", "Mix", "Vodka, liqueur, syrup and salt in the shaker, then the espresso. Fill with ice and seal.", "", [["45 ml", "vodka", "#cfe0e4"], ["30 ml", "coffee liqueur", "#2c1610"], ["30 ml", "espresso", "#5b3421"], ["10 ml", "sugar syrup", "#ecd8a6"], ["Tiny pinch", "salt", "#e9e4dc"], ["", "ice", "#d5e6ec"]]], ["Method", "Shake", "As hard as you can, until the shaker is painfully cold.", "15 to 20 sec", []], ["Method", "Pour", "Double strain into the frozen glass. Let the foam set, then add the beans.", "30 sec", [["3", "coffee beans", "#3a2015"]]]], "inf": [["Tips", [["Chef's secret", "The salt. It softens the coffee's bitterness."], ["For a crowd", "Mix everything but the espresso up to a week ahead and refrigerate. Per drink, shake 85 ml of mix (80 ml with Kahlúa) with 30 ml fresh espresso, two at a time at most."], ["No machine?", "Moka pot or a strong pod. Plunger coffee is too weak."]]], ["Gluten check", [["Vodka", "Distilling removes gluten, even from wheat. Avoid flavoured ones unless labelled gluten free."], ["Liqueur", "Check the label. Mr Black says it is certified gluten free."], ["Coffee", "Pure coffee only. Some instant blends contain barley or rye."]]]], "art": ["#cfe0e4", "#2c1610", "#5b3421", "#ecd8a6", "#3a2015"]}],MEAT={"safety": "Australian food safety advice: whole cuts of beef and lamb at least 63°C plus a 3 minute rest. Mince, burgers, sausages, rolled roasts and all poultry 75°C. Rare and medium rare sit below that, so cook to 63°C or more for young children, anyone pregnant, older people and anyone unwell.", "thermometer": "Probe the thickest part, away from bone. Go in from the side on a steak. Times are a guide, the temperature decides.", "rows": [["Beef", "Steak", "1.5 cm", "Pan", "High, smoking hot", "Rare", "1.5 min a side", "50°C", "52°C", "3 min", "Straight from the fridge", "Recipe book, Pan Seared Steak"], ["Beef", "Steak", "1.5 cm", "Pan", "High, smoking hot", "Medium rare", "2 min a side", "53°C", "55 to 57°C", "3 min", "Straight from the fridge", "Recipe book, Pan Seared Steak"], ["Beef", "Steak", "1.5 cm", "Pan", "High, smoking hot", "Medium", "2.5 to 3 min a side", "58°C", "60 to 63°C", "3 min", "Straight from the fridge", "Recipe book, Pan Seared Steak"], ["Beef", "Steak", "1.5 cm", "Pan", "High, smoking hot", "Medium well", "3.5 min a side", "64°C", "66 to 68°C", "3 min", "Straight from the fridge", "Recipe book, Pan Seared Steak"], ["Beef", "Steak", "2 cm", "Pan", "High, smoking hot", "Rare", "2 to 2.5 min a side", "50°C", "52°C", "5 min", "Out of the fridge 20 minutes before", "Recipe book, Pan Seared Steak"], ["Beef", "Steak", "2 cm", "Pan", "High, smoking hot", "Medium rare", "3 min a side", "53°C", "55 to 57°C", "5 min", "Out of the fridge 20 minutes before", "Recipe book, Pan Seared Steak"], ["Beef", "Steak", "2 cm", "Pan", "High, smoking hot", "Medium", "4 min a side", "58°C", "60 to 63°C", "5 min", "Out of the fridge 20 minutes before", "Recipe book, Pan Seared Steak"], ["Beef", "Steak", "2 cm", "Pan", "High, smoking hot", "Medium well", "5 min a side", "64°C", "66 to 68°C", "5 min", "Out of the fridge 20 minutes before", "Recipe book, Pan Seared Steak"], ["Beef", "Porterhouse, reverse sear", "2 cm", "Oven, then pan", "95°C (80°C fan-forced)", "Medium rare", "20 to 28 min, then 45 to 60 sec a side", "42 to 44°C", "54 to 56°C", "2 to 3 min", "Take off at is when it leaves the oven", "Recipe book, Reverse Sear Porterhouse"], ["Beef", "Porterhouse, reverse sear", "2 cm", "Oven, then pan", "95°C (80°C fan-forced)", "Medium", "A little longer, then 45 to 60 sec a side", "48 to 50°C", "60 to 62°C", "2 to 3 min", "Take off at is when it leaves the oven", "Recipe book, Reverse Sear Porterhouse"], ["Beef", "Roast: scotch fillet, rump, sirloin, eye fillet", "Per 500 g", "Oven", "200°C (180°C fan-forced)", "Rare", "15 to 20 min per 500 g", "Just before", "60°C", "10 min or more", "", "Australian Beef and Women's Weekly Food"], ["Beef", "Roast: scotch fillet, rump, sirloin, eye fillet", "Per 500 g", "Oven", "200°C (180°C fan-forced)", "Medium", "20 to 25 min per 500 g", "Just before", "65 to 70°C", "10 min or more", "", "Australian Beef and Women's Weekly Food"], ["Beef", "Roast: scotch fillet, rump, sirloin, eye fillet", "Per 500 g", "Oven", "200°C (180°C fan-forced)", "Well done", "25 to 30 min per 500 g", "Just before", "75°C", "10 min or more", "", "Australian Beef and Women's Weekly Food"], ["Beef", "Roast: topside, blade, round", "Per 500 g", "Oven", "160°C (140°C fan-forced)", "Rare", "20 to 25 min per 500 g", "Just before", "60°C", "10 min or more", "", "Women's Weekly Food"], ["Beef", "Roast: topside, blade, round", "Per 500 g", "Oven", "160°C (140°C fan-forced)", "Medium", "25 to 30 min per 500 g", "Just before", "65 to 70°C", "10 min or more", "", "Women's Weekly Food"], ["Beef", "Roast: topside, blade, round", "Per 500 g", "Oven", "160°C (140°C fan-forced)", "Well done", "30 to 35 min per 500 g", "Just before", "75°C", "10 min or more", "", "Women's Weekly Food"], ["Beef", "Brisket, smoked", "3 kg", "Ninja Woodfire, Smoker", "120°C", "Tender", "7 to 9 hours", "93 to 96°C", "", "1 to 2 hours", "Wrap in foil at 74°C", "Recipe book, Smoked Brisket"], ["Beef", "Burgers, rissoles and mince", "Any", "Pan or BBQ", "Medium to high", "Cooked through", "Until the centre reaches 75°C", "75°C", "75°C", "None needed", "Never serve pink", "Food Safety Information Council"], ["Lamb", "Leg or shoulder, easy carve", "Per 500 g", "Oven", "180°C (no fan)", "Rare", "19 min per 500 g", "Just before", "58°C", "10 min or more", "", "Australian Lamb"], ["Lamb", "Leg or shoulder, easy carve", "Per 500 g", "Oven", "180°C (no fan)", "Medium", "26 min per 500 g", "Just before", "65°C", "10 min or more", "", "Australian Lamb"], ["Lamb", "Leg or shoulder, easy carve", "Per 500 g", "Oven", "180°C (no fan)", "Well done", "30 min per 500 g", "Just before", "70°C", "10 min or more", "If it is rolled, cook to 75°C", "Australian Lamb"], ["Lamb", "Butterflied leg", "Per 500 g", "Oven", "180°C (no fan)", "Rare", "12 min per 500 g", "Just before", "58°C", "10 min or more", "", "Australian Lamb"], ["Lamb", "Butterflied leg", "Per 500 g", "Oven", "180°C (no fan)", "Medium", "15 min per 500 g", "Just before", "65°C", "10 min or more", "", "Australian Lamb"], ["Lamb", "Butterflied leg", "Per 500 g", "Oven", "180°C (no fan)", "Well done", "18 min per 500 g", "Just before", "70°C", "10 min or more", "", "Australian Lamb"], ["Lamb", "Rack", "Per 500 g", "Oven", "200°C (no fan)", "Rare", "24 min per 500 g", "Just before", "58°C", "10 min", "", "Australian Lamb"], ["Lamb", "Rack", "Per 500 g", "Oven", "200°C (no fan)", "Medium", "33 min per 500 g", "Just before", "65°C", "10 min", "", "Australian Lamb"], ["Lamb", "Rack", "Per 500 g", "Oven", "200°C (no fan)", "Well done", "43 min per 500 g", "Just before", "70°C", "10 min", "", "Australian Lamb"], ["Lamb", "Rump, backstrap or mini roast", "Per 500 g", "Oven", "220°C (no fan)", "Rare", "22 min per 500 g", "Just before", "58°C", "10 min", "", "Australian Lamb"], ["Lamb", "Rump, backstrap or mini roast", "Per 500 g", "Oven", "220°C (no fan)", "Medium", "28 min per 500 g", "Just before", "65°C", "10 min", "", "Australian Lamb"], ["Lamb", "Rump, backstrap or mini roast", "Per 500 g", "Oven", "220°C (no fan)", "Well done", "32 min per 500 g", "Just before", "70°C", "10 min", "", "Australian Lamb"], ["Pork", "Steak or chop", "2 cm", "Pan or BBQ", "Preheated, medium to high", "Just cooked", "6 min, flip, 2 min", "63°C or more", "63°C or more", "At least 3 min", "Food Safety Information Council says 70°C", "Australian Pork, NSW Food Authority"], ["Pork", "Rolled loin roast", "Per kg", "Oven", "240°C, then 180°C", "Cooked through", "40 min at 240°C, then 30 to 35 min per kg", "75°C", "75°C or more", "10 min", "", "BBQs.com.au meat temperature chart"], ["Pork", "Ribs, smoked", "1 kg racks", "Ninja Woodfire, Smoker", "120°C", "Tender", "2 hours, wrap 2 hours, sauce 20 to 40 min", "90 to 95°C", "", "20 min", "", "Recipe book, Smoked Pork Ribs"], ["Chicken", "Breast schnitzel", "1 cm", "Shallow fry", "170 to 180°C oil", "Cooked through", "2 to 3 min a side", "75°C", "75°C", "None needed", "GF crumb and fresh oil", "Recipe book, Chicken Schnitzel"], ["Chicken", "Breast schnitzel", "1.5 cm", "Shallow fry", "165°C oil", "Cooked through", "3 to 4 min a side", "75°C", "75°C", "None needed", "GF crumb and fresh oil", "Recipe book, Chicken Schnitzel"], ["Chicken", "Thigh fillet, crumbed", "1 cm", "Shallow fry", "170°C oil", "Cooked through", "3 to 4 min a side", "75°C", "80 to 85°C is juicier", "3 min", "GF crumb and fresh oil", "Recipe book, Chicken Schnitzel"], ["Chicken", "Thigh pieces, crumbed", "2 to 3 cm", "Shallow fry", "170 to 175°C oil", "Cooked through", "2 to 3 min a side", "75°C", "75 to 80°C", "None needed", "GF crumb and fresh oil", "Recipe book, Chicken Schnitzel"], ["Chicken", "Whole roast chicken", "Per 500 g", "Oven", "190°C (170°C fan-forced)", "Cooked through", "20 to 25 min per 500 g", "75°C", "75°C or more", "10 min", "Ingham's says 82°C. Probe the thickest part of the thigh", "Woolworths and Ingham's"], ["Sausages", "Thick sausages", "75 g each", "BBQ, direct heat", "200 to 230°C", "Cooked through", "10 to 14 min", "75°C", "75°C", "None needed", "Buy ones labelled gluten free", "Weber and Food Safety Information Council"]]};
const $=i=>document.getElementById(i),E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const Y=['All',...new Set(R.map(r=>r.y))],T=[['Any time',0,1e9],['Under 30 min',0,1799],['30 to 60 min',1800,3600],['Slow',3601,1e9]];
let ty='All',tm=0,cur=null,at=0,ts=[],lock=null,sy=0;const done=new Set;
// artwork: one soft layer per main ingredient, first ingredient thickest
function art(r){let s=0;for(const c of r.t)s=(s*31+c.charCodeAt())>>>0;const rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
 const a=r.art,w=a.map((_,i)=>i?1.15-.09*i+rnd()*.55:2.1),sum=w.reduce((x,y)=>x+y);let y=0,o=`<rect width="600" height="300" fill="${a[0]}"/>`;
 a.forEach((c,i)=>{if(i){const j=()=>y+(rnd()-.5)*46;const e=j();o+=`<path fill="${c}" d="M0 ${j()|0}C90 ${j()|0} 130 ${j()|0} 210 ${e|0}S350 ${j()|0} 420 ${j()|0}S560 ${j()|0} 600 ${j()|0}V300H0Z"/>`}y+=w[i]/sum*300});
 return`<svg class="art" viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true">${o}</svg>`}
const pic=r=>$('pt').checked?'<span class="ph">Photo here</span>':art(r);
const card=r=>`<button class="c" data-i="${R.indexOf(r)}"><span class="a">${pic(r)}</span><span class="n">${E(r.t)}</span><span class="big">${r.b}</span><p>${E(r.i)}</p></button>`;
function list(){
 $('fy').innerHTML=Y.map(y=>`<button data-y="${y}" aria-pressed="${y==ty}">${y}</button>`).join('');
 $('ft').innerHTML=T.map((t,i)=>`<button data-tm="${i}" aria-pressed="${i==tm}">${t[0]}</button>`).join('');
 const s=$('q').value.trim().toLowerCase(),v=R.filter(r=>(ty=='All'||r.y==ty)&&r.c>=T[tm][1]&&r.c<=T[tm][2]&&(!s||JSON.stringify([r.t,r.y,r.i,r.g]).toLowerCase().includes(s)));
 const m=[],n=[];Y.slice(1).forEach(y=>{const z=v.filter(r=>r.y==y).sort((a,b)=>y=='Dinner'?a.c-b.c:0);if(z.length)(z.length==1?n:m).push(`<section class="sec"><h2>${y}</h2><div class="g ${z.length==2?'g2':'g3'}">${z.map(card).join('')}</div></section>`)});
 $('list').innerHTML=v.length?m.join('')+(n.length?`<div class="solo">${n.join('')}</div>`:''):'<p id="none">Nothing matches that. Try another word, or set the filters back to All and Any time.</p>';
}
const secs=t=>{if(/^(Last|Flip|At|To) /.test(t))return 0;const m=t.match(/([\d.]+)(?: to [\d.]+)? (sec|min|hour)/);return m?m[1]*{sec:1,min:60,hour:3600}[m[2]]:0};
const chips=u=>u.length?`<div class="ch">${u.map(c=>`<span><i style="--k:${c[2]}"></i>${c[0]?`<b>${E(c[0])}</b> `:''}${E(c[1])}</span>`).join('')}</div>`:'';
const ck=(id,l,c)=>`<input class="k" type="checkbox" data-c="${id}" ${done.has(id)?'checked':''} aria-label="${E(l)}" ${c?`style="--k:${c}"`:''}>`;
function rec(){const r=R[cur];let n=0;
 const st=h=>{const z=r.st.map((s,i)=>[s,i]).filter(a=>a[0][0]==h);return z.length?`<section><h3>${h}</h3>${z.map(([s,i])=>`<div class="s ${s[1]?'':'no'}">${ck(cur+'s'+i,'Done: '+(s[1]||s[2]))}${s[1]?`<h4>${E(s[1])}</h4>`:''}<div class="bd"><p class="tx">${E(s[2])}</p>${chips(s[4])}</div>${s[3]?`<div class="t"><span class="big">${E(s[3])}</span>${secs(s[3])?`<button class="ul" data-t="${i}">Start timer</button>`:''}</div>`:''}</div>`).join('')}</section>`:''};
 $('rec').innerHTML=`<button class="ul" id="back" style="margin-top:14px">All recipes</button><div id="hd"><div><h2>${E(r.t)}</h2><div class="meta"><div><b>${E(r.m)}</b></div>${r.s?`<div>${E(r.s)}</div>`:''}<div>${E(r.o)}</div></div><button class="go" id="go">Start cooking</button></div><div class="a">${pic(r)}</div></div>
 <div id="cols"><div id="in">${r.g.map(([h,q])=>`<section><h3>${E(h)}</h3>${q.map(z=>{const id=cur+'g'+n++;return`<label class="i">${ck(id,z[0]+' '+z[1],z[2])}<b>${E(z[0])}</b><span>${E(z[1])}</span></label>`}).join('')}</section>`).join('')}</div><div>${st('Prep')}${st('Method')}${r.inf.map(([h,q])=>`<section><h3>${E(h)}</h3>${q.map(z=>`<div class="kv"><b>${E(z[0])}</b><span>${E(z[1])}</span>${z[2]?`<i>${E(z[2])}</i>`:''}</div>`).join('')}</section>`).join('')}</div></div>`;
}
function cook(){const r=R[cur],s=r.st[at],L=r.st.length;
 $('cook').innerHTML=`<div id="nav"><div>${r.st.map((z,i)=>`<button data-go="${i}" class="${done.has(cur+'s'+i)?'d':''}" ${i==at?'aria-current="step"':''}>${E(z[1]||'Prep '+(i+1))}</button>`).join('')}</div><button id="x">Close</button></div>
 <div id="now" class="${s[4].length?'two':''}"><h2>${E(s[1]||'Prep '+(at+1))}</h2><p>${E(s[2])}</p>${chips(s[4])}${s[3]?`<div class="tr"><span class="big">${E(s[3])}</span>${secs(s[3])?`<button class="go" data-t="${at}">Start timer</button>`:''}</div>`:''}</div>
 <div id="bf"><button id="bk" ${at?'':'disabled style="opacity:.4"'}>Back</button><button id="nx">${at<L-1?'Next: '+E(r.st[at+1][1]||'Prep '+(at+2)):'Finished'}</button></div>`;
 const c=$('cook').querySelector('[aria-current]');c.parentNode.scrollLeft=c.offsetLeft-90}
const mt=[...new Set(MEAT.rows.map(r=>r[0]))];let mk=mt[0];
$('mm').innerHTML=mt.map(m=>`<button class="mb" data-m="${m}">${m}</button>`).join('');
function meat(){const g=new Map;MEAT.rows.filter(r=>r[0]==mk).forEach(r=>{const k=r[1]+'|'+r[2]+'|'+r[4];g.set(k,[...(g.get(k)||[]),r])});
 $('meat').innerHTML=`<button class="ul" id="mback" style="margin-top:14px">All recipes</button><h2>Meat temps and times</h2><div class="tabs">${mt.map(m=>`<button class="mb" data-m="${m}" aria-pressed="${m==mk}">${m}</button>`).join('')}</div><p class="sf"><b>Safety.</b> ${E(MEAT.safety)}</p><p class="sf">${E(MEAT.thermometer)}</p>`+[...g.values()].map(v=>{const r=v[0],n=[...new Set(v.map(x=>x[10]).filter(Boolean))].join('. ');return`<section class="cut"><div><h3>${E(r[1])}</h3><p class="d">${[r[2],r[3],r[4]].filter(Boolean).map(E).join('<br>')}<br>Rest: ${E(r[9])}${n?'<br>'+E(n):''}</p></div><div><div class="mr hd"><span>How done</span><span>Time</span><span>Take off at</span><span>After resting</span></div>${v.map(x=>{const lo=r[0]!='Chicken'&&parseFloat(x[8])<63;return`<div class="mr"><b>${E(x[5])}${lo?'<span class="lo">Below 63°C</span>':''}</b><span>${E(x[6])}</span><span class="big">${/\d/.test(x[7])?E(x[7]):"Just under "+parseInt(x[8])+"°C"}</span><span>${E(x[8])}</span></div>`}).join('')}</div></section>`}).join('')}
function open_(o){$('cook').hidden=!o;document.body.classList.toggle('ck',o);document.body.style.overflow=o?'hidden':'';if(o){cook();$('nx').focus();navigator.wakeLock?.request('screen').then(l=>lock=l).catch(()=>{})}else{lock?.release();lock=null;rec()}}
function next(){done.add(cur+'s'+at);if(at<R[cur].st.length-1){at++;cook();$('nx').focus()}else open_(false)}
function tick(){$('timers').hidden=!ts.length;$('timers').innerHTML=ts.map((t,i)=>{const s=Math.max(0,Math.ceil((t.e-Date.now())/1000)),h=s/3600|0,p=n=>String(n).padStart(2,'0');return`<div><span>${E(t.n)}</span><strong>${s?(h?h+':':'')+p((s/60|0)%60)+':'+p(s%60):'Check it now'}</strong><button data-x="${i}">${s?'Stop':'Done'}</button></div>`}).join('')}
setInterval(()=>ts.length&&tick(),1000);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){const w=e.target.closest('.s');if(w&&e.target.tagName!='INPUT')w.querySelector('input').click();return}const d=b.dataset;
 if(d.m){mk=d.m;$('home').hidden=true;$('meat').hidden=false;meat();scrollTo(0,0)}else if(b.id=='mback'){$('meat').hidden=true;$('home').hidden=false;scrollTo(0,0)}
 else if(d.y){ty=d.y;list()}else if(d.tm){tm=+d.tm;list()}
 else if(d.i){sy=scrollY;cur=+d.i;at=0;$('home').hidden=true;$('rec').hidden=false;rec();scrollTo(0,0)}
 else if(b.id=='back'){cur=null;$('rec').hidden=true;$('home').hidden=false;scrollTo(0,sy)}
 else if(b.id=='go'){const f=R[cur].st.findIndex((_,i)=>!done.has(cur+'s'+i));at=Math.max(0,f);open_(true)}
 else if(b.id=='x')open_(false);else if(b.id=='nx')next();else if(b.id=='bk'&&at){at--;cook()}else if(d.go){at=+d.go;cook()}
 else if(d.t){const s=R[cur].st[d.t];ts.push({n:(s[1]||'Prep')+', '+R[cur].t.toLowerCase(),e:Date.now()+secs(s[3])*1000});tick()}
 else if(d.x){ts.splice(d.x,1);tick()}});
document.addEventListener('change',e=>{const c=e.target.dataset.c;if(c)done[e.target.checked?'add':'delete'](c);if(e.target.id=='pt'){list();cur!=null&&rec()}});
document.addEventListener('keydown',e=>{if($('cook').hidden)return;if(e.key=='Escape')open_(false);if(e.key=='ArrowRight')next();if(e.key=='ArrowLeft'&&at){at--;cook()}});
$('q').addEventListener('input',list);list();
}</script></body></html>
=====END FILE=====

=====FILE src/data/sheet-snapshot.json 21870325dc755856125fd7847e5c85191c4036f5f369be891ac279a5ec38f0ec=====
{
  "savedOn": "2026-12-29",
  "tabs": {
    "Recipe List": [
      ["Ollie's Recipe Book"],
      ["Every recipe is 100% gluten free. Click a recipe name to open its tab."],
      [],
      [
        "Recipe",
        "Type",
        "Serves",
        "Time",
        "Cooked on",
        "Added",
        "Original chat",
        "Short time",
        "Minutes",
        "Main ingredients",
        "Photo link",
        "Tab name"
      ],
      [
        "Smoked pork ribs",
        "Slow cook",
        "4",
        "5 to 5.5 hours, plus overnight rub",
        "Ninja Woodfire, Smoker 120°C",
        "29/12/2026",
        "Open chat",
        "5 to 5.5 hours",
        "300",
        "Pork ribs, mustard, butter, BBQ sauce",
        "",
        "Smoked Pork Ribs"
      ],
      [
        "Smoked brisket",
        "Slow cook",
        "Not recorded",
        "7 to 9 hours, plus 1 to 2 hours rest",
        "Ninja Woodfire, Smoker 120°C",
        "29/12/2026",
        "Open chat",
        "7 to 9 hours",
        "420",
        "Point end brisket, salt, pepper, garlic powder",
        "",
        "Smoked Brisket"
      ],
      [
        "Crumbed sweet and sour chicken",
        "Dinner",
        "3 to 4",
        "40 minutes",
        "Deep fry at 170°C, then a hot wok",
        "29/12/2026",
        "Open chat",
        "40 min",
        "40",
        "Chicken thigh, capsicum, onion, orange",
        "",
        "Sweet and Sour Chicken"
      ],
      [
        "Chicken schnitzel",
        "Dinner",
        "Not recorded",
        "About 30 minutes",
        "Frying pan, oil at 170 to 180°C",
        "29/12/2026",
        "Open chat",
        "30 min",
        "30",
        "Chicken breast or thigh, GF breadcrumbs, egg",
        "",
        "Chicken Schnitzel"
      ],
      [
        "Pan seared steak",
        "Dinner",
        "1 steak",
        "About 10 minutes, plus preheat",
        "Cast iron or carbon steel pan, high heat",
        "29/12/2026",
        "Open chat",
        "10 min",
        "10",
        "Steak, butter, garlic, thyme",
        "",
        "Pan Seared Steak"
      ],
      [
        "Reverse sear porterhouse",
        "Dinner",
        "1 steak",
        "45 minutes, or salt overnight",
        "Oven 95°C (80°C fan-forced), then a smoking pan",
        "29/12/2026",
        "Open chat",
        "45 min",
        "45",
        "Porterhouse, butter, garlic, thyme",
        "",
        "Reverse Sear Porterhouse"
      ],
      [
        "Philly cheesesteak",
        "Dinner",
        "4",
        "25 minutes, plus 40 minutes freezing",
        "Cast iron or heavy frying pan",
        "29/12/2026",
        "Open chat",
        "25 min + freeze",
        "25",
        "Scotch fillet, onions, provolone, GF rolls",
        "",
        "Philly Cheesesteak"
      ],
      [
        "Spaghetti carbonara",
        "Dinner",
        "4",
        "25 minutes",
        "Stovetop",
        "29/12/2026",
        "Open chat",
        "25 min",
        "25",
        "GF spaghetti, pancetta, egg yolks, pecorino",
        "",
        "Spaghetti Carbonara"
      ],
      [
        "Maple, honey and macadamia ham",
        "Christmas",
        "Depends on ham size",
        "60 to 90 minutes in the oven",
        "Oven 180°C (160°C fan-forced)",
        "29/12/2026",
        "Open chat",
        "60 to 90 min",
        "60",
        "Leg ham, maple syrup, oranges, macadamias",
        "",
        "Christmas Ham"
      ],
      [
        "Honey carrots and steamed broccolini",
        "Side",
        "Not recorded",
        "25 to 30 minutes",
        "Oven 200°C fan-forced (220°C conventional) and stovetop",
        "29/12/2026",
        "Open chat",
        "25 to 30 min",
        "25",
        "Carrots, broccolini, honey, lemon",
        "",
        "Carrots and Broccolini"
      ],
      [
        "Sweet and sour sauce",
        "Sauce",
        "4 (about 400 ml)",
        "10 minutes",
        "Stovetop",
        "29/12/2026",
        "Open chat",
        "10 min",
        "10",
        "Pineapple juice, tomato paste, rice vinegar",
        "",
        "Sweet and Sour Sauce"
      ],
      [
        "Sweet and sour glaze",
        "Sauce",
        "About 200 ml, enough for 1 kg of meat",
        "15 to 20 minutes",
        "Stovetop, then oven 200°C fan-forced (220°C conventional) or grill",
        "29/12/2026",
        "Open chat",
        "15 to 20 min",
        "15",
        "Pineapple juice, honey, tomato paste, tamari",
        "",
        "Sweet and Sour Glaze"
      ],
      [
        "Macadamia and raspberry rocky road",
        "Dessert",
        "16 pieces",
        "25 minutes, plus cooling and 45 minutes setting",
        "Oven 160°C fan-forced, 20 cm square tin",
        "29/12/2026",
        "Open chat",
        "25 min + setting",
        "25",
        "Dark chocolate, marshmallows, raspberries",
        "",
        "Rocky Road"
      ],
      [
        "Espresso martini",
        "Drink",
        "1",
        "5 minutes, plus 10 minutes freezing the glass",
        "Shaker",
        "29/12/2026",
        "Open chat",
        "5 min",
        "5",
        "Vodka, coffee liqueur, espresso",
        "",
        "Espresso Martini"
      ]
    ],
    "Meat Guide": [
      ["Meat guide"],
      [
        "Safety",
        "Australian food safety advice: whole cuts of beef and lamb at least 63°C plus a 3 minute rest. Mince, burgers, sausages, rolled roasts and all poultry 75°C. Rare and medium rare sit below that, so cook to 63°C or more for young children, anyone pregnant, older people and anyone unwell."
      ],
      [
        "Thermometer",
        "Probe the thickest part, away from bone. Go in from the side on a steak. Times are a guide, the temperature decides."
      ],
      [],
      [
        "Meat",
        "Cut",
        "Size",
        "How",
        "Heat",
        "Doneness",
        "Time",
        "Take off at",
        "After resting",
        "Rest",
        "Notes",
        "Source"
      ],
      [
        "Beef",
        "Steak",
        "1.5 cm",
        "Pan",
        "High, smoking hot",
        "Rare",
        "1.5 min a side",
        "50°C",
        "52°C",
        "3 min",
        "Straight from the fridge",
        "Recipe book, Pan Seared Steak"
      ],
      [
        "Beef",
        "Steak",
        "1.5 cm",
        "Pan",
        "High, smoking hot",
        "Medium rare",
        "2 min a side",
        "53°C",
        "55 to 57°C",
        "3 min",
        "Straight from the fridge",
        "Recipe book, Pan Seared Steak"
      ],
      [
        "Beef",
        "Steak",
        "1.5 cm",
        "Pan",
        "High, smoking hot",
        "Medium",
        "2.5 to 3 min a side",
        "58°C",
        "60 to 63°C",
        "3 min",
        "Straight from the fridge",
        "Recipe book, Pan Seared Steak"
      ],
      [
        "Beef",
        "Steak",
        "1.5 cm",
        "Pan",
        "High, smoking hot",
        "Medium well",
        "3.5 min a side",
        "64°C",
        "66 to 68°C",
        "3 min",
        "Straight from the fridge",
        "Recipe book, Pan Seared Steak"
      ],
      [
        "Beef",
        "Steak",
        "2 cm",
        "Pan",
        "High, smoking hot",
        "Rare",
        "2 to 2.5 min a side",
        "50°C",
        "52°C",
        "5 min",
        "Out of the fridge 20 minutes before",
        "Recipe book, Pan Seared Steak"
      ],
      [
        "Beef",
        "Steak",
        "2 cm",
        "Pan",
        "High, smoking hot",
        "Medium rare",
        "3 min a side",
        "53°C",
        "55 to 57°C",
        "5 min",
        "Out of the fridge 20 minutes before",
        "Recipe book, Pan Seared Steak"
      ],
      [
        "Beef",
        "Steak",
        "2 cm",
        "Pan",
        "High, smoking hot",
        "Medium",
        "4 min a side",
        "58°C",
        "60 to 63°C",
        "5 min",
        "Out of the fridge 20 minutes before",
        "Recipe book, Pan Seared Steak"
      ],
      [
        "Beef",
        "Steak",
        "2 cm",
        "Pan",
        "High, smoking hot",
        "Medium well",
        "5 min a side",
        "64°C",
        "66 to 68°C",
        "5 min",
        "Out of the fridge 20 minutes before",
        "Recipe book, Pan Seared Steak"
      ],
      [
        "Beef",
        "Porterhouse, reverse sear",
        "2 cm",
        "Oven, then pan",
        "95°C (80°C fan-forced)",
        "Medium rare",
        "20 to 28 min, then 45 to 60 sec a side",
        "42 to 44°C",
        "54 to 56°C",
        "2 to 3 min",
        "Take off at is when it leaves the oven",
        "Recipe book, Reverse Sear Porterhouse"
      ],
      [
        "Beef",
        "Porterhouse, reverse sear",
        "2 cm",
        "Oven, then pan",
        "95°C (80°C fan-forced)",
        "Medium",
        "A little longer, then 45 to 60 sec a side",
        "48 to 50°C",
        "60 to 62°C",
        "2 to 3 min",
        "Take off at is when it leaves the oven",
        "Recipe book, Reverse Sear Porterhouse"
      ],
      [
        "Beef",
        "Roast: scotch fillet, rump, sirloin, eye fillet",
        "Per 500 g",
        "Oven",
        "200°C (180°C fan-forced)",
        "Rare",
        "15 to 20 min per 500 g",
        "Just before",
        "60°C",
        "10 min or more",
        "",
        "Australian Beef and Women's Weekly Food"
      ],
      [
        "Beef",
        "Roast: scotch fillet, rump, sirloin, eye fillet",
        "Per 500 g",
        "Oven",
        "200°C (180°C fan-forced)",
        "Medium",
        "20 to 25 min per 500 g",
        "Just before",
        "65 to 70°C",
        "10 min or more",
        "",
        "Australian Beef and Women's Weekly Food"
      ],
      [
        "Beef",
        "Roast: scotch fillet, rump, sirloin, eye fillet",
        "Per 500 g",
        "Oven",
        "200°C (180°C fan-forced)",
        "Well done",
        "25 to 30 min per 500 g",
        "Just before",
        "75°C",
        "10 min or more",
        "",
        "Australian Beef and Women's Weekly Food"
      ],
      [
        "Beef",
        "Roast: topside, blade, round",
        "Per 500 g",
        "Oven",
        "160°C (140°C fan-forced)",
        "Rare",
        "20 to 25 min per 500 g",
        "Just before",
        "60°C",
        "10 min or more",
        "",
        "Women's Weekly Food"
      ],
      [
        "Beef",
        "Roast: topside, blade, round",
        "Per 500 g",
        "Oven",
        "160°C (140°C fan-forced)",
        "Medium",
        "25 to 30 min per 500 g",
        "Just before",
        "65 to 70°C",
        "10 min or more",
        "",
        "Women's Weekly Food"
      ],
      [
        "Beef",
        "Roast: topside, blade, round",
        "Per 500 g",
        "Oven",
        "160°C (140°C fan-forced)",
        "Well done",
        "30 to 35 min per 500 g",
        "Just before",
        "75°C",
        "10 min or more",
        "",
        "Women's Weekly Food"
      ],
      [
        "Beef",
        "Brisket, smoked",
        "3 kg",
        "Ninja Woodfire, Smoker",
        "120°C",
        "Tender",
        "7 to 9 hours",
        "93 to 96°C",
        "",
        "1 to 2 hours",
        "Wrap in foil at 74°C",
        "Recipe book, Smoked Brisket"
      ],
      [
        "Beef",
        "Burgers, rissoles and mince",
        "Any",
        "Pan or BBQ",
        "Medium to high",
        "Cooked through",
        "Until the centre reaches 75°C",
        "75°C",
        "75°C",
        "None needed",
        "Never serve pink",
        "Food Safety Information Council"
      ],
      [
        "Lamb",
        "Leg or shoulder, easy carve",
        "Per 500 g",
        "Oven",
        "180°C (no fan)",
        "Rare",
        "19 min per 500 g",
        "Just before",
        "58°C",
        "10 min or more",
        "",
        "Australian Lamb"
      ],
      [
        "Lamb",
        "Leg or shoulder, easy carve",
        "Per 500 g",
        "Oven",
        "180°C (no fan)",
        "Medium",
        "26 min per 500 g",
        "Just before",
        "65°C",
        "10 min or more",
        "",
        "Australian Lamb"
      ],
      [
        "Lamb",
        "Leg or shoulder, easy carve",
        "Per 500 g",
        "Oven",
        "180°C (no fan)",
        "Well done",
        "30 min per 500 g",
        "Just before",
        "70°C",
        "10 min or more",
        "If it is rolled, cook to 75°C",
        "Australian Lamb"
      ],
      [
        "Lamb",
        "Butterflied leg",
        "Per 500 g",
        "Oven",
        "180°C (no fan)",
        "Rare",
        "12 min per 500 g",
        "Just before",
        "58°C",
        "10 min or more",
        "",
        "Australian Lamb"
      ],
      [
        "Lamb",
        "Butterflied leg",
        "Per 500 g",
        "Oven",
        "180°C (no fan)",
        "Medium",
        "15 min per 500 g",
        "Just before",
        "65°C",
        "10 min or more",
        "",
        "Australian Lamb"
      ],
      [
        "Lamb",
        "Butterflied leg",
        "Per 500 g",
        "Oven",
        "180°C (no fan)",
        "Well done",
        "18 min per 500 g",
        "Just before",
        "70°C",
        "10 min or more",
        "",
        "Australian Lamb"
      ],
      [
        "Lamb",
        "Rack",
        "Per 500 g",
        "Oven",
        "200°C (no fan)",
        "Rare",
        "24 min per 500 g",
        "Just before",
        "58°C",
        "10 min",
        "",
        "Australian Lamb"
      ],
      [
        "Lamb",
        "Rack",
        "Per 500 g",
        "Oven",
        "200°C (no fan)",
        "Medium",
        "33 min per 500 g",
        "Just before",
        "65°C",
        "10 min",
        "",
        "Australian Lamb"
      ],
      [
        "Lamb",
        "Rack",
        "Per 500 g",
        "Oven",
        "200°C (no fan)",
        "Well done",
        "43 min per 500 g",
        "Just before",
        "70°C",
        "10 min",
        "",
        "Australian Lamb"
      ],
      [
        "Lamb",
        "Rump, backstrap or mini roast",
        "Per 500 g",
        "Oven",
        "220°C (no fan)",
        "Rare",
        "22 min per 500 g",
        "Just before",
        "58°C",
        "10 min",
        "",
        "Australian Lamb"
      ],
      [
        "Lamb",
        "Rump, backstrap or mini roast",
        "Per 500 g",
        "Oven",
        "220°C (no fan)",
        "Medium",
        "28 min per 500 g",
        "Just before",
        "65°C",
        "10 min",
        "",
        "Australian Lamb"
      ],
      [
        "Lamb",
        "Rump, backstrap or mini roast",
        "Per 500 g",
        "Oven",
        "220°C (no fan)",
        "Well done",
        "32 min per 500 g",
        "Just before",
        "70°C",
        "10 min",
        "",
        "Australian Lamb"
      ],
      [
        "Pork",
        "Steak or chop",
        "2 cm",
        "Pan or BBQ",
        "Preheated, medium to high",
        "Just cooked",
        "6 min, flip, 2 min",
        "63°C or more",
        "63°C or more",
        "At least 3 min",
        "Food Safety Information Council says 70°C",
        "Australian Pork, NSW Food Authority"
      ],
      [
        "Pork",
        "Rolled loin roast",
        "Per kg",
        "Oven",
        "240°C, then 180°C",
        "Cooked through",
        "40 min at 240°C, then 30 to 35 min per kg",
        "75°C",
        "75°C or more",
        "10 min",
        "",
        "BBQs.com.au meat temperature chart"
      ],
      [
        "Pork",
        "Ribs, smoked",
        "1 kg racks",
        "Ninja Woodfire, Smoker",
        "120°C",
        "Tender",
        "2 hours, wrap 2 hours, sauce 20 to 40 min",
        "90 to 95°C",
        "",
        "20 min",
        "",
        "Recipe book, Smoked Pork Ribs"
      ],
      [
        "Chicken",
        "Breast schnitzel",
        "1 cm",
        "Shallow fry",
        "170 to 180°C oil",
        "Cooked through",
        "2 to 3 min a side",
        "75°C",
        "75°C",
        "None needed",
        "GF crumb and fresh oil",
        "Recipe book, Chicken Schnitzel"
      ],
      [
        "Chicken",
        "Breast schnitzel",
        "1.5 cm",
        "Shallow fry",
        "165°C oil",
        "Cooked through",
        "3 to 4 min a side",
        "75°C",
        "75°C",
        "None needed",
        "GF crumb and fresh oil",
        "Recipe book, Chicken Schnitzel"
      ],
      [
        "Chicken",
        "Thigh fillet, crumbed",
        "1 cm",
        "Shallow fry",
        "170°C oil",
        "Cooked through",
        "3 to 4 min a side",
        "75°C",
        "80 to 85°C is juicier",
        "3 min",
        "GF crumb and fresh oil",
        "Recipe book, Chicken Schnitzel"
      ],
      [
        "Chicken",
        "Thigh pieces, crumbed",
        "2 to 3 cm",
        "Shallow fry",
        "170 to 175°C oil",
        "Cooked through",
        "2 to 3 min a side",
        "75°C",
        "75 to 80°C",
        "None needed",
        "GF crumb and fresh oil",
        "Recipe book, Chicken Schnitzel"
      ],
      [
        "Chicken",
        "Whole roast chicken",
        "Per 500 g",
        "Oven",
        "190°C (170°C fan-forced)",
        "Cooked through",
        "20 to 25 min per 500 g",
        "75°C",
        "75°C or more",
        "10 min",
        "Ingham's says 82°C. Probe the thickest part of the thigh",
        "Woolworths and Ingham's"
      ],
      [
        "Sausages",
        "Thick sausages",
        "75 g each",
        "BBQ, direct heat",
        "200 to 230°C",
        "Cooked through",
        "10 to 14 min",
        "75°C",
        "75°C",
        "None needed",
        "Buy ones labelled gluten free",
        "Weber and Food Safety Information Council"
      ]
    ],
    "Smoked Pork Ribs": [
      ["Smoked pork ribs", "", "Back to list"],
      ["Serves", "4"],
      ["Time", "5 to 5.5 hours, plus overnight rub"],
      ["Cooked on", "Ninja Woodfire, Smoker 120°C"],
      [],
      ["Ingredients"],
      ["2 racks", "pork ribs, about 1 kg each"],
      ["1 tbsp", "yellow mustard"],
      ["40 g", "butter, in lumps (20 g per rack)"],
      ["60 to 100 g", "BBQ sauce or apple juice, for the foil"],
      ["100 g", "BBQ sauce, for the glaze"],
      ["Full box", "wood pellets"],
      [],
      ["Dry rub"],
      ["30 g", "brown sugar"],
      ["15 g", "smoked paprika"],
      ["10 g", "fine salt"],
      ["1 tsp", "cracked black pepper"],
      ["1 tsp", "garlic powder"],
      ["1 tsp", "onion powder"],
      ["1/2 tsp", "chilli powder (optional)"],
      [],
      ["Prep", "", "", "Goes in this step"],
      [
        "1",
        "Night before: pull the membrane off the bone side. Lift a corner with a blunt knife, grip with paper towel and pull."
      ],
      [
        "2",
        "Pat dry, smear with mustard, then rub both sides, heavier on the meat side.",
        "",
        "1 tbsp: mustard; 15 g: smoked paprika; 10 g: salt; 1 tsp: black pepper; 1 tsp: garlic powder; 1 tsp: onion powder; 1/2 tsp: chilli powder"
      ],
      [
        "3",
        "Fridge uncovered on a rack over a tray, bottom shelf, up to 24 hours. Short on time? 30 to 60 minutes at room temp."
      ],
      [
        "4",
        "Take out 30 minutes before cooking. Fill the pellets to the top, set Smoker to 120°C and press start. No preheat.",
        "",
        "Full box: wood pellets"
      ],
      [],
      ["Method", "", "", "Goes in this step"],
      ["Smoke", "Bone side down, unwrapped. Goal: 70 to 75°C", "2 hours"],
      [
        "Wrap",
        "Butter and a splash of sauce or juice on the foil. Meat side down, wrap tight. Goal: 88 to 92°C",
        "2 hours",
        "40 g: butter; 60 to 100 g: BBQ sauce or apple juice"
      ],
      [
        "Sauce",
        "Unwrap, bone side down, brush the meat side with BBQ sauce. Goal: 90 to 95°C",
        "20 to 40 min",
        "100 g: BBQ sauce"
      ],
      ["Rest", "Tent loosely in foil. Slice and eat.", "20 min"],
      [],
      ["Tips"],
      ["Chef's secret", "Never rush the wrap. Time makes them tender, not heat."],
      [
        "Done when",
        "The probe slides in easily and the rack bends and cracks. Probe between two bones, not touching bone."
      ],
      ["Sauce", "Glaze only at the end, or the sugar burns."],
      ["Done early?", "Wrap in a towel and hold in an esky for up to 2 hours."],
      [],
      ["Gluten check"],
      [
        "Labels",
        "BBQ sauce, mustard and every spice must say gluten free. Watch for malt vinegar and wheat in BBQ sauce."
      ],
      ["Spices", "Single spices only, no blends."],
      ["Kitchen", "Clean board, tray and brush."]
    ],
    "Smoked Brisket": [
      ["Smoked brisket", "", "Back to list"],
      ["Serves", "Not recorded"],
      ["Time", "7 to 9 hours, plus 1 to 2 hours rest"],
      ["Cooked on", "Ninja Woodfire, Smoker 120°C"],
      [],
      ["Ingredients"],
      ["3 kg", "point end brisket, fat cap on"],
      ["Thin smear", "mustard, so the rub sticks"],
      ["Full box", "wood pellets, plus a second scoop if you want more smoke"],
      [],
      ["Dry rub"],
      ["30 g", "coarse salt"],
      ["20 g", "coarse black pepper"],
      ["10 g", "garlic powder"],
      [],
      ["Prep", "", "", "Goes in this step"],
      [
        "1",
        "Night before: trim the fat to 5 mm, smear with mustard, add the rub and refrigerate uncovered.",
        "",
        "Thin smear: mustard; 30 g: salt; 20 g: black pepper; 10 g: garlic powder"
      ],
      [
        "2",
        "Accessory frame in the bottom of the Ninja, then the Pro-Heat Pan, then the rack. Fill the smoke box to the top."
      ],
      [],
      ["Method", "", "", "Goes in this step"],
      ["Smoke", "Smoker at 120°C, fat side up. Flip halfway.", "Flip at 3 to 4 hours"],
      [
        "Wrap",
        "At about 74°C inside with a dark crust, wrap tightly in foil and return to 120°C.",
        "At 74°C"
      ],
      [
        "Probe",
        "From 90°C, probe in several spots. Pull it when there is no resistance.",
        "93 to 96°C"
      ],
      [
        "Rest",
        "Keep it wrapped, in a towel, in a dry esky. Keep the meat above 60°C.",
        "1 to 2 hours"
      ],
      ["Slice", "Across the grain, pencil thick.", "Now"],
      [],
      ["For a 6:30 pm dinner"],
      ["7:00 am", "Brisket on"],
      ["12:30 pm", "Start checking for the wrap"],
      ["2:00 to 4:00 pm", "Likely done"],
      ["Until 6:30 pm", "Rest in the esky, above 60°C"],
      [],
      ["Tips"],
      ["Chef's secret", "Cook to tenderness, not the clock. Tough brisket is usually undercooked."],
      [
        "Buying",
        "Skip 1 kg supermarket pieces, as they turn out chewy. Ninja lists point cut at 2.25 to 4 kg."
      ],
      ["Probe", "Use a wireless meat probe. The oven has no hole for a wired one."],
      [],
      ["Gluten check"],
      ["Labels", "Mustard and garlic powder must say gluten free."],
      ["Avoid", "Worcestershire or BBQ sauce containing malt vinegar."],
      ["Pellets", "No gluten statement found for Ninja's pellets, so ask Ninja."]
    ],
    "Sweet and Sour Chicken": [
      ["Crumbed sweet and sour chicken", "", "Back to list"],
      ["Serves", "3 to 4"],
      ["Time", "40 minutes"],
      ["Cooked on", "Deep fry at 170°C, then a hot wok"],
      [],
      ["Chicken"],
      ["500 g", "chicken thigh"],
      ["1/2 cup", "GF plain flour"],
      ["2 tbsp", "GF maize cornflour (not wheaten)"],
      ["1 tsp", "salt, plus a pinch of white pepper"],
      ["2", "eggs, beaten with 1 tbsp water"],
      ["1.5 cups", "GF breadcrumbs, panko style if you can"],
      ["Fresh", "vegetable oil, for frying"],
      [],
      ["Veg and sauce"],
      ["1 each", "red and green capsicum"],
      ["1", "brown onion"],
      ["1", "carrot (optional)"],
      ["2", "spring onions"],
      ["2 cloves", "garlic"],
      ["1 tsp", "grated ginger"],
      ["210 ml", "Ayam Sweet & Sour Sauce (whole bottle)"],
      ["1", "orange, zest and juice (or half a lime and 1 tbsp water)"],
      ["1 tsp", "rice vinegar"],
      [],
      ["Prep", "", "", "Goes in this step"],
      ["Chicken", "Trim the big fat, cut even 2.5 cm cubes.", "", "500 g: chicken"],
      [
        "Capsicum",
        "Cut off top and bottom, slice down one side, unroll flat, remove ribs and seeds, cut 2.5 cm squares.",
        "",
        "1 red, 1 green: capsicum"
      ],
      [
        "Onion",
        "Halve through the root, peel, cut each half into 6 wedges, trim the root and pull into petals.",
        "",
        "1: onion"
      ],
      ["Carrot", "Thin 3 mm diagonal coins.", "", "1: carrot"],
      ["Spring onion", "Diagonal slices, whites and greens apart.", "", "2: spring onions"],
      [
        "The rest",
        "Crush the garlic, grate the ginger, zest then juice the orange.",
        "",
        "2 cloves: garlic; 1 tsp: ginger; 1: orange"
      ],
      [],
      ["Method", "", "", "Goes in this step"],
      [
        "Crumb",
        "Pat dry. Flour mix, then egg, then crumbs. Fridge on a tray so the coat sets.",
        "10 min",
        "1/2 cup: GF plain flour; 2 tbsp: maize cornflour; 1 tsp: salt; 2: egg; 1.5 cups: GF breadcrumbs"
      ],
      [
        "Fry",
        "Oil at 170°C, small batches, turn once. Drain on a wire rack. Goal: 75°C inside",
        "5.5 to 6 min",
        "500 g: chicken; oil"
      ],
      [
        "Veg",
        "Smoking hot wok, 1 tbsp oil. Onion and carrot 1 min, capsicum and spring onion whites 1 to 2 min, garlic and ginger 20 sec. Goal: charred, still crunchy",
        "3 min",
        "1 tbsp: oil; 1 red, 1 green: capsicum; 1: onion; 1: carrot; 2: spring onions; 2 cloves: garlic; 1 tsp: ginger"
      ],
      [
        "Sauce",
        "Add the bottle, orange juice and zest, and vinegar. Bubble until glossy, taste, take off the heat.",
        "1 min",
        "210 ml: Sweet & Sour Sauce; 1: orange; 1 tsp: rice vinegar"
      ],
      [
        "Serve",
        "Chicken on the plate, sauce spooned over at the table, spring onion greens on top.",
        "Now"
      ],
      [],
      ["Tips"],
      [
        "Chef's secret",
        "Never simmer the chicken in the sauce. Sauce goes on at the table, so the crunch lasts."
      ],
      [
        "Done when",
        "The crumb is deep golden and the biggest piece is white all through with clear juices."
      ],
      ["Oil", "Small batches keep it hot. Crowding makes greasy crumbs."],
      ["Drain", "Wire rack, not paper towel, or the bottom steams soft."],
      ["Prep ahead", "Cut the veg and crumb the chicken up to 4 hours ahead."],
      [],
      ["Gluten check"],
      [
        "Labels",
        "Flour, cornflour and breadcrumbs labelled gluten free, ideally Coeliac Australia endorsed."
      ],
      ["Sauce", "Ayam Sweet & Sour is Coeliac Australia endorsed. Adding soy? GF tamari only."],
      ["Vinegar", "Check the rice vinegar label. Never malt vinegar."],
      ["Kitchen", "Fresh oil never used for wheat crumbs. Clean board, wok and coating bowls."]
    ],
    "Chicken Schnitzel": [
      ["Chicken schnitzel", "", "Back to list"],
      ["Serves", "Not recorded"],
      ["Time", "About 30 minutes"],
      ["Cooked on", "Frying pan, oil at 170 to 180°C"],
      [],
      ["Ingredients"],
      ["As needed", "chicken breast, or thigh fillets"],
      ["As needed", "GF plain flour"],
      ["As needed", "eggs, beaten"],
      ["As needed", "GF breadcrumbs"],
      ["1 cm deep", "canola or rice bran oil, fresh"],
      ["To finish", "salt"],
      [],
      ["Method", "", "", "Goes in this step"],
      ["Flatten", "Butterfly or pound to an even 1 cm.", "", "chicken"],
      ["Crumb", "Flour, then egg, then breadcrumbs.", "", "GF plain flour; egg; GF breadcrumbs"],
      ["Rest", "In the fridge, so the crumb sticks.", "15 min"],
      [
        "Fry",
        "Oil at 170 to 180°C. A crumb should sizzle straight away. Flip once and don't crowd the pan. Goal: 75°C inside",
        "2 to 3 min a side",
        "1 cm deep: oil"
      ],
      ["Drain", "On a rack, not paper towel. Salt immediately.", "Now", "salt"],
      [],
      ["Frying times by cut"],
      ["Breast, 1 cm", "170 to 180°C", "2 to 3 min a side"],
      ["Breast, 1.5 cm", "165°C", "3 to 4 min a side"],
      ["Strips", "170 to 180°C", "2 min a side"],
      ["Thigh, 1 cm", "170°C", "3 to 4 min a side"],
      ["Thigh, 1.5 to 2 cm", "160 to 165°C", "5 to 6 min a side"],
      ["Thigh pieces, 2 to 3 cm", "170 to 175°C", "2 to 3 min a side"],
      [],
      ["Tips"],
      [
        "Chef's secret",
        "The 15 minute fridge rest. GF crumb has no gluten to hold it on, so the rest glues it to the chicken."
      ],
      ["Thigh", "Safe at 75°C, but juicier at 80 to 85°C. Rest 3 minutes on a rack after frying."],
      [],
      ["Gluten check"],
      ["Labels", "Flour and breadcrumbs labelled gluten free."],
      ["Avoid", "Regular cornflakes as a crumb. They contain barley malt."],
      [
        "Kitchen",
        "Fresh oil and a clean pan, never oil that has had wheat crumbs in it. Separate board and bowls."
      ]
    ],
    "Pan Seared Steak": [
      ["Pan seared steak", "", "Back to list"],
      ["Serves", "1 steak"],
      ["Time", "About 10 minutes, plus preheat"],
      ["Cooked on", "Cast iron or carbon steel pan, high heat"],
      [],
      ["Ingredients"],
      ["1", "steak, 1.5 to 2 cm thick"],
      ["Generous", "salt"],
      ["1 tbsp", "rice bran or canola oil"],
      ["20 g", "butter"],
      ["1 clove", "garlic, crushed"],
      ["A few sprigs", "thyme"],
      [],
      ["Method", "", "", "Goes in this step"],
      [
        "Dry",
        "Pat bone dry and salt generously. 1.5 cm goes in straight from the fridge. 2 cm comes out 20 minutes before.",
        "",
        "salt"
      ],
      ["Heat", "Empty pan on high until a drop of water skitters and vanishes.", "4 min"],
      [
        "Sear",
        "Oil in. When it just starts to smoke, lay the steak away from you. Flip once at the time below.",
        "See times",
        "1: steak; 1 tbsp: oil"
      ],
      [
        "Baste",
        "Butter, garlic and thyme, spoon over the steak. Last 30 sec for 1.5 cm, last minute for 2 cm.",
        "30 to 60 sec",
        "20 g: butter; 1 clove: garlic; A few sprigs: thyme"
      ],
      ["Rest", "Then slice across the grain.", "3 to 5 min"],
      [],
      ["Time per side"],
      ["Rare", "1.5 cm: 1.5 min", "2 cm: 2 to 2.5 min"],
      ["Medium rare", "1.5 cm: 2 min", "2 cm: 3 min"],
      ["Medium", "1.5 cm: 2.5 to 3 min", "2 cm: 4 min"],
      ["Medium well", "1.5 cm: 3.5 min", "2 cm: 5 min"],
      [],
      ["Internal temperature"],
      ["Rare", "After resting: 52°C", "Pull at 50°C"],
      ["Medium rare", "After resting: 55 to 57°C", "Pull at 53°C"],
      ["Medium", "After resting: 60 to 63°C", "Pull at 58°C"],
      ["Medium well", "After resting: 66 to 68°C", "Pull at 64°C"],
      ["Well done", "After resting: 71°C or more", "Pull at 69°C"],
      [],
      ["Tips"],
      [
        "Chef's secret",
        "For a 1.5 cm steak, cook it straight from the fridge. The cold centre buys time for a deep crust."
      ],
      [
        "Fat cap",
        "On sirloin or porterhouse, press the fat into the pan for 60 to 90 seconds first."
      ],
      ["Probe", "Go in from the side, not the top."],
      ["Prep ahead", "Salt up to 24 hours ahead, uncovered on a rack in the fridge."],
      [],
      ["Gluten check"],
      ["Safe", "Plain steak, salt, butter and fresh herbs."],
      ["Labels", "Check rubs, marinades, gravy powder and bottled steak sauce."],
      [
        "Kitchen",
        "Pan, tongs and board that haven't touched crumbed or floured food since they were washed."
      ]
    ],
    "Reverse Sear Porterhouse": [
      ["Reverse sear porterhouse", "", "Back to list"],
      ["Serves", "1 steak"],
      ["Time", "45 minutes, or salt overnight"],
      ["Cooked on", "Oven 95°C (80°C fan-forced), then a smoking pan"],
      [],
      ["Ingredients"],
      ["1", "porterhouse, 1.5 to 2 cm thick"],
      ["Generous", "coarse salt"],
      ["For the pan", "beef tallow, ghee, rice bran or grapeseed oil"],
      ["A knob", "butter"],
      ["1 clove", "garlic, smashed"],
      ["A few sprigs", "thyme"],
      ["To finish", "pepper and flaky salt"],
      [],
      ["Prep", "", "", "Goes in this step"],
      ["1", "Score the fat cap at 1 cm intervals, through the fat only."],
      [
        "2",
        "Salt both sides. Rack over a tray, uncovered in the fridge, 45 minutes minimum. Overnight is better. No pepper yet.",
        "",
        "salt"
      ],
      [],
      ["Method", "", "", "Goes in this step"],
      [
        "Oven",
        "Straight from the fridge, on a wire rack, middle shelf. 95°C conventional, 80°C fan-forced. Goal: 43°C for medium rare",
        "20 to 28 min at 2 cm"
      ],
      ["Dry", "Pan on high until it starts to smoke. Pat the steak bone dry.", "3 to 4 min"],
      ["Fat cap", "Hold on its edge with tongs until golden.", "30 to 45 sec", "fat for the pan"],
      [
        "Sear",
        "Lay flat, one flip, don't press. Butter, garlic and thyme in the last 20 seconds.",
        "45 to 60 sec a side",
        "A knob: butter; 1 clove: garlic; A few sprigs: thyme"
      ],
      [
        "Rest",
        "Warm plate, no foil. Pepper and flaky salt. Slice across the grain.",
        "2 to 3 min",
        "black pepper; salt"
      ],
      [],
      ["Oven time to 43°C"],
      ["1.2 cm", "Check at 10 min", "12 to 16 min"],
      ["1.5 cm", "Check at 13 min", "16 to 20 min"],
      ["2 cm", "Check at 17 min", "20 to 28 min"],
      [],
      ["Internal temperature"],
      ["Rare", "On the plate: 50 to 52°C", "Pull at 38 to 40°C"],
      ["Medium rare", "On the plate: 54 to 56°C", "Pull at 42 to 44°C"],
      ["Medium", "On the plate: 60 to 62°C", "Pull at 48 to 50°C"],
      ["Medium well", "On the plate: 65 to 66°C", "Pull at 54 to 55°C"],
      [],
      ["Tips"],
      ["Chef's secret", "Pull it early. The sear adds about 12°C to a steak this thin."],
      ["Under 1.5 cm?", "Skip the oven and sear hard for 60 to 90 seconds a side."],
      ["Safety", "Whole steaks only. Not for mince or needle tenderised meat."],
      [],
      ["Gluten check"],
      ["Safe", "Plain steak, salt, pepper, butter and fresh herbs."],
      ["Kitchen", "Clean rack, pan, tongs and board."]
    ],
    "Philly Cheesesteak": [
      ["Philly cheesesteak", "", "Back to list"],
      ["Serves", "4"],
      ["Time", "25 minutes, plus 40 minutes freezing"],
      ["Cooked on", "Cast iron or heavy frying pan"],
      [],
      ["Ingredients"],
      ["700 g", "scotch fillet, hard sinew trimmed, fat left on"],
      ["2", "large brown onions, thinly sliced"],
      ["2 tbsp", "beef tallow or rice bran oil"],
      ["1.5 tsp", "fine salt"],
      ["1 tsp", "ground black pepper"],
      ["8 slices", "provolone"],
      ["4 slices", "processed cheese"],
      ["4", "GF long rolls or par-baked GF baguettes"],
      ["40 g", "unsalted butter, softened, from a fresh block"],
      ["2 tbsp", "whole egg mayonnaise"],
      ["4 tbsp", "water, for steaming the cheese"],
      [],
      ["Method", "", "", "Goes in this step"],
      [
        "Freeze",
        "Wrap the steak and freeze until firm at the edges, not solid.",
        "40 min",
        "700 g: scotch fillet"
      ],
      [
        "Slice",
        "Across the grain, 1 to 2 mm. Season and refrigerate.",
        "",
        "1.5 tsp: salt; 1 tsp: black pepper"
      ],
      [
        "Onions",
        "Half the fat, medium heat, pinch of salt. Cook until deep golden, then set aside.",
        "10 to 12 min",
        "2: onion; 1 tbsp: tallow or oil"
      ],
      [
        "Rolls",
        "Bake as the pack says, usually 200°C (180°C fan-forced). Split with a hinge and pull out a little crumb.",
        "6 to 8 min",
        "4: GF rolls"
      ],
      [
        "Toast",
        "Butter the cut faces and toast in the onion pan. Spread with mayo. Wipe out the pan.",
        "1 to 2 min",
        "40 g: butter; 2 tbsp: mayonnaise"
      ],
      [
        "Sear",
        "High heat, rest of the fat, half the beef in one layer. Leave it to brown, flip, chop. Stop while some pink shows.",
        "60 to 90 sec",
        "Half: scotch fillet; 1 tbsp: tallow or oil"
      ],
      [
        "Cheese",
        "Make 2 piles, fold in half the onions. 2 provolone and 1 processed slice on each. Splash 2 tbsp water beside the meat and cover.",
        "45 to 60 sec",
        "4 slices: provolone; 2 slices: processed cheese; 2 tbsp: water"
      ],
      [
        "Flip",
        "Lay an open roll face down on each pile, slide a long egg flip under and turn over. Repeat with the second batch.",
        "Now"
      ],
      [],
      ["Tips"],
      [
        "Chef's secret",
        "Slice the beef thinner than feels right. Tissue-thin beef browns more and stays tender."
      ],
      ["Shortcut", "Plain shabu shabu beef skips the freezing and slicing."],
      ["Cheese", "Processed cheese melts creamy and stops the provolone going oily."],
      ["Prep ahead", "Slice the beef up to 24 hours ahead. Cook the onions up to 2 days ahead."],
      [],
      ["Gluten check"],
      ["Labels", "Rolls, both cheeses and mayo."],
      [
        "Avoid",
        "Lea & Perrins Worcestershire, which is made with malt vinegar. Beerenberg's is gluten free."
      ],
      [
        "Kitchen",
        "No shared toaster or sandwich press. Butter from a fresh block. Clean board, bread knife, pan and egg flips."
      ]
    ],
    "Spaghetti Carbonara": [
      ["Spaghetti carbonara", "", "Back to list"],
      ["Serves", "4"],
      ["Time", "25 minutes"],
      ["Cooked on", "Stovetop"],
      [],
      ["Ingredients"],
      ["400 g", "GF spaghetti"],
      ["200 g", "guanciale or flat pancetta, in 1 cm batons"],
      ["5", "egg yolks"],
      ["1", "whole egg"],
      ["80 g", "Pecorino Romano, finely grated, plus extra"],
      ["2 tsp", "black peppercorns, coarsely cracked"],
      ["1 tbsp", "salt, for the pasta water"],
      [],
      ["Method", "", "", "Goes in this step"],
      [
        "Pork",
        "Cold wide pan, medium to low heat, until golden and crisp. Half the pepper in for the last 30 seconds. Heat off.",
        "10 min",
        "200 g: pancetta; 1 tsp: black pepper"
      ],
      [
        "Egg paste",
        "Whisk yolks, egg, pecorino and the rest of the pepper. Whisk in 1 tbsp of warm pork fat.",
        "",
        "5: egg yolks; 1: egg; 80 g: pecorino; 1 tsp: black pepper"
      ],
      [
        "Pasta",
        "2.5 L salted water. Drain 1 to 2 minutes before the packet time. Save 250 ml of the water first.",
        "About 10 min",
        "400 g: GF spaghetti; 1 tbsp: salt"
      ],
      [
        "Toss",
        "Pasta into the pork pan off the heat with a splash of pasta water. Leave until the pan stops sizzling.",
        "1 min"
      ],
      [
        "Emulsify",
        "Whisk 2 tbsp hot pasta water into the egg paste, pour over and toss hard. Add water 1 tbsp at a time until glossy."
      ],
      ["Serve", "Warm plates, extra pecorino and pepper.", "Now", "Extra: pecorino"],
      [],
      ["Tips"],
      [
        "Chef's secret",
        "Whisk hot pasta water into the egg paste before it touches the pasta, so it thickens and doesn't scramble."
      ],
      [
        "Too runny?",
        "Lowest heat for a few seconds at a time, tossing. Stop the moment it thickens."
      ],
      ["Nervous?", "Do the final toss in a heatproof bowl over the simmering pasta pot."],
      [
        "Prep ahead",
        "Pork, cheese and egg paste up to 4 hours ahead in the fridge. Bring the paste back to room temp."
      ],
      [],
      ["Gluten check"],
      ["Pasta", "Must say gluten free. Nothing marked may contain."],
      ["Pancetta", "Cures vary, so check the label."],
      ["Cheese", "Grate it from the block."],
      ["Kitchen", "Fresh water, clean pot, colander and tongs."]
    ],
    "Christmas Ham": [
      ["Maple, honey and macadamia ham", "", "Back to list"],
      ["Serves", "Depends on ham size"],
      ["Time", "60 to 90 minutes in the oven"],
      ["Cooked on", "Oven 180°C (160°C fan-forced)"],
      [],
      ["Ingredients"],
      ["1", "cooked leg ham, on the bone"],
      ["1/2 cup", "pure maple syrup"],
      ["1/4 cup", "honey"],
      ["1/2 cup", "brown sugar"],
      ["3 tbsp", "Dijon mustard"],
      ["2", "oranges, juiced"],
      ["About 30", "whole cloves"],
      ["150 g", "plain macadamias, roughly chopped"],
      [],
      ["Prep", "", "", "Goes in this step"],
      ["1", "Take the ham out of the fridge 1 hour before cooking.", "", "1: ham"],
      ["2", "Heat the oven to 180°C (160°C fan-forced), shelf at the bottom."],
      [
        "3",
        "Peel off the skin, leave the white fat. Score the fat in diamonds without cutting the meat."
      ],
      [
        "4",
        "Lined baking dish, 1 cup of water. Wrap the shank in foil. Push a clove in where the cuts cross.",
        "",
        "About 30: cloves"
      ],
      [],
      ["Method", "", "", "Goes in this step"],
      [
        "Glaze",
        "Simmer maple, honey, sugar, Dijon and orange juice until it coats a spoon.",
        "8 to 10 min",
        "1/2 cup: maple syrup; 1/4 cup: honey; 1/2 cup: brown sugar; 3 tbsp: mustard; 2: orange"
      ],
      ["Cool", "So it thickens. Set a few spoons aside for the nuts.", "5 to 10 min"],
      [
        "Bake",
        "Brush with glaze and put in the oven. Brush again as you go. Foil over any dark patches.",
        "Every 15 min"
      ],
      [
        "Nuts",
        "Pull out every clove. Mix the macadamias with the saved glaze and press on top. Stop brushing.",
        "Last 20 min",
        "150 g: macadamias"
      ],
      ["Rest", "Take out when the nuts are golden, then carve.", "30 min"],
      [],
      ["Total oven time, nuts included"],
      ["4 kg", "Nuts on at 40 min", "60 min"],
      ["5 to 6 kg", "Nuts on at 55 min", "75 min"],
      ["7 to 8 kg", "Nuts on at 70 min", "90 min"],
      [],
      ["Tips"],
      ["Nuts", "Check from 15 minutes. They burn quickly."],
      [
        "Little ones",
        "Plain slices without nuts for toddlers. No honey for babies under 12 months: use an extra 1/4 cup maple instead."
      ],
      ["Leftovers", "Back in the fridge within 2 hours. Sliced ham keeps for 3 days."],
      ["Amounts", "The video gave no amounts except the 2 oranges. The rest are estimates."],
      [],
      ["Gluten check"],
      ["Labels", "Ham and Dijon mustard labelled gluten free."],
      ["Nuts", "Plain macadamias from a sealed packet."]
    ],
    "Carrots and Broccolini": [
      ["Honey carrots and steamed broccolini", "", "Back to list"],
      ["Serves", "Not recorded"],
      ["Time", "25 to 30 minutes"],
      ["Cooked on", "Oven 200°C fan-forced (220°C conventional) and stovetop"],
      [],
      ["Ingredients"],
      ["As needed", "carrots, in 1 cm chunks"],
      ["To coat", "oil, salt and pepper"],
      ["To taste", "honey"],
      ["A knob", "butter"],
      ["A squeeze", "lemon, plus the zest"],
      ["As needed", "broccolini"],
      ["To finish", "flaky salt, olive oil or butter"],
      [],
      ["Method", "", "", "Goes in this step"],
      [
        "Roast",
        "Toss carrots in oil, salt and pepper. Single layer with space, toss once halfway.",
        "20 to 25 min",
        "carrot; oil; salt; black pepper"
      ],
      [
        "Honey",
        "Toss the carrots in honey, butter and lemon.",
        "Last 5 min",
        "honey; A knob: butter; A squeeze: lemon"
      ],
      [
        "Steam",
        "Broccolini goes on when the honey goes in. Full boil first, then lid on. Thick stems take 4 to 5 min.",
        "3 to 4 min",
        "broccolini"
      ],
      [
        "Dress",
        "Broccolini out straight away, with oil or butter, flaky salt and lemon zest.",
        "Now",
        "oil; salt; Zest of: lemon"
      ],
      [],
      ["Other carrot sizes"],
      ["2 cm chunks", "Honey for the last 10 min", "25 to 30 min"],
      ["20 cm, whole", "Honey for the last 10 min", "35 to 40 min"],
      [],
      ["Tips"],
      ["Chef's secret", "Honey goes in late, or it burns before the carrots are tender."],
      ["Crowding", "Use two trays if you need to. Crowded carrots steam."],
      ["Little ones", "No honey for babies under 12 months."],
      [],
      ["Gluten check"],
      ["Labels", "Check any pre-mixed seasoning."],
      ["Kitchen", "Fresh baking paper if the tray has had crumbed food on it."]
    ],
    "Sweet and Sour Sauce": [
      ["Sweet and sour sauce", "", "Back to list"],
      ["Serves", "4 (about 400 ml)"],
      ["Time", "10 minutes"],
      ["Cooked on", "Stovetop"],
      [],
      ["Ingredients"],
      ["1 tbsp", "rice bran or canola oil"],
      ["2 cloves", "garlic, finely grated"],
      ["10 g", "fresh ginger, finely grated"],
      ["40 g", "tomato paste"],
      ["250 ml", "pineapple juice, unsweetened"],
      ["60 ml", "plain rice vinegar, for the base"],
      ["60 g", "brown sugar"],
      ["1 tbsp", "GF tamari"],
      ["1/4 tsp", "sea salt"],
      ["1 tbsp", "GF maize cornflour (not wheaten)"],
      ["2 tbsp", "cold water"],
      ["20 ml", "plain rice vinegar, to finish"],
      [],
      ["Method", "", "", "Goes in this step"],
      [
        "Aromatics",
        "Medium heat. Oil, garlic and ginger until fragrant, not coloured.",
        "30 sec",
        "1 tbsp: oil; 2 cloves: garlic; 10 g: ginger"
      ],
      ["Tomato", "Add the paste and stir until brick red.", "1 to 2 min", "40 g: tomato paste"],
      [
        "Simmer",
        "Whisk in juice, 60 ml vinegar, sugar, tamari and salt.",
        "4 min",
        "250 ml: pineapple juice; 60 ml: rice vinegar; 60 g: brown sugar; 1 tbsp: GF tamari; 1/4 tsp: salt"
      ],
      [
        "Thicken",
        "Mix cornflour and water. Off the heat, whisk it in, then boil until glossy.",
        "1 min",
        "1 tbsp: maize cornflour; 2 tbsp: water"
      ],
      [
        "Finish",
        "Off the heat, stir in the last 20 ml of vinegar. Taste and adjust.",
        "Now",
        "20 ml: rice vinegar"
      ],
      [],
      ["Tips"],
      [
        "Chef's secret",
        "Split the vinegar. The last splash off the heat brings back the bright tang."
      ],
      ["Keeps", "5 days in the fridge in a clean, sealed jar."],
      ["Freezing", "Freeze before adding the cornflour, up to 3 months, then thicken on the day."],
      [],
      ["Gluten check"],
      [
        "Cornflour",
        "Many Australian cornflours are wheaten. Buy 100% maize, labelled gluten free."
      ],
      ["Tamari", "Labelled gluten free. Never regular soy sauce."],
      ["Vinegar", "Plain rice vinegar, never malt."],
      ["Kitchen", "Clean pan and silicone spatula, not a shared wooden spoon."]
    ],
    "Sweet and Sour Glaze": [
      ["Sweet and sour glaze", "", "Back to list"],
      ["Serves", "About 200 ml, enough for 1 kg of meat"],
      ["Time", "15 to 20 minutes"],
      ["Cooked on", "Stovetop, then oven 200°C fan-forced (220°C conventional) or grill"],
      [],
      ["Ingredients"],
      ["1 tsp", "rice bran or canola oil"],
      ["2 cloves", "garlic, finely grated"],
      ["10 g", "fresh ginger, finely grated"],
      ["40 g", "tomato paste"],
      ["250 ml", "pineapple juice, unsweetened"],
      ["60 ml", "plain rice vinegar, for the base"],
      ["50 g", "brown sugar"],
      ["2 tbsp", "honey"],
      ["1 tbsp", "GF tamari"],
      ["1/4 tsp", "sea salt"],
      ["10 ml", "plain rice vinegar, to finish"],
      [],
      ["Method", "", "", "Goes in this step"],
      [
        "Aromatics",
        "Medium heat. Oil, garlic and ginger until fragrant.",
        "30 sec",
        "1 tsp: oil; 2 cloves: garlic; 10 g: ginger"
      ],
      ["Tomato", "Add the paste and stir until brick red.", "1 to 2 min", "40 g: tomato paste"],
      [
        "Reduce",
        "Add juice, 60 ml vinegar, sugar, honey, tamari and salt. Simmer briskly until reduced by half.",
        "10 to 12 min",
        "250 ml: pineapple juice; 60 ml: rice vinegar; 50 g: brown sugar; 2 tbsp: honey; 1 tbsp: GF tamari; 1/4 tsp: salt"
      ],
      ["Strain", "Through a clean fine sieve, so no bits burn."],
      [
        "Finish",
        "Off the heat, stir in the last 10 ml of vinegar. Too stiff? Add 1 tsp hot water.",
        "Now",
        "10 ml: rice vinegar"
      ],
      [
        "Glaze",
        "Brush onto nearly cooked meat, 3 thin coats, one every 3 to 4 minutes.",
        "Last 10 to 15 min"
      ],
      [],
      ["Tips"],
      ["Chef's secret", "Several thin coats, not one thick one. A thick coat drips off and burns."],
      [
        "Serving",
        "Pour some into a separate bowl before brushing. Don't serve what's left in the glazing pot."
      ],
      ["Keeps", "1 week in the fridge, 3 months in the freezer."],
      ["Little ones", "No honey for babies under 12 months."],
      [],
      ["Gluten check"],
      ["Tamari", "Labelled gluten free. Never regular soy sauce."],
      ["Vinegar", "Plain rice vinegar, never malt."],
      ["Kitchen", "Clean silicone brush. Bristles hold old residue."]
    ],
    "Rocky Road": [
      ["Macadamia and raspberry rocky road", "", "Back to list"],
      ["Serves", "16 pieces"],
      ["Time", "25 minutes, plus cooling and 45 minutes setting"],
      ["Cooked on", "Oven 160°C fan-forced, 20 cm square tin"],
      [],
      ["Ingredients"],
      ["300 g", "dark chocolate, 50 to 60% cocoa, finely chopped"],
      ["150 g", "milk chocolate, finely chopped"],
      ["150 g", "marshmallows, large ones halved"],
      ["130 g", "macadamias"],
      ["100 g", "GF shortbread biscuits, in 1.5 cm chunks"],
      ["35 g", "shredded coconut"],
      ["15 g", "freeze-dried raspberries"],
      ["3/4 tsp", "sea salt flakes"],
      [],
      ["Method", "", "", "Goes in this step"],
      [
        "Nuts",
        "Roast on a lined tray at 160°C fan-forced until deep golden.",
        "10 min",
        "130 g: macadamias"
      ],
      [
        "Coconut",
        "Same tray, until lightly golden. Cool everything completely.",
        "3 min",
        "35 g: coconut"
      ],
      [
        "Melt",
        "Mix the chocolates and set one third aside. Melt the rest over barely simmering water.",
        "To 45°C",
        "300 g: dark chocolate; 150 g: milk chocolate"
      ],
      [
        "Temper",
        "Off the heat, stir in the reserved chocolate a handful at a time. Remove any lumps.",
        "To 30 to 31°C"
      ],
      [
        "Fold",
        "Marshmallows, biscuits, nuts, coconut and two thirds of the raspberries.",
        "",
        "150 g: marshmallows; 100 g: GF shortbread; 130 g: macadamias; 35 g: coconut; 10 g: raspberries"
      ],
      [
        "Set",
        "Into the lined tin, top with the last raspberries and salt, then chill.",
        "45 min",
        "5 g: raspberries; 3/4 tsp: salt"
      ],
      [
        "Cut",
        "Rest at room temp for 10 minutes, then cut into 16 with a hot, dry serrated knife.",
        "10 min"
      ],
      [],
      ["Tips"],
      [
        "Chef's secret",
        "Stirring in the last third of chocolate off the heat gives gloss and snap, with no butter or cream."
      ],
      ["Keeps", "1 week airtight somewhere cool. Biscuits soften after day 3."],
      [
        "Little ones",
        "Whole nuts and marshmallows are choking hazards for under 5s. Set some plain chocolate with coconut and crushed raspberry."
      ],
      [],
      ["Gluten check"],
      [
        "Labels",
        "Both chocolates, marshmallows, biscuits and raspberries must say gluten free. Avoid malt and may contain."
      ],
      ["Nuts and coconut", "Sealed packets, never bulk bins."],
      ["Kitchen", "Clean board, knife and spatula, fresh baking paper."]
    ],
    "Espresso Martini": [
      ["Espresso martini", "", "Back to list"],
      ["Serves", "1"],
      ["Time", "5 minutes, plus 10 minutes freezing the glass"],
      ["Cooked on", "Shaker"],
      [],
      ["Ingredients"],
      ["45 ml", "plain vodka"],
      ["30 ml", "coffee liqueur (Mr Black, or Kahlúa for sweeter)"],
      ["30 ml", "fresh espresso"],
      ["10 ml", "sugar syrup (5 ml with Kahlúa)"],
      ["Tiny pinch", "fine salt"],
      ["3", "coffee beans"],
      ["Lots", "large, hard ice cubes"],
      [],
      ["Method", "", "", "Goes in this step"],
      ["Freeze", "Martini or coupe glass in the freezer.", "10 min"],
      ["Espresso", "Pull it and use it within a minute.", "", "30 ml: espresso"],
      [
        "Mix",
        "Vodka, liqueur, syrup and salt in the shaker, then the espresso. Fill with ice and seal.",
        "",
        "45 ml: vodka; 30 ml: coffee liqueur; 30 ml: espresso; 10 ml: sugar syrup; Tiny pinch: salt; ice"
      ],
      ["Shake", "As hard as you can, until the shaker is painfully cold.", "15 to 20 sec"],
      [
        "Pour",
        "Double strain into the frozen glass. Let the foam set, then add the beans.",
        "30 sec",
        "3: coffee beans"
      ],
      [],
      ["Tips"],
      ["Chef's secret", "The salt. It softens the coffee's bitterness."],
      [
        "For a crowd",
        "Mix everything but the espresso up to a week ahead and refrigerate. Per drink, shake 85 ml of mix (80 ml with Kahlúa) with 30 ml fresh espresso, two at a time at most."
      ],
      ["No machine?", "Moka pot or a strong pod. Plunger coffee is too weak."],
      [],
      ["Gluten check"],
      [
        "Vodka",
        "Distilling removes gluten, even from wheat. Avoid flavoured ones unless labelled gluten free."
      ],
      ["Liqueur", "Check the label. Mr Black says it is certified gluten free."],
      ["Coffee", "Pure coffee only. Some instant blends contain barley or rye."]
    ]
  }
}
=====END FILE=====

=====FILE src/lib/recipe-sheet.ts 28a03fe91528942929542f541efc7285a4d15ede0f9bd4c392b94382583e9622=====
/**
 * Turns the raw Google Sheet (every tab as rows of text) into recipes and the meat guide.
 * Pure code: no network, no React, no server only imports.
 */
export type Rows = string[][];
export type Workbook = Record<string, Rows>;

export type StepIngredient = { amount: string; name: string };
export type IngredientGroup = { heading: string; items: { amount: string; name: string }[] };
export type Step = {
  group: "Prep" | "Method";
  /** Short name such as "Smoke". Empty for numbered prep steps. */
  name: string;
  text: string;
  /** Time or target exactly as written, such as "20 to 40 min" or "At 74°C". */
  time: string;
  uses: StepIngredient[];
};
export type InfoSection = {
  heading: string;
  rows: { label: string; text: string; value: string }[];
};

export type Recipe = {
  slug: string;
  title: string;
  type: string;
  serves: string;
  time: string;
  cookedOn: string;
  shortTime: string;
  minutes: number;
  mainIngredients: string;
  photoUrl: string;
  ingredients: IngredientGroup[];
  steps: Step[];
  info: InfoSection[];
};

export type MeatRow = {
  meat: string;
  cut: string;
  size: string;
  how: string;
  heat: string;
  doneness: string;
  time: string;
  takeOffAt: string;
  afterResting: string;
  rest: string;
  notes: string;
  source: string;
};
export type MeatGuide = { safety: string; thermometer: string; rows: MeatRow[] };

export type RecipeBook = {
  recipes: Recipe[];
  meatGuide: MeatGuide | null;
  /** Plain English notes about anything in the sheet that could not be read. */
  problems: string[];
};

const LIST_TAB = "Recipe List";
const MEAT_TAB = "Meat Guide";

const cell = (row: string[] | undefined, index: number): string =>
  index < 0 ? "" : String(row?.[index] ?? "").trim();

/** "Not recorded" and similar are notes to the sheet's owner, so never show them. */
const known = (value: string): string => (/^not recorded$/i.test(value) ? "" : value);

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** "40 g: butter; oil" becomes [{ amount: "40 g", name: "butter" }, { amount: "", name: "oil" }] */
export function parseUses(value: string): StepIngredient[] {
  return value
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const colon = part.indexOf(":");
      return colon < 0
        ? { amount: "", name: part }
        : { amount: part.slice(0, colon).trim(), name: part.slice(colon + 1).trim() };
    });
}

/** Only https links are used as photos, so a stray note in that column can never break a page. */
const safePhoto = (value: string): string => (/^https:\/\/\S+$/i.test(value) ? value : "");

function parseTab(rows: Rows): Pick<Recipe, "ingredients" | "steps" | "info"> & {
  title: string;
  serves: string;
  time: string;
  cookedOn: string;
} {
  const ingredients: IngredientGroup[] = [];
  const steps: Step[] = [];
  const info: InfoSection[] = [];
  const meta: Record<string, string> = {};
  let heading = "";
  let seenSteps = false;

  rows.slice(1).forEach((row) => {
    const [a, b, c, d] = [cell(row, 0), cell(row, 1), cell(row, 2), cell(row, 3)];
    if (!a && !b && !c) return;

    // A section heading is a row with something in column A and nothing in B or C.
    if (a && !b && !c) {
      heading = a;
      if (/^(prep|method)$/i.test(a)) seenSteps = true;
      else if (!seenSteps) ingredients.push({ heading: a, items: [] });
      else info.push({ heading: a, rows: [] });
      return;
    }
    if (!heading) {
      meta[a.toLowerCase()] = b;
      return;
    }
    if (/^(prep|method)$/i.test(heading)) {
      steps.push({
        group: /^prep$/i.test(heading) ? "Prep" : "Method",
        name: /^\d+$/.test(a) ? "" : a,
        text: b,
        time: c,
        uses: parseUses(d),
      });
    } else if (!seenSteps) {
      ingredients.at(-1)?.items.push({ amount: a, name: b });
    } else {
      info.at(-1)?.rows.push({ label: a, text: b, value: c });
    }
  });

  return {
    title: cell(rows[0], 0),
    serves: known(meta["serves"] ?? ""),
    time: known(meta["time"] ?? ""),
    cookedOn: known(meta["cooked on"] ?? ""),
    ingredients,
    steps,
    info,
  };
}

function headerIndex(rows: Rows, firstColumn: string) {
  const at = rows.findIndex((row) => cell(row, 0).toLowerCase() === firstColumn);
  const names = (rows[at] ?? []).map((name) => name.trim().toLowerCase());
  return { at, col: (name: string) => names.indexOf(name) };
}

function parseMeatGuide(rows: Rows): MeatGuide | null {
  const { at, col } = headerIndex(rows, "meat");
  if (at < 0) return null;
  const note = (label: string) =>
    cell(
      rows.slice(0, at).find((row) => cell(row, 0).toLowerCase() === label),
      1,
    );
  return {
    safety: note("safety"),
    thermometer: note("thermometer"),
    rows: rows
      .slice(at + 1)
      .filter((row) => cell(row, 0) && cell(row, 1))
      .map((row) => ({
        meat: cell(row, 0),
        cut: cell(row, col("cut")),
        size: cell(row, col("size")),
        how: cell(row, col("how")),
        heat: cell(row, col("heat")),
        doneness: cell(row, col("doneness")),
        time: cell(row, col("time")),
        takeOffAt: cell(row, col("take off at")),
        afterResting: cell(row, col("after resting")),
        rest: cell(row, col("rest")),
        notes: cell(row, col("notes")),
        source: cell(row, col("source")),
      })),
  };
}

export function parseWorkbook(tabs: Workbook): RecipeBook {
  const problems: string[] = [];
  const recipes: Recipe[] = [];
  const list = tabs[LIST_TAB] ?? [];
  const { at, col } = headerIndex(list, "recipe");
  if (at < 0) problems.push(`The "${LIST_TAB}" tab has no "Recipe" heading row.`);

  const seen = new Set<string>();
  (at < 0 ? [] : list.slice(at + 1)).forEach((row) => {
    const name = cell(row, 0);
    if (!name) return;
    const tabName = cell(row, col("tab name")) || name;
    const tab = tabs[tabName];
    if (!tab) {
      problems.push(`"${name}" is listed, but there is no tab called "${tabName}".`);
      return;
    }
    const parsed = parseTab(tab);
    if (!parsed.steps.length || !parsed.ingredients.some((group) => group.items.length)) {
      problems.push(`The "${tabName}" tab is missing its ingredients or method.`);
      return;
    }
    const slug = slugify(tabName);
    if (seen.has(slug)) {
      problems.push(`"${tabName}" is listed more than once.`);
      return;
    }
    seen.add(slug);
    const time = parsed.time || cell(row, col("time"));
    recipes.push({
      ...parsed,
      slug,
      title: parsed.title || name,
      type: cell(row, col("type")) || "Other",
      time,
      shortTime: cell(row, col("short time")) || time,
      minutes: Number.parseFloat(cell(row, col("minutes"))) || 0,
      mainIngredients: cell(row, col("main ingredients")),
      photoUrl: safePhoto(cell(row, col("photo link"))),
    });
  });

  return { recipes, meatGuide: parseMeatGuide(tabs[MEAT_TAB] ?? []), problems };
}

export type TimeFilter = "any" | "under-30" | "30-to-60" | "slow";

/** A recipe with no minutes in the sheet only shows under "any". */
export function matchesTime(recipe: Recipe, filter: TimeFilter): boolean {
  const { minutes } = recipe;
  if (filter === "any") return true;
  if (!minutes) return false;
  if (filter === "under-30") return minutes < 30;
  if (filter === "30-to-60") return minutes >= 30 && minutes <= 60;
  return minutes > 60;
}

export function matchesSearch(recipe: Recipe, search: string): boolean {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const text = [
    recipe.title,
    recipe.type,
    recipe.mainIngredients,
    ...recipe.ingredients.flatMap((group) => group.items.map((item) => item.name)),
  ]
    .join(" ")
    .toLowerCase();
  return words.every((word) => text.includes(word));
}

/**
 * Seconds for a countdown, or 0 when the time is not something to count down.
 * A range starts at its lower number, because that is when to check the food.
 */
export function timerSeconds(time: string): number {
  if (/^(last|flip|at|to)\b/i.test(time.trim())) return 0;
  const match = /([\d.]+)(?: to [\d.]+)?\s*(sec|min|hour)/i.exec(time);
  if (!match) return 0;
  const unit = { sec: 1, min: 60, hour: 3600 }[(match[2] ?? "").toLowerCase()] ?? 0;
  return Math.round(Number.parseFloat(match[1] ?? "0") * unit);
}
=====END FILE=====

=====FILE src/lib/recipe-sheet.test.ts cff2e47e1ac112c42ab94540b9371cdd978692e69a68af358a9bdbd1eb16de01=====
import { describe, expect, it } from "vitest";

import snapshot from "@/data/sheet-snapshot.json";
import { artColours, artLayers, ingredientColour } from "@/lib/ingredient-colours";
import {
  matchesSearch,
  matchesTime,
  parseUses,
  parseWorkbook,
  timerSeconds,
  type Workbook,
} from "@/lib/recipe-sheet";

const book = parseWorkbook(snapshot.tabs as Workbook);
const find = (slug: string) => {
  const recipe = book.recipes.find((item) => item.slug === slug);
  if (!recipe) throw new Error(`No recipe called ${slug}`);
  return recipe;
};

describe("recipe sheet", () => {
  it("reads every recipe with no problems", () => {
    expect(book.problems).toEqual([]);
    expect(book.recipes).toHaveLength(14);
    for (const recipe of book.recipes) {
      expect(recipe.minutes, recipe.title).toBeGreaterThan(0);
      expect(recipe.shortTime, recipe.title).not.toBe("");
      expect(recipe.mainIngredients, recipe.title).not.toBe("");
      expect(recipe.info.map((section) => section.heading)).toContain("Gluten check");
    }
  });

  it("reads the ribs exactly", () => {
    const ribs = find("smoked-pork-ribs");
    expect(ribs.serves).toBe("4");
    expect(ribs.ingredients.map((group) => group.heading)).toEqual(["Ingredients", "Dry rub"]);
    expect(ribs.steps).toHaveLength(8);
    const wrap = ribs.steps.find((step) => step.name === "Wrap");
    expect(wrap?.time).toBe("2 hours");
    expect(wrap?.uses).toEqual([
      { amount: "40 g", name: "butter" },
      { amount: "60 to 100 g", name: "BBQ sauce or apple juice" },
    ]);
  });

  it("never shows the words not recorded", () => {
    expect(JSON.stringify(book)).not.toMatch(/not recorded/i);
  });

  it("reads the meat guide", () => {
    expect(book.meatGuide?.rows).toHaveLength(39);
    expect(book.meatGuide?.safety).toContain("63°C");
    const steak = book.meatGuide?.rows.find(
      (row) => row.cut === "Steak" && row.size === "2 cm" && row.doneness === "Medium rare",
    );
    expect(steak?.takeOffAt).toBe("53°C");
    expect(steak?.time).toBe("3 min a side");
  });

  it("reports a missing tab and still reads the rest", () => {
    const tabs = { ...(snapshot.tabs as Workbook) };
    delete tabs["Rocky Road"];
    const partial = parseWorkbook(tabs);
    expect(partial.recipes).toHaveLength(13);
    expect(partial.problems).toHaveLength(1);
  });

  it("splits step ingredients", () => {
    expect(parseUses("40 g: butter; oil")).toEqual([
      { amount: "40 g", name: "butter" },
      { amount: "", name: "oil" },
    ]);
    expect(parseUses("")).toEqual([]);
  });

  it("filters by time and by ingredient", () => {
    expect(book.recipes.filter((item) => matchesTime(item, "under-30"))).toHaveLength(8);
    expect(book.recipes.filter((item) => matchesTime(item, "30-to-60"))).toHaveLength(4);
    expect(book.recipes.filter((item) => matchesTime(item, "slow"))).toHaveLength(2);
    expect(book.recipes.filter((item) => matchesSearch(item, "honey"))).toHaveLength(3);
  });

  it("knows which times are countdowns", () => {
    expect(timerSeconds("2 hours")).toBe(7200);
    expect(timerSeconds("5.5 to 6 min")).toBe(330);
    expect(timerSeconds("60 to 90 sec")).toBe(60);
    expect(timerSeconds("Every 15 min")).toBe(900);
    for (const time of [
      "Last 20 min",
      "At 74°C",
      "To 45°C",
      "Now",
      "93 to 96°C",
      "See times",
      "",
    ]) {
      expect(timerSeconds(time), time).toBe(0);
    }
  });

  it("gives an ingredient the same colour in the list and in the step", () => {
    expect(ingredientColour("butter, in lumps (20 g per rack)")).toBe(ingredientColour("butter"));
    for (const recipe of book.recipes) {
      const items = recipe.ingredients.flatMap((group) => group.items.map((item) => item.name));
      const listed = new Set(items.map(ingredientColour));
      for (const use of recipe.steps.flatMap((step) => step.uses)) {
        // "oil, salt and pepper" is one line in the list, but three dots in the steps.
        const shared = items.some(
          (item) => item.includes(",") && item.includes(use.name.split(" ").at(-1) ?? ""),
        );
        const same = listed.has(ingredientColour(use.name));
        expect(same || shared, `${recipe.title}: ${use.name}`).toBe(true);
      }
    }
  });

  it("draws the same picture every time", () => {
    const names = find("smoked-pork-ribs").ingredients.flatMap((g) => g.items.map((i) => i.name));
    const colours = artColours(names);
    expect(colours.length).toBeGreaterThan(3);
    expect(artLayers("Smoked pork ribs", colours)).toEqual(artLayers("Smoked pork ribs", colours));
  });
});
=====END FILE=====

=====FILE src/lib/ingredient-colours.ts ee048dd1e08f79db64a320e2a80f93f936970eb93c8ddc8aa9ea0b1e9540b08d=====
/**
 * Each ingredient's own colour, used for the small dots and the recipe artwork.
 * Order matters: the first rule that matches wins, so specific names sit above general ones.
 * To give a new ingredient its own colour, add a line above anything more general.
 */
const RULES: [RegExp, string][] = [
  [/pork ribs/i, "#8f3a26"], // pork ribs
  [/brisket/i, "#7a2e22"], // brisket
  [/scotch fillet/i, "#a8322c"], // scotch fillet
  [/porterhouse/i, "#a8322c"], // porterhouse
  [/steak/i, "#a8322c"], // steak
  [/chicken/i, "#e9b283"], // chicken
  [/\bham\b/i, "#e0858a"], // ham
  [/guanciale|pancetta/i, "#d9766c"], // pancetta
  [/mustard/i, "#dfa21f"], // mustard
  [/tallow or/i, "#e9d9ad"], // tallow or oil
  [/tallow, ghee|fat for the pan/i, "#e9d9ad"], // fat for the pan
  [/butter/i, "#f6d876"], // butter
  [/bbq sauce or/i, "#7a3018"], // BBQ sauce or apple juice
  [/bbq sauce/i, "#5a1f14"], // BBQ sauce
  [/brown sugar/i, "#a8693a"], // brown sugar
  [/paprika/i, "#c8401e"], // smoked paprika
  [/chilli/i, "#b5261b"], // chilli powder
  [/garlic powder/i, "#ead9ae"], // garlic powder
  [/onion powder/i, "#d9b380"], // onion powder
  [/sweet & sour/i, "#d8482a"], // Sweet & Sour Sauce
  [/spring onion/i, "#7fa445"], // spring onions
  [/onion/i, "#cf9a5c"], // onion
  [/capsicum/i, "#d63a2b"], // capsicum
  [/carrot/i, "#ee7d22"], // carrot
  [/ginger/i, "#dcb56a"], // ginger
  [/orange/i, "#f59a23"], // orange
  [/garlic/i, "#efe0bb"], // garlic
  [/thyme/i, "#6d8a45"], // thyme
  [/vinegar/i, "#efe3ab"], // rice vinegar
  [/cornflour/i, "#f4ecd8"], // maize cornflour
  [/flour/i, "#f1e6cf"], // GF plain flour
  [/yolk/i, "#f7ad22"], // egg yolks
  [/breadcrumbs/i, "#cf8c3c"], // GF breadcrumbs
  [/mayo/i, "#f3e9c0"], // mayonnaise
  [/egg/i, "#f9c948"], // egg
  [/provolone/i, "#f3dc8c"], // provolone
  [/processed/i, "#f2a02f"], // processed cheese
  [/roll|baguette/i, "#d0954c"], // GF rolls
  [/spaghetti/i, "#ecca74"], // GF spaghetti
  [/pecorino/i, "#f1e4b4"], // pecorino
  [/^salt|^(fine|coarse|sea|flaky) salt/i, "#e9e4dc"], // salt
  [/oil/i, "#e6c84a"], // oil
  [/pepper/i, "#2f2a28"], // black pepper
  [/maple/i, "#9c4c1c"], // maple syrup
  [/honey/i, "#e8a317"], // honey
  [/clove/i, "#4a2b1c"], // cloves
  [/macadamia/i, "#e5cc98"], // macadamias
  [/broccolini/i, "#3f7d3a"], // broccolini
  [/lemon/i, "#f5d72f"], // lemon
  [/tomato paste/i, "#b92b1c"], // tomato paste
  [/pineapple/i, "#f5c731"], // pineapple juice
  [/tamari/i, "#3b1d14"], // GF tamari
  [/dark choc/i, "#3c1f16"], // dark chocolate
  [/milk choc/i, "#8a5433"], // milk chocolate
  [/marshmallow/i, "#f6cfd6"], // marshmallows
  [/shortbread/i, "#d8a45c"], // GF shortbread
  [/coconut/i, "#f3ecdc"], // coconut
  [/raspberr/i, "#c41f4b"], // raspberries
  [/vodka/i, "#cfe0e4"], // vodka
  [/liqueur/i, "#2c1610"], // coffee liqueur
  [/espresso/i, "#5b3421"], // espresso
  [/sugar syrup/i, "#ecd8a6"], // sugar syrup
  [/coffee beans/i, "#3a2015"], // coffee beans
  [/\bice\b/i, "#d5e6ec"], // ice
  [/water/i, "#c9dfe8"], // water
  [/salt/i, "#e9e4dc"], // salt
  [/pellet/i, "#b98b5a"], // wood pellets
];

/** Used for ingredients with no rule yet. Picked by name, so the colour never changes. */
const SPARE = [
  "#b5533c",
  "#d9a441",
  "#7d8f4e",
  "#8c5a3c",
  "#c9785d",
  "#5f7f73",
  "#a65e7a",
  "#d6b98c",
];

/** Pantry staples that would only muddy the artwork. */
const NOT_IN_ART = /\b(oil|water|salt|pellets|flour|cornflour|ice|vinegar|ghee|pepper)\b/i;

function hash(value: string): number {
  let total = 0;
  for (const letter of value) total = (Math.imul(total, 31) + letter.charCodeAt(0)) >>> 0;
  return total;
}

export function ingredientColour(name: string): string {
  const rule = RULES.find(([pattern]) => pattern.test(name));
  return rule?.[1] ?? SPARE[hash(name.toLowerCase()) % SPARE.length] ?? "#b5533c";
}

/** Up to seven colours in recipe order, main ingredient first, with no repeats. */
export function artColours(ingredientNames: string[]): string[] {
  const colours: string[] = [];
  for (const name of ingredientNames) {
    if (NOT_IN_ART.test(name)) continue;
    const colour = ingredientColour(name);
    if (!colours.includes(colour)) colours.push(colour);
  }
  return colours.length ? colours.slice(0, 7) : [ingredientColour(ingredientNames[0] ?? "recipe")];
}

/**
 * Soft layers for an SVG with viewBox "0 0 600 300" and preserveAspectRatio="none".
 * Paint `colours[0]` as a full rectangle first, then these paths in order.
 * The same title always gives the same picture, on the server and in the browser.
 */
export function artLayers(title: string, colours: string[]): { colour: string; path: string }[] {
  let seed = hash(title);
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const weights = colours.map((_, index) => (index ? 1.15 - 0.09 * index + random() * 0.55 : 2.1));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let y = 0;
  return colours.flatMap((colour, index) => {
    const top = y;
    y += ((weights[index] ?? 0) / total) * 300;
    if (!index) return [];
    const point = () => Math.round(top + (random() - 0.5) * 46);
    const path =
      `M0 ${point()}C90 ${point()} 130 ${point()} 210 ${point()}` +
      `S350 ${point()} 420 ${point()}S560 ${point()} 600 ${point()}V300H0Z`;
    return [{ colour, path }];
  });
}
=====END FILE=====

=====FILE src/lib/sheet-source.server.ts 560a4f9b9b8899d4ee0ffeee5ece6ca4a180a580d2dab2c784a137150b1d7163=====
import snapshot from "@/data/sheet-snapshot.json";
import type { Workbook } from "@/lib/recipe-sheet";

export type SheetSource = {
  tabs: Workbook;
  /** "live" is the real Google Sheet. "saved" is the copy kept in this repo. */
  from: "live" | "saved";
  /** The date of the saved copy as YYYY-MM-DD, or "" when live. */
  savedOn: string;
};

/**
 * The ONLY place that knows where recipes come from.
 *
 * Lovable replaces the body of this function with a call to its Google Sheets connector.
 * Until then it returns the saved copy, so everything else can be built and tested.
 * If a live read ever fails, log the error and return savedCopy().
 */
export async function readSheet(): Promise<SheetSource> {
  return savedCopy();
}

export function savedCopy(): SheetSource {
  return { tabs: snapshot.tabs as Workbook, from: "saved", savedOn: snapshot.savedOn };
}
=====END FILE=====

=====FILE src/lib/recipe-book.functions.ts f6cf3bca44a885a6792b2c96fa5a61a4ce6b4d7681374cfe2e09c0780ad6b69e=====
import { createServerFn } from "@tanstack/react-start";

import { parseWorkbook } from "@/lib/recipe-sheet";
import { readSheet } from "@/lib/sheet-source.server";

/** Runs on the server only, so the sheet's address and any keys never reach the browser. */
export const getRecipeBook = createServerFn({ method: "GET" }).handler(async () => {
  const { tabs, from, savedOn } = await readSheet();
  const book = parseWorkbook(tabs);
  for (const problem of book.problems) console.warn(`Recipe sheet: ${problem}`);
  return { ...book, from, savedOn };
});
=====END FILE=====

=====FILE src/lib/recipe-book.query.ts 4fae11ddc13a95c58a4b5e30b1df0bc56a7227f6d48bac69068e72a1a3b7a0a3=====
import { queryOptions } from "@tanstack/react-query";

import { getRecipeBook } from "@/lib/recipe-book.functions";

/** One shared query, so moving between pages never reads the sheet twice in a minute. */
export const recipeBookQuery = queryOptions({
  queryKey: ["recipe-book"],
  queryFn: () => getRecipeBook(),
  staleTime: 60_000,
});
=====END FILE=====

