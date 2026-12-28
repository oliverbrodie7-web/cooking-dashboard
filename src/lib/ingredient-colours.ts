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
