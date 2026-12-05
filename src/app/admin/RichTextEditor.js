"use client";

import { useEffect, useId, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Color, FontFamily, FontSize, TextStyle } from "@tiptap/extension-text-style";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { Placeholder } from "@tiptap/extensions";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Highlighter,
  Italic,
  Link2,
  List,
  ListOrdered,
  Palette,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import { Field } from "./fields";
import { linkDialog } from "./notify";
import { FONT_OPTIONS, fontStack } from "@/lib/siteSettings";
import { blocksToHtml, htmlToBlocks } from "@/lib/richText";

const COLORS = [
  "#111827",
  "#6b7280",
  "#1d6fb4",
  "#b42318",
  "#067647",
  "#b54708",
  "#6941c6",
  "#ffffff",
];
const MARKERS = ["#fef08a", "#bbf7d0", "#bfdbfe", "#fecaca", "#e9d5ff", "#fed7aa"];
const SIZES = [
  ["", "Size"],
  ["0.875rem", "Small"],
  ["1rem", "Normal"],
  ["1.125rem", "Medium"],
  ["1.25rem", "Large"],
  ["1.5rem", "Larger"],
  ["1.875rem", "Big"],
  ["2.25rem", "Huge"],
];

const makeExtensions = (placeholder) => [
  StarterKit.configure({
    heading: { levels: [2, 3, 4] },
    link: { openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer" } },
  }),
  TextStyle,
  Color,
  FontFamily,
  FontSize,
  Highlight.configure({ multicolor: true }),
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  Placeholder.configure({ placeholder: placeholder || "" }),
];

function Btn({ label, active, disabled, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      // keep the selection in the editor when a toolbar button is pressed
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md transition disabled:cursor-not-allowed disabled:opacity-35 ${
        active
          ? "bg-primary/12 text-primary"
          : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
      }`}
    >
      {children}
    </button>
  );
}

const Sep = () => <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-neutral-200" />;

const selectClass =
  "h-8 cursor-pointer rounded-md border border-neutral-200 bg-white px-2 text-xs text-neutral-700 outline-none transition hover:border-neutral-300 focus:border-primary";

function Swatches({ label, icon: Icon, colors, onPick, onClear, active }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen((v) => !v)}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900"
      >
        <span className="relative flex flex-col items-center">
          <Icon size={16} />
          <span
            className="absolute -bottom-1.5 h-[3px] w-4 rounded-full"
            style={{ background: active || "#d4d4d4" }}
          />
        </span>
      </button>
      {open && (
        <div className="absolute left-0 top-9 z-30 w-44 rounded-lg border border-neutral-200 bg-white p-2.5 shadow-lg">
          <div className="grid grid-cols-4 gap-2">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`${label} ${c}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onPick(c);
                  setOpen(false);
                }}
                className="h-8 cursor-pointer rounded-md border border-neutral-300 transition hover:scale-105"
                style={{ background: c }}
              />
            ))}
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-600">
              <input
                type="color"
                aria-label={`Custom ${label.toLowerCase()}`}
                onChange={(e) => onPick(e.target.value)}
                className="h-6 w-8 cursor-pointer rounded border border-neutral-300 bg-white p-0"
              />
              Custom
            </label>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onClear();
                setOpen(false);
              }}
              className="cursor-pointer text-xs font-medium text-neutral-600 underline-offset-2 hover:text-neutral-900 hover:underline"
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Toolbar({ editor }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive("heading", { level: 2 })
        ? "2"
        : e.isActive("heading", { level: 3 })
          ? "3"
          : e.isActive("heading", { level: 4 })
            ? "4"
            : "p",
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      linkHref: e.getAttributes("link").href || "",
      align: ["left", "center", "right", "justify"].find((a) => e.isActive({ textAlign: a })) || "",
      color: e.getAttributes("textStyle").color || "",
      marker: e.getAttributes("highlight").color || "",
      font: e.getAttributes("textStyle").fontFamily || "",
      size: e.getAttributes("textStyle").fontSize || "",
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();
  const setLink = async () => {
    const href = await linkDialog(s.linkHref);
    if (href === null) return editor.commands.focus();
    if (href === "") return chain().extendMarkRange("link").unsetLink().run();
    chain().extendMarkRange("link").setLink({ href }).run();
  };
  const setBlock = (v) => {
    if (v === "p") chain().setParagraph().run();
    else chain().setHeading({ level: Number(v) }).run();
  };

  return (
    <div
      role="toolbar"
      aria-label="Text formatting"
      className="flex flex-wrap items-center gap-0.5 border-b border-neutral-200 bg-neutral-50 px-2 py-1.5"
    >
      <select
        aria-label="Paragraph style"
        value={s.block}
        onChange={(e) => setBlock(e.target.value)}
        className={selectClass}
      >
        <option value="p">Paragraph</option>
        <option value="2">Heading 1</option>
        <option value="3">Heading 2</option>
        <option value="4">Heading 3</option>
      </select>
      <select
        aria-label="Font"
        value={FONT_OPTIONS.find((f) => fontStack(f.value) === s.font)?.value || ""}
        onChange={(e) =>
          e.target.value
            ? chain().setFontFamily(fontStack(e.target.value)).run()
            : chain().unsetFontFamily().run()
        }
        className={`${selectClass} ml-1`}
      >
        <option value="">Site font</option>
        {FONT_OPTIONS.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label}
          </option>
        ))}
      </select>
      <select
        aria-label="Text size"
        value={SIZES.some(([v]) => v === s.size) ? s.size : ""}
        onChange={(e) =>
          e.target.value
            ? chain().setFontSize(e.target.value).run()
            : chain().unsetFontSize().run()
        }
        className={`${selectClass} ml-1`}
      >
        {SIZES.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      <Sep />
      <Btn label="Bold" active={s.bold} onClick={() => chain().toggleBold().run()}>
        <Bold size={16} />
      </Btn>
      <Btn label="Italic" active={s.italic} onClick={() => chain().toggleItalic().run()}>
        <Italic size={16} />
      </Btn>
      <Btn label="Underline" active={s.underline} onClick={() => chain().toggleUnderline().run()}>
        <UnderlineIcon size={16} />
      </Btn>
      <Btn label="Strikethrough" active={s.strike} onClick={() => chain().toggleStrike().run()}>
        <Strikethrough size={16} />
      </Btn>
      <Swatches
        label="Text colour"
        icon={Palette}
        colors={COLORS}
        active={s.color}
        onPick={(c) => chain().setColor(c).run()}
        onClear={() => chain().unsetColor().run()}
      />
      <Swatches
        label="Highlight"
        icon={Highlighter}
        colors={MARKERS}
        active={s.marker}
        onPick={(c) => chain().setHighlight({ color: c }).run()}
        onClear={() => chain().unsetHighlight().run()}
      />
      <Sep />
      {[
        ["left", AlignLeft, "Align left"],
        ["center", AlignCenter, "Align centre"],
        ["right", AlignRight, "Align right"],
        ["justify", AlignJustify, "Justify"],
      ].map(([v, Icon, label]) => (
        <Btn
          key={v}
          label={label}
          active={s.align === v}
          onClick={() =>
            s.align === v ? chain().unsetTextAlign().run() : chain().setTextAlign(v).run()
          }
        >
          <Icon size={16} />
        </Btn>
      ))}
      <Sep />
      <Btn label="Bullet list" active={s.bullet} onClick={() => chain().toggleBulletList().run()}>
        <List size={16} />
      </Btn>
      <Btn label="Numbered list" active={s.ordered} onClick={() => chain().toggleOrderedList().run()}>
        <ListOrdered size={16} />
      </Btn>
      <Btn label="Quote" active={s.quote} onClick={() => chain().toggleBlockquote().run()}>
        <Quote size={16} />
      </Btn>
      <Btn label={s.link ? "Edit link" : "Add link"} active={s.link} onClick={setLink}>
        <Link2 size={16} />
      </Btn>
      <Sep />
      <Btn
        label="Clear formatting"
        onClick={() => chain().unsetAllMarks().clearNodes().unsetTextAlign().run()}
      >
        <RemoveFormatting size={16} />
      </Btn>
      <Btn label="Undo" disabled={!s.canUndo} onClick={() => chain().undo().run()}>
        <Undo2 size={16} />
      </Btn>
      <Btn label="Redo" disabled={!s.canRedo} onClick={() => chain().redo().run()}>
        <Redo2 size={16} />
      </Btn>
    </div>
  );
}

