"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import {
  CaseStudyShell,
  CaseStudyTopBar,
  CaseStudyHero,
  CaseStudyNextProject,
} from "@/components/CaseStudyLayout";
import ShowcaseModal from "@/components/ShowcaseModal";

const SECONDARY_BUTTON_CLASS =
  "group inline-flex items-center justify-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[13px] font-medium border border-zinc-200 bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#0268BF] hover:text-[#0268BF] hover:bg-[#0268BF]/[0.04] transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF] focus-visible:ring-offset-2";

const FUNDBRIDGE_PROJECT = {
  id: "fundbridge",
  title: "Fundbridge",
  subtitle: "Unified dealflow, cap table modeling, and investor diligence workflows",
  category: "B2B & SaaS",
  summary: "Founder and VC diligence workflow platform",
  tags: ["B2B SaaS", "Web App"],
  thumbnail: "/images/fundbridge-thumbnail-1.png",
  src: "/images/fundbridge-thumbnail-1.png",
  thumbnailAlt: "Fundbridge: Founder and VC Diligence Platform",
  orderClass: "order-2 sm:order-none",
  aspectClass: "aspect-[4/3] sm:aspect-square",
  imagePosClass: "object-right",
  brief:
    "Fundbridge bridges early-stage venture capital firms with startup founders through a structured pitch submission pipeline, evaluation matrices, and streamlined due diligence workflows.",
  tools: ["Figma", "Design Systems", "Prototyping"],
  slides: ["/images/fundbridge-thumbnail-1.png"],
};

const PRODUCT_SLOTS = [
  {
    id: "will",
    kind: "link",
    href: "/will",
    title: "Will",
    summary: "Service booking app bridging urban homes and skilled workers",
    tags: ["Product", "Mobile App"],
    thumbnail: "/images/will-thumbnail-1.jpg",
    thumbnailAlt: "Will: Service marketplace mobile app",
    orderClass: "order-1 sm:order-none",
    aspectClass: "aspect-[4/3]",
    imagePosClass: "object-center",
  },
  {
    ...FUNDBRIDGE_PROJECT,
    kind: "modal",
  },
  {
    id: "coming-soon-1",
    kind: "placeholder",
    number: "03 · CASE STUDY",
    title: "Product breakdown",
    summary: "Documenting architecture & product decisions",
    tags: ["In Progress", "Stay Tuned"],
    orderClass: "order-3 sm:order-none",
    aspectClass: "aspect-[4/3] sm:aspect-square",
  },
  {
    id: "coming-soon-2",
    kind: "placeholder",
    number: "04 · CASE STUDY",
    title: "UX system",
    summary: "Formatting visuals, workflows & metrics",
    tags: ["Upcoming", "Stay Tuned"],
    orderClass: "order-4 sm:order-none",
    aspectClass: "aspect-[4/3]",
    hasFloatingPlanes: true,
  },
];

const FLOATING_PLANE_CONFIGS = [
  {
    id: "parcel-plane",
    wrapperClass:
      "-top-3.5 right-3 sm:right-4 w-[104px] h-[35px] sm:w-[114px] sm:h-[38px] -rotate-[6deg] plane-float drop-shadow-[0_4px_7px_rgba(17,17,17,0.08)]",
  },
];

const PIXEL_CLOUD_CONFIGS = [
  {
    id: "cloud-top-left",
    wrapperClass: "top-3.5 left-4 w-[38px] h-[16px] cloud-drift-slow opacity-95",
  },
  {
    id: "cloud-mid-right",
    wrapperClass: "top-10 right-3 w-[28px] h-[12px] cloud-drift-alt opacity-85",
  },
  {
    id: "cloud-bottom-left",
    wrapperClass: "bottom-3 left-4 w-[34px] h-[14px] cloud-drift-alt opacity-90",
  },
];

