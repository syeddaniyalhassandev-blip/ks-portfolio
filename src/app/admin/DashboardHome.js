'use client';

import { ArrowDown, ArrowUp, Globe, Layers, ListChecks, Pencil, Plus, Trash2, FileEdit } from 'lucide-react';
import { metaFor } from './config';
import { IconButton } from './fields';
import { sectionName } from './changes';

function Stat({ icon: Icon, label, value, hint, tone }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-600',
    violet: 'bg-violet-50 text-violet-600',
    amber: 'bg-amber-50 text-amber-600',
    green: 'bg-emerald-50 text-emerald-600',
  };
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon size={22} />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-xl font-bold leading-tight text-slate-900">{value}</p>
        {hint && <p className="truncate text-sm text-slate-500">{hint}</p>}
      </div>
    </div>
  );
}

export default function DashboardHome({ sections, changeCount, isDirty, onOpen, onMove, onRemove, onAdd }) {
  const entries = sections.reduce((n, s) => n + (Array.isArray(s.data) ? s.data.length : 0), 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 pb-24 sm:px-5 sm:py-8">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-slate-500">Welcome back. Manage everything on your portfolio from here.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Layers} label="Sections" value={sections.length} hint="Shown on your page" tone="blue" />
        <Stat icon={ListChecks} label="Entries" value={entries} hint="Across all sections" tone="violet" />
        <Stat
          icon={FileEdit}
          label="Unpublished changes"
          value={changeCount}
          hint={isDirty ? 'Waiting to be published' : 'Nothing pending'}
          tone="amber"
        />
        <Stat
          icon={Globe}
          label="Website"
          value={isDirty ? 'Draft' : 'Live'}
          hint={isDirty ? 'Edits not live yet' : 'Up to date'}
          tone="green"
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Page sections</h2>
            <p className="text-sm text-slate-500">They appear on your website in this order.</p>
          </div>
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-secondary"
          >
            <Plus size={17} />
            Add section
          </button>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="w-14 px-5 py-2.5">Order</th>
                <th className="px-3 py-2.5">Section</th>
                <th className="hidden px-3 py-2.5 md:table-cell">Type</th>
                <th className="hidden px-3 py-2.5 sm:table-cell">Content</th>
                <th className="px-5 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sections.map((s, i) => {
                const meta = metaFor(s.type);
                const Icon = meta.icon;
                return (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-5 py-2 text-slate-500">{i + 1}</td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => onOpen(s.id)}
                        className="flex cursor-pointer items-center gap-3 text-left"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Icon size={17} />
                        </span>
                        <span className="font-semibold text-slate-900 hover:text-primary">{sectionName(s)}</span>
                      </button>
                    </td>
                    <td className="hidden px-3 py-2 text-slate-600 md:table-cell">{meta.label}</td>
                    <td className="hidden px-3 py-2 text-slate-600 sm:table-cell">{meta.summary(s.data)}</td>
                    <td className="px-5 py-2">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onOpen(s.id)}
                          className="mr-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-primary hover:text-primary"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        <IconButton label={`Move ${sectionName(s)} up`} onClick={() => onMove(i, -1)} disabled={i === 0}>
                          <ArrowUp size={16} />
                        </IconButton>
                        <IconButton
                          label={`Move ${sectionName(s)} down`}
                          onClick={() => onMove(i, 1)}
                          disabled={i === sections.length - 1}
                        >
                          <ArrowDown size={16} />
                        </IconButton>
                        {s.type !== 'Hero' ? (
                          <IconButton label={`Remove ${sectionName(s)}`} onClick={() => onRemove(s)} danger>
                            <Trash2 size={16} />
                          </IconButton>
                        ) : (
                          <span className="h-8 w-8" aria-hidden="true" />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