/**
 * Word-style editor. `value` is HTML (or old plain text); `onChange` gets HTML ("" when empty).
 */
export function RichEditor({
  value,
  onChange,
  label,
  placeholder,
  minHeight = "9rem",
  contentClass = "",
}) {
  const lastEmitted = useRef(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  const editor = useEditor({
    extensions: makeExtensions(placeholder),
    content: blocksToHtml(value ? [value] : []),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        "aria-label": label || "Text",
        class: `rich-editor rich focus:outline-none ${contentClass}`,
        style: `min-height:${minHeight}`,
      },
    },
    onUpdate: ({ editor: e }) => {
      const html = e.isEmpty ? "" : e.getHTML();
      lastEmitted.current = html;
      onChangeRef.current(html);
    },
  });

  // Follow outside changes (e.g. "Discard changes"), but never fight what is being typed.
  useEffect(() => {
    if (!editor || editor.isFocused) return;
    const next = value || "";
    if (next === lastEmitted.current || next === (editor.isEmpty ? "" : editor.getHTML())) return;
    editor.commands.setContent(blocksToHtml(next ? [next] : []), { emitUpdate: false });
    lastEmitted.current = next;
  }, [value, editor]);

  return (
    <div className="rounded-lg border border-neutral-300 bg-white transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
      {editor ? (
        <Toolbar editor={editor} />
      ) : (
        <div className="h-[45px] border-b border-neutral-200 bg-neutral-50" />
      )}
      <EditorContent editor={editor} className="px-3.5 py-3" />
    </div>
  );
}

/** A single rich text value (description, feedback, welcome message). */
export function RichTextField({
  label,
  help,
  value,
  onChange,
  placeholder,
  className,
  minHeight,
  contentClass,
}) {
  const id = useId();
  return (
    <Field label={label} help={help} htmlFor={id} className={className}>
      <RichEditor
        value={value}
        onChange={onChange}
        label={label}
        placeholder={placeholder}
        minHeight={minHeight}
        contentClass={contentClass}
      />
    </Field>
  );
}

/** A list of paragraphs/blocks (About, custom section). Each top-level block is one entry. */
export function RichBlocksField({
  label,
  help,
  value,
  onChange,
  placeholder,
  className,
  contentClass,
}) {
  const id = useId();
  const html = blocksToHtml(value);
  return (
    <Field label={label} help={help} htmlFor={id} className={className}>
      <RichEditor
        value={html}
        onChange={(h) => onChange(htmlToBlocks(h))}
        label={label}
        placeholder={placeholder}
        minHeight="12rem"
        contentClass={contentClass}
      />
    </Field>
  );
}
