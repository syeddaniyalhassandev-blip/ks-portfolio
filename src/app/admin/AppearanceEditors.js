"use client";

import { AlignCenter, AlignLeft, AlignRight, RotateCcw } from "lucide-react";
import Logo from "@/components/Logo";
import {
  ALIGN_OPTIONS,
  CONTENT_ALIGN_OPTIONS,
  FONT_OPTIONS,
  HERO_NAME_SIZES,
  HERO_RATIOS,
  HERO_SHAPES,
  HERO_VISUAL_OPTIONS,
  HERO_VISUAL_SIZES,
  SECTION_TITLE_SIZES,
  SITE_DEFAULTS,
  fontStack,
  normalizeHero,
  normalizeSectionStyle,
} from "@/lib/siteSettings";
import { Card, ImageField, RangeField, Segmented, SelectField, TextField } from "./fields";

const ALIGN_ICONS = { left: AlignLeft, center: AlignCenter, right: AlignRight };
const withIcons = (opts) => opts.map((o) => ({ ...o, icon: ALIGN_ICONS[o.value] }));

const FONT_SELECT = FONT_OPTIONS.map((f) => ({ value: f.value, label: f.label }));
const WEIGHTS = [
  { value: "400", label: "Regular" },
  { value: "500", label: "Medium" },
  { value: "600", label: "Semibold" },
  { value: "700", label: "Bold" },
];

/* ------------------------------------------------------------------ */
/* Whole-site look: logo, fonts, text size                             */
/* ------------------------------------------------------------------ */

