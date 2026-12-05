import { fontStack } from "@/lib/siteSettings";

/** The site logo: either the text from the admin or an uploaded picture. */
export default function Logo({ logo, className = "", style }) {
  const family =
    logo.font === "heading" ? "var(--font-heading, var(--font-sans))" : fontStack(logo.font);
  if (logo.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logo.image}
        alt={logo.text || "Logo"}
        style={{ height: logo.size, width: "auto", ...style }}
        className={`block max-w-[60vw] object-contain ${className}`}
      />
    );
  }
  return (
    <span
      className={`leading-none tracking-tight ${className}`}
      style={{ fontSize: logo.size, fontWeight: logo.weight, fontFamily: family, ...style }}
    >
      {logo.text}
    </span>
  );
}
