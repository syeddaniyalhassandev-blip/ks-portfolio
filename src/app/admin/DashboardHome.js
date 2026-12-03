"use client";

import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { metaFor } from "./config";
import { IconButton } from "./fields";
import { sectionName } from "./changes";

function Stat({ label, value, hint, dot }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="mt-2 flex items-center gap-2 text-3xl font-medium leading-none tabular-nums text-neutral-900">
        {dot && <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />}
        {value}
      </p>
      <p className="mt-2 truncate text-sm text-neutral-500">{hint}</p>
    </div>
  );
}

export default function DashboardHome({
  sections,
  changeCount,
  isDirty,
  onOpen,
  onMove,
  onRemove,
  onAdd,
}) {
  const entries = sections.reduce((n, s) => n + (Array.isArray(s.data) ? s.data.length : 0), 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 pb-24 sm:px-5 sm:py-8">
      <div>
        <h1 className="text-2xl font-medium tracking-tight text-neutral-900">Dashboard</h1>
        <p className="mt-1 text-neutral-500">Sections, entries and publishing for your portfolio</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sections" value={sections.length} hint="On your page" />
        <Stat label="Entries" value={entries} hint="Across all sections" />
        <Stat
          label="Unpublished changes"
          value={changeCount}
          hint={isDirty ? "Waiting to be published" : "Nothing pending"}
        />
        <Stat
          label="Website"
          value={isDirty ? "Draft" : "Live"}
          hint={isDirty ? "Edits not live yet" : "Up to date"}
          dot={isDirty ? "bg-amber-500" : "bg-emerald-600"}
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-5 py-3">
          <div>
            <h2 className="text-base font-medium text-neutral-900">Page sections</h2>
            <p className="text-sm text-neutral-500">Shown on your website in this order</p>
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
            <thead className="bg-neutral-50 text-xs font-medium text-neutral-500">
              <tr>
                <th className="w-14 px-5 py-2.5">Order</th>
                <th className="px-3 py-2.5">Section</th>
                <th className="hidden px-3 py-2.5 md:table-cell">Type</th>
                <th className="hidden px-3 py-2.5 sm:table-cell">Content</th>
                <th className="px-5 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {sections.map((s, i) => {
                const meta = metaFor(s.type);
                const Icon = meta.icon;
                return (
                  <tr key={s.id} className="hover:bg-neutral-50">
                    <td className="px-5 py-2 text-neutral-500">{i + 1}</td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => onOpen(s.id)}
                        className="flex cursor-pointer items-center gap-3 text-left"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600">
                          <Icon size={17} strokeWidth={1.5} />
                        </span>
                        <span className="font-medium text-neutral-900 hover:text-primary">
                          {sectionName(s)}
                        </span>
                      </button>
                    </td>
                    <td className="hidden px-3 py-2 text-neutral-600 md:table-cell">
                      {meta.label}
                    </td>
                    <td className="hidden px-3 py-2 text-neutral-600 sm:table-cell">
                      {meta.summary(s.data)}
                    </td>
                    <td className="px-5 py-2">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onOpen(s.id)}
                          className="mr-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:border-primary hover:text-primary"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        <IconButton
                          label={`Move ${sectionName(s)} up`}
                          onClick={() => onMove(i, -1)}
                          disabled={i === 0}
                        >
                          <ArrowUp size={16} />
                        </IconButton>
                        <IconButton
                          label={`Move ${sectionName(s)} down`}
                          onClick={() => onMove(i, 1)}
                          disabled={i === sections.length - 1}
                        >
                          <ArrowDown size={16} />
                        </IconButton>
                        {s.type !== "Hero" ? (
                          <IconButton
                            label={`Remove ${sectionName(s)}`}
                            onClick={() => onRemove(s)}
                            danger
                          >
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
