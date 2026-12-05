"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import {
  Card,
  IconButton,
  ImageField,
  ImagesField,
  SelectField,
  StringListField,
  TagsField,
  TextAreaField,
  TextField,
  Toggle,
} from "./fields";
import { LIST_CONFIG, metaFor } from "./config";
import { confirmDialog } from "./notify";
import Drawer from "./Drawer";
import { HeroLayoutCard } from "./AppearanceEditors";
import { RichBlocksField, RichTextField } from "./RichTextEditor";
import { stripHtml } from "@/lib/richText";

/* ------------------------------------------------------------------ */
/* One field inside a list item                                        */
/* ------------------------------------------------------------------ */

function ItemField({ field, value, onChange }) {
  const common = {
    label: field.label,
    help: field.help,
    className: field.wide ? "md:col-span-2" : "",
  };
  switch (field.type) {
    case "textarea":
      return field.rich ? (
        <RichTextField
          {...common}
          value={value}
          onChange={onChange}
          placeholder={field.placeholder}
          contentClass={field.contentClass}
        />
      ) : (
        <TextAreaField
          {...common}
          value={value}
          onChange={onChange}
          placeholder={field.placeholder}
        />
      );
    case "select":
      return <SelectField {...common} value={value} onChange={onChange} options={field.options} />;
    case "tags":
      return (
        <TagsField {...common} value={value} onChange={onChange} placeholder={field.placeholder} />
      );
    case "bullets":
      return (
        <StringListField
          {...common}
          value={value}
          onChange={onChange}
          itemLabel="highlight"
          addLabel="Add a highlight"
          placeholder={field.placeholder}
        />
      );
    case "image":
      return <ImageField {...common} value={value} onChange={onChange} />;
    case "file":
      return <ImageField {...common} value={value} onChange={onChange} allowPdf />;
    case "images":
      return <ImagesField {...common} value={value} onChange={onChange} />;
    default:
      return (
        <TextField {...common} value={value} onChange={onChange} placeholder={field.placeholder} />
      );
  }
}

/* ------------------------------------------------------------------ */
/* Lists (jobs, projects, photos, ...)                                 */
/* ------------------------------------------------------------------ */

function Thumb({ src, fallback }) {
  const isImage =
    src && (src.startsWith("blob:") || /\.(jpe?g|png|gif|webp|svg|avif|jfif)(\?.*)?$/i.test(src));
  return (
    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 text-sm font-semibold text-neutral-500">
      {isImage ? (
        <Image src={src} alt="" fill className="object-contain p-0.5" unoptimized />
      ) : (
        fallback
      )}
    </span>
  );
}

