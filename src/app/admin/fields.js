"use client";

import { createContext, useContext, useId, useRef, useState } from "react";
import Image from "next/image";
import {
  FileText,
  ImagePlus,
  Plus,
  Trash2,
  UploadCloud,
  X,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { toast } from "./notify";
import TextFormatBar from "./TextFormat";

/* ------------------------------------------------------------------ */
/* Uploads                                                             */
/* ------------------------------------------------------------------ */

// Vercel rejects request bodies over ~4.5 MB, so stop big files early with a clear message.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** The dashboard provides `registerFile(file) => previewUrl`. Files upload when you publish. */
export const UploadContext = createContext(null);

function useRegisterFile() {
  const ctx = useContext(UploadContext);
  return (file) => {
    if (!file) return null;
    if (file.size > MAX_UPLOAD_BYTES) {
      const mb = (file.size / 1024 / 1024).toFixed(1);
      toast(
        "error",
        "That file is too big",
        `“${file.name}” is ${mb} MB. The limit is 4 MB. Try a smaller or compressed version.`
      );
      return null;
    }
    return ctx ? ctx(file) : null;
  };
}

const isImageUrl = (url = "") =>
  url.startsWith("blob:") || /\.(jpe?g|png|gif|webp|svg|avif|jfif)(\?.*)?$/i.test(url);

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export const inputClass =
  "w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

export function Field({ label, help, htmlFor, children, className = "" }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-neutral-800">
          {label}
        </label>
      )}
      {children}
      {help && <p className="mt-1.5 text-sm text-neutral-500">{help}</p>}
    </div>
  );
}

