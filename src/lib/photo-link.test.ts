import { expect, it } from "vitest";

import snapshot from "@/data/sheet-snapshot.json";
import { parseWorkbook, type Workbook } from "@/lib/recipe-sheet";

function photoFor(link: string) {
  const tabs = structuredClone(snapshot.tabs) as Workbook;
  const rows = tabs["Recipe List"] ?? [];
  const at = rows.findIndex((row) => row[0] === "Recipe");
  const first = rows[at + 1] ?? [];
  first[rows[at]?.indexOf("Photo link") ?? -1] = link;
  return parseWorkbook(tabs).recipes[0]?.photoUrl;
}

it.each([
  [
    "https://drive.google.com/file/d/abc_123-X/view?usp=drivesdk",
    "https://drive.google.com/thumbnail?id=abc_123-X&sz=w1600",
  ],
  [
    "https://drive.google.com/open?id=abc_123-X",
    "https://drive.google.com/thumbnail?id=abc_123-X&sz=w1600",
  ],
  ["https://example.com/ribs.jpg", "https://example.com/ribs.jpg"],
  ["ask Ollie for a photo", ""],
])("turns the photo link %j into %j", (link, expected) => {
  expect(photoFor(link)).toBe(expected);
});
