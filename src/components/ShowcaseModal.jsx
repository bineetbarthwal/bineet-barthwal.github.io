"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

/**
 * Cycles an ordered list of static image frames at a fixed interval.
 */
export function FrameLoopSlide({ frames, interval = 550, alt }) {
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    frames.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timerId = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % frames.length);
    }, interval);
    return () => window.clearInterval(timerId);
  }, [frames, interval]);

  return (
    <img
      src={frames[frameIndex]}
      alt={alt}
      draggable={false}
      className="w-full h-auto block select-none"
    />
  );
}

function getToolBadgeStyle(toolName) {
  if (toolName.includes("Illustrator")) {
    return "bg-[#330000] text-[#FF9A00] border-[#FF9A00]/25";
  }
  if (toolName.includes("Photoshop")) {
    return "bg-[#001E36] text-[#31A8FF] border-[#31A8FF]/25";
  }
  if (toolName.includes("InDesign")) {
    return "bg-[#49021F] text-[#FF3366] border-[#FF3366]/25";
  }
  if (toolName.includes("Figma")) {
    return "bg-[#1E1E1E] text-[#A259FF] border-[#A259FF]/25";
  }
  return "bg-white/10 text-zinc-200 border-white/10";
}

/**
 * Dark-backdrop Behance-style showcase overlay shared by /studio and /work.
 */
