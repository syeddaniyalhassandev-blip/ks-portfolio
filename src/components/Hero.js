"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import { normalizeHero } from "@/lib/siteSettings";

const EASE = [0.22, 1, 0.36, 1];

// One engineered object instead of floating clip-art: a two-link arm drawn
// like a drawing sheet, with its joint angle and reach marked.
function ArmSchematic({ reduce }) {
  const draw = (delay) =>
    reduce
      ? { initial: false }
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { duration: 1.1, delay, ease: EASE },
        };

  return (
    <svg
      viewBox="0 0 540 460"
      role="img"
      aria-label="Schematic of a two-link robot arm with joint angle and reach dimensions"
      className="w-full h-auto text-[#eef0f5] font-mono max-[480px]:[&_text]:text-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern id="sheet-grid" width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M36 0H0V36" stroke="currentColor" strokeOpacity="0.05" />
        </pattern>
      </defs>
      <rect x="1" y="1" width="538" height="458" rx="16" fill="url(#sheet-grid)" stroke="none" />
      {/* sheet frame + ground line */}
      <rect
        x="1"
        y="1"
        width="538"
        height="458"
        rx="16"
        stroke="currentColor"
        strokeOpacity="0.1"
      />
      <path d="M40 410H500" strokeOpacity="0.18" />
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M${60 + i * 36} 410l-10 10`} strokeOpacity="0.12" />
      ))}

      {/* base + pedestal */}
      <motion.path {...draw(0.1)} d="M180 410V394H340V410" strokeOpacity="0.7" />
      <motion.path {...draw(0.2)} d="M240 394V352H280V394" strokeOpacity="0.7" />

      {/* link 1 */}
      <motion.g
        {...(reduce
          ? {}
          : {
              initial: { opacity: 0 },
              animate: { opacity: 1 },
              transition: { duration: 0.6, delay: 0.5 },
            })}
      >
        <rect
          x="260"
          y="340"
          width="205"
          height="20"
          rx="10"
          transform="rotate(-60.9 260 350)"
          stroke="#6db3f2"
          strokeOpacity="0.9"
        />
        {/* link 2 */}
        <rect
          x="360"
          y="162"
          width="131"
          height="16"
          rx="8"
          transform="rotate(-8.7 360 170)"
          strokeOpacity="0.7"
        />
        {/* gripper */}
        <path d="M490 150l18 6v26M490 150l-4 34" strokeOpacity="0.7" />
      </motion.g>

      {/* joints */}
      <circle cx="260" cy="350" r="14" stroke="#6db3f2" />
      <circle cx="260" cy="350" r="4" fill="#6db3f2" stroke="none" />
      <circle cx="360" cy="170" r="12" strokeOpacity="0.8" />
      <circle cx="360" cy="170" r="3.5" fill="currentColor" stroke="none" fillOpacity="0.8" />

      {/* joint angle: reference line, arc, label */}
      <path d="M260 336V236" strokeDasharray="3 5" strokeOpacity="0.35" />
      <path d="M260 280A70 70 0 0 1 294 289" stroke="#6db3f2" />
      <text x="248" y="272" textAnchor="end" fill="#6db3f2" stroke="none" fontSize="13">
        θ1 29.1°
      </text>

      {/* path the tip follows */}
      <motion.path
        {...(reduce
          ? {}
          : {
              initial: { opacity: 0 },
              animate: { opacity: 1 },
              transition: { duration: 0.6, delay: 0.9 },
            })}
        d="M420 330Q480 260 490 154"
        strokeDasharray="2 6"
        strokeOpacity="0.5"
      />

      {/* tip crosshair + readout */}
      <path d="M512 150h-44M490 128v44" strokeOpacity="0.28" />
      <text x="396" y="112" fill="currentColor" fillOpacity="0.7" stroke="none" fontSize="13">
        x 230.0 y 200.0
      </text>

      {/* link length dimension */}
      <path d="M232 340l86-154M226 337l12 6M312 183l12 6" strokeOpacity="0.35" />
      <text
        x="224"
        y="244"
        fill="currentColor"
        fillOpacity="0.7"
        stroke="none"
        fontSize="13"
        textAnchor="end"
      >
        L1 205
      </text>
      <text x="415" y="232" fill="currentColor" fillOpacity="0.7" stroke="none" fontSize="13">
        L2 131
      </text>
    </svg>
  );
}

// Tailwind needs whole class names, so every choice from the admin is spelled out here.
const NAME_SIZE = {
  sm: "text-3xl sm:text-5xl lg:text-6xl",
  md: "text-[2.5rem] sm:text-6xl lg:text-7xl",
  lg: "text-5xl sm:text-7xl lg:text-[6rem]",
};
const TITLE_SIZE = {
  sm: "text-base sm:text-lg",
  md: "text-lg sm:text-xl",
  lg: "text-xl sm:text-2xl",
};
const NAME_COLUMNS_RIGHT = {
  sm: "lg:grid-cols-[1.4fr_0.8fr]",
  md: "lg:grid-cols-[1.05fr_1fr]",
  lg: "lg:grid-cols-[0.8fr_1.2fr]",
};
const NAME_COLUMNS_LEFT = {
  sm: "lg:grid-cols-[0.8fr_1.4fr]",
  md: "lg:grid-cols-[1fr_1.05fr]",
  lg: "lg:grid-cols-[1.2fr_0.8fr]",
};
const VISUAL_WIDTH = {
  sm: "max-w-xs lg:max-w-sm",
  md: "max-w-lg lg:max-w-none",
  lg: "max-w-xl lg:max-w-none",
};
const SHAPE = {
  rounded: "rounded-2xl",
  square: "rounded-none",
  circle: "rounded-full aspect-square",
};
const RATIO = { landscape: "aspect-[4/3]", square: "aspect-square", portrait: "aspect-[3/4]" };

function HeroPicture({ hero, alt }) {
  const src = hero.visualImage;
  const optimizable = src.startsWith("/") || src.includes(".public.blob.vercel-storage.com");
  const ratio = hero.visualShape === "circle" ? "" : RATIO[hero.visualRatio];
  return (
    <div
      className={`relative w-full overflow-hidden border border-white/10 bg-white/[0.04] ${SHAPE[hero.visualShape]} ${ratio}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority
        sizes="(min-width: 1024px) 50vw, 100vw"
        unoptimized={!optimizable}
        className={hero.visualFit === "contain" ? "object-contain" : "object-cover"}
      />
    </div>
  );
}

