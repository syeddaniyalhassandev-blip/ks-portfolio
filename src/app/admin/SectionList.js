'use client';

import { Reorder, useDragControls } from 'framer-motion';
import { GripVertical, Plus } from 'lucide-react';
import { metaFor } from './config';

function Row({ section, active, onSelect }) {
  const controls = useDragControls();
  const meta = metaFor(section.type);
  const Icon = meta.icon;

  return (
    <Reorder.Item
      as="li"
      value={section}
      dragListener={false}
      dragControls={controls}
      className="list-none"
      whileDrag={{ scale: 1.02, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
    >
      <div
        className={`flex items-center rounded-xl border transition-colors ${
          active ? 'border-primary/30 bg-primary/10' : 'border-transparent hover:bg-gray-100'
        }`}
      >
        <button
          type="button"
          aria-label={`Drag to move ${section.navTitle || meta.label}`}
          title="Drag to reorder"
          onPointerDown={(e) => controls.start(e)}
          className="flex h-11 w-8 shrink-0 cursor-grab touch-none items-center justify-center text-gray-400 hover:text-gray-600 active:cursor-grabbing"
        >
          <GripVertical size={16} />
        </button>
        <button
          type="button"
          onClick={() => onSelect(section.id)}
          aria-current={active ? 'true' : undefined}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2.5 pr-3 text-left"
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              active ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'
            }`}
          >
            <Icon size={17} />
          </span>
          <span className="min-w-0">
            <span className={`block truncate text-[15px] font-semibold ${active ? 'text-primary' : 'text-gray-900'}`}>
              {section.navTitle || meta.label}
            </span>
            <span className="block truncate text-sm text-gray-500">{meta.summary(section.data)}</span>
          </span>
        </button>
      </div>
    </Reorder.Item>
  );
}

export default function SectionList({ sections, activeId, onSelect, onReorder, onAdd }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-4 pb-2 pt-1">
        <h2 className="text-sm font-semibold text-gray-900">Your page</h2>
        <p className="text-sm text-gray-500">Drag the handle to change the order on your site.</p>
      </div>

      <Reorder.Group
        axis="y"
        values={sections}
        onReorder={onReorder}
        className="flex-1 space-y-1 overflow-y-auto px-2 pb-2"
      >
        {sections.map((section) => (
          <Row key={section.id} section={section} active={section.id === activeId} onSelect={onSelect} />
        ))}
      </Reorder.Group>

      <div className="border-t border-gray-200 p-3">
        <button
          type="button"
          onClick={onAdd}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-[15px] font-semibold text-primary transition hover:bg-primary/10"
        >
          <Plus size={18} />
          Add a section
        </button>
      </div>
    </div>
  );
}
