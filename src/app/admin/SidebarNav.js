'use client';

import { ExternalLink, LayoutDashboard, LogOut, Plus, X } from 'lucide-react';
import { metaFor } from './config';

function NavItem({ icon: Icon, label, badge, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] font-medium transition-colors ${
        active ? 'bg-primary text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
      }`}
    >
      <Icon size={18} className="shrink-0" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {badge != null && (
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
            active ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-300'
          }`}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

export default function SidebarNav({ sections, activeId, onSelect, onAdd, onLogout, onCloseMobile, open }) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 transition-transform md:static md:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
            KS
          </span>
          <div className="leading-tight">
            <p className="text-[15px] font-semibold text-white">Portfolio Admin</p>
            <p className="text-xs text-slate-400">Content manager</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close menu"
          onClick={onCloseMobile}
          className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-white/10 md:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <nav aria-label="Main" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <div>
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Overview</p>
          <NavItem icon={LayoutDashboard} label="Dashboard" active={activeId === null} onClick={() => onSelect(null)} />
        </div>

        <div>
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Content</p>
          <div className="space-y-1">
            {sections.map((s) => {
              const meta = metaFor(s.type);
              return (
                <NavItem
                  key={s.id}
                  icon={meta.icon}
                  label={s.navTitle || meta.label}
                  badge={Array.isArray(s.data) ? s.data.length : null}
                  active={s.id === activeId}
                  onClick={() => onSelect(s.id)}
                />
              );
            })}
          </div>
          <button
            type="button"
            onClick={onAdd}
            className="mt-3 flex w-full cursor-pointer items-center gap-3 rounded-lg border border-dashed border-white/20 px-3 py-2.5 text-[15px] font-medium text-slate-300 transition hover:border-white/40 hover:text-white"
          >
            <Plus size={18} />
            Add section
          </button>
        </div>
      </nav>

      <div className="shrink-0 space-y-1 border-t border-white/10 p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <ExternalLink size={18} />
          View website
        </a>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
