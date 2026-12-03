'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react';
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
} from './fields';
import { LIST_CONFIG, metaFor } from './config';
import { confirmDialog } from './notify';

/* ------------------------------------------------------------------ */
/* One field inside a list item                                        */
/* ------------------------------------------------------------------ */

function ItemField({ field, value, onChange }) {
  const common = { label: field.label, help: field.help, className: field.wide ? 'md:col-span-2' : '' };
  switch (field.type) {
    case 'textarea':
      return <TextAreaField {...common} value={value} onChange={onChange} placeholder={field.placeholder} />;
    case 'select':
      return <SelectField {...common} value={value} onChange={onChange} options={field.options} />;
    case 'tags':
      return <TagsField {...common} value={value} onChange={onChange} placeholder={field.placeholder} />;
    case 'bullets':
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
    case 'image':
      return <ImageField {...common} value={value} onChange={onChange} />;
    case 'file':
      return <ImageField {...common} value={value} onChange={onChange} allowPdf />;
    case 'images':
      return <ImagesField {...common} value={value} onChange={onChange} />;
    default:
      return <TextField {...common} value={value} onChange={onChange} placeholder={field.placeholder} />;
  }
}

/* ------------------------------------------------------------------ */
/* Lists (jobs, projects, photos, ...)                                 */
/* ------------------------------------------------------------------ */

function ListEditor({ type, items, onChange }) {
  const cfg = LIST_CONFIG[type];
  const meta = metaFor(type);
  const list = Array.isArray(items) ? items : [];
  const [openIndex, setOpenIndex] = useState(null);

  const update = (i, key, val) => onChange(list.map((it, idx) => (idx === i ? { ...it, [key]: val } : it)));

  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    if (openIndex === i) setOpenIndex(j);
    else if (openIndex === j) setOpenIndex(i);
  };

  const remove = async (i) => {
    const name = list[i][cfg.titleKey] || `this ${cfg.singular}`;
    const ok = await confirmDialog({
      title: `Delete “${name}”?`,
      text: 'You can still undo this by discarding your changes before you publish.',
      confirmText: 'Delete',
      danger: true,
    });
    if (!ok) return;
    onChange(list.filter((_, idx) => idx !== i));
    setOpenIndex(null);
  };

  const add = () => {
    onChange([...list, JSON.parse(JSON.stringify(cfg.template))]);
    setOpenIndex(list.length);
  };

  return (
    <Card title={meta.label} description={meta.help} icon={meta.icon}>
      {list.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50/60 px-6 py-10 text-center">
          <p className="font-medium text-gray-800">Nothing here yet</p>
          <p className="mt-1 text-sm text-gray-500">{cfg.emptyHint}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {list.map((item, i) => {
            const open = openIndex === i;
            const title = item[cfg.titleKey] || `Untitled ${cfg.singular}`;
            const sub = cfg.subtitleKey ? item[cfg.subtitleKey] : '';
            const thumb = cfg.thumbKey ? item[cfg.thumbKey] : '';
            const thumbIsImage = thumb && (thumb.startsWith('blob:') || /\.(jpe?g|png|gif|webp|svg|avif|jfif)(\?.*)?$/i.test(thumb));

            return (
              <li key={i} className={`rounded-xl border bg-white ${open ? 'border-primary/40' : 'border-gray-200'}`}>
                <div className="flex items-center gap-2 p-2.5">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenIndex(open ? null : i)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg p-1.5 text-left hover:bg-gray-50"
                  >
                    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 text-sm font-semibold text-gray-500">
                      {thumbIsImage ? (
                        <Image src={thumb} alt="" fill className="object-contain p-0.5" unoptimized />
                      ) : (
                        i + 1
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-gray-900">{title}</span>
                      {sub && <span className="block truncate text-sm text-gray-500">{sub}</span>}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`ml-auto shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <div className="flex shrink-0 items-center">
                    <IconButton label={`Move ${title} up`} onClick={() => move(i, -1)} disabled={i === 0}>
                      <ArrowUp size={16} />
                    </IconButton>
                    <IconButton label={`Move ${title} down`} onClick={() => move(i, 1)} disabled={i === list.length - 1}>
                      <ArrowDown size={16} />
                    </IconButton>
                    <IconButton label={`Delete ${title}`} onClick={() => remove(i)} danger>
                      <Trash2 size={16} />
                    </IconButton>
                  </div>
                </div>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-1 gap-5 border-t border-gray-100 p-4 sm:p-5 md:grid-cols-2">
                        {cfg.fields.map((field) => (
                          <ItemField
                            key={field.key}
                            field={field}
                            value={item[field.key]}
                            onChange={(v) => update(i, field.key, v)}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      )}

      <button
        type="button"
        onClick={add}
        className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 py-3.5 text-[15px] font-semibold text-gray-600 transition hover:border-primary hover:bg-primary/5 hover:text-primary"
      >
        <Plus size={18} />
        {cfg.addLabel}
      </button>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Single-form sections                                                */
/* ------------------------------------------------------------------ */

function HeroEditor({ data, onChange }) {
  const set = (patch) => onChange({ ...data, ...patch });
  const meta = metaFor('Hero');
  return (
    <Card title={meta.label} description={meta.help} icon={meta.icon}>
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
  );
}

function AboutEditor({ data, onChange }) {
  const meta = metaFor('About');
  return (
    <Card title={meta.label} description={meta.help} icon={meta.icon}>
      <StringListField
        label="Paragraphs"
        value={data.paragraphs}
        onChange={(v) => onChange({ ...data, paragraphs: v })}
        multiline
        itemLabel="paragraph"
        addLabel="Add a paragraph"
        placeholder="Write a paragraph…"
      />
    </Card>
  );
}

function CustomBlockEditor({ data, onChange }) {
  const set = (patch) => onChange({ ...data, ...patch });
  const meta = metaFor('CustomBlock');
  // The page shows `image` followed by `images` as a single slideshow, so edit them as one list.
  const photos = [data.image, ...(data.images || [])].filter(Boolean);
  return (
    <Card title={meta.label} description={meta.help} icon={meta.icon}>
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
          onChange={(v) => set({ image: '', images: v })}
        />
        <StringListField
          label="Text"
          value={data.content}
          onChange={(v) => set({ content: v })}
          multiline
          itemLabel="paragraph"
          addLabel="Add a paragraph"
          placeholder="Write a paragraph…"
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
  const meta = metaFor('Contact');
  return (
    <Card title={meta.label} description={meta.help} icon={meta.icon}>
      <div className="grid gap-5 sm:grid-cols-2">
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
        <TextAreaField
          className="sm:col-span-2"
          label="Short welcome message"
          rows={3}
          value={data.introText}
          onChange={(v) => set({ introText: v })}
          placeholder="I am always looking for interesting projects…"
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
    case 'Hero':
      return <HeroEditor data={obj} onChange={onChange} />;
    case 'About':
      return <AboutEditor data={obj} onChange={onChange} />;
    case 'CustomBlock':
      return <CustomBlockEditor data={obj} onChange={onChange} />;
    case 'Contact':
      return <ContactEditor data={obj} onChange={onChange} />;
    default:
      return (
        <Card title={`Unknown section type “${type}”`}>
          <p className="text-sm text-gray-500">
            This section type isn’t editable here. Its content is kept as it is when you publish.
          </p>
        </Card>
      );
  }
}
