"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import GlassFolder from "@/components/GlassFolder";
import SpecimenBanner from "@/components/SpecimenBanner";

/* ─── Main Homepage ─── */
export default function Home() {
  const [copiedSource, setCopiedSource] = useState(null); // 'hero' | 'card' | 'footer' | null
  const [showToast, setShowToast] = useState(false);
  const sourceTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (sourceTimerRef.current) clearTimeout(sourceTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleCopyEmail = (source) => {
    const email = ["hello", "bineet.in"].join("@");
    navigator.clipboard.writeText(email).then(() => {
      setCopiedSource(source);
      setShowToast(true);
      if (sourceTimerRef.current) clearTimeout(sourceTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      sourceTimerRef.current = setTimeout(() => setCopiedSource(null), 2000);
      toastTimerRef.current = setTimeout(() => setShowToast(false), 2500);
    });
  };

  /* Thumbnail images for folder cards */
  const productCards = [
    "/images/will-thumbnail-1.jpg",
    "/images/fundbridge-thumbnail-1.png",
    "/images/mih-interiors.png",
  ];
  const brandCards = [
    "/images/logodesigns.png",
    "/images/visualcraft.png",
    "/designs/sandbox.png",
  ];

  return (
    <main className="relative flex flex-col bg-white overflow-x-clip w-full max-w-[100vw]" style={{ scrollBehavior: "smooth" }}>
      
      {/* ═══════════════════════════════════════════ */}
      {/* HERO SECTION: Single aligned editorial column */}
      {/* ═══════════════════════════════════════════ */}
      <section id="home" className="relative flex flex-col justify-center overflow-hidden">
        <div className="relative z-10 max-w-[590px] mx-auto w-full px-5 sm:px-6 pt-7 sm:pt-7">

          {/* Interactive Dot-Matrix Strip */}
          <SpecimenBanner />

          {/* Role (Clean sans-serif, subtle grey) */}
          <div className="text-[14px] text-[#6E6E77] leading-[1.45] mt-8 mb-3 font-normal">
            <p>Product &amp; Brand Designer</p>
          </div>

          {/* Name Display Heading (Bricolage Grotesque 800) */}
          <h1
            style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
            className="font-display font-extrabold text-[34px] leading-[1.08] sm:text-[68px] sm:leading-[0.98] text-[#111111] tracking-tight -ml-[0.055em]"
          >
            Bineet Barthwal
          </h1>

          {/* Hero Bio */}
          <p className="font-sans-custom font-normal text-[15.5px] text-[#52525B] mt-5 leading-[1.65] max-w-[530px]">
            I design product interfaces and brand identities. Over the last four years, I&apos;ve built everything from startup event systems and print publications to B2B web apps, mostly in Figma and Adobe.
          </p>

          {/* Hero CTA Row */}
          <div className="mt-6 mb-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleCopyEmail("hero")}
              className="btn-primary-pill cursor-pointer min-h-[44px] sm:min-h-0 active:scale-[0.98] transition-transform"
            >
              {copiedSource === "hero" ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              )}
              <span>{copiedSource === "hero" ? "Email copied ✓" : "Get in touch"}</span>
            </button>

            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary-pill min-h-[44px] sm:min-h-0 active:scale-[0.98] transition-transform"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <span>Resume</span>
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/* SELECTED WORK                               */}
      {/* ═══════════════════════════════════════════ */}
      <section id="product-work" className="relative z-10 w-full mt-14 sm:mt-16">
        <div id="projects" className="absolute -top-16" />
        <div className="max-w-[590px] mx-auto w-full px-5 sm:px-6">
          <h2 className="font-mono text-xs text-zinc-500 tracking-tight mb-6">
            Selected work
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-9 sm:gap-y-10 items-start">
            {/* Left Column */}
            <div className="contents sm:flex sm:flex-col sm:gap-10">
              {/* Card 1: Will (4:3 Full-Bleed Frame) */}
              <Link href="/will" className="group block order-1 sm:order-none">
                <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-zinc-100 ring-1 ring-black/[0.06]">
                  <img
                    src="/images/will-thumbnail-1.jpg"
                    alt="Will: service marketplace app"
                    draggable={false}
                    loading="lazy"
                    className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                </div>
                <h3 className="mt-3.5 text-[15px] leading-[1.4] text-[#111111]">
                  <span className="font-semibold text-[#111111]">Will</span>
                  <span className="font-normal text-[#27272A]">
                    {" "}
                    – Service booking app bridging urban homes and skilled workers
                  </span>
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {["Product", "Mobile App"].map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 bg-zinc-50 border border-zinc-200/80 px-2.5 py-0.5 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>

              {/* Card 3: ISBACON 2026 (1:1 Full-Bleed Frame) */}
              <Link href="/studio" className="group block order-3 sm:order-none">
                <div className="aspect-[4/3] sm:aspect-square w-full rounded-2xl overflow-hidden bg-zinc-100 ring-1 ring-black/[0.06]">
                  <img
                    src="/studio/isbacon2026/1x/Slide 1.webp"
                    alt="ISBACON 2026: National Summit Identity"
                    draggable={false}
                    loading="lazy"
                    className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                </div>
                <h3 className="mt-3.5 text-[15px] leading-[1.4] text-[#111111]">
                  <span className="font-semibold text-[#111111]">ISBACON 2026</span>
                  <span className="font-normal text-[#27272A]">
                    {" "}
                    – National summit identity and 40+ asset visual system
                  </span>
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {["Brand Identity", "Visual Systems"].map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 bg-zinc-50 border border-zinc-200/80 px-2.5 py-0.5 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            </div>

            {/* Right Column */}
            <div className="contents sm:flex sm:flex-col sm:gap-10">
              {/* Card 2: MiH Interiors (1:1 Full-Bleed Frame) */}
              <Link href="/mih" className="group block order-2 sm:order-none">
                <div className="aspect-[4/3] sm:aspect-square w-full rounded-2xl overflow-hidden bg-zinc-100 ring-1 ring-black/[0.06]">
                  <img
                    src="/images/mih-interiors.png"
                    alt="MiH Interiors: conversion-focused website"
                    draggable={false}
                    loading="lazy"
                    className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                </div>
                <h3 className="mt-3.5 text-[15px] leading-[1.4] text-[#111111]">
                  <span className="font-semibold text-[#111111]">MiH Interiors</span>
                  <span className="font-normal text-[#27272A]">
                    {" "}
                    – Guided quote-estimation flow for an interior studio
                  </span>
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {["UX", "Conversion UI", "Web"].map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 bg-zinc-50 border border-zinc-200/80 px-2.5 py-0.5 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>

              {/* Card 4: Interactive Contact Slot (4:3) */}
              <button
                type="button"
                onClick={() => handleCopyEmail("card")}
                className="group block w-full text-left cursor-pointer rounded-2xl order-4 sm:order-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EFF]/40"
              >
                <div
                  className="aspect-[4/3] w-full rounded-2xl border border-dashed border-zinc-300 bg-[#FAFAFA] relative overflow-hidden flex flex-col items-center justify-center transition-colors duration-200 group-hover:border-[#2B4EFF]/50"
                  style={{
                    backgroundImage: "radial-gradient(#D4D4D8 1px, transparent 1px)",
                    backgroundSize: "14px 14px",
                  }}
                >
                  <div className="bg-white border border-zinc-200/90 rounded-xl px-4 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex items-center gap-2 text-xs font-medium text-[#111111] transition-transform duration-200 group-hover:-translate-y-0.5">
                    {copiedSource === "card" ? (
                      <>
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#16A34A"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span className="text-[#16A34A]">Copied hello@bineet.in ✓</span>
                      </>
                    ) : (
                      <>
                        <span className="text-zinc-400 font-normal">+</span>
                        <span>hello@bineet.in</span>
                      </>
                    )}
                  </div>
                </div>
                <span className="mt-3.5 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#111111] group-hover:text-[#2B4EFF] transition-colors">
                  {copiedSource === "card" ? (
                    <span className="text-[#16A34A]">Copied hello@bineet.in ✓</span>
                  ) : (
                    <>
                      <span>Let&apos;s work together</span>
                      <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                        →
                      </span>
                    </>
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/* ALL WORK                                    */}
      {/* ═══════════════════════════════════════════ */}
      <section id="all-work" className="relative z-10 w-full mt-16 sm:mt-20">
        <div className="max-w-[590px] mx-auto w-full px-5 sm:px-6">
          <h2 className="font-mono text-xs text-zinc-500 tracking-tight mb-6">
            All work
          </h2>

          {/* Bento Folders Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-9 items-start">
            <GlassFolder
              variant="product"
              title="Product Design"
              description="B2B SaaS workflows, mobile apps, and conversion web interfaces."
              href="/work"
              cards={productCards}
            />
            <GlassFolder
              variant="brand"
              title="Brand & Visuals"
              description="Visual identities, national summit branding, and campaign systems."
              href="/studio"
              cards={brandCards}
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/* EXPERIENCE                                  */}
      {/* ═══════════════════════════════════════════ */}
      <section id="experience" className="relative z-10 w-full mt-16 sm:mt-20">
        <div className="max-w-[590px] mx-auto w-full px-5 sm:px-6">
          <h2 className="font-mono text-xs text-zinc-500 tracking-tight mb-6">
            Experience
          </h2>

          <div className="divide-y divide-zinc-200/70">
            <div className="pb-4">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <h3 className="text-sm font-semibold text-[#111111]">
                  Graphic &amp; UX Designer · CU-TBI
                </h3>
                <span className="text-xs text-zinc-400 tabular-nums shrink-0">
                  2025 – Present
                </span>
              </div>
              <p className="text-sm text-zinc-500 mt-1">
                Designing incubator workflows, startup web interfaces, and 40+ asset brand identity systems for national summits.
              </p>
            </div>

            <div className="pt-4">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <h3 className="text-sm font-semibold text-[#111111]">
                  Graphics &amp; UI/UX Designer · Tree Multisoft Services
                </h3>
                <span className="text-xs text-zinc-400 tabular-nums shrink-0">
                  2024 – 2025
                </span>
              </div>
              <p className="text-sm text-zinc-500 mt-1">
                Designed B2B web dashboards, conversion landing pages, and brand collateral from wireframe to handoff.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/* FOOTER                                      */}
      {/* ═══════════════════════════════════════════ */}
      <footer className="w-full bg-white mt-20 sm:mt-24 pb-12 sm:pb-10">
        <div className="max-w-[590px] mx-auto px-5 sm:px-6">
          <h2
            style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
            className="font-display font-extrabold text-[32px] leading-[1.08] sm:text-[52px] sm:leading-[1.02] text-[#111111] tracking-tight -ml-[0.04em]"
          >
            Let&apos;s work together<span className="text-[#2B4EFF]">.</span>
          </h2>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 sm:gap-x-6 text-sm font-medium text-[#111111]">
            <button
              type="button"
              onClick={() => handleCopyEmail("footer")}
              className={`inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EFF]/40 ${
                copiedSource === "footer" ? "text-[#16A34A]" : "hover:text-[#2B4EFF] hover:underline underline-offset-4"
              }`}
            >
              {copiedSource === "footer" ? (
                <span>Copied ✓</span>
              ) : (
                <>
                  <span>hello@bineet.in</span>
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-zinc-400"
                    aria-hidden="true"
                  >
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                </>
              )}
            </button>

            <a
              href="https://www.linkedin.com/in/bineet-barthwal/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#2B4EFF] hover:underline underline-offset-4 transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EFF]/40"
            >
              LinkedIn
            </a>

            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#2B4EFF] hover:underline underline-offset-4 transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EFF]/40"
            >
              Resume
            </a>
          </div>

          <div className="mt-12 pt-5 border-t border-zinc-200/70 flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3 text-xs text-zinc-400">
            <div className="flex items-center gap-4">
              <span>&copy; 2026 Bineet Barthwal</span>
              <Link className="inline-flex items-center min-h-[40px] sm:min-h-0 hover:text-[#2B4EFF] transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EFF]/40" href="/privacy">
                Privacy Policy
              </Link>
            </div>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="group inline-flex items-center gap-2.5 min-h-[40px] sm:min-h-0 text-xs text-zinc-400 hover:text-[#111111] transition-colors cursor-pointer py-1 px-0 sm:px-1.5 sm:-mr-1.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4EFF]/40"
            >
              <svg
                shapeRendering="crispEdges"
                viewBox="0 0 36 16"
                className="w-[54px] h-[24px] -my-1 shrink-0 overflow-visible"
                aria-hidden="true"
              >
                {/* Staggered pixel smoke puffs behind tail */}
                <rect x="7" y="7" width="2" height="2" fill="#CBD5E1" className="plane-smoke plane-smoke-1" />
                <rect x="4" y="6" width="2" height="2" fill="#E2E8F0" className="plane-smoke plane-smoke-2" />
                <rect x="2" y="8" width="1" height="1" fill="#CBD5E1" className="plane-smoke plane-smoke-3" />

                {/* Takeoff pitch wrapper on hover */}
                <g className="transition-transform duration-300 ease-out origin-center [transform-box:fill-box] group-hover:-rotate-[14deg] group-hover:-translate-y-0.5">
                  {/* Idle engine micro-bob */}
                  <g className="plane-idle animate-[planeIdle_0.4s_steps(2)_infinite]">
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
              <span>Back to top</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Center Copy Toast */}
      {showToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none max-w-[calc(100vw-2rem)] bg-[#111111] text-white text-xs font-medium px-4 py-2 rounded-full shadow-lg border border-white/10 whitespace-nowrap flex items-center gap-2"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
          <span>hello@bineet.in copied to clipboard</span>
        </div>
      )}
    </main>
  );
}