import { FONT_OPTIONS, fontStack } from "./siteSettings";

/**
 * Per-paragraph formatting chosen in the admin (alignment, size, bold, colour...).
 *
 * It is stored next to the text it belongs to, never inside it, so existing content keeps working:
 *   About            paragraphs[i]            -> paragraphStyles[i]
 *   Custom section   content[i]               -> contentStyles[i]
 *   Experience item  desc                     -> descStyle
 *   Projects item    desc                     -> descStyle
 *   Testimonial      feedback                 -> feedbackStyle
 *   Contact          introText                -> introStyle
 * Every value is checked against the lists below, so nothing unexpected can reach the page.
 */

export const TEXT_ALIGNS = ["left", "center", "right", "justify"];

export const TEXT_SIZES = [
  { value: "", label: "Normal", css: null },
  { value: "xs", label: "Extra small", css: "0.75rem" },
  { value: "sm", label: "Small", css: "0.875rem" },
  { value: "base", label: "Medium", css: "1rem" },
  { value: "lg", label: "Large", css: "1.125rem" },
  { value: "xl", label: "Larger", css: "1.25rem" },
  { value: "2xl", label: "Big", css: "1.5rem" },
  { value: "3xl", label: "Bigger", css: "1.875rem" },
  { value: "4xl", label: "Huge", css: "2.25rem" },
];

export const TEXT_COLORS = [
  { value: "", label: "Normal", css: null, swatch: "#374151" },
  { value: "dark", label: "Dark", css: "#111827", swatch: "#111827" },
  { value: "muted", label: "Soft grey", css: "rgba(17, 24, 39, 0.6)", swatch: "#9ca3af" },
  { value: "accent", label: "Blue", css: "var(--color-primary)", swatch: "#1d6fb4" },
  { value: "red", label: "Red", css: "#b42318", swatch: "#b42318" },
  { value: "green", label: "Green", css: "#067647", swatch: "#067647" },
];

export const TEXT_FONTS = [
  { value: "", label: "Site font" },
  ...FONT_OPTIONS.map((f) => ({ value: f.value, label: f.label })),
];

const has = (list, v) => list.some((o) => o.value === v);

export function normalizeTextStyle(raw) {
  const s = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  return {
    align: TEXT_ALIGNS.includes(s.align) ? s.align : "",
    size: has(TEXT_SIZES, s.size) ? s.size : "",
    color: has(TEXT_COLORS, s.color) ? s.color : "",
    font: has(TEXT_FONTS, s.font) ? s.font : "",
    bold: typeof s.bold === "boolean" ? s.bold : undefined,
    italic: typeof s.italic === "boolean" ? s.italic : undefined,
    underline: s.underline === true,
  };
}

/** Inline style for a paragraph, or undefined when nothing was changed (keeps the default design). */
export function textStyleCss(raw) {
  const s = normalizeTextStyle(raw);
  const css = {};
  if (s.align) css.textAlign = s.align;
  if (s.size) css.fontSize = TEXT_SIZES.find((o) => o.value === s.size).css;
  if (s.color) css.color = TEXT_COLORS.find((o) => o.value === s.color).css;
  if (s.font) css.fontFamily = fontStack(s.font);
  if (s.bold !== undefined) css.fontWeight = s.bold ? 700 : 400;
  if (s.italic !== undefined) css.fontStyle = s.italic ? "italic" : "normal";
  if (s.underline) css.textDecoration = "underline";
  return Object.keys(css).length ? css : undefined;
}

export const isTextStyled = (raw) => textStyleCss(raw) !== undefined;
