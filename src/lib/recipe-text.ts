/**
 * Turns the sheet's "Serves" cell into a line that makes sense on its own.
 * "4" becomes "Serves 4", while "16 pieces" is already clear.
 */
export function servesText(serves: string): string {
  if (/^\d+( to \d+)?( \(.*\))?$/.test(serves)) return `Serves ${serves}`;
  if (!serves || /\d/.test(serves)) return serves;
  return `Serves: ${serves.charAt(0).toLowerCase()}${serves.slice(1)}`;
}
