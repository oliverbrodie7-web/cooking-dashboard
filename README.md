# Ollie's Recipe Book

A view only website for Ollie's gluten free recipes, made for an iPad in landscape in the kitchen. It also works on a laptop and a phone.

This project was built with [Lovable](https://lovable.dev).

## What it does

- **Home page:** every recipe, with search, and filters for the type of dish and how long it takes.
- **Recipe page:** ingredients and steps you can tick off, timers, and the gluten check.
- **Cooking screen:** one large step at a time, with the screen kept on.
- **Meat guide:** temperatures and times for each cut.

Ticks and timers are kept on the device you are using. There is no login and no database, and the site never changes the recipes.

## Where the recipes come from

The recipes belong in Ollie's Google Sheet. To change one, change the sheet, not this site.

The live connection is not switched on yet. For now the site shows a saved copy of the sheet, kept in `src/data/sheet-snapshot.json`.

**To connect the live sheet, change only `src/lib/sheet-source.server.ts`.** Everything else works the same with live or saved recipes. Never put the sheet's link, its ID or any key in this repository.

For a recipe photo, put a link that starts with `https://` in the sheet's Photo link column. With no photo, or a broken link, the site draws layers in the colours of the ingredients.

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
