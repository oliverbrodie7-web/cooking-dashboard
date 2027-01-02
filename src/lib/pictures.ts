/**
 * Which drawing goes with an ingredient or a recipe, going by the words in its name.
 * The drawings are in public/pictures, made by scripts/pictures/make.mjs.
 * Order matters: the first rule that matches wins, so specific names sit above general ones.
 */

/** Devices keep pictures for a long time, so this goes up by one whenever a drawing changes. */
const PICTURES = "/pictures/1";

/**
 * The two looks. On the page they are called Kitchen and Bistro.
 * Day pages use dark stoneware, Night pages use pale stoneware.
 */
export type Look = "day" | "night";

export const pictureAddress = (set: "dish" | "ingredient", kind: string, look: Look): string =>
  `${PICTURES}/${look}/${set}/${kind}.webp`;

/** An empty bowl, filled with the ingredient's own colour, for anything without a drawing. */
export const EMPTY_BOWL = "empty-bowl";

const INGREDIENTS: [RegExp, string][] = [
  // Names that hold another ingredient's word
  [
    /\bscales?\b|thermometer|tongs|knife|ruler|skewers|baking paper|^foil\b|with a lid|toothpick|\b(string|twine)\b/,
    "tools",
  ],
  [/^(\w+ )?water\b(?!melon|cress)/, "water"],
  [/^((cooking|fine|coarse|sea|flaky|kosher|rock|table|garlic) )*salt\b|^oil, salt/, "salt"],
  [/marshmallow/, "marshmallows"],
  [/mushroom|portobello|shiitake/, "mushrooms"],
  [/raspberr/, "raspberries"],
  [/strawberr/, "strawberries"],
  [/blueberr|blackberr|blackcurrant/, "blueberries"],
  [/cranberr|sultana|raisin|currants|dried (fruit|apricot)|\bdates?\b|prunes?\b/, "dried-fruit"],
  [/butternut|pumpkin(?! seed)/, "pumpkin"],
  [/(kaffir |makrut )?lime leaves|curry leaves/, "bay-leaves"],
  [/corn tortilla/, "tortillas"],
  [/corn chips/, "biscuits"],
  [/(sesame|peanut|walnut|almond|avocado|sunflower|truffle|macadamia) oil/, "oil"],
  [/coconut (milk|cream)/, "cream"],
  [/coconut (oil|water)/, "oil"],
  [/coconut (sugar|aminos)/, "brown-sugar"],
  [/coconut/, "coconut"],
  [/peanut butter|almond butter|tahini|hummus|nutella/, "nut-paste"],
  [/butter ?milk|almond milk/, "milk"],
  [/butter (beans?)|cannellini|white beans/, "chickpeas"],
  [/(chicken|beef|lamb|vegetable|veggie|veg|fish|bone) (stock|broth)|\bstock\b|\bbroth\b/, "stock"],
  [/fish sauce|worcestershire|tamari|soy sauce|aminos|oyster sauce|hoisin|teriyaki/, "soy-sauce"],
  [/(bbq|barbecue|barbeque) (sauce|glaze)|pulled pork sauce/, "bbq-sauce"],
  [
    /sriracha|kimchi|adobo|hot sauce|chilli (sauce|paste|oil|crisp|jam)|tabasco|gochujang|harissa|sambal/,
    "chilli-sauce",
  ],
  [/sweet (and|&) sour|sweet chilli|sticky (sauce|glaze)/, "sweet-sauce"],
  [/curry paste|satay|miso|massaman|laksa paste/, "curry-paste"],
  [/tomato paste/, "tomato-paste"],
  [
    /passata|tomato sauce|ketchup|pizza sauce|(crushed|tinned|canned|diced|peeled) tomato|napoli|salsa\b/,
    "tomato-sauce",
  ],
  [/chimichurri|salsa verde/, "chimichurri"],
  [/pesto|guacamole/, "pesto"],
  [
    /mayo|aioli|cream cheese|mascarpone|sour cream|creme fraiche|ricotta|yog(h)?urt|tzatziki|ranch|tartare|white sauce|bechamel/,
    "white-sauce",
  ],
  [/mustard (powder|seed)/, "yellow-spice"],
  [/mustard/, "mustard"],
  [/\bsauce\b/, "tomato-sauce"],
  // Meat and fish
  [/\b(duck|goose|beef|pork|lamb|bacon|chicken) (fat|tallow|dripping|lard)\b/, "melted-fat"],
  [
    /(chicken|lamb) (drumstick|wing|shank)|drumsticks?\b|\bwings\b|wingette|shanks?\b/,
    "drumsticks",
  ],
  [
    /beef cheek|diced (beef|lamb|pork)|(stewing|casserole|gravy) (beef|steak)|chuck|(beef|lamb|pork) (strips|cubes|pieces)/,
    "diced-meat",
  ],
  [/mince(?!d)|ground (beef|pork|lamb|turkey|chicken)/, "mince"],
  [/\bribs?\b(?! ?eye)(?!.*(celery|capsicum))|asado/, "raw-ribs"],
  [/brisket/, "raw-brisket"],
  [/porterhouse|t-?bone/, "raw-porterhouse"],
  [/steak|scotch fillet|skirt|rib ?eye|sirloin|eye fillet|rump\b|flank/, "raw-steak"],
  [/prosciutto|guanciale|pancetta|bacon|speck/, "bacon"],
  [/\bham\b/, "ham"],
  [/cutlets|lamb rack|rack of lamb|(lamb|pork) chops?/, "cutlets"],
  [/pepperoni|salami/, "pepperoni"],
  [/chorizo/, "chorizo"],
  [/sausage|bratwurst|hot dog|frankfurt|kransky/, "sausages"],
  [/meatball/, "meatballs"],
  [/prawn|shrimp/, "prawns"],
  [/salmon|ocean trout/, "salmon"],
  [
    /\bfish\b|barramundi|snapper|\bcod\b|flathead|\btuna\b|anchov|kingfish|whiting|basa|\bling\b/,
    "fish",
  ],
  [/chicken|turkey|\bduck\b/, "raw-chicken"],
  [/\b(lamb|beef|pork|veal|wagyu)\b(?!.*(fat|tallow|dripping|rub|seasoning|stock))/, "raw-roast"],
  // Dairy and eggs
  [/yolk/, "egg-yolks"],
  [/egg ?plant|aubergine/, "eggplant"],
  [/\beggs?\b(?! noodles)/, "eggs"],
  [/breadcrumb|\bcrumbs\b|panko|\bcrumb\b/, "breadcrumbs"],
  [/butter|ghee(?!.*tallow)|margarine/, "butter"],
  [/f(et|ett)a\b|goat.?s? cheese|hall?oumi|paneer/, "feta"],
  [/bocconcini|burrata|fresh mozzarella|buffalo mozzarella/, "mozzarella"],
  [
    /provolone|processed cheese|(cheese|cheddar) slices|sliced cheese|american cheese|swiss/,
    "cheese-slices",
  ],
  [
    /cheddar|parmesan|pecorino|parmigiano|\bgrana\b|mozzarella|(grated|shredded) cheese|tasty cheese/,
    "grated-cheese",
  ],
  [/cheese|gruyere|brie\b|camembert|gouda/, "cheese"],
  [/tofu|tempeh/, "tofu"],
  [/cream of tartar/, "white-powder"],
  [/cream\b/, "cream"],
  // Juices, then the fruit
  [/lemon ?juice|lime juice|juice of/, "lemon-juice"],
  [/orange.*juice|juice.*orange|pineapple juice|mango juice/, "orange-juice"],
  [/apple (juice|cider)(?! vinegar)|\bcider\b(?! vinegar)|ginger beer/, "apple-juice"],
  [/lemongrass/, "spring-onions"],
  [/lemon/, "lemon"],
  [/\blimes?\b/, "lime"],
  [/orange|mandarin|clementine/, "orange"],
  // Spices and dry things
  [/garlic (powder|granules|salt)|ground ginger|ginger powder/, "garlic-powder"],
  [/onion (powder|granules|flakes)/, "onion-powder"],
  [/paprika/, "paprika"],
  [/chilli flakes|red pepper flakes|aleppo/, "chilli-flakes"],
  [
    /(chilli|chili|cayenne|chipotle).*(powder|pepper|ground)|ground chilli|cayenne|taco seasoning/,
    "chilli-powder",
  ],
  [/sumac/, "sumac"],
  [/turmeric|curry powder|saffron/, "yellow-spice"],
  [/cinnamon (stick|quill)/, "cinnamon-sticks"],
  [/star anise/, "star-anise"],
  [/bay lea(f|ves)/, "bay-leaves"],
  [/sesame|sunflower seed|pumpkin seed|pepita|pine nut|linseed|hemp seed/, "seeds"],
  [/(cumin|coriander|fennel|caraway|chia|poppy|nigella|celery) seed|dukkah/, "dark-seeds"],
  [/cloves?\b(?!.*garlic)(?<!garlic cloves?)/, "cloves"],
  [
    /cumin|cinnamon|garam masala|nutmeg|allspice|mixed spice|ground coriander|cardamom|five.?spice|ras el hanout|baharat/,
    "brown-spice",
  ],
  [/\bdried (?!chilli)|italian herbs|mixed herbs|oregano|za.?atar/, "dried-herbs"],
  [/seasoning|\brub\b/, "rub"],
  [/capsicum|(red|green|bell|yellow) peppers?\b/, "capsicum"],
  [/pepper(?!on)|peppercorn/, "pepper"],
  [/pellets|wood ?chips/, "wood-pellets"],
  [/vanilla/, "vanilla"],
  [/cocoa|cacao|drinking chocolate/, "cocoa"],
  [/brown sugar|palm sugar|raw sugar|demerara|muscovado|sugar.*brown/, "brown-sugar"],
  [/sugar/, "white-sugar"],
  [/yeast/, "yeast"],
  [/almond (meal|flour)|polenta|cornmeal|semolina/, "garlic-powder"],
  [
    /flour|starch|arrowroot|fioreglut|baking (powder|soda)|bicarb|psyllium|xanthan|gelatine?|milk powder|protein powder/,
    "white-powder",
  ],
  // Liquids
  [/balsamic|red wine vinegar|black vinegar|malt vinegar/, "dark-vinegar"],
  [/vinegar|verjuice/, "vinegar"],
  [/red wine|\bport\b|shiraz|merlot|pinot|cabernet/, "red-wine"],
  [/white wine|champagne|prosecco|sherry|mirin|sake|shaoxing/, "white-wine"],
  [/kahl|coffee liqueur/, "coffee-liqueur"],
  [/vodka|\bgin\b|white rum|tequila|soda water|tonic|cointreau|triple sec/, "clear-spirit"],
  [/whisk(e)?y|bourbon|brandy|\brum\b|cognac|aperol|campari/, "dark-spirit"],
  [/espresso|coffee/, "espresso"],
  [/ice cubes|^ice$|crushed ice/, "ice"],
  [/maple|syrup|molasses|treacle|caramel/, "syrup"],
  [/honey|agave/, "honey"],
  [/\bjam\b|marmalade|cranberry sauce|redcurrant jelly/, "jam"],
  [/tallow|\blard\b|dripping|\bghee\b|melted|\bfat\b/, "melted-fat"],
  [/\boils?\b|cooking spray/, "oil"],
  [/gravy/, "stock"],
  // Vegetables and herbs
  [/sweet potato|kumara/, "sweet-potato"],
  [/potato|\bspuds\b/, "potatoes"],
  [/spring onion|scallion|shallots? greens|leeks?\b|chives/, "spring-onions"],
  [/(red|spanish) onion|shallot|eschalot/, "red-onion"],
  [/onion/, "onion"],
  [/garlic/, "garlic"],
  [/ginger|galangal|fresh turmeric/, "ginger"],
  [/carrot|parsnip/, "carrots"],
  [/broccoli/, "broccoli"],
  [/cauliflower/, "cauliflower"],
  [/red cabbage|radicchio/, "red-cabbage"],
  [/cabbage|brussels|wombok|coleslaw|\bslaw\b/, "cabbage"],
  [/lettuce|\bcos\b|iceberg|pak choy|bok choy|buk choy|choy sum/, "lettuce"],
  [/jalape|green chilli/, "green-chilli"],
  [/chilli|chili/, "red-chilli"],
  [/zucchini|courgette/, "zucchini"],
  [/cucumber|gherkin|pickles?\b/, "cucumber"],
  [/tomato/, "tomatoes"],
  [/avocado/, "avocado"],
  [/corn(?!flour)|popcorn/, "corn"],
  [/chickpea|garbanzo/, "chickpeas"],
  [/snow peas|sugar snap|green beans?|string beans?|edamame/, "green-beans"],
  [/\bpeas?\b/, "peas"],
  [/lentil|split pea|\bdal\b|\bdhal\b/, "lentils"],
  [/\bbeans?\b(?! sprouts)/, "beans"],
  [/beetroot|radish/, "beetroot"],
  [/celery|fennel|celeriac/, "celery"],
  [/asparagus/, "asparagus"],
  [/olives?\b|capers?\b/, "olives"],
  [/spinach|kale|silverbeet|rocket|arugula|watercress|salad (leaves|mix)|baby leaves/, "greens"],
  [/rosemary|thyme|sage\b/, "woody-herbs"],
  [/parsley|mint\b|coriander|basil|\bdill\b|tarragon|\bherbs?\b|cilantro|sprouts/, "leafy-herbs"],
  // Bread, pasta and grains
  [/spaghetti|linguine|fettuccine|tagliatelle|angel hair|pappardelle/, "spaghetti"],
  [/ravioli|tortellini|gnocchi|lasagne/, "ravioli"],
  [/noodle|vermicelli|ramen|udon|soba/, "noodles"],
  [/pasta|penne|rigatoni|macaroni|fusilli|risoni/, "penne"],
  [
    /rice (paper|wrapper)|tortilla|wraps?\b|taco shell|taquito|flat ?bread|pita|naan|roti/,
    "tortillas",
  ],
  [/\brice\b|risotto|arborio/, "rice"],
  [/quinoa|buckwheat|millet|\bgrains?\b/, "grains"],
  [/biscuit|cookie|cracker|shortbread/, "biscuits"],
  [/burger bun|\bbuns?\b|brioche/, "bun"],
  [/\brolls?\b|baguette/, "rolls"],
  [/dough|pizza base/, "dough"],
  [/pastry|filo/, "pastry"],
  [/bread|toast|sourdough/, "bread"],
  // Fruit, nuts and sweet things
  [/white choc/, "white-chocolate"],
  [/milk choc/, "milk-chocolate"],
  [/choc/, "chocolate"],
  [/macadamia/, "macadamias"],
  [/almond/, "almonds"],
  [/\bnuts?\b|peanut|cashew|walnut|pecan|hazelnut|pistachio/, "nuts"],
  [/pineapple/, "pineapple"],
  [/apple/, "apple"],
  [/\bpears?\b/, "pear"],
  [/banana|plantain/, "banana"],
  [/mango|peach|nectarine|apricot|papaya|rockmelon/, "mango"],
  [/cherr|grapes?\b|plums?\b|pomegranate/, "dried-fruit"],
  [/milk/, "milk"],
  [/\bwater\b/, "water"],
  [/salt/, "salt"],
  [/spice/, "brown-spice"],
  [/glaze|marinade|dressing/, "sweet-sauce"],
];