export function Card({ title, description, icon: Icon, children, actions }) {
  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6">
      {(title || actions) && (
        <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {Icon && (
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon size={18} />
              </span>
            )}
            <div>
              <h2 className="text-base font-semibold text-neutral-900">{title}</h2>
              {description && <p className="mt-0.5 text-sm text-neutral-500">{description}</p>}
            </div>
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Simple inputs                                                       */
/* ------------------------------------------------------------------ */

export function TextField({ label, help, value, onChange, placeholder, type = "text", className }) {
  const id = useId();
  return (
    <Field label={label} help={help} htmlFor={id} className={className}>
      <input
        id={id}
        type={type}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
    </Field>
  );
}

export function TextAreaField({
  label,
  help,
  value,
  onChange,
  placeholder,
  rows = 4,
  className,
  formatValue,
  onFormatChange,
  formatDefaults,
}) {
  const id = useId();
  return (
    <Field label={label} help={help} htmlFor={id} className={className}>
      {onFormatChange && (
        <TextFormatBar
          value={formatValue}
          onChange={onFormatChange}
          defaults={formatDefaults}
          label={`${label || "Text"} formatting`}
        />
      )}
      <textarea
        id={id}
        rows={rows}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${inputClass} leading-relaxed`}
      />
    </Field>
  );
}

export function SelectField({ label, help, value, onChange, options, className }) {
  const id = useId();
  return (
    <Field label={label} help={help} htmlFor={id} className={className}>
      <select
        id={id}
        value={value || options[0]?.value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} cursor-pointer`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** A row of buttons where exactly one is chosen (alignment, size...). */
export function Segmented({ label, help, value, onChange, options, className }) {
  return (
    <Field label={label} help={help} className={className}>
      <div
        role="radiogroup"
        aria-label={label}
        className="inline-flex flex-wrap gap-1 rounded-lg bg-neutral-100 p-1"
      >
        {options.map((o) => {
          const on = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                on
                  ? "bg-white text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              {o.icon && <o.icon size={15} strokeWidth={1.5} />}
              {o.label}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

/** A slider with the current number shown next to it. */
export function RangeField({
  label,
  help,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit = "",
  className,
}) {
  const id = useId();
  return (
    <Field label={label} help={help} htmlFor={id} className={className}>
      <div className="flex items-center gap-4">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-2 min-w-0 flex-1 cursor-pointer accent-primary"
        />
        <span className="w-16 shrink-0 text-right text-sm tabular-nums text-neutral-700">
          {value}
          {unit}
        </span>
      </div>
    </Field>
  );
}

export function Toggle({ label, help, checked, onChange }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-neutral-200 bg-neutral-50/60 p-4">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-semibold text-neutral-900">{label}</span>
        {help && <span className="mt-0.5 block text-sm text-neutral-500">{help}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
          checked ? "bg-primary" : "bg-neutral-300"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-colors ${
            checked ? "left-5.5" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tags (chips)                                                        */
/* ------------------------------------------------------------------ */

export function TagsField({ label, help, value = [], onChange, placeholder, className }) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const tags = Array.isArray(value) ? value : [];

  const add = (raw) => {
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    const next = [...tags];
    parts.forEach((p) => {
      if (!next.some((t) => t.toLowerCase() === p.toLowerCase())) next.push(p);
    });
    onChange(next);
    setDraft("");
  };

  return (
    <Field label={label} help={help} htmlFor={id} className={className}>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-neutral-300 bg-white p-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 py-1 pl-3 pr-1.5 text-sm font-medium text-primary"
          >
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => onChange(tags.filter((t) => t !== tag))}
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full hover:bg-primary/20"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(e) =>
            e.target.value.endsWith(",") ? add(e.target.value) : setDraft(e.target.value)
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(draft);
            } else if (e.key === "Backspace" && !draft && tags.length) {
              onChange(tags.slice(0, -1));
            }
          }}
          onBlur={() => add(draft)}
          placeholder={tags.length ? "Add another…" : placeholder}
          className="min-w-32 flex-1 bg-transparent px-1.5 py-1 text-sm outline-none placeholder:text-neutral-400"
        />
      </div>
    </Field>
  );
}

/* ------------------------------------------------------------------ */
/* List of text lines / paragraphs                                     */
/* ------------------------------------------------------------------ */

export function StringListField({
  label,
  help,
  value = [],
  onChange,
  multiline = false,
  itemLabel = "item",
  addLabel,
  placeholder,
  className,
  formatting = false,
  styles,
  formatDefaults,
}) {
  const items = Array.isArray(value) ? value : [];
  // Formatting is kept in a list that always has one entry per item.
  const fmt = items.map((_, i) => (styles && styles[i]) || {});
  // `onChange(items, formats)`: formats is only passed when formatting is switched on.
  const commit = (nextItems, nextFmt) => onChange(nextItems, formatting ? nextFmt : undefined);
  const set = (i, v) =>
    commit(
      items.map((x, idx) => (idx === i ? v : x)),
      fmt
    );
  const setFmt = (i, f) =>
    commit(
      items,
      fmt.map((x, idx) => (idx === i ? f : x))
    );
  const remove = (i) =>
    commit(
      items.filter((_, idx) => idx !== i),
      fmt.filter((_, idx) => idx !== i)
    );
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    const nextFmt = [...fmt];
    [nextFmt[i], nextFmt[j]] = [nextFmt[j], nextFmt[i]];
    commit(next, nextFmt);
  };

  return (
    <Field label={label} help={help} className={className}>
      <ul className="space-y-3">
        {items.map((text, i) => (
          <li key={i} className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              {formatting && (
                <TextFormatBar
                  value={fmt[i]}
                  onChange={(f) => setFmt(i, f)}
                  defaults={formatDefaults}
                  label={`${itemLabel} ${i + 1} formatting`}
                />
              )}
              {multiline ? (
                <textarea
                  aria-label={`${itemLabel} ${i + 1}`}
                  rows={4}
                  value={text}
                  onChange={(e) => set(i, e.target.value)}
                  placeholder={placeholder}
                  className={`${inputClass} leading-relaxed`}
                />
              ) : (
                <input
                  aria-label={`${itemLabel} ${i + 1}`}
                  value={text}
                  onChange={(e) => set(i, e.target.value)}
                  placeholder={placeholder}
                  className={inputClass}
                />
              )}
            </div>
            <div className="flex flex-col">
              <IconButton
                label={`Move ${itemLabel} ${i + 1} up`}
                onClick={() => move(i, -1)}
                disabled={i === 0}
              >
                <ArrowUp size={15} />
              </IconButton>
              <IconButton
                label={`Move ${itemLabel} ${i + 1} down`}
                onClick={() => move(i, 1)}
                disabled={i === items.length - 1}
              >
                <ArrowDown size={15} />
              </IconButton>
            </div>
            <IconButton label={`Delete ${itemLabel} ${i + 1}`} onClick={() => remove(i)} danger>
              <Trash2 size={16} />
            </IconButton>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => commit([...items, ""], [...fmt, {}])}
        className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-600 transition hover:border-primary hover:text-primary"
      >
        <Plus size={16} />
        {addLabel || `Add ${itemLabel}`}
      </button>
    </Field>
  );
}

export function IconButton({ label, onClick, disabled, danger, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition disabled:cursor-not-allowed disabled:opacity-30 ${
        danger
          ? "hover:bg-red-50 hover:text-red-600"
          : "hover:bg-neutral-100 hover:text-neutral-700"
      }`}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Single image / file                                                 */
/* ------------------------------------------------------------------ */

export function ImageField({
  label,
  help,
  value,
  onChange,
  accept = "image/*",
  allowPdf = false,
  noun,
  className,
}) {
  const register = useRegisterFile();
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const id = useId();
  const acceptAttr = allowPdf ? "image/*,.pdf" : accept;
  const what = noun || (allowPdf ? "a photo or PDF" : "a photo");

  const pick = (file) => {
    const url = register(file);
    if (url) onChange(url);
  };

  const isPending = value?.startsWith("blob:");

  return (
    <Field label={label} help={help} htmlFor={id} className={className}>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={acceptAttr}
        className="sr-only"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {value ? (
        <div className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-neutral-50/60 p-3">
          {isImageUrl(value) ? (
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-white">
              <Image src={value} alt="" fill className="object-contain" unoptimized />
            </div>
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileText size={28} />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-neutral-900">
              {isPending
                ? "New file — uploads when you publish"
                : isImageUrl(value)
                  ? "Photo added"
                  : "File added"}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="cursor-pointer rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:border-primary hover:text-primary"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => onChange("")}
                className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                Remove
              </button>
              {!isPending && (
                <a
                  href={value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-neutral-500 transition hover:text-primary"
                >
                  Open ↗
                </a>
              )}
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pick(e.dataTransfer.files?.[0]);
          }}
          className={`flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
            dragging
              ? "border-primary bg-primary/5"
              : "border-neutral-300 bg-neutral-50/50 hover:border-primary hover:bg-primary/5"
          }`}
        >
          <UploadCloud size={24} className="text-neutral-400" />
          <span className="text-sm font-medium text-neutral-700">Click to choose {what}</span>
          <span className="text-sm text-neutral-500">or drag it here · up to 4 MB</span>
        </button>
      )}

      <details className="mt-2 text-sm text-neutral-500">
        <summary className="cursor-pointer select-none hover:text-neutral-700">
          Use a web link instead
        </summary>
        <input
          aria-label="Image link"
          value={value && !isPending ? value : ""}
          onChange={(e) => onChange(e.target.value.trim())}
          placeholder="https://…"
          className={`${inputClass} mt-2`}
        />
      </details>
    </Field>
  );
}

/* ------------------------------------------------------------------ */
/* Several images                                                      */
/* ------------------------------------------------------------------ */

export function ImagesField({ label, help, value = [], onChange, className }) {
  const register = useRegisterFile();
  const inputRef = useRef(null);
  const id = useId();
  const images = Array.isArray(value) ? value : [];

  const addFiles = (files) => {
    const urls = Array.from(files || [])
      .map((f) => register(f))
      .filter(Boolean);
    if (urls.length) onChange([...images, ...urls]);
  };

  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <Field label={label} help={help} htmlFor={id} className={className}>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <ul className="flex flex-wrap gap-3">
        {images.map((url, i) => (
          <li
            key={`${url}-${i}`}
            className="group relative h-28 w-28 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100"
          >
            <Image src={url} alt={`Photo ${i + 1}`} fill className="object-cover" unoptimized />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-linear-to-t from-black/70 to-transparent px-1.5 pb-1.5 pt-6 opacity-100 sm:opacity-0 sm:transition sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
              <div className="flex gap-0.5">
                <button
                  type="button"
                  aria-label={`Move photo ${i + 1} earlier`}
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  className="cursor-pointer rounded bg-white/90 px-1.5 text-sm font-semibold text-neutral-800 disabled:opacity-40"
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label={`Move photo ${i + 1} later`}
                  onClick={() => move(i, 1)}
                  disabled={i === images.length - 1}
                  className="cursor-pointer rounded bg-white/90 px-1.5 text-sm font-semibold text-neutral-800 disabled:opacity-40"
                >
                  →
                </button>
              </div>
              <button
                type="button"
                aria-label={`Delete photo ${i + 1}`}
                onClick={() => onChange(images.filter((_, idx) => idx !== i))}
                className="cursor-pointer rounded bg-red-600 p-1 text-white"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-28 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50/50 text-sm font-medium text-neutral-600 transition hover:border-primary hover:bg-primary/5 hover:text-primary"
          >
            <ImagePlus size={22} />
            Add photos
          </button>
        </li>
      </ul>
    </Field>
  );
}