export default function ShowcaseModal({
  item,
  allItems = [],
  onClose,
  onNavigate,
  disciplineLabel = "Brand & Visual Identity",
  toolsBadge = { text: "Ai", className: "bg-[#330000] text-[#FF9A00]" },
  closeLabel = "Close Showcase",
  endLabelPlural = "artboards",
}) {
  const [shareCopied, setShareCopied] = useState(false);
  const [activePopover, setActivePopover] = useState(null); // 'info' | 'tools' | null
  const scrollViewportRef = useRef(null);

  useEffect(() => {
    setActivePopover(null);
    if (scrollViewportRef.current) {
      scrollViewportRef.current.scrollTop = 0;
    }
  }, [item?.id]);

  const hasMultipleItems = allItems.length > 1 && typeof onNavigate === "function";
  const currentIndex = hasMultipleItems
    ? allItems.findIndex((it) => it.id === item.id)
    : -1;
  const prevItem = hasMultipleItems
    ? allItems[(currentIndex - 1 + allItems.length) % allItems.length]
    : null;
  const nextItem = hasMultipleItems
    ? allItems[(currentIndex + 1) % allItems.length]
    : null;

  const slideCount =
    item.slides && item.slides.length > 0 ? item.slides.length : 1;

  const handleNavigateWithReset = (targetItem) => {
    if (!targetItem || !onNavigate) return;
    setActivePopover(null);
    onNavigate(targetItem);
  };

  const handleCloseWithReset = () => {
    setActivePopover(null);
    onClose();
  };

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const lenis = window.__lenis__;
    if (lenis && typeof lenis.stop === "function") lenis.stop();
    return () => {
      document.body.style.overflow = prev || "";
      if (lenis && typeof lenis.start === "function") lenis.start();
    };
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") handleCloseWithReset();
      if (e.key === "ArrowRight" && nextItem) handleNavigateWithReset(nextItem);
      if (e.key === "ArrowLeft" && prevItem) handleNavigateWithReset(prevItem);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [nextItem, prevItem]);

  const handleShare = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(window.location.href).then(() => {
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[9999] bg-black/88 backdrop-blur-xs select-none"
    >
      {/* Top Header Bar */}
      <div className="fixed top-0 inset-x-0 z-30 h-14 px-4 sm:px-6 bg-[#0e0e11]/90 backdrop-blur-md border-b border-white/[0.07] flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0 pr-2">
          <div className="w-7 h-7 rounded-full bg-[#0268BF] text-white text-[11px] font-bold flex items-center justify-center shrink-0 select-none">
            BB
          </div>
          <div className="min-w-0 flex items-baseline gap-2">
            <span
              style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
              className="text-[13.5px] font-semibold text-white truncate leading-none"
            >
              {item.title}
            </span>
            <span className="text-[12px] text-zinc-400 hidden sm:inline shrink-0">
              Bineet Barthwal · {disciplineLabel} · Available for work
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCloseWithReset}
          aria-label="Close showcase"
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xs cursor-pointer transition-colors shrink-0"
        >
          ✕
        </button>
      </div>

      {/* Right Floating Action Rail (Desktop & Tablet) */}
      <div className="fixed right-7 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col items-center gap-5">
        {/* Button 1: Info */}
        <div className="relative group/info flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActivePopover((prev) => (prev === "info" ? null : "info"));
            }}
            aria-label="Toggle project info"
            className={`w-[52px] h-[52px] rounded-full shadow-[0_6px_20px_rgba(0,0,0,0.35)] flex items-center justify-center transition-all duration-200 cursor-pointer ${
              activePopover === "info"
                ? "bg-[#0268BF] text-white scale-105"
                : "bg-white text-[#141417] group-hover/info:scale-105"
            }`}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
          </button>
          <span className="text-[12px] font-medium text-zinc-300 tracking-tight">Info</span>

          <div
            className={`absolute right-[68px] top-1/2 -translate-y-1/2 w-[310px] p-4 rounded-xl bg-[#18181B]/95 backdrop-blur-md border border-white/10 text-left shadow-2xl transition-all duration-200 z-50 text-white ${
              activePopover === "info"
                ? "opacity-100 pointer-events-auto"
                : "opacity-0 pointer-events-none group-hover/info:opacity-100 group-hover/info:pointer-events-auto"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#0268BF] block">
                {item.category}
              </span>
              <button
                type="button"
                onClick={() => setActivePopover(null)}
                aria-label="Close info"
                className="w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-[10px] cursor-pointer transition-colors shrink-0"
              >
                ✕
              </button>
            </div>
            <h4
              style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
              className="text-[15px] font-bold text-white leading-snug"
            >
              {item.title}
            </h4>
            {item.subtitle && (
              <p className="text-[12px] text-zinc-400 font-medium mt-0.5 leading-normal">
                {item.subtitle}
              </p>
            )}
            {item.brief && (
              <p className="text-[12.5px] text-zinc-300 mt-2.5 leading-relaxed pt-2.5 border-t border-white/10">
                {item.brief}
              </p>
            )}
            {item.pdf && (
              <div className="mt-3 pt-2.5 border-t border-white/10">
                <a
                  href={item.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0268BF] hover:text-[#3895EB] transition-colors"
                >
                  <span>Open PDF in full view ↗</span>
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Button 2: Tools */}
        <div className="relative group/tools flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActivePopover((prev) => (prev === "tools" ? null : "tools"));
            }}
            aria-label="Toggle software and tools"
            className={`w-[52px] h-[52px] rounded-full shadow-[0_6px_20px_rgba(0,0,0,0.35)] flex items-center justify-center transition-all duration-200 cursor-pointer ${
              activePopover === "tools"
                ? "bg-[#0268BF] text-white scale-105"
                : "bg-white group-hover/tools:scale-105"
            }`}
          >
            <div
              className={`w-7 h-7 rounded-[6px] font-bold text-[13px] flex items-center justify-center tracking-tight select-none ${toolsBadge.className}`}
            >
              {toolsBadge.text}
            </div>
          </button>
          <span className="text-[12px] font-medium text-zinc-300 tracking-tight">Tools</span>

          <div
            className={`absolute right-[68px] top-1/2 -translate-y-1/2 w-[240px] p-3.5 rounded-xl bg-[#18181B]/95 backdrop-blur-md border border-white/10 shadow-2xl transition-all duration-200 z-50 text-white ${
              activePopover === "tools"
                ? "opacity-100 pointer-events-auto"
                : "opacity-0 pointer-events-none group-hover/tools:opacity-100 group-hover/tools:pointer-events-auto"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400 block">
                Software &amp; Tools
              </span>
              <button
                type="button"
                onClick={() => setActivePopover(null)}
                aria-label="Close tools"
                className="w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-[10px] cursor-pointer transition-colors shrink-0"
              >
                ✕
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(item.tools || ["Adobe Illustrator", "Adobe Photoshop"]).map((t) => (
                <span
                  key={t}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${getToolBadgeStyle(t)}`}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Button 3: Share */}
        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={handleShare}
            title={shareCopied ? "Link copied!" : "Share"}
            aria-label="Share project"
            className="w-[52px] h-[52px] rounded-full bg-white hover:bg-zinc-100 text-[#141417] shadow-[0_6px_20px_rgba(0,0,0,0.35)] flex items-center justify-center transition-transform duration-200 hover:scale-105 cursor-pointer"
          >
            {shareCopied ? (
              <span className="text-[12px] font-bold text-[#22C55E]">✓</span>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                <polyline points="16 6 12 2 8 6" />
                <line x1="12" y1="2" x2="12" y2="15" />
              </svg>
            )}
          </button>
          <span className="text-[12px] font-medium text-zinc-300 tracking-tight">
            {shareCopied ? "Copied!" : "Share"}
          </span>
        </div>

        {/* Button 4: Next */}
        {hasMultipleItems && nextItem && (
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleNavigateWithReset(nextItem)}
              title="Next project"
              aria-label="Next project"
              className="w-[52px] h-[52px] rounded-full bg-zinc-800/80 hover:bg-zinc-700/90 border border-white/10 text-white shadow-lg flex items-center justify-center transition-transform duration-200 hover:scale-105 cursor-pointer"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <span className="text-[12px] font-medium text-zinc-300 tracking-tight">Next</span>
          </div>
        )}
      </div>

      {/* Prev Project Arrow (Fixed Bottom-Left Desktop & Tablet) */}
      {hasMultipleItems && prevItem && (
        <div className="fixed bottom-6 left-7 z-40 hidden md:flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleNavigateWithReset(prevItem)}
            title="Previous project"
            aria-label="Previous project"
            className="w-[52px] h-[52px] rounded-full bg-zinc-800/80 hover:bg-zinc-700/90 border border-white/10 text-white shadow-lg flex items-center justify-center transition-transform duration-200 hover:scale-105 cursor-pointer"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <span className="text-[12px] font-medium text-zinc-300 tracking-tight">Prev</span>
        </div>
      )}

      {/* Mobile Bottom Floating Action Bar (< 768px) */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex md:hidden items-center gap-2 px-3 py-2 rounded-full bg-[#18181B]/95 backdrop-blur-md border border-white/10 shadow-2xl">
        {hasMultipleItems && prevItem && (
          <button
            type="button"
            onClick={() => handleNavigateWithReset(prevItem)}
            aria-label="Previous project"
            title="Prev"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white flex items-center justify-center cursor-pointer transition-all shrink-0"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setActivePopover((prev) => (prev === "info" ? null : "info"));
          }}
          aria-label="Project info"
          className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-all active:scale-95 flex items-center gap-1 shrink-0 ${
            activePopover === "info" ? "bg-[#0268BF] text-white" : "bg-white/10 text-zinc-200"
          }`}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
          </svg>
          <span>Info</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setActivePopover((prev) => (prev === "tools" ? null : "tools"));
          }}
          aria-label="Software and tools"
          className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-all active:scale-95 flex items-center gap-1 shrink-0 ${
            activePopover === "tools" ? "bg-[#0268BF] text-white" : "bg-white/10 text-zinc-200"
          }`}
        >
          <span
            className={`w-3.5 h-3.5 rounded-[3px] font-bold text-[9px] flex items-center justify-center ${toolsBadge.className}`}
          >
            {toolsBadge.text}
          </span>
          <span>Tools</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          aria-label="Share project"
          title={shareCopied ? "Link copied!" : "Share"}
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white flex items-center justify-center cursor-pointer transition-all shrink-0"
        >
          {shareCopied ? (
            <span className="text-[11px] font-bold text-[#22C55E]">✓</span>
          ) : (
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" y1="2" x2="12" y2="15" />
            </svg>
          )}
        </button>

        {hasMultipleItems && nextItem && (
          <button
            type="button"
            onClick={() => handleNavigateWithReset(nextItem)}
            aria-label="Next project"
            title="Next"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white flex items-center justify-center cursor-pointer transition-all shrink-0"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        )}
      </div>

      {/* Mobile Popover Sheet (< 768px) */}
      {activePopover && (
        <div
          className="fixed bottom-20 left-4 right-4 z-50 md:hidden p-4 rounded-2xl bg-[#18181B]/98 backdrop-blur-md border border-white/15 text-left shadow-2xl text-white max-h-[60vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {activePopover === "info" ? "Project Info" : "Software & Tools"}
            </span>
            <button
              type="button"
              onClick={() => setActivePopover(null)}
              aria-label="Close popover"
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xs cursor-pointer transition-colors"
            >
              ✕
            </button>
          </div>
          {activePopover === "info" && (
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#0268BF] block mb-1">
                {item.category}
              </span>
              <h4
                style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
                className="text-[16px] font-bold text-white leading-snug"
              >
                {item.title}
              </h4>
              {item.subtitle && (
                <p className="text-[12.5px] text-zinc-400 mt-1">{item.subtitle}</p>
              )}
              {item.brief && (
                <p className="text-[12.5px] text-zinc-300 mt-2.5 pt-2.5 border-t border-white/10 leading-relaxed">
                  {item.brief}
                </p>
              )}
              {item.pdf && (
                <div className="mt-3 pt-2.5 border-t border-white/10">
                  <a
                    href={item.pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0268BF] hover:text-[#3895EB] transition-colors"
                  >
                    <span>Open PDF in full view ↗</span>
                  </a>
                </div>
              )}
            </div>
          )}
          {activePopover === "tools" && (
            <div className="flex flex-wrap gap-2 pt-1">
              {(item.tools || ["Adobe Illustrator", "Adobe Photoshop"]).map((t) => (
                <span
                  key={t}
                  className={`px-2.5 py-1 rounded-md text-[12px] font-medium border ${getToolBadgeStyle(t)}`}
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Scrollable Slide Viewport */}
      <div
        ref={scrollViewportRef}
        data-lenis-prevent="true"
        onWheel={(e) => e.stopPropagation()}
        onClick={() => {
          if (activePopover) {
            setActivePopover(null);
          } else {
            handleCloseWithReset();
          }
        }}
        className="absolute inset-0 overflow-y-auto overscroll-contain pt-20 pb-24 md:pb-16 px-3 sm:px-4"
      >
        <div
          className="w-full md:max-w-[calc(100%-160px)] lg:max-w-[920px] mx-auto bg-white rounded-[4px] shadow-[0_25px_70px_rgba(0,0,0,0.65)] overflow-hidden relative group/canvas select-none"
          onClick={(e) => {
            e.stopPropagation();
            setActivePopover(null);
          }}
        >
          {item.slides && item.slides.length > 0 ? (
            <div className="flex flex-col gap-0">
              {item.slides.map((slide, idx) => {
                if (typeof slide === "string") {
                  return (
                    <div key={idx} className="w-full leading-[0]">
                      <img
                        src={slide}
                        alt={`${item.title} Artboard ${idx + 1}`}
                        className="w-full h-auto block select-none"
                        loading={idx < 2 ? "eager" : "lazy"}
                        draggable={false}
                      />
                    </div>
                  );
                }
                if (slide.type === "loop") {
                  return (
                    <div key={idx} className="w-full leading-[0]">
                      <FrameLoopSlide
                        frames={slide.frames}
                        interval={slide.interval ?? 550}
                        alt={`${item.title} Motif loop`}
                      />
                    </div>
                  );
                }
                return null;
              })}
            </div>
          ) : item.pdf ? (
            <div className="flex flex-col w-full bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#F4F4F6] border-b border-zinc-200">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-[#22C55E] shrink-0" />
                  <span className="text-[12px] font-medium text-zinc-700 truncate">
                    Official Brand Guidelines
                  </span>
                </div>
                <a
                  href={item.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0268BF] hover:bg-[#025BA8] text-white text-[12px] font-medium shadow-sm transition-colors shrink-0"
                >
                  <span>Open PDF in full view ↗</span>
                </a>
              </div>
              <iframe
                src={`${item.pdf}#toolbar=0&navpanes=0&view=FitH`}
                title={item.title}
                className="w-full h-[70vh] sm:h-[82vh] border-0 bg-white block"
              />
              <div className="px-4 py-2.5 bg-zinc-50 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
                <span>iOS Safari user? If pages don&apos;t scroll, open full view.</span>
                <a
                  href={item.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0268BF] hover:underline font-medium inline-flex items-center gap-1 shrink-0"
                >
                  <span>Open PDF in full view ↗</span>
                </a>
              </div>
            </div>
          ) : (
            <img
              src={item.src}
              alt={item.title}
              className="w-full h-auto block select-none"
              draggable={false}
            />
          )}
        </div>

        <div className="text-center mt-10 mb-4 flex flex-col items-center gap-4 px-4">
          <span className="text-[11px] text-zinc-500 uppercase tracking-[0.12em] font-mono">
            End of presentation · {slideCount}{" "}
            {slideCount === 1 ? "deliverable" : endLabelPlural}
          </span>
          <button
            type="button"
            onClick={handleCloseWithReset}
            className="btn-secondary-pill !bg-white !text-[#141417] !px-6 !py-2 !min-h-0 !text-[13px] font-medium hover:!border-[#0268BF] hover:!text-[#0268BF]"
          >
            {closeLabel} &#x2715;
          </button>
        </div>
      </div>
    </motion.div>
  );
}
