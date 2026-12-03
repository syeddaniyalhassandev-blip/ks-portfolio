'use client';

import Section from "./Section";

export default function About({ data, id }) {
  const paragraphs = data?.paragraphs || [];
  return (
    <Section id={id || "about"} title="About">
      <div className="max-w-3xl mx-auto space-y-5">
        {paragraphs.map((p, i) => (
          <p key={i} className="text-base lg:text-lg text-foreground/75 leading-relaxed">
            {p}
          </p>
        ))}
      </div>
    </Section>
  );
}
