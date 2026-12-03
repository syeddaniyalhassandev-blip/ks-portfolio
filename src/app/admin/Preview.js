'use client';

import { SectionMap } from '@/components/SectionMap';
import { metaFor } from './config';

/** Renders the real public-site component with the current (unpublished) data. */
export default function Preview({ section }) {
  const Component = SectionMap[section.type];
  const meta = metaFor(section.type);

  if (!Component) {
    return <p className="p-6 text-sm text-gray-500">There is no preview for this section type.</p>;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-600">
        <span>
          Preview of <strong className="font-semibold text-gray-900">{meta.label}</strong>
        </span>
        <span className="hidden sm:inline">Not live until you publish</span>
      </div>
      <div className="max-h-[calc(100vh-15rem)] overflow-y-auto [&>section]:h-112!">
        <Component data={section.data} id={`preview-${section.id}`} />
      </div>
    </div>
  );
}
