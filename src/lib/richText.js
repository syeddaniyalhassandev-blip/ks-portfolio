/**
 * Helpers for rich text (HTML written in the admin editor).
 *
 * Rich fields are stored as HTML strings in the same places the old plain text lived, so old
 * content keeps working: a value without any HTML tag is simply shown as plain text.
 * Lists of paragraphs (About, custom section) stay arrays; each entry is one HTML block.
 */

export const hasHtml = (s) => typeof s === "string" && /<\/?[a-z][\s\S]*?>/i.test(s);

const escapeText = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/** Plain text of a rich value (used for search engines and short summaries). */
export function stripHtml(s) {
  return String(s ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** A list of paragraphs (plain or HTML) as one HTML document for the editor. */
export function blocksToHtml(blocks) {
  const list = Array.isArray(blocks) ? blocks : blocks ? [blocks] : [];
  return list.map((b) => (hasHtml(b) ? b : `<p>${escapeText(b)}</p>`)).join("");
}

/** One HTML document from the editor back into a list of blocks (browser only). */
export function htmlToBlocks(html) {
  if (!html) return [];
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  return Array.from(doc.body.children).map((el) => el.outerHTML);
}
