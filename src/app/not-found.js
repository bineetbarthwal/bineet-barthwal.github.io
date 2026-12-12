import Link from "next/link";

export const metadata = {
  title: "404 · Page Not Found",
  description: "The requested page could not be found on Bineet Barthwal's portfolio.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="min-h-[100svh] bg-white flex flex-col items-center justify-center px-5 sm:px-6 py-16 text-center overflow-x-clip">
      <div className="w-full max-w-[520px] mx-auto flex flex-col items-center">
        {/* Grounded Biplane Illustration with Rising Black Pixel Smoke */}
        <svg
          shapeRendering="crispEdges"
          viewBox="0 0 44 36"
          className="w-[140px] h-[114px] overflow-visible mx-auto mb-6"
          aria-hidden="true"
        >
          {/* Minimal subtle pixel ground line & wheel shadow */}
          <rect x="7" y="32" width="32" height="1" fill="#E4E4E7" />
          <rect x="13" y="32" width="4" height="1" fill="#D4D4D8" />
          <rect x="22" y="32" width="9" height="1" fill="#D4D4D8" />
          <rect x="17" y="33" width="12" height="1" fill="#E4E4E7" />

          {/* Grounded taildragger biplane pose (engine off, pitched nose-up) */}
          <g transform="translate(3 18) rotate(-6 25 14)">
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

            {/* Fuselage belly outline & rear tail skid */}
            <rect x="12" y="9" width="20" height="1" fill="#8C1D18" />
            <rect x="32" y="9" width="1" height="1" fill="#1E293B" />
            <rect x="12" y="10" width="1" height="2" fill="#1E293B" />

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

            {/* Stopped stationary propeller */}
            <rect x="33" y="5" width="1" height="3" fill="#475569" />
            <rect x="33" y="8" width="1" height="1" fill="#94A3B8" />
            <rect x="33" y="9" width="1" height="3" fill="#1E293B" />
          </g>

          {/* 6 staggered rising black/charcoal pixel smoke puffs from engine hood */}
          <rect x="31" y="21" width="2" height="2" fill="#18181B" className="plane-ground-smoke plane-ground-smoke-1" />
          <rect x="30" y="20" width="3" height="3" fill="#27272A" className="plane-ground-smoke plane-ground-smoke-2" />
          <rect x="32" y="20" width="2" height="2" fill="#3F3F46" className="plane-ground-smoke plane-ground-smoke-3" />
          <rect x="31" y="20" width="3" height="3" fill="#52525B" className="plane-ground-smoke plane-ground-smoke-4" />
          <rect x="33" y="19" width="2" height="2" fill="#71717A" className="plane-ground-smoke plane-ground-smoke-5" />
          <rect x="30" y="19" width="2" height="2" fill="#A1A1AA" className="plane-ground-smoke plane-ground-smoke-6" />
        </svg>

        <p className="font-mono text-sm font-medium tracking-[0.14em] uppercase text-[#0268BF]">
          ERROR 404
        </p>

        <h1
          style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
          className="mt-3 text-[34px] sm:text-[46px] font-bold tracking-tight leading-[1.08] text-[#111111] text-balance"
        >
          This route went off course<span className="text-[#0268BF]">.</span>
        </h1>

        <p className="mt-3.5 text-[15px] leading-relaxed text-zinc-500 max-w-sm mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
        </p>

        <div className="mt-8">
          <Link
            href="/"
            className="group inline-flex items-center justify-center gap-2 rounded-[10px] px-5 py-2.5 min-h-[44px] text-sm font-medium text-white bg-[#18181B] bg-gradient-to-b from-[#2A2A2D] to-[#121214] border border-[#454549] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.14)] hover:bg-[#0268BF] hover:from-[#167BD1] hover:to-[#025BA8] hover:border-[#0268BF] hover:text-white transition-all duration-200 active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF]"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="text-white transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
            <span>Back to home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
