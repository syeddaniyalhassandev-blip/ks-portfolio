"use client";

import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  RotateCcw,
  Underline,
} from "lucide-react";
import {
  TEXT_COLORS,
  TEXT_FONTS,
  TEXT_SIZES,
  isTextStyled,
  normalizeTextStyle,
} from "@/lib/textFormat";

const ALIGNS = [
  { value: "left", label: "Align left", icon: AlignLeft },
  { value: "center", label: "Align centre", icon: AlignCenter },
  { value: "right", label: "Align right", icon: AlignRight },
  { value: "justify", label: "Justify", icon: AlignJustify },
];

const btn =
  "flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors";
const on = "bg-primary text-white";
const off = "text-neutral-600 hover:bg-neutral-200/70";
const selectClass =
  "h-8 cursor-pointer rounded-md border border-neutral-300 bg-white px-2 text-sm text-neutral-800 outline-none focus:border-primary";

function Divider() {
  return <span className="mx-1 hidden h-5 w-px bg-neutral-300 sm:block" aria-hidden="true" />;
}

/**
 * The formatting bar shown above a paragraph: alignment, size, bold, italic, underline,
 * colour and font. `defaults` says what the page already does (e.g. testimonials are italic),
 * so a button shows as pressed when the text really looks that way.
 */
export default function TextFormatBar({
  value,
  onChange,
  defaults = {},
  label = "Text formatting",
}) {
  const s = normalizeTextStyle(value);
  const set = (patch) => onChange({ ...s, ...patch });
  const bold = s.bold ?? defaults.bold ?? false;
  const italic = s.italic ?? defaults.italic ?? false;

  return (
    <div
      role="toolbar"
      aria-label={label}
      className="mb-1.5 flex flex-wrap items-center gap-0.5 rounded-lg border border-neutral-200 bg-neutral-50 p-1"
    >
      {ALIGNS.map((a) => (
        <button
          key={a.value}
          type="button"
          title={a.label}
          aria-label={a.label}
          aria-pressed={s.align === a.value}
          onClick={() => set({ align: s.align === a.value ? "" : a.value })}
          className={`${btn} ${s.align === a.value ? on : off}`}
        >
          <a.icon size={16} strokeWidth={1.75} />
        </button>
      ))}

      <Divider />

      <select
        aria-label="Text size"
        title="Text size"
        value={s.size}
        onChange={(e) => set({ size: e.target.value })}
        className={selectClass}
      >
        {TEXT_SIZES.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      <Divider />

      <button
        type="button"
        title="Bold"
        aria-label="Bold"
        aria-pressed={bold}
        onClick={() => set({ bold: !bold })}
        className={`${btn} ${bold ? on : off}`}
      >
        <Bold size={16} strokeWidth={2} />
      </button>
      <button
        type="button"
        title="Italic"
        aria-label="Italic"
        aria-pressed={italic}
        onClick={() => set({ italic: !italic })}
        className={`${btn} ${italic ? on : off}`}
      >
        <Italic size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        title="Underline"
        aria-label="Underline"
        aria-pressed={s.underline}
        onClick={() => set({ underline: !s.underline })}
        className={`${btn} ${s.underline ? on : off}`}
      >
        <Underline size={16} strokeWidth={1.75} />
      </button>

      <Divider />

      <div className="flex items-center gap-1 px-1" role="radiogroup" aria-label="Text colour">
        {TEXT_COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            role="radio"
            aria-checked={s.color === c.value}
            title={c.label}
            aria-label={c.label}
            onClick={() => set({ color: c.value })}
            className={`h-5 w-5 shrink-0 cursor-pointer rounded-full border-2 transition-shadow ${
              s.color === c.value
                ? "border-white ring-2 ring-primary"
                : "border-white ring-1 ring-neutral-300 hover:ring-neutral-500"
            }`}
            style={{ backgroundColor: c.swatch }}
          />
        ))}
      </div>

      <Divider />

      <select
        aria-label="Font"
        title="Font"
        value={s.font}
        onChange={(e) => set({ font: e.target.value })}
        className={`${selectClass} max-w-36`}
      >
        {TEXT_FONTS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      {isTextStyled(value) && (
        <button
          type="button"
          title="Clear formatting"
          aria-label="Clear formatting"
          onClick={() => onChange({})}
          className={`${btn} ml-auto ${off}`}
        >
          <RotateCcw size={15} />
        </button>
      )}
    </div>
  );
}
