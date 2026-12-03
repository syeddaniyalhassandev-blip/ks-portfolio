import { metaFor } from "./config";

const sig = (s) => JSON.stringify([s.type, s.navTitle, s.data]);
export const sectionName = (s) => s.navTitle || metaFor(s.type).label;

/** Compares the published sections with the working copy. */
export function summarizeChanges(original = [], current = []) {
  const oldById = new Map(original.map((s) => [s.id, s]));
  const newById = new Map(current.map((s) => [s.id, s]));

  const added = current.filter((s) => !oldById.has(s.id));
  const removed = original.filter((s) => !newById.has(s.id));
  const edited = current.filter((s) => oldById.has(s.id) && sig(s) !== sig(oldById.get(s.id)));

  const oldOrder = original.filter((s) => newById.has(s.id)).map((s) => s.id);
  const newOrder = current.filter((s) => oldById.has(s.id)).map((s) => s.id);
  const reordered = JSON.stringify(oldOrder) !== JSON.stringify(newOrder);

  return {
    added,
    removed,
    edited,
    reordered,
    isEmpty: !added.length && !removed.length && !edited.length && !reordered,
  };
}

export const escapeHtml = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );

/** HTML list used in the “Publish?” confirmation. Titles are escaped. */
export function changesToHtml({ added, removed, edited, reordered }) {
  const li = (text, color) => `<li style="margin:4px 0;color:${color}">${text}</li>`;
  const rows = [
    ...added.map((s) => li(`<b>Added</b> · ${escapeHtml(sectionName(s))}`, "#047857")),
    ...edited.map((s) => li(`<b>Edited</b> · ${escapeHtml(sectionName(s))}`, "#1f2937")),
    ...removed.map((s) => li(`<b>Removed</b> · ${escapeHtml(sectionName(s))}`, "#b91c1c")),
    ...(reordered ? [li("<b>Reordered</b> · the sections are in a new order", "#1f2937")] : []),
  ];
  return `<ul style="text-align:left;list-style:none;padding:0;margin:8px 0 0;font-size:15px">${rows.join("")}</ul>`;
}
