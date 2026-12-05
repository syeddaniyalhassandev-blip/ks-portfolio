/**
 * Look-and-feel settings that the admin can change.
 *
 * They are stored inside the Hero section's JSON (`data.site`), so no database change is needed.
 * Everything coming from the database passes through the normalize functions below, so an
 * unknown or broken value can never reach the page: it falls back to the default.
 */

export const FONT_OPTIONS = [
  { value: "geist", label: "Geist", cssVar: "--font-geist", kind: "sans" },
  { value: "inter", label: "Inter", cssVar: "--font-inter", kind: "sans" },
  { value: "poppins", label: "Poppins", cssVar: "--font-poppins", kind: "sans" },
  { value: "montserrat", label: "Montserrat", cssVar: "--font-montserrat", kind: "sans" },
  { value: "space-grotesk", label: "Space Grotesk", cssVar: "--font-space-grotesk", kind: "sans" },
  { value: "dm-sans", label: "DM Sans", cssVar: "--font-dm-sans", kind: "sans" },
  {
    value: "playfair",
    label: "Playfair Display (serif)",
    cssVar: "--font-playfair",
    kind: "serif",
  },
  { value: "lora", label: "Lora (serif)", cssVar: "--font-lora", kind: "serif" },
];

const FONT_BY_KEY = Object.fromEntries(FONT_OPTIONS.map((f) => [f.value, f]));
const GENERIC = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
};

/** CSS font-family value for a font key, or null for "follow the body font". */
export function fontStack(key) {
  const f = FONT_BY_KEY[key];
  return f ? `var(${f.cssVar}), ${GENERIC[f.kind]}` : null;
}

export const ALIGN_OPTIONS = [
  { value: "left", label: "Left" },
  { value: "center", label: "Centre" },
  { value: "right", label: "Right" },
];
export const CONTENT_ALIGN_OPTIONS = [
  { value: "inherit", label: "As designed" },
  { value: "left", label: "Left" },
  { value: "center", label: "Centre" },
  { value: "right", label: "Right" },
  { value: "justify", label: "Justified" },
];
export const SECTION_TITLE_SIZES = [
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
  { value: "xl", label: "Extra large" },
];

export const SITE_DEFAULTS = {
  logo: { text: "KS", image: "", size: 24, font: "heading", weight: 600 },
  fonts: { heading: "geist", body: "geist" },
  textScale: 100,
  sections: {},
};

const pick = (v, allowed, fallback) => (allowed.includes(v) ? v : fallback);
const num = (v, min, max, fallback) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};
const str = (v, max = 200) => (typeof v === "string" ? v.slice(0, max) : "");
const FONT_KEYS = FONT_OPTIONS.map((f) => f.value);

export function normalizeSectionStyle(raw) {
  const s = raw && typeof raw === "object" ? raw : {};
  return {
    align: pick(s.align, ["left", "center", "right"], "center"),
    contentAlign: pick(
      s.contentAlign,
      CONTENT_ALIGN_OPTIONS.map((o) => o.value),
      "inherit"
    ),
    titleSize: pick(
      s.titleSize,
      SECTION_TITLE_SIZES.map((o) => o.value),
      "md"
    ),
  };
}

export function normalizeSite(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const logo = r.logo && typeof r.logo === "object" ? r.logo : {};
  const fonts = r.fonts && typeof r.fonts === "object" ? r.fonts : {};
  const sections = {};
  if (r.sections && typeof r.sections === "object") {
    Object.entries(r.sections).forEach(([id, v]) => {
      sections[id] = normalizeSectionStyle(v);
    });
  }
  return {
    logo: {
      text: typeof logo.text === "string" ? logo.text.slice(0, 40) : SITE_DEFAULTS.logo.text,
      image: str(logo.image, 2000),
      size: num(logo.size, 16, 64, SITE_DEFAULTS.logo.size),
      font: logo.font === "heading" || FONT_KEYS.includes(logo.font) ? logo.font : "heading",
      weight: pick(Number(logo.weight), [400, 500, 600, 700, 800], 600),
    },
    fonts: {
      heading: pick(fonts.heading, FONT_KEYS, "geist"),
      body: pick(fonts.body, FONT_KEYS, "geist"),
    },
    textScale: num(r.textScale, 85, 125, 100),
    sections,
  };
}

/** Section style for a section id (the admin preview prefixes ids with "preview-"). */
export function sectionStyleFor(site, id) {
  const key = String(id || "").replace(/^preview-/, "");
  return normalizeSectionStyle(site?.sections?.[key]);
}

/* ---------------------------- Hero ---------------------------- */

export const HERO_NAME_SIZES = [
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
];
export const HERO_VISUAL_OPTIONS = [
  { value: "schematic", label: "Robot arm drawing" },
  { value: "image", label: "My own picture" },
  { value: "none", label: "No picture" },
];
export const HERO_SHAPES = [
  { value: "rounded", label: "Rounded corners" },
  { value: "square", label: "Square corners" },
  { value: "circle", label: "Circle" },
];
export const HERO_RATIOS = [
  { value: "landscape", label: "Wide (4:3)" },
  { value: "square", label: "Square (1:1)" },
  { value: "portrait", label: "Tall (3:4)" },
];
export const HERO_VISUAL_SIZES = [
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
];

export function normalizeHero(data) {
  const d = data && typeof data === "object" ? data : {};
  return {
    align: pick(d.align, ["left", "center"], "left"),
    nameSize: pick(d.nameSize, ["sm", "md", "lg"], "md"),
    titleSize: pick(d.titleSize, ["sm", "md", "lg"], "md"),
    visual: pick(d.visual, ["schematic", "image", "none"], "schematic"),
    visualImage: str(d.visualImage, 2000),
    visualPosition: pick(d.visualPosition, ["left", "right"], "right"),
    visualShape: pick(d.visualShape, ["rounded", "square", "circle"], "rounded"),
    visualRatio: pick(d.visualRatio, ["landscape", "square", "portrait"], "landscape"),
    visualFit: pick(d.visualFit, ["cover", "contain"], "cover"),
    visualSize: pick(d.visualSize, ["sm", "md", "lg"], "md"),
  };
}