export default function Hero({ data, id }) {
  const titles = useMemo(() => data?.titles || ["Mechatronics Engineer"], [data?.titles]);
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [reverse, setReverse] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  // Typing effect (shows the full title at once when motion is reduced)
  useEffect(() => {
    if (!mounted || reduce) return;
    let timeoutId;
    const currentTitle = titles[index] || "";
    if (subIndex === currentTitle.length + 1 && !reverse) {
      timeoutId = setTimeout(() => setReverse(true), 2000);
    } else if (subIndex === 0 && reverse) {
      timeoutId = setTimeout(() => {
        setReverse(false);
        setIndex((prev) => (prev + 1) % titles.length);
      }, 500);
    } else {
      timeoutId = setTimeout(
        () => {
          setSubIndex((prev) => prev + (reverse ? -1 : 1));
        },
        reverse ? 30 : 75
      );
    }
    return () => clearTimeout(timeoutId);
  }, [subIndex, index, reverse, mounted, titles, reduce]);

  const bg = "bg-[#0b0d14]";
  const hero = normalizeHero(data);

  const currentTitle = titles[index] || "";
  const shownTitle = reduce ? titles[0] || "" : currentTitle.substring(0, subIndex);
  const rise = (delay) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: EASE },
        };

  // "My own picture" without a picture yet falls back to the drawing instead of an empty hole.
  const visual = hero.visual === "image" && !hero.visualImage ? "schematic" : hero.visual;
  const hasVisual = visual !== "none";
  const centered = hero.align === "center";
  const stacked = centered || !hasVisual;
  const visualFirst = hero.visualPosition === "left";

  const columns = stacked
    ? "grid-cols-1"
    : visualFirst
      ? NAME_COLUMNS_LEFT[hero.visualSize]
      : NAME_COLUMNS_RIGHT[hero.visualSize];

  const name = data?.name || "Engr. Khubaib Salman";

  return (
    <section
      id={id || "home"}
      className={`relative min-h-screen w-full flex items-center overflow-hidden ${bg}`}
    >
      <div
        className={`relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-8 pt-28 pb-16 grid gap-12 lg:gap-8 items-center ${columns}`}
      >
        <div
          className={`${stacked ? "max-w-3xl w-full" : ""} ${centered ? "mx-auto text-center" : ""}`}
        >
          <motion.h1
            {...rise(0.08)}
            className={`${NAME_SIZE[hero.nameSize]} font-medium text-[#eef0f5] leading-[1.05] tracking-[-0.03em] text-balance`}
          >
            {name}
          </motion.h1>

          <motion.p
            {...rise(0.16)}
            className={`mt-6 ${TITLE_SIZE[hero.titleSize]} text-[#a3a9b8] min-h-[3.5rem] sm:min-h-[1.75rem] leading-7`}
          >
            <span className="sr-only">{titles.join(", ")}</span>
            <span aria-hidden="true" className="text-[#6db3f2]">
              {shownTitle}
            </span>
            <span
              aria-hidden="true"
              className="inline-block w-0.5 h-5 ml-1 bg-[#6db3f2] align-middle"
            />
          </motion.p>

          <motion.div
            {...rise(0.24)}
            className={`mt-10 flex flex-col sm:flex-row gap-3 ${centered ? "sm:justify-center" : ""}`}
          >
            {data?.showResume !== false && (
              <a
                href={data?.cvPath || "/Khubaib_Salman_CV.pdf"}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary h-12 px-6 text-sm inline-flex items-center justify-center active:scale-[0.98]"
              >
                View resume
              </a>
            )}
            {data?.showDownload !== false && (
              <a
                href={data?.cvPath || "/Khubaib_Salman_CV.pdf"}
                download="Khubaib_Salman_CV.pdf"
                className="h-12 px-6 text-sm font-medium rounded-lg border border-white/15 bg-white/[0.04] text-[#eef0f5] hover:bg-white/[0.09] inline-flex items-center justify-center transition-colors active:scale-[0.98]"
              >
                Download CV
              </a>
            )}
          </motion.div>
        </div>

        {hasVisual && (
          <motion.div
            {...(reduce
              ? {}
              : {
                  initial: { opacity: 0 },
                  animate: { opacity: 1 },
                  transition: { duration: 0.6, delay: 0.2 },
                })}
            className={`w-full mx-auto ${VISUAL_WIDTH[hero.visualSize]} ${
              visualFirst && !stacked ? "lg:order-first" : ""
            }`}
          >
            {visual === "image" ? (
              <HeroPicture hero={hero} alt={name} />
            ) : (
              <ArmSchematic reduce={reduce} />
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
}