/** The drawing for an ingredient, or the empty bowl when there is none that fits. */
export function ingredientKind(name: string): string {
  const words = name.toLowerCase().trim();
  // "butter, for the mushrooms" is butter, so what comes first counts most. "canola or rice bran
  // oil" only makes sense once more of it is read.
  const tries = [words.split(/[,(:.]| or | for /)[0] ?? "", words.split(/[,(:.]/)[0] ?? "", words];
  for (const part of tries) {
    const found = INGREDIENTS.find(([rule]) => rule.test(part.trim()));
    if (found) return found[1];
  }
  return EMPTY_BOWL;
}

const DISHES: [RegExp, string][] = [
  // Sauces, glazes and dough first, as they are often named after what they go on
  [/chimichurri|salsa verde/, "chimichurri"],
  [/\bglaze$|\bmarinade$|(bbq|barbecue|barbeque) sauce$/, "glaze"],
  [/sweet (and|&) sour sauce|curry sauce/, "sweet-and-sour-sauce"],
  [/pizza dough.*(short|same day|quick)|dough balls/, "dough-balls"],
  [/dough/, "dough-rising"],
  [/pizza toppings|topping/, "pizza-toppings"],
  [/(pizza|pasta|tomato|napoli|chilli|hot) sauce$|salsa$/, "tomato-sauce"],
  // Meat
  [/asado|flanken/, "asado-ribs"],
  [/short rib|beef rib/, "short-ribs"],
  [/lamb rib/, "lamb-ribs"],
  [/\bribs\b/, "pork-ribs"],
  [
    /brisket|pulled (pork|beef|lamb)|(beef|pork|lamb) (shoulder|roast)|roast (beef|pork|lamb)|lamb shoulder/,
    "brisket",
  ],
  [
    /cheese ?steak|philly|sub\b|hot ?dog|sandwich|(?<!sausage |spring |cold )\brolls?\b|toastie/,
    "cheesesteak",
  ],
  [/porterhouse|t-?bone|tomahawk/, "porterhouse"],
  [/skirt|flank|tagliata|sliced steak|bavette/, "sliced-steak"],
  [/lamb (leg )?steak/, "lamb-steak"],
  [/steak|scotch fillet|sirloin|rib ?eye/, "pan-steak"],
  [/cutlet|lamb rack|rack of lamb|\bchops\b/, "crumbed-cutlets"],
  [/\bham\b/, "glazed-ham"],
  [/schnitzel|parm(i|y|a|igiana)\b|karaage|nuggets|katsu/, "schnitzel"],
  [/rissole|meat ?ball|patties|kofta|fritter/, "rissoles"],
  [/sausages?\b(?! rolls?)|snags|bratwurst/, "sausages"],
  // Meals
  [/sweet (and|&) sour/, "sweet-and-sour-chicken"],
  [/burger/, "burger"],
  [/taco|burrito|fajita|enchilada|quesadilla|\bwraps?\b|gyros|souvlaki|kebab/, "tacos"],
  [/pizza.*(meat|pepperoni|bbq|chicken)|(meat|pepperoni).*pizza/, "pizza-meat"],
  [/pizza|calzone|margherita/, "pizza"],
  [/soup|broth|chowder|bisque/, "soup"],
  [/stir.?fry|noodle|pad thai|chow mein|hokkien|ramen|laksa|\bpho\b/, "stir-fry"],
  [/carbonara|alfredo|cacio/, "carbonara"],
  [/ravioli|tortellini|gnocchi|lasagne/, "ravioli"],
  [/pasta|spaghetti|bolognese|penne|rag(u|ù|out)|linguine|fettuccine|mac (and|&|n)/, "pasta"],
  [
    /curry|stew|casserole|tagine|masala|korma|vindaloo|butter chicken|goulash|chilli con carne|stroganoff|shanks?\b|brais|\bdh?al\b|cheeks/,
    "curry",
  ],
  [/salad|slaw|poke\b|\bbowl\b/, "salad"],
  [/salmon|fish|barramundi|snapper|\btuna\b|trout|prawn|seafood/, "fish"],
  [/chicken|turkey|\bduck\b/, "roast-chicken"],
  // Sides
  [
    /carrots? (and|&) broccolini|broccoli|green beans|asparagus|vegetables|\bveg(gies)?\b/,
    "carrots-and-broccolini",
  ],
  [/carrot(?! cake)|parsnip|pumpkin/, "roast-carrots"],
  [/potato|\bchips\b|wedges|\bfries\b|\bmash\b/, "roast-potatoes"],
  [/garlic bread|bruschetta|crostini/, "garlic-bread"],
  [/jalape|popper|stuffed (peppers|capsicum)/, "poppers"],
  [/pancake|crepe|pikelet|waffle|hotcake|french toast/, "pancakes"],
  // Sweet things and drinks
  [/rocky road|brownie|fudge|slice\b|\bbars?\b|truffle/, "rocky-road"],
  [
    /cake|muffin|(apple|pecan|lemon|lime|cherry|berry|custard|banoffee|chocolate) (pie|tart)|tiramisu|pudding|pavlova|torte|mousse|dessert/,
    "cake",
  ],
  [/martini|coffee/, "espresso-martini"],
  [
    /cocktail|negroni|old fashioned|spritz|margarita|mojito|daiquiri|\bsour\b|highball|sangria|gin and|\bmule\b/,
    "cocktail",
  ],
  [/bread|focaccia|loaf|scone|damper|baguette/, "bread"],
];

/** The finished dish drawing that suits a recipe's title, or "" when none does. */
export function dishKind(title: string): string {
  const words = title.toLowerCase().trim();
  return DISHES.find(([rule]) => rule.test(words))?.[1] ?? "";
}

/** Every drawing in both looks, for the home screen app to keep. */
export function allPictures(): string[] {
  const ingredients = [EMPTY_BOWL, ...INGREDIENTS.map(([, kind]) => kind)];
  const dishes = DISHES.flatMap(([, kind]) => [kind, `${kind}-small`]);
  const pictures = (["day", "night"] as const).flatMap((look) => [
    ...ingredients.map((kind) => pictureAddress("ingredient", kind, look)),
    ...dishes.map((kind) => pictureAddress("dish", kind, look)),
  ]);
  return [...new Set(pictures)];
}

/** The best recipe to picture a whole type with: a finished dish before a dough or a sauce. */
export function showpiece<R extends { title: string }>(recipes: R[]): R | undefined {
  const finished = ({ title }: R) => !/dough|sauce|glaze|^$/.test(dishKind(title));
  return recipes.find(finished) ?? recipes[0];
}

type Listed = { ingredients: { items: { name: string }[] }[] };

/** The different drawings a recipe's ingredients use, in recipe order. */
const kindsIn = ({ ingredients }: Listed): string[] => [
  ...new Set(ingredients.flatMap((group) => group.items.map(({ name }) => ingredientKind(name)))),
];

const PLAIN = /^(tools|water|wood-pellets|empty-bowl|salt|pepper|oil|white-powder)$/;
const LARGE =
  /^(tools|water|wood-pellets|empty-bowl|white-powder|raw-.*|diced-meat|cutlets|drumsticks|ham|mince|meatballs|sausages|prawns|salmon|fish|dough|ravioli|spaghetti|penne|noodles|rice|rolls|bun|bread|breadcrumbs|tortillas)$/;

/** Up to three ingredients that stand in for a dish with no drawing of its own. */
export function mainKinds(recipe: Listed): string[] {
  const kinds = kindsIn(recipe);
  const best = kinds.filter((kind) => !PLAIN.test(kind));
  return (best.length ? best : kinds).slice(0, 3);
}

/** Up to three small ingredients to set around a picture of the dish. */
export const sideKinds = (recipe: Listed): string[] =>
  kindsIn(recipe)
    .filter((kind) => !LARGE.test(kind))
    .slice(0, 3);
