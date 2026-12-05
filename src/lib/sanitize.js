import sanitizeHtml from "sanitize-html";
import { hasHtml } from "./richText";

/**
 * Server-only. Rich text is written in the admin, but it is still cleaned before it is saved
 * and again before it is shown: only the formatting the editor can produce is allowed, and
 * anything else (scripts, event handlers, odd links) is dropped.
 */

const COLOR = /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%/]+\)|hsla?\([\d\s.,%/deg]+\)|var\(--color-primary\))$/i;

const OPTIONS = {
  allowedTags: [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "span",
    "mark",
    "a",
    "ul",
    "ol",
    "li",
    "h2",
    "h3",
    "h4",
    "blockquote",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    span: ["style"],
    mark: ["style"],
    p: ["style"],
    h2: ["style"],
    h3: ["style"],
    h4: ["style"],
    li: ["style"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowProtocolRelative: false,
  allowedStyles: {
    "*": {
      color: [COLOR],
      "background-color": [COLOR],
      "text-align": [/^(left|center|right|justify)$/],
      "font-size": [/^\d+(\.\d+)?(px|rem|em|%)$/],
      "font-family": [/^[\w\s,"'()\-]+$/],
    },
  },
  transformTags: {
    a: (tagName, attribs) => ({
      tagName: "a",
      attribs: { href: attribs.href || "#", target: "_blank", rel: "noopener noreferrer" },
    }),
  },
};

export function sanitizeRich(value) {
  return hasHtml(value) ? sanitizeHtml(value, OPTIONS) : value;
}

const mapList = (v) => (Array.isArray(v) ? v.map(sanitizeRich) : sanitizeRich(v));
const mapItems = (list, key) =>
  Array.isArray(list) ? list.map((it) => (it && typeof it === "object" ? { ...it, [key]: sanitizeRich(it[key]) } : it)) : list;

/** Returns the sections with every rich-text field cleaned. Other data is left as it is. */
export function sanitizeSections(sections) {
  return (sections || []).map((s) => {
    const d = s.data;
    switch (s.type) {
      case "About":
        return d && !Array.isArray(d) ? { ...s, data: { ...d, paragraphs: mapList(d.paragraphs) } } : s;
      case "CustomBlock":
        return d && !Array.isArray(d) ? { ...s, data: { ...d, content: mapList(d.content) } } : s;
      case "Contact":
        return d && !Array.isArray(d) ? { ...s, data: { ...d, introText: sanitizeRich(d.introText) } } : s;
      case "Experience":
      case "Projects":
        return { ...s, data: mapItems(d, "desc") };
      case "Testimonials":
        return { ...s, data: mapItems(d, "feedback") };
      default:
        return s;
    }
  });
}
