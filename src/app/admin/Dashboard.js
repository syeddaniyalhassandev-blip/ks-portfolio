"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowDown, ArrowUp, Eye, Pencil, Trash2 } from "lucide-react";
import { usePortfolio } from "@/hooks/usePortfolio";
import { APPEARANCE_ID, metaFor, defaultDataFor } from "./config";
import { normalizeSite, normalizeSectionStyle } from "@/lib/siteSettings";
import { AppearancePanel, SectionStyleCard } from "./AppearanceEditors";
import { UploadContext, TextField } from "./fields";
import SidebarNav from "./SidebarNav";
import Header from "./Header";
import DashboardHome from "./DashboardHome";
import SectionEditor from "./SectionEditors";
import Preview from "./Preview";
import AddSectionDialog from "./AddSectionDialog";
import { changesToHtml, sectionName, summarizeChanges } from "./changes";
import { confirmDialog, toast } from "./notify";

const clone = (v) => JSON.parse(JSON.stringify(v));

export default function Dashboard({ onLogout }) {
  const { data, error, refetch } = usePortfolio();
  const [sections, setSections] = useState(null);
  const [activeId, setActiveId] = useState(null); // null = dashboard home
  const [tab, setTab] = useState("edit");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishStatus, setPublishStatus] = useState("");
  const files = useRef({}); // preview URL -> File, uploaded when you publish

  /* ---------- load ---------- */
  useEffect(() => {
    if (data?.sections) {
      setSections(clone(data.sections));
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
  const isAppearance = activeId === APPEARANCE_ID;
  const active =
    activeId && !isAppearance ? sections?.find((s) => s.id === activeId) || null : null;
  const site = useMemo(
    () => normalizeSite(sections?.find((s) => s.type === "Hero")?.data?.site),
    [sections]
  );
  const activeIndex = sections && active ? sections.findIndex((s) => s.id === active.id) : -1;
  const changeCount = useMemo(() => {
    if (!sections || !published) return 0;
    const c = summarizeChanges(published, sections);
    return (
      c.added.length +
      c.removed.length +
      c.edited.length +
      (c.reordered ? 1 : 0) +
      (c.appearance ? 1 : 0)
    );
  }, [sections, published]);

  const go = (id) => {
    setActiveId(id);
    setTab("edit");
    setSidebarOpen(false);
  };

  /* ---------- edits ---------- */
  // Logo, fonts and per-section alignment are saved inside the Hero section's data.
  const patchSite = (nextSite) =>
    setSections((prev) =>
      prev.map((s) =>
        s.type === "Hero" ? { ...s, data: { ...(s.data || {}), site: nextSite } } : s
      )
    );

  const patchSectionStyle = (sectionId, patch) =>
    setSections((prev) =>
      prev.map((s) => {
        if (s.type !== "Hero") return s;
        const current = normalizeSite(s.data?.site);
        const next = {
          ...current,
          sections: {
            ...current.sections,
            [sectionId]: { ...normalizeSectionStyle(current.sections[sectionId]), ...patch },
          },
        };
        return { ...s, data: { ...(s.data || {}), site: next } };
      })
    );

  const patchActive = (patch) => {
    // Renaming the link ID must not lose the section's alignment settings.
    if (patch.id && patch.id !== active.id && site.sections[active.id]) {
      const { [active.id]: moved, ...rest } = site.sections;
      patchSite({ ...site, sections: { ...rest, [patch.id]: moved } });
    }
    setSections((prev) => prev.map((s) => (s.id === active.id ? { ...s, ...patch } : s)));
    if (patch.id) setActiveId(patch.id);
  };

  const moveSection = (index, dir) => {
    const j = index + dir;
    if (j < 0 || j >= sections.length) return;
    const next = [...sections];
    [next[index], next[j]] = [next[j], next[index]];
    setSections(next);
  };

  const removeSection = async (target) => {
    const ok = await confirmDialog({
      title: `Remove “${sectionName(target)}” from your site?`,
      text: "The section and everything in it will be removed when you publish. You can still discard your changes before then.",
      confirmText: "Remove section",
      danger: true,
    });
    if (!ok) return;
    setSections(sections.filter((s) => s.id !== target.id));
    if (activeId === target.id) setActiveId(null);
  };

  const addSection = (type) => {
    const id = `${type.toLowerCase()}_${Date.now()}`;
    const next = [
      ...sections,
      { id, type, navTitle: metaFor(type).label, data: defaultDataFor(type) },
    ];
    setSections(next);
    setActiveId(id);
    setTab("edit");
    setAddOpen(false);
    setSidebarOpen(false);
    toast(
      "success",
      `${metaFor(type).label} added`,
      "It’s at the end of your page. Drag it to move it."
    );
  };

  /* ---------- publish / discard / logout ---------- */
  const publish = async () => {
    if (publishing || !isDirty) return;
    const changes = summarizeChanges(published, sections);
    if (changes.isEmpty) return;

    const ok = await confirmDialog({
      title: "Publish these changes?",
      html: `<p style="margin:0;color:#4b5563">They will go live on your website straight away.</p>${changesToHtml(changes)}`,
      confirmText: "Publish",
      cancelText: "Not yet",
    });
    if (!ok) return;

    setPublishing(true);
    try {
      const finalSections = clone(sections);

      // find every file picked from this computer
      const slots = [];
      const walk = (node) => {
        if (!node || typeof node !== "object") return;
        Object.entries(node).forEach(([key, value]) => {
          if (typeof value === "string" && value.startsWith("blob:")) slots.push({ node, key });
          else walk(value);
        });
      };
      walk(finalSections.map((s) => s.data));

      // upload each file once
      const urls = [...new Set(slots.map(({ node, key }) => node[key]))];
      const uploaded = {};
      for (let i = 0; i < urls.length; i++) {
        const file = files.current[urls[i]];
        if (!file)
          throw new Error(
            "One of the files you picked is no longer available. Please choose it again."
          );
        setPublishStatus(`Uploading ${i + 1} of ${urls.length}…`);
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body });
        if (!res.ok) {
          const msg = (await res.json().catch(() => ({}))).error;
          throw new Error(
            msg ? `Couldn’t upload “${file.name}”: ${msg}` : `Couldn’t upload “${file.name}”.`
          );
        }
        uploaded[urls[i]] = (await res.json()).url;
      }
      slots.forEach(({ node, key }) => {
        node[key] = uploaded[node[key]];
      });

      setPublishStatus("Publishing…");
      const res = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections: finalSections }),
      });
      if (!res.ok) {
        const msg = (await res.json().catch(() => ({}))).error;
        throw new Error(msg || "The server couldn’t save your changes.");
      }

      releaseFiles();
      await refetch();
      toast("success", "Published", "Your website is up to date.");
    } catch (err) {
      console.error(err);
      toast("error", "Couldn’t publish", err.message);
    } finally {
      setPublishing(false);
      setPublishStatus("");
    }
  };

  const discard = async () => {
    const ok = await confirmDialog({
      title: "Discard your changes?",
      text: "Everything you changed since the last publish will be lost.",
      confirmText: "Discard changes",
      danger: true,
    });
    if (!ok) return;
    releaseFiles();
    setSections(clone(published));
    toast("info", "Changes discarded");
  };

  const logout = async () => {
    if (isDirty) {
      const ok = await confirmDialog({
        title: "Sign out without publishing?",
        text: "You have changes that aren’t published yet. They will be lost.",
        confirmText: "Sign out anyway",
        danger: true,
      });
      if (!ok) return;
    }
    await fetch("/api/auth", { method: "DELETE" });
    onLogout();
  };

  /* ---------- Ctrl/Cmd+S and leave-page warning ---------- */
  const publishRef = useRef(publish);
  useEffect(() => {
    publishRef.current = publish;
  });
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        publishRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  /* ---------- loading / error ---------- */
  if (!sections) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-50 p-6 text-center">
        {error ? (
          <>
            <AlertCircle className="text-red-500" size={32} />
            <div>
              <h1 className="text-base font-semibold text-neutral-900">
                We couldn’t load your portfolio
              </h1>
              <p className="mt-1 text-sm text-neutral-500">{error}</p>
            </div>
            <button
              type="button"
              onClick={refetch}
              className="cursor-pointer rounded-lg bg-primary px-5 py-2 font-semibold text-white hover:bg-secondary"
            >
              Try again
            </button>
          </>
        ) : (
          <>
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm text-neutral-500">Loading your portfolio…</p>
          </>
        )}
      </main>
    );
  }

  const meta = active ? metaFor(active.type) : null;
  const isHero = active?.type === "Hero";
  const crumbs = isAppearance
    ? [{ label: "Dashboard", onClick: () => go(null) }, { label: "Site appearance" }]
    : active
      ? [{ label: "Dashboard", onClick: () => go(null) }, { label: sectionName(active) }]
      : [{ label: "Dashboard" }];

  return (
    <UploadContext.Provider value={registerFile}>
      <div className="flex h-screen overflow-hidden bg-neutral-100 text-neutral-900">
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-neutral-900/50 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <SidebarNav
          open={sidebarOpen}
          sections={sections}
          activeId={isAppearance ? APPEARANCE_ID : (active?.id ?? null)}
          onSelect={go}
          onAdd={() => setAddOpen(true)}
          onLogout={logout}
          onCloseMobile={() => setSidebarOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            crumbs={crumbs}
            isDirty={isDirty}
            publishing={publishing}
            publishStatus={publishStatus}
            onMenu={() => setSidebarOpen(true)}
            onPublish={publish}
            onDiscard={discard}
            onLogout={logout}
          />

          <main className="flex-1 overflow-y-auto">
            {isAppearance ? (
              <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-24 sm:px-5 sm:py-8">
                <div className="max-w-2xl">
                  <h1 className="text-xl font-semibold text-neutral-900">Site appearance</h1>
                  <p className="mt-1 text-neutral-500">
                    The logo, fonts and text size of your whole website. Alignment for each section
                    is on that section’s page.
                  </p>
                </div>
                <AppearancePanel site={site} onChange={patchSite} />
              </div>
            ) : !active ? (
              <DashboardHome
                sections={sections}
                changeCount={changeCount}
                isDirty={isDirty}
                onOpen={go}
                onMove={moveSection}
                onRemove={removeSection}
                onAdd={() => setAddOpen(true)}
              />
            ) : (
              <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-24 sm:px-5 sm:py-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <h1 className="text-xl font-semibold text-neutral-900">
                      {sectionName(active)}
                    </h1>
                    <p className="mt-1 text-neutral-500">{meta.help}</p>
                  </div>

                  <div
                    role="tablist"
                    aria-label="View"
                    className="inline-flex rounded-lg bg-neutral-200/70 p-1"
                  >
                    {[
                      { id: "edit", label: "Edit", icon: Pencil },
                      { id: "preview", label: "Preview", icon: Eye },
                    ].map((t) => (
                      <button
                        key={t.id}
                        role="tab"
                        type="button"
                        aria-selected={tab === t.id}
                        onClick={() => setTab(t.id)}
                        className={`flex cursor-pointer items-center gap-1.5 rounded-md px-4 py-1.5 text-sm font-semibold transition ${
                          tab === t.id
                            ? "bg-white text-neutral-900 shadow-sm"
                            : "text-neutral-600 hover:text-neutral-900"
                        }`}
                      >
                        <t.icon size={15} />
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {tab === "preview" ? (
                  <Preview section={active} site={site} />
                ) : (
                  <>
                    <SectionEditor section={active} onChange={(d) => patchActive({ data: d })} />

                    {!isHero && (
                      <SectionStyleCard
                        style={site.sections[active.id]}
                        onChange={(patch) => patchSectionStyle(active.id, patch)}
                      />
                    )}

                    <section className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6">
                      <h2 className="mb-4 text-base font-semibold text-neutral-900">
                        Menu & position
                      </h2>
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
                          onClick={() => moveSection(activeIndex, -1)}
                          disabled={activeIndex === 0}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-700 transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ArrowUp size={15} />
                          Move up
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(activeIndex, 1)}
                          disabled={activeIndex === sections.length - 1}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-700 transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ArrowDown size={15} />
                          Move down
                        </button>
                      </div>

                      <details className="mt-6 border-t border-neutral-100 pt-4">
                        <summary className="cursor-pointer select-none text-sm font-medium text-neutral-500 hover:text-neutral-800">
                          Advanced
                        </summary>
                        <div className="mt-4 space-y-5">
                          <TextField
                            label="Link ID"
                            help={`The part of the web address that jumps to this section: yoursite.com/#${active.id}. Only change it if you know why — existing links to this section will stop working.`}
                            value={active.id}
                            onChange={(v) =>
                              patchActive({ id: v.toLowerCase().replace(/[^a-z0-9-_]/g, "") })
                            }
                          />
                          {!isHero && (
                            <button
                              type="button"
                              onClick={() => removeSection(active)}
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
            )}
          </main>
        </div>

        <AddSectionDialog open={addOpen} onClose={() => setAddOpen(false)} onPick={addSection} />
      </div>
    </UploadContext.Provider>
  );
}