function PixelCloud({ className = "" }) {
  return (
    <svg
      shapeRendering="crispEdges"
      viewBox="0 0 22 10"
      aria-hidden="true"
      className={className}
    >
      {/* Delicate sky-tint rim & shadow so white puffs stay crisp on #FAFAFA */}
      <rect x="7" y="1" width="6" height="1" fill="#E4EDF9" />
      <rect x="4" y="2" width="3" height="1" fill="#E4EDF9" />
      <rect x="13" y="2" width="3" height="1" fill="#E4EDF9" />
      <rect x="2" y="4" width="2" height="1" fill="#E4EDF9" />
      <rect x="16" y="4" width="3" height="1" fill="#E4EDF9" />

      {/* Crisp white cumulus body */}
      <rect x="7" y="2" width="6" height="6" fill="#FFFFFF" />
      <rect x="4" y="3" width="12" height="5" fill="#FFFFFF" />
      <rect x="2" y="5" width="17" height="3" fill="#FFFFFF" />
      <rect x="1" y="6" width="19" height="2" fill="#FFFFFF" />

      {/* Flat soft sky underside */}
      <rect x="2" y="8" width="18" height="1" fill="#DBEAFE" />
      <rect x="1" y="7" width="1" height="1" fill="#E2EEFC" />
      <rect x="19" y="7" width="1" height="1" fill="#E2EEFC" />
      <rect x="4" y="9" width="14" height="1" fill="#CBDDF5" />
    </svg>
  );
}

