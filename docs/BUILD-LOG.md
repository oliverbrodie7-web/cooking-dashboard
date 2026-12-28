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
