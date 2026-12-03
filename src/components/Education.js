"use client";

import Section from "./Section";

export default function Education({ data, id }) {
  const educationData = data || [];
  return (
    <Section id={id || "education"} title="Education">
      <div className="grid md:grid-cols-3 gap-8">
        {educationData.map((edu, i) => (
          <div
            key={i}
            className="glass-card relative overflow-hidden p-6 sm:p-8 rounded-2xl text-center flex flex-col items-center group min-h-[320px]"
            style={
              edu.image
                ? {
                    backgroundImage: `url(${edu.image})`,
                    backgroundSize: edu.bgSize || "cover",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                  }
                : {}
            }
          >
            {/* Dark Overlay for images */}
            {edu.image && <div className="absolute inset-0 bg-black/60 z-0" />}

            <div className="relative z-10 flex flex-col items-center h-full w-full">
              <div
                className={`px-4 py-2 ${edu.image ? "bg-white/20 text-white" : "bg-primary/10 text-primary"} rounded-xl mb-6 inline-flex items-center justify-center font-medium text-xs  `}
              >
                {edu.badge}
              </div>
              <h3
                className={`text-sm sm:text-base font-semibold mb-1 leading-tight ${edu.image ? "text-white" : ""}`}
              >
                {edu.degree}
              </h3>
              <p
                className={`text-sm sm:text-base font-medium mb-2 ${edu.image ? "text-white/80" : "text-foreground/65"}`}
              >
                {edu.school}
              </p>
              <p
                className={`font-medium mt-auto text-xs sm:text-sm  ${edu.image ? "text-white/90" : "text-primary"}`}
              >
                {edu.year}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
