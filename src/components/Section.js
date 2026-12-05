"use client";

import { useSectionStyle } from "./SiteSettings";

const TITLE_SIZE = {
  sm: "text-2xl sm:text-3xl",
  md: "text-3xl sm:text-4xl",
  lg: "text-4xl sm:text-5xl",
  xl: "text-5xl sm:text-6xl",
};
const HEADER_ALIGN = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};
const SUBTITLE_ALIGN = {
  left: "",
  center: "mx-auto",
  right: "ml-auto",
};

// Centred blocks inside a section follow the heading when it is moved to the left or right.
const CONTENT_SIDE = {
  left: "[&>.mx-auto]:mx-0",
  center: "",
  right: "[&>.mx-auto]:ml-auto [&>.mx-auto]:mr-0",
};

export default function Section({ id, title, subtitle, children, className = "" }) {
  const style = useSectionStyle(id);

  return (
    <section
      id={id}
      className={`py-10 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto ${className}`}
    >
      <div className={`mb-8 sm:mb-12 md:mb-16 ${HEADER_ALIGN[style.align]}`}>
        <h2
          className={`${TITLE_SIZE[style.titleSize]} font-medium tracking-[-0.02em] mb-3 text-balance`}
        >
          {title}
        </h2>
        {subtitle && (
          <p className={`text-base text-foreground/65 max-w-2xl ${SUBTITLE_ALIGN[style.align]}`}>
            {subtitle}
          </p>
        )}
      </div>
      {style.align === "center" && style.contentAlign === "inherit" ? (
        children
      ) : (
        <div
          className={CONTENT_SIDE[style.align]}
          style={style.contentAlign === "inherit" ? undefined : { textAlign: style.contentAlign }}
        >
          {children}
        </div>
      )}
    </section>
  );
}
