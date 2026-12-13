"use client";
import { BackButton } from "@/components/CaseStudyLayout";

export default function CampusTankPage() {
  return (
    <main className="relative flex flex-col bg-white overflow-x-hidden w-full max-w-[100vw]">
      {/* Navigation */}
      <nav className="fixed top-8 left-0 right-0 z-50 w-full px-5 md:px-12">
        <div className="w-full max-w-6xl mx-auto">
          <BackButton href="/work/visual-craft" label="Back to Visual Craft" />
        </div>
      </nav>

      {/* Header */}
      <section className="pt-32 pb-4 px-5 md:px-12 flex flex-col items-center">
        <div className="w-full max-w-6xl">
          <h1
            className="text-3xl font-normal text-gray-900 md:text-4xl lg:text-5xl"
            style={{ fontFamily: 'var(--font-sans)' }}
          >
            Campus Tank Branding
          </h1>
        </div>
      </section>

      {/* Mockup Stack */}
      <section className="flex flex-col items-center px-5 md:px-12 pb-24">
        <div className="flex flex-col gap-12 w-full max-w-6xl mt-12">
          {/* Mockup 1 — Replace with 1920x1080 image */}
          <div className="aspect-video bg-gray-100 rounded-xl overflow-hidden">
            {/* <img src="/images/campus-tank-1.webp" alt="Campus Tank mockup 1" className="w-full h-full object-cover" /> */}
          </div>

          {/* Mockup 2 — Replace with 1920x1080 image */}
          <div className="aspect-video bg-gray-100 rounded-xl overflow-hidden">
            {/* <img src="/images/campus-tank-2.webp" alt="Campus Tank mockup 2" className="w-full h-full object-cover" /> */}
          </div>

          {/* Mockup 3 — Replace with 1920x1080 image */}
          <div className="aspect-video bg-gray-100 rounded-xl overflow-hidden">
            {/* <img src="/images/campus-tank-3.webp" alt="Campus Tank mockup 3" className="w-full h-full object-cover" /> */}
          </div>
        </div>
      </section>
    </main>
  );
}
