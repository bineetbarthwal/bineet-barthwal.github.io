"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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

const STUDIO_PROJECTS = [
  {
    id: "isbacon-2026",
    eyebrow: "01 · 2026",
    title: "ISBACON 2026",
    subtitle:
      "Complete brand identity, cultural motif system, print collateral and event signage",
    category: "Brand Identity",
    summary: "National summit identity and 40+ asset visual system",
    tags: ["Brand Identity", "Visual Systems"],
    thumbnail: "/studio/isbacon2026/1x/Slide 1.webp",
    src: "/studio/isbacon2026/1x/Slide 1.webp",
    thumbnailAlt: "ISBACON 2026: National Summit Identity",
    orderClass: "order-1 sm:order-none",
    aspectClass: "aspect-[4/3]",
    imagePosClass: "object-center",
    brief:
      "End-to-end visual identity system for the 18th Annual ISBACON 2026 National Conference, blending regional cultural motifs (Open Hand monument, Phulkari geometry, Golden Temple, wheat and state icons) into a modular grid across 40+ print, badge, and stage deliverables.",
    tools: ["Adobe Illustrator", "Adobe InDesign", "Adobe Photoshop"],
    pdf: null,
    slides: [
      "/studio/isbacon2026/1x/Slide 1.webp",
      "/studio/isbacon2026/1x/Slide 2.webp",
      "/studio/isbacon2026/1x/Slide 3.webp",
      {
        type: "loop",
        interval: 550,
        frames: [
          "/studio/isbacon2026/1x/Slide 4-1.webp",
          "/studio/isbacon2026/1x/Slide 4-2.webp",
          "/studio/isbacon2026/1x/Slide 4-3.webp",
          "/studio/isbacon2026/1x/Slide 4-4.webp",
          "/studio/isbacon2026/1x/Slide 4-5.webp",
          "/studio/isbacon2026/1x/Slide 4-6.webp",
          "/studio/isbacon2026/1x/Slide 4-7.webp",
          "/studio/isbacon2026/1x/Slide 4-8.webp",
        ],
      },
      "/studio/isbacon2026/1x/Slide 5.webp",
      "/studio/isbacon2026/1x/Slide 6.webp",
    ],
  },
  {
    id: "aifest",
    eyebrow: "02 · 2026",
    title: "AI Fest",
    subtitle:
      "Complete event identity, stage visuals and national campaign collateral",
    category: "Event Systems",
    summary: "National AI summit identity, stage visuals, and launch campaign",
    tags: ["Event Systems", "Brand"],
    thumbnail: "/designs/aifest-thumbnail.jpg",
    src: "/designs/aifest-thumbnail.jpg",
    thumbnailAlt: "AI Fest: National AI Student Summit",
    orderClass: "order-2 sm:order-none",
    aspectClass: "aspect-[4/3] sm:aspect-square",
    imagePosClass: "object-center",
    brief:
      "End-to-end visual identity, keynote stage backdrops, digital campaigns, and large-format print production for AI Fest national student summit.",
    tools: ["Adobe Illustrator", "Adobe Photoshop", "Adobe InDesign"],
    pdf: null,
    slides: [
      "/designs/aifest.jpg",
      "/designs/aifest2.jpg",
      "/designs/aifest3.jpg",
      "/designs/aifest4.jpg",
      "/designs/aifest5.jpg",
      "/designs/aifest6.jpg",
      "/designs/aifest7.jpg",
    ],
  },
  {
    id: "sandbox",
    eyebrow: "03 · 2026",
    title: "SANDBOX",
    subtitle:
      "Brand identity system, highway billboard campaign and outdoor launch kits",
    category: "Brand Identity",
    summary: "Accelerator brand system, billboards, and outdoor launch kit",
    tags: ["Brand Identity", "Campaign"],
    thumbnail: "/designs/sandbox.png",
    src: "/designs/sandbox.png",
    thumbnailAlt: "SANDBOX: Brand and Outdoor Campaign",
    orderClass: "order-3 sm:order-none",
    aspectClass: "aspect-[4/3] sm:aspect-square",
    imagePosClass: "object-center",
    brief:
      "Visual identity, outdoor highway billboard campaign, pitch decks, and large-format environmental graphics designed for Sandbox startup accelerator.",
    tools: ["Adobe Illustrator", "Adobe Photoshop", "Figma"],
    pdf: null,
    slides: [
      "/designs/sandbox.png",
      "/designs/sandbox1.jpg",
      "/designs/sandbox2.jpg",
      "/designs/sandbox3.jpg",
      "/designs/sandbox4.jpg",
      "/designs/sandbox5.jpg",
      "/designs/sandbox6.jpg",
      "/designs/sandbox7.jpg",
      "/designs/sandbox8.jpg",
      "/designs/sandbox9.jpg",
    ],
  },
  {
    id: "iedc",
    eyebrow: "04 · 2025",
    title: "IEDC",
    subtitle:
      "Official brand guidelines, particle globe mark and institutional collateral",
    category: "Brand Identity",
    summary: "Custom wordmark architecture and institutional brand identity",
    tags: ["Brand Identity", "Guidelines"],
    thumbnail: "/studio/iedc-identity.jpg",
    src: "/studio/iedc-identity.jpg",
    thumbnailAlt: "IEDC: Innovation Cell Brand Identity",
    orderClass: "order-4 sm:order-none",
    aspectClass: "aspect-[4/3]",
    imagePosClass: "object-[25%_center]",
    brief:
      "Official brand identity manual, core emblem geometric construction, and institutional collateral suite designed for the Innovation and Entrepreneurship Development Centre.",
    tools: ["Adobe Illustrator", "Adobe InDesign", "Adobe Photoshop"],
    pdf: null,
    slides: [
      "/studio/iedc-identity.jpg",
      "/designs/iedc2.jpg",
      "/designs/iedc3.jpg",
      "/designs/iedc4.jpg",
      "/designs/iedc5.jpg",
      "/designs/iedc6.jpg",
      "/designs/iedc7.jpg",
      "/designs/iedc8.jpg",
    ],
  },
];

