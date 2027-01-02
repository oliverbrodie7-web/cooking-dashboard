/**
 * Turns the sheet's "Serves" cell into a label and a value that make sense together.
 * "4" becomes Serves 4, "Makes 24" becomes Makes 24, and "16 pieces" becomes Makes 16 pieces.
 */
export function servesFact(serves: string): { label: string; text: string } {
  const [, verb, rest] = /^(makes|serves|covers) (.+)/i.exec(serves) ?? [];
  if (verb && rest) return { label: verb.charAt(0).toUpperCase() + verb.slice(1), text: rest };
  const people = /^\d+( to \d+)?( as .+| \(.*\))?$/.test(serves);
  return { label: people || !/^(about )?\d/i.test(serves) ? "Serves" : "Makes", text: serves };
}
