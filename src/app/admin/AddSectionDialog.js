"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { ADDABLE_TYPES, metaFor } from "./config";

export default function AddSectionDialog({ open, onClose, onPick }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-section-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-neutral-200 px-5 py-5">
              <div>
                <h2 id="add-section-title" className="text-base font-semibold text-neutral-900">
                  Add a section
                </h2>
                <p className="mt-0.5 text-sm text-neutral-500">
                  Pick what you want to add. It goes at the end of your page — you can drag it
                  anywhere afterwards.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="cursor-pointer rounded-lg p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 overflow-y-auto p-4 sm:grid-cols-2">
              {ADDABLE_TYPES.map((type) => {
                const meta = metaFor(type);
                const Icon = meta.icon;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onPick(type)}
                    className="flex cursor-pointer items-start gap-3.5 rounded-xl border border-neutral-200 p-4 text-left transition hover:border-primary/40 hover:bg-primary/5"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon size={20} />
                    </span>
                    <span>
                      <span className="block font-semibold text-neutral-900">{meta.label}</span>
                      <span className="mt-0.5 block text-sm leading-snug text-neutral-500">
                        {meta.help}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
