'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronRight, ExternalLink, LogOut, Menu, RotateCcw } from 'lucide-react';

export default function Header({
  crumbs,
  isDirty,
  publishing,
  publishStatus,
  onMenu,
  onPublish,
  onDiscard,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [menuOpen]);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open menu"
          onClick={onMenu}
          className="cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          <Menu size={22} />
        </button>
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[15px]">
          {crumbs.map((c, i) => (
            <span key={i} className="flex min-w-0 items-center gap-1.5">
              {i > 0 && <ChevronRight size={15} className="shrink-0 text-slate-400" />}
              {c.onClick ? (
                <button type="button" onClick={c.onClick} className="cursor-pointer text-slate-500 hover:text-primary">
                  {c.label}
                </button>
              ) : (
                <span className="truncate font-semibold text-slate-900">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <p
          role="status"
          className={`hidden items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium sm:flex ${
            isDirty ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800'
          }`}
        >
          {isDirty ? (
            <>
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Unpublished changes
            </>
          ) : (
            <>
              <CheckCircle2 size={15} />
              Everything is live
            </>
          )}
        </p>

        {isDirty && !publishing && (
          <button
            type="button"
            onClick={onDiscard}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw size={15} />
            <span className="hidden sm:inline">Discard</span>
          </button>
        )}

        <button
          type="button"
          onClick={onPublish}
          disabled={!isDirty || publishing}
          title="Publish (Ctrl+S)"
          className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-[15px] font-semibold text-white transition hover:bg-secondary disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {publishing ? publishStatus || 'Publishing…' : 'Publish'}
        </button>

        <div className="relative" ref={ref}>
          <button
            type="button"
            aria-label="Account menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white"
          >
            KS
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-12 z-40 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">Khubaib Salman</p>
                <p className="text-sm text-slate-500">Administrator</p>
              </div>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 px-4 py-2.5 text-[15px] text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink size={16} className="text-slate-400" />
                View website
              </a>
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-[15px] text-slate-700 hover:bg-slate-50"
              >
                <LogOut size={16} className="text-slate-400" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
