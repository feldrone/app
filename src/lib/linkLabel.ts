/**
 * Label for a link in a list (footer columns, menus): the same wording as the
 * page title, without the final full stop some titles carry (« Rejoindre le
 * réseau. »). Titles keep their punctuation where they are headings.
 */
export function linkLabel(text: string): string {
  return text.replace(/[.\u06D4]\s*$/u, "").trimEnd();
}
