"use client";

import { SectionMap } from "@/components/SectionMap";
import { metaFor } from "./config";
import { SiteSettingsContext } from "@/components/SiteSettings";
import { fontStack } from "@/lib/siteSettings";

/** Renders the real public-site component with the current (unpublished) data. */
export default function Preview({ section, site }) {
  const Component = SectionMap[section.type];
  const meta = metaFor(section.type);

  if (!Component) {
    return (
      <p className="p-6 text-sm text-neutral-500">There is no preview for this section type.</p>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-50 px-4 py-2 text-sm text-neutral-600">
        <span>
          Preview of <strong className="font-semibold text-neutral-900">{meta.label}</strong>
        </span>
        <span className="hidden sm:inline">Not live until you publish</span>
      </div>
      <div
        className="admin-preview max-h-[calc(100vh-15rem)] overflow-y-auto [&>section]:h-112!"
        style={{
          "--font-sans": fontStack(site.fonts.body),
          "--font-heading": fontStack(site.fonts.heading),
        }}
      >
        <SiteSettingsContext.Provider value={site}>
          <Component data={section.data} id={`preview-${section.id}`} />
        </SiteSettingsContext.Provider>
      </div>
    </div>
  );
}
