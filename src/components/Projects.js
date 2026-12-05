"use client";

import Section from "./Section";
import RichText from "./RichText";
import { textStyleCss } from "@/lib/textFormat";
import Image from "next/image";
import { motion } from "framer-motion";
import ImageSlider from "./ImageSlider";

export default function Projects({ data, id }) {
  const projectsData = data || [];

  return (
    <Section id={id || "projects"} title="Projects">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {projectsData.map((proj, i) => {
          const hasImages = proj.images && Array.isArray(proj.images) && proj.images.length > 0;

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="glass-card rounded-2xl p-6 flex flex-col gap-4 transition-colors duration-150 group"
            >
              {/* Icon + Title */}
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-2xl bg-gray-900 flex items-center justify-center shrink-0 overflow-hidden shadow-black/20 transition-colors duration-150 p-2">
                  <Image
                    src={proj.icon}
                    alt={proj.name}
                    fill
                    className="object-contain p-2 transition-transform duration-500"
                    unoptimized
                  />
                </div>
                <h3 className="font-semibold text-sm leading-snug text-foreground group-hover:text-primary transition-colors">
                  {proj.name}
                </h3>
              </div>

              {/* Divider */}
              <div className="h-px bg-black/5 w-full" />

              {/* Description */}
              <div className="grow">
                <RichText
                  value={proj.desc}
                  style={textStyleCss(proj.descStyle)}
                  className="text-xs text-foreground/70 font-medium leading-relaxed text-justify hyphens-auto"
                />
              </div>

              {/* Auto-Playing Multi-Image Slider */}
              {hasImages && (
                <div className="mt-1">
                  <ImageSlider
                    images={proj.images}
                    title={proj.name}
                    className="h-44 sm:h-52 w-full"
                  />
                </div>
              )}

              {/* Tech Tags */}
              <div className="flex flex-wrap gap-2 mt-auto">
                {(proj.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-medium bg-primary/5 text-primary px-2 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </Section>
  );
}