export function AppearancePanel({ site, onChange }) {
  const setLogo = (patch) => onChange({ ...site, logo: { ...site.logo, ...patch } });
  const setFonts = (patch) => onChange({ ...site, fonts: { ...site.fonts, ...patch } });

  // Lets the samples below show the fonts being chosen, before anything is published.
  const sampleVars = {
    "--font-sans": fontStack(site.fonts.body),
    "--font-heading": fontStack(site.fonts.heading),
  };

  const reset = () =>
    onChange({
      ...site,
      logo: { ...SITE_DEFAULTS.logo },
      fonts: { ...SITE_DEFAULTS.fonts },
      textScale: SITE_DEFAULTS.textScale,
    });

  return (
    <div className="space-y-6">
      <Card
        title="Logo"
        description="Shown at the top left of every page. Use text, or add a picture to replace it."
      >
        <div
          className="admin-preview mb-6 flex h-20 items-center rounded-xl bg-[#0b0d14] px-6"
          style={sampleVars}
        >
          <span className="text-white">
            <Logo logo={site.logo} />
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Logo text"
            value={site.logo.text}
            onChange={(v) => setLogo({ text: v })}
            placeholder="KS"
            help="Also used as the picture’s description for screen readers."
          />
          <SelectField
            label="Logo font"
            value={site.logo.font}
            onChange={(v) => setLogo({ font: v })}
            options={[{ value: "heading", label: "Same as headings" }, ...FONT_SELECT]}
            help="Only applies to text logos."
          />
          <RangeField
            label="Logo size"
            value={site.logo.size}
            onChange={(v) => setLogo({ size: v })}
            min={16}
            max={64}
            unit=" px"
            help="The height of the logo."
          />
          <Segmented
            label="Logo weight"
            value={String(site.logo.weight)}
            onChange={(v) => setLogo({ weight: Number(v) })}
            options={WEIGHTS}
            help="Only applies to text logos."
          />
          <ImageField
            className="sm:col-span-2"
            label="Logo picture (optional)"
            help="A transparent PNG or SVG works best. It replaces the text above."
            value={site.logo.image}
            onChange={(v) => setLogo({ image: v })}
          />
        </div>
      </Card>

      <Card
        title="Fonts and text size"
        description="Applies to the whole website. The admin panel keeps its own font."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField
            label="Heading font"
            value={site.fonts.heading}
            onChange={(v) => setFonts({ heading: v })}
            options={FONT_SELECT}
          />
          <SelectField
            label="Body font"
            value={site.fonts.body}
            onChange={(v) => setFonts({ body: v })}
            options={FONT_SELECT}
          />
          <RangeField
            className="sm:col-span-2"
            label="Text size"
            value={site.textScale}
            onChange={(v) => onChange({ ...site, textScale: v })}
            min={85}
            max={125}
            step={5}
            unit="%"
            help="Makes all text on the website smaller or larger. 100% is the normal size."
          />
        </div>

        <div
          className="admin-preview mt-6 rounded-xl border border-neutral-200 bg-white p-5"
          style={sampleVars}
        >
          <div style={{ zoom: site.textScale / 100 }}>
            <h3 className="text-2xl font-medium tracking-tight text-neutral-900">
              Engr. Khubaib Salman
            </h3>
            <p className="mt-2 max-w-prose text-base leading-relaxed text-neutral-600">
              I am interested in robotics, marine systems and advanced automation. This is how your
              text will look with the fonts and size you chose.
            </p>
          </div>
        </div>
      </Card>

      <div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-700 transition-colors hover:border-primary hover:text-primary"
        >
          <RotateCcw size={15} />
          Reset logo, fonts and text size
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Intro banner layout (alignment, sizes and the picture)              */
/* ------------------------------------------------------------------ */

export function HeroLayoutCard({ data, onChange }) {
  const h = normalizeHero(data);
  const set = (patch) => onChange({ ...data, ...patch });
  const showsPicture = h.visual !== "none";
  const stacked = h.align === "center";

  return (
    <Card
      title="Layout and picture"
      description="How the top of your page is arranged, and the picture beside your name."
    >
      <div className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Segmented
            label="Text alignment"
            value={h.align}
            onChange={(v) => set({ align: v })}
            options={withIcons(ALIGN_OPTIONS.filter((o) => o.value !== "right"))}
            help="Centred puts the picture under your name."
          />
          <Segmented
            label="Name size"
            value={h.nameSize}
            onChange={(v) => set({ nameSize: v })}
            options={HERO_NAME_SIZES}
          />
          <Segmented
            label="Job title size"
            value={h.titleSize}
            onChange={(v) => set({ titleSize: v })}
            options={HERO_NAME_SIZES}
          />
        </div>

        <div className="border-t border-neutral-100 pt-6">
          <SelectField
            label="Picture"
            value={h.visual}
            onChange={(v) => set({ visual: v })}
            options={HERO_VISUAL_OPTIONS}
            help="What appears next to your name."
          />
        </div>

        {h.visual === "image" && (
          <ImageField
            label="Your picture"
            help="A portrait, a robot you built, anything. Up to 4 MB."
            value={h.visualImage}
            onChange={(v) => set({ visualImage: v })}
          />
        )}

        {showsPicture && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Segmented
              label="Picture position"
              value={h.visualPosition}
              onChange={(v) => set({ visualPosition: v })}
              options={withIcons(ALIGN_OPTIONS.filter((o) => o.value !== "center"))}
              help={stacked ? "Only used when the text is aligned left." : undefined}
            />
            <Segmented
              label="Picture size"
              value={h.visualSize}
              onChange={(v) => set({ visualSize: v })}
              options={HERO_VISUAL_SIZES}
            />
            {h.visual === "image" && (
              <>
                <SelectField
                  label="Picture shape"
                  value={h.visualShape}
                  onChange={(v) => set({ visualShape: v })}
                  options={HERO_SHAPES}
                />
                {h.visualShape !== "circle" && (
                  <SelectField
                    label="Picture proportions"
                    value={h.visualRatio}
                    onChange={(v) => set({ visualRatio: v })}
                    options={HERO_RATIOS}
                  />
                )}
                <Segmented
                  label="How the picture fits"
                  value={h.visualFit}
                  onChange={(v) => set({ visualFit: v })}
                  options={[
                    { value: "cover", label: "Fill the frame" },
                    { value: "contain", label: "Show all of it" },
                  ]}
                />
              </>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Per-section heading and text alignment                              */
/* ------------------------------------------------------------------ */

export function SectionStyleCard({ style, onChange }) {
  const st = normalizeSectionStyle(style);
  return (
    <Card
      title="Heading and text style"
      description="How this section’s heading and text are aligned and sized."
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Segmented
          label="Heading alignment"
          value={st.align}
          onChange={(v) => onChange({ align: v })}
          options={withIcons(ALIGN_OPTIONS)}
        />
        <Segmented
          label="Heading size"
          value={st.titleSize}
          onChange={(v) => onChange({ titleSize: v })}
          options={SECTION_TITLE_SIZES}
        />
        <SelectField
          className="sm:col-span-2"
          label="Text alignment inside the section"
          value={st.contentAlign}
          onChange={(v) => onChange({ contentAlign: v })}
          options={CONTENT_ALIGN_OPTIONS}
          help="Applies to the text. Cards and photo layouts keep their own design."
        />
      </div>
    </Card>
  );
}
