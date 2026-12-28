import type { MeatRow } from "@/lib/recipe-sheet";

/** Every meat in sheet order. */
export function meatNames(rows: MeatRow[]): string[] {
  return [...new Set(rows.map((row) => row.meat))];
}

const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

export type MeatCut = {
  key: string;
  cut: string;
  /** Size, how, heat, rest and notes, one line each. */
  details: string[];
  sources: string;
  rows: MeatRow[];
};

/** Rows for one meat, with the same cut, size and heat kept together. */
export function meatCuts(rows: MeatRow[], meat: string): MeatCut[] {
  const groups = new Map<string, MeatRow[]>();
  for (const row of rows) {
    if (row.meat !== meat) continue;
    const key = [row.cut, row.size, row.heat].join("|");
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups].map(([key, group]) => {
    const all = (field: keyof MeatRow) => unique(group.map((row) => row[field]));
    const rest = all("rest").join(", ");
    return {
      key,
      cut: group[0]?.cut ?? "",
      details: [
        ...all("size"),
        all("how").join(", "),
        ...all("heat"),
        rest && `Rest: ${rest}`,
        ...all("notes"),
      ].filter(Boolean),
      sources: all("source").join(", "),
      rows: group,
    };
  });
}

/** "Just before" on its own is not a temperature, so it borrows the one after resting. */
export function takeOffText({ takeOffAt, afterResting }: MeatRow): string {
  if (/\d/.test(takeOffAt)) return takeOffAt;
  const degrees = /\d+(\.\d+)?/.exec(afterResting)?.[0];
  return degrees ? `Just under ${degrees}°C` : takeOffAt;
}

/** True when the meat ends up under the 63°C in the safety note. Chicken has its own rule. */
export function isBelow63({ meat, afterResting }: MeatRow): boolean {
  return meat.toLowerCase() !== "chicken" && Number.parseFloat(afterResting) < 63;
}
