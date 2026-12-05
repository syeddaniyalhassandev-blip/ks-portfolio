"use client";

import { ExternalLink, LayoutDashboard, LogOut, Palette, Plus, X } from "lucide-react";
import { APPEARANCE_ID, metaFor } from "./config";

function NavItem({ icon: Icon, label, badge, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 h-9 text-left text-sm font-medium transition-colors ${
        active
          ? "bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
          : "text-[#a1a1a6] hover:bg-white/[0.06] hover:text-white"
      }`}
    >
      <Icon size={18} strokeWidth={1.5} className="shrink-0" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {badge != null && (
        <span
          className={`font-mono text-xs tabular-nums ${active ? "text-white/80" : "text-[#85858b]"}`}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

export default function SidebarNav({
  sections,
  activeId,
  onSelect,
  onAdd,
  onLogout,
  onCloseMobile,
  open,
}) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col bg-[#0f0f10] transition-transform md:static md:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] px-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-sm font-medium text-white">
            KS
          </span>
          <div className="leading-tight">
            <p className="text-sm font-medium text-white">Portfolio admin</p>
            <p className="text-xs text-[#85858b]">Content manager</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close menu"
          onClick={onCloseMobile}
          className="cursor-pointer rounded-lg p-2 text-neutral-400 hover:bg-white/10 md:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <nav aria-label="Main" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <div>
          <p className="mb-2 px-3 text-xs font-medium text-[#85858b]">Overview</p>
          <div className="space-y-0.5">
            <NavItem
              icon={LayoutDashboard}
              label="Dashboard"
              active={activeId === null}
              onClick={() => onSelect(null)}
            />
            <NavItem
              icon={Palette}
              label="Site appearance"
              active={activeId === APPEARANCE_ID}
              onClick={() => onSelect(APPEARANCE_ID)}
            />
          </div>
        </div>

        <div>
          <p className="mb-2 px-3 text-xs font-medium text-[#85858b]">Content</p>
          <div className="space-y-0.5">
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
            className="mt-3 flex w-full cursor-pointer items-center gap-3 rounded-lg border border-dashed border-white/20 px-3 py-2 text-sm font-medium text-[#a1a1a6] transition-colors hover:border-white/40 hover:text-white"
          >
            <Plus size={18} strokeWidth={1.5} />
            Add section
          </button>
        </div>
      </nav>

      <div className="shrink-0 space-y-1 border-t border-white/[0.08] p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#a1a1a6] hover:bg-white/[0.06] hover:text-white"
        >
          <ExternalLink size={18} strokeWidth={1.5} />
          View website
        </a>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#a1a1a6] hover:bg-white/[0.06] hover:text-white"
        >
          <LogOut size={18} strokeWidth={1.5} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
