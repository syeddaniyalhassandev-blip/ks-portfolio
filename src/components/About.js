"use client";

import Section from "./Section";
import RichText from "./RichText";
import { textStyleCss } from "@/lib/textFormat";

export default function About({ data, id }) {
  const paragraphs = data?.paragraphs || [];
  return (
    <Section id={id || "about"} title="About">
      <div className="max-w-3xl mx-auto space-y-5">
        {paragraphs.map((p, i) => (
          <RichText
            key={i}
            value={p}
            style={textStyleCss(data?.paragraphStyles?.[i])}
            className="text-base lg:text-lg text-foreground/75 leading-relaxed text-justify hyphens-auto"
          />
        ))}
      </div>
    </Section>
  );
}