function ProjectCard({ project, index, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(index)}
      aria-label={`Open ${project.title} presentation`}
      className={`group block w-full text-left rounded-2xl cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF]/40 ${project.orderClass}`}
    >
      <div
        className={`${project.aspectClass} w-full rounded-2xl overflow-hidden bg-zinc-100 ring-1 ring-black/[0.06]`}
      >
        <img
          src={project.thumbnail}
          alt={project.thumbnailAlt}
          draggable={false}
          loading={index < 2 ? "eager" : "lazy"}
          className={`w-full h-full object-cover ${project.imagePosClass} transition-transform duration-300 ease-out group-hover:scale-[1.02]`}
        />
      </div>

      <h2 className="mt-3.5 text-[15px] leading-[1.4] text-[#111111]">
        <span className="font-semibold text-[#111111] group-hover:text-[#0268BF] transition-colors">
          {project.title}
        </span>
        <span className="font-sans-custom font-normal text-[#27272A]">
          {" "}
          – {project.summary}
        </span>
      </h2>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-500 bg-zinc-50 border border-zinc-200/80 px-2.5 py-0.5 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>
    </button>
  );
}

function StudioDeepLinkSync({ onOpenProject, onMarkFromHome }) {
  const searchParams = useSearchParams();
  const projectParam = searchParams.get("project");
  const fromParam = searchParams.get("from");

  useEffect(() => {
    if (!projectParam) return;
    const normalizedId = projectParam === "ai-fest" ? "aifest" : projectParam;
    const match = STUDIO_PROJECTS.find((p) => p.id === normalizedId);
    if (match) {
      if (fromParam === "home") {
        onMarkFromHome?.();
      }
      onOpenProject(match);
    }
  }, [projectParam, fromParam, onOpenProject, onMarkFromHome]);

  return null;
}

export default function BrandVisualsPage() {
  const router = useRouter();
  const [activeProject, setActiveProject] = useState(null);
  const openedFromHomeRef = useRef(false);

  const handleMarkFromHome = useCallback(() => {
    openedFromHomeRef.current = true;
  }, []);

  const handleCloseModal = () => {
    setActiveProject(null);
    if (openedFromHomeRef.current) {
      openedFromHomeRef.current = false;
      let cameViaSpaFromHome = false;
      try {
        cameViaSpaFromHome = sessionStorage.getItem("studio_from_home") === "1";
        sessionStorage.removeItem("studio_from_home");
      } catch {}
      if (cameViaSpaFromHome) {
        router.back();
      } else {
        router.push("/");
      }
      return;
    }
    if (typeof window !== "undefined" && window.location.search.includes("project=")) {
      router.replace("/studio", { scroll: false });
    }
  };

  return (
    <CaseStudyShell>
      <Suspense fallback={null}>
        <StudioDeepLinkSync
          onOpenProject={setActiveProject}
          onMarkFromHome={handleMarkFromHome}
        />
      </Suspense>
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
        eyebrow="BRAND & VISUAL SYSTEMS"
        title="Brand & Visuals"
        lead="Selected identity systems, national summit branding, and print collateral."
      />

      {/* Staggered 2-Column Selected Projects Grid matching Homepage Selected Work */}
      <section className="max-w-[590px] mx-auto w-full px-5 sm:px-6 mt-10 sm:mt-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-9 sm:gap-y-10 items-start">
          {/* Left Column: Small (4:3) -> Big (1:1) */}
          <div className="contents sm:flex sm:flex-col sm:gap-10">
            <ProjectCard
              project={STUDIO_PROJECTS[0]}
              index={0}
              onOpen={(idx) => setActiveProject(STUDIO_PROJECTS[idx])}
            />
            <ProjectCard
              project={STUDIO_PROJECTS[2]}
              index={2}
              onOpen={(idx) => setActiveProject(STUDIO_PROJECTS[idx])}
            />
          </div>

          {/* Right Column: Big (1:1) -> Small (4:3) */}
          <div className="contents sm:flex sm:flex-col sm:gap-10">
            <ProjectCard
              project={STUDIO_PROJECTS[1]}
              index={1}
              onOpen={(idx) => setActiveProject(STUDIO_PROJECTS[idx])}
            />
            <ProjectCard
              project={STUDIO_PROJECTS[3]}
              index={3}
              onOpen={(idx) => setActiveProject(STUDIO_PROJECTS[idx])}
            />
          </div>
        </div>
      </section>

      {/* Transition into Product Design */}
      <CaseStudyNextProject
        eyebrow="EXPLORE MORE"
        href="/work"
        title="Product Design"
        description="Shipped apps, UX redesigns, and product systems"
      />

      {/* Behance-Style Full Vertical Scroll Showcase Modal */}
      <AnimatePresence>
        {activeProject && (
          <ShowcaseModal
            item={activeProject}
            allItems={STUDIO_PROJECTS}
            onClose={handleCloseModal}
            onNavigate={(nextItem) => setActiveProject(nextItem)}
          />
        )}
      </AnimatePresence>
    </CaseStudyShell>
  );
}
