'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Eye,
  LogOut,
  Menu,
  Pencil,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { usePortfolio } from '@/hooks/usePortfolio';
import { metaFor, defaultDataFor } from './config';
import { UploadContext, TextField } from './fields';
import SectionList from './SectionList';
import SectionEditor from './SectionEditors';
import Preview from './Preview';
import AddSectionDialog from './AddSectionDialog';
import { changesToHtml, sectionName, summarizeChanges } from './changes';
import { confirmDialog, toast } from './notify';

const clone = (v) => JSON.parse(JSON.stringify(v));

export default function Dashboard({ onLogout }) {
  const { data, error, refetch } = usePortfolio();
  const [sections, setSections] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [tab, setTab] = useState('edit');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishStatus, setPublishStatus] = useState('');
  const files = useRef({}); // preview URL -> File, uploaded when you publish

  /* ---------- load ---------- */
  useEffect(() => {
    if (data?.sections) {
      setSections(clone(data.sections));
      setActiveId((prev) => prev ?? data.sections[0]?.id ?? null);
    }
  }, [data]);

  const published = data?.sections;
  const isDirty = useMemo(
    () => Boolean(sections && published) && JSON.stringify(sections) !== JSON.stringify(published),
    [sections, published]
  );

  const registerFile = useCallback((file) => {
    const url = URL.createObjectURL(file);
    files.current[url] = file;
    return url;
  }, []);

  const releaseFiles = () => {
    Object.keys(files.current).forEach((u) => URL.revokeObjectURL(u));
    files.current = {};
  };

  useEffect(() => () => Object.keys(files.current).forEach((u) => URL.revokeObjectURL(u)), []);

  /* ---------- derived ---------- */
  const active = sections?.find((s) => s.id === activeId) || sections?.[0];
  const activeIndex = sections && active ? sections.findIndex((s) => s.id === active.id) : -1;

  /* ---------- edits ---------- */
  const patchActive = (patch) => {
    setSections((prev) => prev.map((s) => (s.id === active.id ? { ...s, ...patch } : s)));
    if (patch.id) setActiveId(patch.id);
  };

  const moveActive = (dir) => {
    const j = activeIndex + dir;
    if (j < 0 || j >= sections.length) return;
    const next = [...sections];
    [next[activeIndex], next[j]] = [next[j], next[activeIndex]];
    setSections(next);
  };

  const removeActive = async () => {
    const ok = await confirmDialog({
      title: `Remove “${sectionName(active)}” from your site?`,
      text: 'The section and everything in it will be removed when you publish. You can still discard your changes before then.',
      confirmText: 'Remove section',
      danger: true,
    });
    if (!ok) return;
    const next = sections.filter((s) => s.id !== active.id);
    setSections(next);
    setActiveId(next[Math.max(0, activeIndex - 1)]?.id ?? null);
  };

  const addSection = (type) => {
    const id = `${type.toLowerCase()}_${Date.now()}`;
    const next = [...sections, { id, type, navTitle: metaFor(type).label, data: defaultDataFor(type) }];
    setSections(next);
    setActiveId(id);
    setTab('edit');
    setAddOpen(false);
    setSidebarOpen(false);
    toast('success', `${metaFor(type).label} added`, 'It’s at the end of your page. Drag it to move it.');
  };

  /* ---------- publish / discard / logout ---------- */
  const publish = async () => {
    if (publishing || !isDirty) return;
    const changes = summarizeChanges(published, sections);
    if (changes.isEmpty) return;

    const ok = await confirmDialog({
      title: 'Publish these changes?',
      html: `<p style="margin:0;color:#4b5563">They will go live on your website straight away.</p>${changesToHtml(changes)}`,
      confirmText: 'Publish',
      cancelText: 'Not yet',
    });
    if (!ok) return;

    setPublishing(true);
    try {
      const finalSections = clone(sections);

      // find every file picked from this computer
      const slots = [];
      const walk = (node) => {
        if (!node || typeof node !== 'object') return;
        Object.entries(node).forEach(([key, value]) => {
          if (typeof value === 'string' && value.startsWith('blob:')) slots.push({ node, key });
          else walk(value);
        });
      };
      walk(finalSections.map((s) => s.data));

      // upload each file once
      const urls = [...new Set(slots.map(({ node, key }) => node[key]))];
      const uploaded = {};
      for (let i = 0; i < urls.length; i++) {
        const file = files.current[urls[i]];
        if (!file) throw new Error('One of the files you picked is no longer available. Please choose it again.');
        setPublishStatus(`Uploading ${i + 1} of ${urls.length}…`);
        const body = new FormData();
        body.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body });
        if (!res.ok) {
          const msg = (await res.json().catch(() => ({}))).error;
          throw new Error(msg ? `Couldn’t upload “${file.name}”: ${msg}` : `Couldn’t upload “${file.name}”.`);
        }
        uploaded[urls[i]] = (await res.json()).url;
      }
      slots.forEach(({ node, key }) => {
        node[key] = uploaded[node[key]];
      });

      setPublishStatus('Publishing…');
      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sections: finalSections }),
      });
      if (!res.ok) {
        const msg = (await res.json().catch(() => ({}))).error;
        throw new Error(msg || 'The server couldn’t save your changes.');
      }

      releaseFiles();
      await refetch();
      toast('success', 'Published', 'Your website is up to date.');
    } catch (err) {
      console.error(err);
      toast('error', 'Couldn’t publish', err.message);
    } finally {
      setPublishing(false);
      setPublishStatus('');
    }
  };

  const discard = async () => {
    const ok = await confirmDialog({
      title: 'Discard your changes?',
      text: 'Everything you changed since the last publish will be lost.',
      confirmText: 'Discard changes',
      danger: true,
    });
    if (!ok) return;
    releaseFiles();
    setSections(clone(published));
    toast('info', 'Changes discarded');
  };

  const logout = async () => {
    if (isDirty) {
      const ok = await confirmDialog({
        title: 'Sign out without publishing?',
        text: 'You have changes that aren’t published yet. They will be lost.',
        confirmText: 'Sign out anyway',
        danger: true,
      });
      if (!ok) return;
    }
    await fetch('/api/auth', { method: 'DELETE' });
    onLogout();
  };

  /* ---------- Ctrl/Cmd+S and leave-page warning ---------- */
  const publishRef = useRef(publish);
  useEffect(() => {
    publishRef.current = publish;
  });
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        publishRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  /* ---------- loading / error ---------- */
  if (!sections) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 p-6 text-center">
        {error ? (
          <>
            <AlertCircle className="text-red-500" size={32} />
            <div>
              <h1 className="text-lg font-semibold text-gray-900">We couldn’t load your portfolio</h1>
              <p className="mt-1 text-sm text-gray-500">{error}</p>
            </div>
            <button
              type="button"
              onClick={refetch}
              className="cursor-pointer rounded-lg bg-primary px-5 py-2.5 font-semibold text-white hover:bg-secondary"
            >
              Try again
            </button>
          </>
        ) : (
          <>
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-[15px] text-gray-500">Loading your portfolio…</p>
          </>
        )}
      </main>
    );
  }

  const meta = active ? metaFor(active.type) : null;
  const Icon = meta?.icon;
  const isHero = active?.type === 'Hero';

  return (
    <UploadContext.Provider value={registerFile}>
      <div className="flex h-screen overflow-hidden bg-gray-50 text-gray-900">
        {/* mobile backdrop */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* ---------- sidebar ---------- */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col border-r border-gray-200 bg-white transition-transform md:static md:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between px-5 py-4">
            <div>
              <p className="text-lg font-bold text-gray-900">Portfolio editor</p>
              <p className="text-sm text-gray-500">Khubaib Salman</p>
            </div>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setSidebarOpen(false)}
              className="cursor-pointer rounded-lg p-2 text-gray-400 hover:bg-gray-100 md:hidden"
            >
              <X size={20} />
            </button>
          </div>

          <SectionList
            sections={sections}
            activeId={active?.id}
            onSelect={(id) => {
              setActiveId(id);
              setSidebarOpen(false);
            }}
            onReorder={setSections}
            onAdd={() => setAddOpen(true)}
          />

          <div className="space-y-1 border-t border-gray-200 p-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[15px] font-medium text-gray-700 hover:bg-gray-100"
            >
              <ExternalLink size={17} className="text-gray-400" />
              View my website
            </a>
            <button
              type="button"
              onClick={logout}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-[15px] font-medium text-gray-700 hover:bg-gray-100"
            >
              <LogOut size={17} className="text-gray-400" />
              Sign out
            </button>
          </div>
        </aside>

        {/* ---------- main ---------- */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setSidebarOpen(true)}
                className="cursor-pointer rounded-lg p-2 text-gray-600 hover:bg-gray-100 md:hidden"
              >
                <Menu size={22} />
              </button>
              <p
                role="status"
                className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${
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
            </div>

            <div className="flex items-center gap-2">
              {isDirty && !publishing && (
                <button
                  type="button"
                  onClick={discard}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
                >
                  <RotateCcw size={15} />
                  Discard
                </button>
              )}
              <button
                type="button"
                onClick={publish}
                disabled={!isDirty || publishing}
                title="Publish (Ctrl+S)"
                className="cursor-pointer rounded-lg bg-primary px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-secondary disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                {publishing ? publishStatus || 'Publishing…' : 'Publish changes'}
              </button>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto">
            {active ? (
              <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 pb-24 sm:px-6 sm:py-8">
                {/* section heading + tabs */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon size={22} />
                    </span>
                    <div>
                      <h1 className="text-2xl font-bold leading-tight text-gray-900">{sectionName(active)}</h1>
                      <p className="text-sm text-gray-500">{meta.label}</p>
                    </div>
                  </div>

                  <div role="tablist" aria-label="View" className="inline-flex rounded-lg bg-gray-200/70 p-1">
                    {[
                      { id: 'edit', label: 'Edit', icon: Pencil },
                      { id: 'preview', label: 'Preview', icon: Eye },
                    ].map((t) => (
                      <button
                        key={t.id}
                        role="tab"
                        type="button"
                        aria-selected={tab === t.id}
                        onClick={() => setTab(t.id)}
                        className={`flex cursor-pointer items-center gap-1.5 rounded-md px-4 py-1.5 text-sm font-semibold transition ${
                          tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <t.icon size={15} />
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {tab === 'preview' ? (
                  <Preview section={active} />
                ) : (
                  <>
                    <SectionEditor section={active} onChange={(d) => patchActive({ data: d })} />

                    {/* settings */}
                    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
                      <h2 className="mb-4 text-lg font-semibold text-gray-900">Menu & position</h2>
                      <TextField
                        label="Name in the menu"
                        help="How this section is named in the top menu of your site."
                        value={active.navTitle}
                        onChange={(v) => patchActive({ navTitle: v })}
                        placeholder={meta.label}
                      />
                      <div className="mt-5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => moveActive(-1)}
                          disabled={activeIndex === 0}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-300 px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ArrowUp size={15} />
                          Move up
                        </button>
                        <button
                          type="button"
                          onClick={() => moveActive(1)}
                          disabled={activeIndex === sections.length - 1}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-300 px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ArrowDown size={15} />
                          Move down
                        </button>
                      </div>

                      <details className="mt-6 border-t border-gray-100 pt-4">
                        <summary className="cursor-pointer select-none text-sm font-medium text-gray-500 hover:text-gray-800">
                          Advanced
                        </summary>
                        <div className="mt-4 space-y-5">
                          <TextField
                            label="Link ID"
                            help={`The part of the web address that jumps to this section: yoursite.com/#${active.id}. Only change it if you know why — existing links to this section will stop working.`}
                            value={active.id}
                            onChange={(v) => patchActive({ id: v.toLowerCase().replace(/[^a-z0-9-_]/g, '') })}
                          />
                          {!isHero && (
                            <button
                              type="button"
                              onClick={removeActive}
                              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-red-200 px-3.5 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 size={15} />
                              Remove this section from my site
                            </button>
                          )}
                        </div>
                      </details>
                    </section>
                  </>
                )}
              </div>
            ) : (
              <div className="mx-auto max-w-md px-6 py-24 text-center">
                <h1 className="text-xl font-semibold text-gray-900">Your page has no sections yet</h1>
                <p className="mt-2 text-gray-500">Add your first section to start building your portfolio.</p>
                <button
                  type="button"
                  onClick={() => setAddOpen(true)}
                  className="mt-6 cursor-pointer rounded-lg bg-primary px-5 py-2.5 font-semibold text-white hover:bg-secondary"
                >
                  Add a section
                </button>
              </div>
            )}
          </main>
        </div>

        <AddSectionDialog open={addOpen} onClose={() => setAddOpen(false)} onPick={addSection} />
      </div>
    </UploadContext.Provider>
  );
}
