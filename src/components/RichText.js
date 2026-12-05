import { hasHtml } from "@/lib/richText";

/**
 * Shows a text value from the admin: plain text as before (with its old per-paragraph style), or
 * HTML from the rich text editor.
 * (HTML is cleaned on the server before it gets here, see lib/sanitize.js.)
 */
export default function RichText({ value, className = "", style, as: Tag = "p" }) {
  if (!value) return null;
  if (hasHtml(value)) {
    return (
      <div
        className={`rich ${className}`}
        dangerouslySetInnerHTML={{ __html: value }}
      />
    );
  }
  return (
    <Tag className={className} style={style}>
      {value}
    </Tag>
  );
}
