"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronRight, ExternalLink, LogOut, Menu, RotateCcw } from "lucide-react";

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
      if (e.type === "keydown" ? e.key === "Escape" : !ref.current?.contains(e.target))
        setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menuOpen]);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open menu"
          onClick={onMenu}
          className="cursor-pointer rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 md:hidden"
        >
          <Menu size={22} />
        </button>
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
          {crumbs.map((c, i) => (
            <span key={i} className="flex min-w-0 items-center gap-1.5">
              {i > 0 && <ChevronRight size={15} className="shrink-0 text-neutral-400" />}
              {c.onClick ? (
                <button
                  type="button"
                  onClick={c.onClick}
                  className="cursor-pointer text-neutral-500 hover:text-primary"
                >
                  {c.label}
                </button>
              ) : (
                <span className="truncate font-semibold text-neutral-900">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <p
          role="status"
          className={`hidden items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium sm:flex ${
            isDirty ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"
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
            className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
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
          className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-secondary disabled:cursor-not-allowed disabled:bg-neutral-300"
        >
          {publishing ? publishStatus || "Publishing…" : "Publish"}
        </button>

        <div className="relative" ref={ref}>
          <button
            type="button"
            aria-label="Account menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-neutral-900 text-sm font-semibold text-white"
          >
            KS
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-12 z-40 w-56 overflow-hidden rounded-xl bg-white py-1 shadow-[0_8px_24px_rgba(0,0,0,0.14)]">
              <div className="border-b border-neutral-100 px-4 py-2.5">
                <p className="text-sm font-semibold text-neutral-900">Khubaib Salman</p>
                <p className="text-sm text-neutral-500">Administrator</p>
              </div>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
              >
                <ExternalLink size={16} className="text-neutral-400" />
                View website
              </a>
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2 text-left text-sm text-neutral-700 hover:bg-neutral-50"
              >
                <LogOut size={16} className="text-neutral-400" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
