# Recipe Book

A website for Ollie's gluten free recipes, made for an iPad in landscape in the kitchen. It also works on a laptop and a phone.

This project was built with [Lovable](https://lovable.dev).

## What it does

- **Two views:** Kitchen is white with a picture of every dish. Bistro is dark and reads like a restaurant menu. The buttons are at the top of the home page, and each device remembers its own choice. Kitchen is the usual one. In the code they are called day and night.
- **Home page:** every type has its own heading. In Kitchen the recipes under it are pictures, and a row along the top opens one type. In Bistro they are names, and the title opens one type. A small dot marks recipes not cooked before. Search looks through every type.
- **Recipe page:** a picture of the dish, ingredients and steps you can tick off, timers, the gluten check, a switch for the Not cooked before label, and a button to add a photo. Beside Start cooking, an Eat at button shows when to start for the dinner time chosen. It uses the recipe's section called For a [time] dinner if it has one. Otherwise `src/lib/dinner-plan.ts` works it out from the recipe's Time, and a recipe with no set time has no button. It opens a panel with the dinner time and the plan, and that section shows there instead of lower on the page. Changing the time moves the plan on this device until the end of the day of that dinner.
- **Cooking screen:** one large step at a time, with its ingredients pictured and a large clock, and the screen kept on.
- **Shopping list:** untick what you already have, then email the list to Ollie or copy it. The Apps Script decides the address, so a list can go nowhere else.
- **Meat guide:** temperatures and times for each cut. It opens over the home page from Meat temps. The separate page at `/meat` still works.

Ticks and timers are kept on the device you are using. There is no login and no database. The site can change only two things in the sheet: the Cooked before column and the Photo link column. It never changes anything else in the recipes. With no login, anyone who has the site's link can use that switch and add or change a photo.

Both looks share the same pages. `data-look` on the `<html>` element says which one is showing, and `src/styles.css` does the rest.

**iPad app:** add the site to the home screen from Safari and it opens full screen, at once, and without internet. `public/offline-app.js` does this and only runs in the home screen app, never in a browser tab. `src/hooks/use-kept-recipes.ts` keeps the last live recipes on the device. When the site has been updated since it was opened, it moves to the new version by itself when someone starts the app or comes back to the list of recipes. Anywhere else a button offers it. `src/lib/app-version.ts` checks each time someone comes back, and every 15 minutes.

## Where the recipes come from

The recipes belong in Ollie's Google Sheet. To change one, change the sheet, not this site.

The site asks a small Google Apps Script inside the sheet for the recipes, at most about once a minute. The script's address and key are kept in Lovable's Secrets as `RECIPE_SHEET_URL` and `RECIPE_SHEET_KEY`. Never put the sheet's link, its ID, the script's address or the key in this repository.

A page waits up to 4 seconds for the sheet. If that is not enough it shows the last copy it has, then the browser fetches the latest recipes in the background and swaps them in.

If the live sheet cannot be read, the site shows the last good reading, or the saved copy in `src/data/sheet-snapshot.json`. The home page says so when it is showing the saved copy. All of this is in `src/lib/sheet-source.server.ts`.

The Cooked before column in the Recipe List tab sets the label on each recipe. Not yet shows Not cooked before. Yes or blank shows nothing. The switch on a recipe page changes it.

The Whose dish column in the Recipe List tab says whose recipe each one is. Blank means Ollie. The home page shows a filter by person once the sheet has more than one name. The site never changes this column.

The Goes with column in the Recipe List tab links recipes that are cooked together. It holds the other recipe's Tab name, with a semicolon between names. One row is enough, because links work both ways.

To add a recipe photo, use the Add photo button on its page. The photo is kept in Ollie's private Google Drive folder and shown through the script, so nothing needs to be shared by link. A link that starts with `https://` in the sheet's Photo link column works too. With no photo, or a broken link, the site shows a drawing.

## The drawings

Every dish and ingredient has a drawing in `public/pictures`, in dark stoneware for Kitchen and pale stoneware for Bistro. `src/lib/pictures.ts` chooses one by the words in the name, so most new recipes find their own. An ingredient with no drawing shows as a bowl of its own colour. A dish with no drawing shows its main ingredients.

A recipe can have a drawing of its own. Put its link in a Drawing column in the Recipe List tab, the same way as Photo link. It should have a see-through background. The order is the photo, then that drawing, then the one chosen by name.

The drawings are code, in `scripts/pictures`. To change or add one, edit it there, add the words that choose it to `src/lib/pictures.ts`, and follow the notes at the top of `scripts/pictures/make.mjs`.

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a1f7e978-a20b-4978-b351-40220c074338).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

This project uses [Bun](https://bun.sh).

```sh
bun install
bun run dev
```

Before saving changes, run these and make sure they all pass:

```sh
bun run test
bunx tsc --noEmit
bun run lint
bun run build
```

`docs/BUILD-LOG.md` records what was built, what was checked and the choices made.
