"use client";

import { useEffect, useState } from "react";

// 4 discrete 16x12 pixel-art bird wingbeat frames (facing right)
// Each entry is [x, y, width, height] in crisp 1px grid units.
const BODY_RECTS = [
  // Tail
  [1, 5, 2, 1],
  [2, 6, 2, 1],
  // Torso
  [4, 6, 8, 1],
  [3, 7, 8, 1],
  [5, 8, 5, 1],
  // Head & neck (leaving [11, 4] open as a 1px eye cutout)
  [10, 3, 2, 1],
  [9, 4, 2, 1],
  [12, 4, 1, 1],
  [9, 5, 4, 1],
  // Beak
  [13, 5, 1, 1],
];

const WING_FRAMES = [
  // Frame 0: High upstroke
  [
    [4, 0, 2, 1],
    [4, 1, 4, 1],
    [5, 2, 4, 1],
    [6, 3, 3, 1],
    [6, 4, 3, 1],
    [7, 5, 2, 1],
  ],
  // Frame 1: Mid level glide
  [
    [5, 3, 2, 1],
    [5, 4, 4, 1],
    [6, 5, 3, 1],
  ],
  // Frame 2: Deep downstroke
  [
    [6, 5, 2, 1],
    [4, 8, 4, 1],
    [4, 9, 4, 1],
    [4, 10, 3, 1],
    [4, 11, 2, 1],
  ],
  // Frame 3: Mid recovery glide
  [
    [6, 4, 2, 1],
    [5, 5, 4, 1],
    [5, 8, 3, 1],
    [5, 9, 2, 1],
  ],
];

export default function SpecimenBanner() {
  const [frameIndex, setFrameIndex] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const handleChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setFrameIndex(1);
      return;
    }

    // Retro ~6.6fps discrete wingbeat cadence (150ms per frame)
    const id = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % WING_FRAMES.length);
    }, 150);

    return () => clearInterval(id);
  }, [reducedMotion]);

  const wingRects = WING_FRAMES[frameIndex];

  return (
    <div className="group w-full h-[108px] sm:h-[118px] rounded-2xl border border-zinc-200/80 bg-[#FAFAFA] overflow-hidden relative select-none">
      {/* Center Animated 1-Bit Specimen */}
      <div
        className={`pointer-events-none absolute inset-y-0 left-0 w-full flex items-center ${
          reducedMotion ? "justify-center" : "specimen-glide-track"
        }`}
      >
        {/* Replace this SVG later with: <img src="/specimen.gif" alt="" className="mix-blend-multiply [image-rendering:pixelated]" /> */}
        <svg
          viewBox="0 0 16 12"
          width="40"
          height="30"
          shapeRendering="crispEdges"
          aria-hidden="true"
          className="w-[40px] h-[30px] block shrink-0 text-[#18181B] group-hover:text-[#3B5BFF] transition-colors duration-300"
        >
          <g fill="currentColor">
            {BODY_RECTS.map(([x, y, w, h], i) => (
              <rect key={`b-${i}`} x={x} y={y} width={w} height={h} />
            ))}
            {wingRects.map(([x, y, w, h], i) => (
              <rect key={`w-${i}`} x={x} y={y} width={w} height={h} />
            ))}
          </g>
        </svg>
      </div>

      {/* Bottom-Left Status Pill */}
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 bg-white border border-zinc-200/80 px-2.5 py-1 rounded-full text-xs font-sans normal-case tracking-normal text-zinc-700">
        <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
        <span>Available for work</span>
      </div>
    </div>
  );
}
