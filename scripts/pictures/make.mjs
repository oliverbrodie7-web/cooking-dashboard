// Makes every picture in public/pictures from the drawings in this folder. Only needed after a
// drawing changes. The two tools it uses are not part of the site, so install them outside it:
//
//   mkdir -p /tmp/picture-tools && cd /tmp/picture-tools && bun init -y
//   bun add @resvg/resvg-js@2.6.2 sharp@0.34.5
//   cd - && PICTURE_TOOLS=/tmp/picture-tools node scripts/pictures/make.mjs
//
// Devices keep pictures for a long time. After changing one, raise PICTURES in src/lib/pictures.ts
// and FOLDER here by one, and delete the old folder.
import { mkdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

import { DISHES } from "./dishes.mjs";
import { RAW } from "./ingredients.mjs";
import { DEFS, seed, setDark } from "./kit.mjs";

const FOLDER = "public/pictures/1";
const tools = createRequire(`${process.env.PICTURE_TOOLS ?? process.cwd()}/package.json`);
const { Resvg } = tools("@resvg/resvg-js");
const sharp = tools("sharp");

const SETS = [
  // Each box leaves room around the drawing for its shadow. The first size is the drawn one.
  { name: "dish", drawings: DISHES, box: "-26 -26 252 252", day: [960, 560], night: [960, 560] },
  { name: "ingredient", drawings: RAW, box: "-5 -5 112 112", day: [400], night: [256] },
];

await rm(FOLDER, { recursive: true, force: true });
let count = 0;
for (const look of ["day", "night"]) {
  setDark(look === "day" ? 1 : 0);
  for (const { name, drawings, box, [look]: sizes } of SETS) {
    const folder = `${FOLDER}/${look}/${name}`;
    await mkdir(folder, { recursive: true });
    for (const [kind, draw] of Object.entries(drawings)) {
      seed(kind);
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${sizes[0]}" height="${sizes[0]}">` +
        `${DEFS}<g filter="url(#grade)">${draw()}</g></svg>`;
      if (/NaN|undefined/.test(svg)) throw new Error(`Something is missing in ${name} ${kind}`);
      const png = new Resvg(svg).render().asPng();
      for (const size of sizes) {
        const file = await sharp(png)
          .resize(size)
          .webp({ quality: 80, alphaQuality: 80, effort: 4 })
          .toBuffer();
        await writeFile(`${folder}/${kind}${size === 560 ? "-small" : ""}.webp`, file);
        count += 1;
      }
    }
  }
}
console.log(`${count} pictures made`);