function ListEditor({ type, items, onChange }) {
  const cfg = LIST_CONFIG[type];
  const meta = metaFor(type);
  const list = Array.isArray(items) ? items : [];
  const [editing, setEditing] = useState(null); // index of the entry open in the drawer

  const update = (i, key, val) =>
    onChange(list.map((it, idx) => (idx === i ? { ...it, [key]: val } : it)));

  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const remove = async (i) => {
    const name = list[i][cfg.titleKey] || `this ${cfg.singular}`;
    const ok = await confirmDialog({
      title: `Delete “${name}”?`,
      text: "You can still undo this by discarding your changes before you publish.",
      confirmText: "Delete",
      danger: true,
    });
    if (!ok) return;
    onChange(list.filter((_, idx) => idx !== i));
    setEditing(null);
  };

  const add = () => {
    onChange([...list, JSON.parse(JSON.stringify(cfg.template))]);
    setEditing(list.length);
  };

  const current = editing !== null ? list[editing] : null;

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-5 py-3">
          <h2 className="text-base font-semibold text-neutral-900">{meta.summary(list)}</h2>
          <button
            type="button"
            onClick={add}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-secondary"
          >
            <Plus size={17} />
            {cfg.addLabel}
          </button>
        </header>

        {list.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <p className="font-semibold text-neutral-800">Nothing here yet</p>
            <p className="mt-1 text-sm text-neutral-500">{cfg.emptyHint}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-neutral-50 text-xs font-medium text-neutral-500">
                <tr>
                  <th className="w-14 px-5 py-2.5">#</th>
                  <th className="px-3 py-2.5">Name</th>
                  <th className="hidden px-3 py-2.5 md:table-cell">Details</th>
                  <th className="px-5 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {list.map((item, i) => {
                  const title = item[cfg.titleKey] || `Untitled ${cfg.singular}`;
                  const sub = cfg.subtitleKey ? stripHtml(item[cfg.subtitleKey]) : "";
                  return (
                    <tr key={i} className="hover:bg-neutral-50">
                      <td className="px-5 py-2 text-neutral-500">{i + 1}</td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => setEditing(i)}
                          className="flex cursor-pointer items-center gap-3 text-left"
                        >
                          {cfg.thumbKey && <Thumb src={item[cfg.thumbKey]} fallback={i + 1} />}
                          <span className="font-semibold text-neutral-900 hover:text-primary">
                            {title}
                          </span>
                        </button>
                      </td>
                      <td className="hidden max-w-sm truncate px-3 py-2 text-neutral-600 md:table-cell">
                        {sub || "—"}
                      </td>
                      <td className="px-5 py-2">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditing(i)}
                            className="mr-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:border-primary hover:text-primary"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>
                          <IconButton
                            label={`Move ${title} up`}
                            onClick={() => move(i, -1)}
                            disabled={i === 0}
                          >
                            <ArrowUp size={16} />
                          </IconButton>
                          <IconButton
                            label={`Move ${title} down`}
                            onClick={() => move(i, 1)}
                            disabled={i === list.length - 1}
                          >
                            <ArrowDown size={16} />
                          </IconButton>
                          <IconButton label={`Delete ${title}`} onClick={() => remove(i)} danger>
                            <Trash2 size={16} />
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Drawer
        open={current !== null}
        onClose={() => setEditing(null)}
        title={current ? current[cfg.titleKey] || `Untitled ${cfg.singular}` : ""}
        subtitle={`Editing ${cfg.singular} ${editing !== null ? editing + 1 : ""} of ${list.length}`}
        footer={
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => remove(editing)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <Trash2 size={16} />
              Delete
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="cursor-pointer rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-secondary"
            >
              Done
            </button>
          </div>
        }
      >
        {current &&
          cfg.fields.map((field) => (
            <ItemField
              key={`${editing}-${field.key}`}
              field={{ ...field, wide: false }}
              value={current[field.key]}
              onChange={(v) => update(editing, field.key, v)}
            />
          ))}
      </Drawer>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Single-form sections                                                */
/* ------------------------------------------------------------------ */

function HeroEditor({ data, onChange }) {
  const set = (patch) => onChange({ ...data, ...patch });
  return (
    <>
      <Card>
        <div className="space-y-6">
          <TextField
            label="Your name"
            value={data.name}
            onChange={(v) => set({ name: v })}
            placeholder="Engr. Khubaib Salman"
            help="Shown after “Hi, I am”."
          />
          <StringListField
            label="Job titles"
            help="These rotate under your name, one at a time."
            value={data.titles}
            onChange={(v) => set({ titles: v })}
            itemLabel="title"
            addLabel="Add a title"
            placeholder="Mechatronics Engineer"
          />
          <ImageField
            label="Your CV"
            help="A PDF visitors can view or download."
            value={data.cvPath}
            onChange={(v) => set({ cvPath: v })}
            accept=".pdf"
            noun="a PDF"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Toggle
              label="“View resume” button"
              help="Opens the CV in a new tab."
              checked={data.showResume !== false}
              onChange={(v) => set({ showResume: v })}
            />
            <Toggle
              label="“Download CV” button"
              help="Downloads the CV file."
              checked={data.showDownload !== false}
              onChange={(v) => set({ showDownload: v })}
            />
          </div>
        </div>
      </Card>
      <HeroLayoutCard data={data} onChange={onChange} />
    </>
  );
}

function AboutEditor({ data, onChange }) {
  return (
    <Card>
      <RichBlocksField
        label="About text"
        help="Select some text to format it, like in a word processor."
        value={data.paragraphs}
        onChange={(v) => onChange({ ...data, paragraphs: v, paragraphStyles: undefined })}
        placeholder="Write about yourself…"
        contentClass="text-base lg:text-lg text-foreground/75 leading-relaxed text-justify"
      />
    </Card>
  );
}

function CustomBlockEditor({ data, onChange }) {
  const set = (patch) => onChange({ ...data, ...patch });
  // The page shows `image` followed by `images` as a single slideshow, so edit them as one list.
  const photos = [data.image, ...(data.images || [])].filter(Boolean);
  return (
    <Card>
      <div className="space-y-6">
        <TextField
          label="Heading"
          value={data.title}
          onChange={(v) => set({ title: v })}
          placeholder="Lab research"
        />
        <ImagesField
          label="Photos"
          help="Shown as a slideshow above the text. The first photo appears first."
          value={photos}
          onChange={(v) => set({ image: "", images: v })}
        />
        <RichBlocksField
          label="Text"
          help="Select some text to format it, like in a word processor."
          value={data.content}
          onChange={(v) => set({ content: v, contentStyles: undefined })}
          placeholder="Write something…"
          contentClass="text-base text-foreground/80 leading-relaxed text-justify"
        />
        <Toggle
          label="Collapse long text"
          help="Shows the first two paragraphs with a “Show more” button for the rest."
          checked={data.enableShowMore !== false}
          onChange={(v) => set({ enableShowMore: v })}
        />
      </div>
    </Card>
  );
}

function ContactEditor({ data, onChange }) {
  const set = (patch) => onChange({ ...data, ...patch });
  return (
    <Card>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Email address"
          type="email"
          value={data.email}
          onChange={(v) => set({ email: v })}
          placeholder="you@example.com"
          help="Messages from the contact form are sent here."
        />
        <TextField
          label="LinkedIn link"
          type="url"
          value={data.linkedIn}
          onChange={(v) => set({ linkedIn: v })}
          placeholder="https://www.linkedin.com/in/…"
        />
        <RichTextField
          className="sm:col-span-2"
          label="Short welcome message"
          value={data.introText}
          onChange={(v) => set({ introText: v, introStyle: undefined })}
          placeholder="I am always looking for interesting projects…"
          minHeight="5rem"
          contentClass="text-sm text-foreground/65 font-medium leading-relaxed text-center"
        />
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */

export default function SectionEditor({ section, onChange }) {
  const { type, data } = section;
  if (LIST_CONFIG[type]) return <ListEditor type={type} items={data} onChange={onChange} />;

  const obj = data && !Array.isArray(data) ? data : {};
  switch (type) {
    case "Hero":
      return <HeroEditor data={obj} onChange={onChange} />;
    case "About":
      return <AboutEditor data={obj} onChange={onChange} />;
    case "CustomBlock":
      return <CustomBlockEditor data={obj} onChange={onChange} />;
    case "Contact":
      return <ContactEditor data={obj} onChange={onChange} />;
    default:
      return (
        <Card title={`Unknown section type “${type}”`}>
          <p className="text-sm text-neutral-500">
            This section type isn’t editable here. Its content is kept as it is when you publish.
          </p>
        </Card>
      );
  }
}