function PixelBiplane({ className = "" }) {
  return (
    <svg
      shapeRendering="crispEdges"
      viewBox="0 0 54 18"
      aria-hidden="true"
      className={`overflow-visible ${className}`}
    >
      <g className="plane-idle">
        {/* Delicate tow cord connecting tail to parcel box */}
        <rect x="27" y="9" width="2" height="1" fill="#64748B" />
        <rect x="24" y="10" width="3" height="1" fill="#94A3B8" />
        <rect x="20" y="10" width="4" height="1" fill="#94A3B8" />
        <rect x="17" y="11" width="3" height="1" fill="#CBD5E1" />

        {/* Obvious 3D cardboard shipping box (top lid, front face, darker side, cream tape) */}
        <g>
          {/* Top back edge outline */}
          <rect x="7" y="6" width="9" height="1" fill="#6E3F19" />

          {/* Top kraft lid (angled) + packing tape */}
          <rect x="6" y="7" width="1" height="1" fill="#6E3F19" />
          <rect x="7" y="7" width="3" height="1" fill="#F6CF8C" />
          <rect x="10" y="7" width="2" height="1" fill="#FFF8EB" />
          <rect x="12" y="7" width="3" height="1" fill="#F6CF8C" />
          <rect x="15" y="7" width="2" height="1" fill="#6E3F19" />

          <rect x="5" y="8" width="1" height="1" fill="#6E3F19" />
          <rect x="6" y="8" width="3" height="1" fill="#F6CF8C" />
          <rect x="9" y="8" width="2" height="1" fill="#FFF8EB" />
          <rect x="11" y="8" width="3" height="1" fill="#F6CF8C" />
          <rect x="14" y="8" width="1" height="1" fill="#D99846" />
          <rect x="15" y="8" width="1" height="1" fill="#C78130" />
          <rect x="16" y="8" width="1" height="1" fill="#6E3F19" />

          {/* Lid crease seam with tape crossing front edge */}
          <rect x="5" y="9" width="1" height="1" fill="#6E3F19" />
          <rect x="6" y="9" width="3" height="1" fill="#A66524" />
          <rect x="9" y="9" width="2" height="1" fill="#F3E1BF" />
          <rect x="11" y="9" width="3" height="1" fill="#A66524" />
          <rect x="14" y="9" width="1" height="1" fill="#8F521E" />
          <rect x="15" y="9" width="1" height="1" fill="#B87328" />
          <rect x="16" y="9" width="1" height="1" fill="#6E3F19" />

          {/* Main cardboard front & shadowed right side */}
          <rect x="5" y="10" width="1" height="5" fill="#6E3F19" />
          <rect x="6" y="10" width="1" height="4" fill="#EDB668" />
          <rect x="7" y="10" width="2" height="4" fill="#E2A24F" />
          <rect x="9" y="10" width="2" height="3" fill="#FFF8EB" />
          <rect x="11" y="10" width="3" height="4" fill="#E2A24F" />
          <rect x="14" y="10" width="1" height="5" fill="#8F521E" />
          <rect x="15" y="10" width="1" height="4" fill="#B87328" />
          <rect x="16" y="10" width="1" height="5" fill="#6E3F19" />

          {/* Subtle shipping label & flap line */}
          <rect x="9" y="13" width="2" height="1" fill="#EAD5B0" />
          <rect x="6" y="14" width="8" height="1" fill="#D18F3E" />
          <rect x="11" y="12" width="2" height="2" fill="#FFF8EB" />

          {/* Bottom perspective outline */}
          <rect x="5" y="15" width="11" height="1" fill="#6E3F19" />
          <rect x="15" y="14" width="1" height="1" fill="#6E3F19" />
        </g>

        {/* Pixel red biplane shifted right by 18px */}
        <g transform="translate(18 1)">
          {/* Top wing outline & highlight */}
          <rect x="19" y="2" width="9" height="1" fill="#8C1D18" />
          <rect x="18" y="3" width="1" height="1" fill="#8C1D18" />
          <rect x="19" y="3" width="1" height="1" fill="#F47158" />
          <rect x="20" y="3" width="1" height="1" fill="#FFFFFF" />
          <rect x="21" y="3" width="6" height="1" fill="#F47158" />
          <rect x="27" y="3" width="1" height="1" fill="#E03E2D" />
          <rect x="28" y="3" width="1" height="1" fill="#8C1D18" />

          {/* Upper wing underside & stripe */}
          <rect x="18" y="4" width="1" height="1" fill="#8C1D18" />
          <rect x="19" y="4" width="1" height="1" fill="#E03E2D" />
          <rect x="20" y="4" width="1" height="1" fill="#FFFFFF" />
          <rect x="21" y="4" width="7" height="1" fill="#E03E2D" />
          <rect x="28" y="4" width="1" height="1" fill="#8C1D18" />

          {/* Tail top & wing struts */}
          <rect x="10" y="5" width="3" height="1" fill="#8C1D18" />
          <rect x="20" y="5" width="1" height="1" fill="#1E293B" />
          <rect x="25" y="5" width="1" height="1" fill="#1E293B" />

          {/* Cockpit, struts, and upper nose outline */}
          <rect x="10" y="6" width="1" height="1" fill="#8C1D18" />
          <rect x="11" y="6" width="2" height="1" fill="#E03E2D" />
          <rect x="13" y="6" width="1" height="1" fill="#8C1D18" />
          <rect x="19" y="6" width="1" height="1" fill="#8C1D18" />
          <rect x="20" y="6" width="1" height="1" fill="#1E293B" />
          <rect x="21" y="6" width="2" height="1" fill="#BCE0FD" />
          <rect x="23" y="6" width="2" height="1" fill="#1E293B" />
          <rect x="25" y="6" width="1" height="1" fill="#8C1D18" />
          <rect x="28" y="6" width="4" height="1" fill="#8C1D18" />

          {/* Fuselage spine & nose highlight */}
          <rect x="11" y="7" width="1" height="1" fill="#8C1D18" />
          <rect x="12" y="7" width="2" height="1" fill="#E03E2D" />
          <rect x="14" y="7" width="5" height="1" fill="#8C1D18" />
          <rect x="19" y="7" width="7" height="1" fill="#E03E2D" />
          <rect x="26" y="7" width="4" height="1" fill="#F47158" />
          <rect x="30" y="7" width="1" height="1" fill="#E03E2D" />
          <rect x="31" y="7" width="1" height="1" fill="#8C1D18" />
          <rect x="32" y="7" width="1" height="1" fill="#1E293B" />

          {/* Main fuselage & spinner hub */}
          <rect x="11" y="8" width="1" height="1" fill="#8C1D18" />
          <rect x="12" y="8" width="19" height="1" fill="#E03E2D" />
          <rect x="31" y="8" width="2" height="1" fill="#1E293B" />

          {/* Fuselage belly outline */}
          <rect x="12" y="9" width="20" height="1" fill="#8C1D18" />
          <rect x="32" y="9" width="1" height="1" fill="#1E293B" />

          {/* Lower wing with white stripe */}
          <rect x="19" y="10" width="1" height="1" fill="#8C1D18" />
          <rect x="20" y="10" width="1" height="1" fill="#E03E2D" />
          <rect x="21" y="10" width="1" height="1" fill="#FFFFFF" />
          <rect x="22" y="10" width="6" height="1" fill="#E03E2D" />
          <rect x="28" y="10" width="1" height="1" fill="#8C1D18" />
          <rect x="20" y="11" width="8" height="1" fill="#8C1D18" />

          {/* Landing gear struts & wheels */}
          <rect x="22" y="12" width="1" height="1" fill="#1E293B" />
          <rect x="26" y="12" width="1" height="1" fill="#1E293B" />
          <rect x="21" y="13" width="2" height="1" fill="#1E293B" />
          <rect x="25" y="13" width="2" height="1" fill="#1E293B" />

          {/* Alternating spinning propeller blades at nose */}
          <g className="plane-prop-a">
            <rect x="33" y="5" width="1" height="6" fill="#CBD5E1" />
            <rect x="33" y="6" width="1" height="4" fill="#94A3B8" />
          </g>
          <g className="plane-prop-b">
            <rect x="33" y="6" width="1" height="4" fill="#E2E8F0" />
            <rect x="33" y="7" width="1" height="2" fill="#94A3B8" />
          </g>
        </g>
      </g>
    </svg>
  );
}

