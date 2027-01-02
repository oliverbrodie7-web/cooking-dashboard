import type { InfoSection } from "@/lib/recipe-sheet";

/** Minutes in a day. Times of day are minutes after midnight, such as 1110 for 6:30 pm. */
export const DAY = 1440;

const HEADING = /^For an? (\d{1,2}(?::\d{2})?\s*[ap]m) (?:breakfast|lunch|dinner)$/i;
const TIME = "(\\d{1,2})(?::(\\d{2}))?";
/** "3:15 pm", or "4:30 to 5:30 pm", where the first am or pm may be missing. */
const TIMES = new RegExp(`\\b(?:${TIME}\\s*([ap]m)?\\s+to\\s+)?${TIME}\\s*([ap]m)\\b`, "gi");

function minutes(hour = "", minute = "0", half = ""): number | null {
  const [h, m] = [Number(hour), Number(minute)];
  if (h < 1 || h > 12 || m > 59) return null;
  return (h % 12) * 60 + m + (half.toLowerCase() === "pm" ? DAY / 2 : 0);
}

const timeOfDay = (time: number) => ((time % DAY) + DAY) % DAY;
const halfOf = (time: number) => (timeOfDay(time) < DAY / 2 ? "am" : "pm");

function clock(time: number): string {
  const at = timeOfDay(time);
  return `${Math.floor(at / 60) % 12 || 12}:${String(at % 60).padStart(2, "0")}`;
}

/** 1155 becomes "7:15 pm" */
export const timeText = (time: number) => `${clock(time)} ${halfOf(time)}`;

const DAY_WORDS: Record<number, string> = { [-1]: " the day before", 1: " the next day" };
/** Empty on the day of the dinner itself. */
export function dayText(time: number): string {
  const days = Math.floor(time / DAY);
  return days < -1 ? ` ${-days} days before` : (DAY_WORDS[days] ?? "");
}

/** Every time in some words. A range gives its start and end. */
function findTimes(text: string) {
  return [...text.matchAll(TIMES)].flatMap((match) => {
    const [words, h1, m1, half1, h2, m2, half2] = match;
    const end = minutes(h2, m2, half2);
    let start = h1 ? minutes(h1, m1, half1 ?? half2) : end;
    if (start === null || end === null) return [];
    // "11:30 to 1:30 pm" starts in the morning
    if (!half1 && start > end) start -= DAY / 2;
    return [{ at: match.index, words, start, end: end < start ? end + DAY : end, range: !!h1 }];
  });
}

/** Moves every time of day in some words. Anything else, such as "90 min", stays as it is. */
function moveTimes(text: string, day: number, shift: number): string {
  let moved = "";
  let done = 0;
  for (const { at, words, start, end, range } of findTimes(text)) {
    const from = start + day * DAY + shift;
    const to = end + day * DAY + shift;
    const sameHalf = Math.floor(from / (DAY / 2)) === Math.floor(to / (DAY / 2));
    const first = sameHalf ? clock(from) : timeText(from);
    const firstDay = dayText(from) === dayText(to) ? "" : dayText(from);
    moved += text.slice(done, at);
    moved += range ? `${first}${firstDay} to ` : "";
    moved += timeText(to) + dayText(to);
    done = at + words.length;
  }
  return moved + text.slice(done);
}

const DAY_BEFORE = /\s+the day before\b/gi;

/**
 * Which day each row is on, where 0 is the day of the dinner. The rows are in order, so a time
 * earlier than the one above it is a new day, and the last row is on the day of the dinner.
 */
function rowDays(rows: InfoSection["rows"]): number[] {
  let day = 0;
  let last = -1;
  const days = rows.map((row) => {
    const time = findTimes(row.label)[0]?.start;
    if (time !== undefined) {
      if (time < last) day += 1;
      last = time;
    }
    return day;
  });
  return days.map((each) => each - day);
}

/** Reads a section such as "For a 6:30 pm dinner". Null for every other section. */
export function readTimeline(section: InfoSection) {
  const match = HEADING.exec(section.heading.trim());
  const usual = match && findTimes(match[1] ?? "")[0]?.end;
  if (!match || usual === undefined || usual === null) return null;
  const days = rowDays(section.rows);
  const first = section.rows.flatMap((row, index) => {
    const time = findTimes(row.label)[0];
    return time ? [time.start + (days[index] ?? 0) * DAY] : [];
  })[0];

  return {
    usual,
    /** Minutes from the first step to the dinner. 0 when no row has a time. */
    lead: first === undefined ? 0 : Math.max(0, usual - first),
    /** The same rows with every time moved to suit a new dinner time. */
    movedTo(dinner: number): InfoSection["rows"] {
      if (dinner === usual) return section.rows;
      const shift = dinner - usual;
      const move = (text: string, day: number) =>
        findTimes(text).length ? moveTimes(text.replace(DAY_BEFORE, ""), day, shift) : text;
      return section.rows.map((row, index) => {
        const day = days[index] ?? 0;
        return {
          label: move(row.label, day),
          text: move(row.text, day),
          value: move(row.value, day),
        };
      });
    },
  };
}

export type Timeline = NonNullable<ReturnType<typeof readTimeline>>;

/** A recipe's first timeline goes in the Eat at panel. Every other section stays on the page. */
export function splitTimeline(sections: InfoSection[]) {
  for (const section of sections) {
    const timeline = readTimeline(section);
    if (timeline) return { timeline, others: sections.filter((other) => other !== section) };
  }
  return { timeline: null, others: sections };
}

/** Today's date on this device, such as "2027-01-02", or a day after it. */
export function dateText(now: Date, daysLater = 0): string {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysLater);
  const two = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

const STEP = 5;

/**
 * Checks a dinner time at the moment it is chosen. A time that has already gone today means
 * tomorrow. `late` is set when the first step should have started by now.
 */
export function checkDinner(dinner: number, lead: number, now: Date) {
  const current = now.getHours() * 60 + now.getMinutes();
  const daysLater = dinner < current ? 1 : 0;
  const start = dinner + daysLater * DAY - lead;
  const earliest = Math.ceil((current + lead) / STEP) * STEP;
  return {
    daysLater,
    late:
      start < current
        ? {
            start: timeText(start) + (start < 0 ? " yesterday" : ""),
            earliest: timeOfDay(earliest),
            earliestDaysLater: Math.floor(earliest / DAY),
          }
        : null,
  };
}