function ProductCard({ slot, onOpenModal }) {
  const inner = (
    <>
      <div
        className={`${slot.aspectClass} w-full rounded-2xl overflow-hidden bg-zinc-100 ring-1 ring-black/[0.06]`}
      >
        <img
          src={slot.thumbnail}
          alt={slot.thumbnailAlt}
          draggable={false}
          loading="eager"
          className={`w-full h-full object-cover ${slot.imagePosClass} transition-transform duration-300 ease-out group-hover:scale-[1.02]`}
        />
      </div>

      <h2 className="mt-3.5 text-[15px] leading-[1.4] text-[#111111]">
        <span className="font-semibold text-[#111111] group-hover:text-[#0268BF] transition-colors">
          {slot.title}
        </span>
        <span className="font-sans-custom font-normal text-[#27272A]">
          {" "}
          – {slot.summary}
        </span>
      </h2>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {slot.tags.map((tag) => (
          <span
            key={tag}
            className="font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-500 bg-zinc-50 border border-zinc-200/80 px-2.5 py-0.5 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>
    </>
  );

  if (slot.kind === "link") {
    return (
      <Link
        href={slot.href}
        className={`group block w-full text-left rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF]/40 ${slot.orderClass}`}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onOpenModal(slot)}
      aria-label={`Open ${slot.title} preview`}
      className={`group block w-full text-left rounded-2xl cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF]/40 ${slot.orderClass}`}
    >
      {inner}
    </button>
  );
}

function ComingSoonCard({ slot }) {
  return (
    <div className={`block w-full text-left select-none ${slot.orderClass}`}>
      <div className={`${slot.aspectClass} w-full relative`}>
        <div
          className="w-full h-full rounded-2xl border border-dashed border-zinc-200 bg-[#FAFAFA] relative overflow-hidden flex flex-col items-center justify-center px-6 text-center"
          style={{
            backgroundImage: "radial-gradient(#D4D4D8 1px, transparent 1px)",
            backgroundSize: "14px 14px",
          }}
        >
          {slot.hasFloatingPlanes &&
            PIXEL_CLOUD_CONFIGS.map((cloud) => (
              <div
                key={cloud.id}
                aria-hidden="true"
                className={`absolute z-0 pointer-events-none ${cloud.wrapperClass}`}
              >
                <PixelCloud className="w-full h-full block" />
              </div>
            ))}

          <span className="relative z-10 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
            {slot.number}
          </span>
          <p
            style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
            className="relative z-10 mt-2 font-display text-[22px] sm:text-[24px] font-bold tracking-[-0.025em] leading-[1.12] text-[#111111]"
          >
            Coming soon<span className="text-[#0268BF]">.</span>
          </p>
          <span className="relative z-10 mt-2 font-mono text-[11px] text-zinc-400">
            Stay tuned
          </span>
        </div>

        {slot.hasFloatingPlanes &&
          FLOATING_PLANE_CONFIGS.map((plane) => (
            <div
              key={plane.id}
              aria-hidden="true"
              className={`absolute z-10 pointer-events-none ${plane.wrapperClass}`}
            >
              <PixelBiplane className="w-full h-full block" />
            </div>
          ))}
      </div>

      <h2 className="mt-3.5 text-[15px] leading-[1.4] text-zinc-500">
        <span className="font-semibold text-zinc-700">{slot.title}</span>
        <span className="font-sans-custom font-normal text-zinc-400">
          {" "}
          – {slot.summary}
        </span>
      </h2>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {slot.tags.map((tag) => (
          <span
            key={tag}
            className="font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-400 bg-zinc-50 border border-zinc-200/70 px-2.5 py-0.5 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function WorkPage() {
  const [activePreview, setActivePreview] = useState(null);

  return (
    <CaseStudyShell>
      <CaseStudyTopBar
        backHref="/"
        backLabel="Back to home"
        rightSlot={
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className={SECONDARY_BUTTON_CLASS}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.85}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="w-3.5 h-3.5 text-zinc-500 group-hover:text-[#0268BF] transition-colors shrink-0"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            <span>Resume</span>
          </a>
        }
      />

      <CaseStudyHero
        eyebrow="PRODUCT & UX DESIGN"
        title="Product & UX Design"
        lead="End-to-end product architecture, mobile apps, and B2B SaaS workflows."
      />

      {/* Staggered 2-Column 4-Box Grid matching /studio and Homepage Selected Work */}
      <section className="max-w-[590px] mx-auto w-full px-5 sm:px-6 mt-10 sm:mt-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-9 sm:gap-y-10 items-start">
          {/* Left Column: Small (4:3) -> Big (1:1) */}
          <div className="contents sm:flex sm:flex-col sm:gap-10">
            <ProductCard slot={PRODUCT_SLOTS[0]} onOpenModal={setActivePreview} />
            <ComingSoonCard slot={PRODUCT_SLOTS[2]} />
          </div>

          {/* Right Column: Big (1:1) -> Small (4:3) */}
          <div className="contents sm:flex sm:flex-col sm:gap-10">
            <ProductCard slot={PRODUCT_SLOTS[1]} onOpenModal={setActivePreview} />
            <ComingSoonCard slot={PRODUCT_SLOTS[3]} />
          </div>
        </div>
      </section>

      {/* Transition into Brand & Visuals */}
      <CaseStudyNextProject
        href="/studio"
        eyebrow="EXPLORE MORE"
        title="Brand & Visuals"
        description="Selected identity systems, national summit branding, and print collateral"
      />

      {/* Behance-Style Dark Preview Modal for Single-Screen Projects */}
      <AnimatePresence>
        {activePreview && (
          <ShowcaseModal
            item={activePreview}
            onClose={() => setActivePreview(null)}
            disciplineLabel="Product & UX Design"
            toolsBadge={{
              text: "Fg",
              className: "bg-[#1E1E1E] text-[#A259FF]",
            }}
            closeLabel="Close Preview"
          />
        )}
      </AnimatePresence>
    </CaseStudyShell>
  );
}
