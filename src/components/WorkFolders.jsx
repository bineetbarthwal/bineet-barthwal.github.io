"use client";

import Link from "next/link";

const POCKET_PATH =
  "M15.284 231.104L1.784 89.6043C0.449 75.6043 10.228 71.4376 15.284 71.1043C40.284 70.271 93.784 69.1043 107.784 71.1043C125.284 73.6043 125.784 94.6043 127.284 107.104C128.484 117.104 135.118 120.938 138.284 121.604C164.951 121.438 222.484 121.204 239.284 121.604C256.084 122.004 260.284 132.438 260.284 137.604C257.618 160.604 251.884 210.404 250.284 225.604C248.684 240.804 236.618 245.271 230.784 245.604C171.451 245.771 48.789 245.604 32.784 245.604C23.784 245.604 16.284 238.104 15.284 231.104Z";

const POCKET_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 262 247'><path d='${POCKET_PATH}' fill='black'/></svg>`
)}")`;

const FOLDERS = [
  {
    id: "product",
    href: "/work",
    line1: "PRODUCT",
    line2: "DESIGN",
    backFill: "#90BBD8",
    gradientStart: "#E2F2FF",
    gradientStartOpacity: "0.3",
    gradientEnd: "#0268BF",
    gradientEndOpacity: "0.9",
    hairlineColor: "rgba(2, 104, 191, 0.14)",
    shadowClass: "drop-shadow-[0_14px_22px_rgba(2,104,191,0.16)]",
    cards: [
      {
        src: "/images/decision-1.png",
        alt: "Will service marketplace app interface",
        className:
          "left-[7.89%] top-[7.07%] w-[38.55%] h-[82.97%] z-[1] rotate-[-9.96deg] [@media(hover:hover)]:group-hover:translate-x-[-7px] [@media(hover:hover)]:group-hover:translate-y-[-14px] [@media(hover:hover)]:group-hover:rotate-[-15.9deg]",
      },
      {
        src: "/images/fundbridge-thumbnail.webp",
        alt: "Fundbridge B2B SaaS venture platform",
        imgClassName: "object-center",
        className:
          "left-[67.42%] top-[5.26%] w-[38.55%] h-[63.97%] z-[2] rotate-[25.88deg] [@media(hover:hover)]:group-hover:translate-x-[4px] [@media(hover:hover)]:group-hover:translate-y-[-11px] [@media(hover:hover)]:group-hover:rotate-[32.3deg]",
      },
      {
        src: "/images/will-thumbnail-1.jpg",
        alt: "Will mobile booking screens",
        className:
          "left-[35.03%] top-0 w-[38.55%] h-[65.91%] z-[3] rotate-[3.92deg] [@media(hover:hover)]:group-hover:translate-x-[3px] [@media(hover:hover)]:group-hover:translate-y-[-13px] [@media(hover:hover)]:group-hover:rotate-[3.92deg]",
      },
    ],
  },
  {
    id: "brand",
    href: "/studio",
    line1: "BRAND",
    line2: "IDENTITY",
    backFill: "#FDC034",
    gradientStart: "#FFF7DF",
    gradientStartOpacity: "0.44",
    gradientEnd: "#FEB608",
    gradientEndOpacity: "0.93",
    hairlineColor: "rgba(217, 138, 0, 0.16)",
    shadowClass: "drop-shadow-[0_14px_22px_rgba(235,155,0,0.16)]",
    cards: [
      {
        src: "/studio/isbacon2026/1x/Slide 1.webp",
        alt: "ISBACON 2026 national summit visual identity",
        imgClassName: "object-center",
        className:
          "left-[7.89%] top-[7.07%] w-[38.55%] h-[82.97%] z-[1] rotate-[-9.96deg] [@media(hover:hover)]:group-hover:translate-x-[-7px] [@media(hover:hover)]:group-hover:translate-y-[-14px] [@media(hover:hover)]:group-hover:rotate-[-15.9deg]",
      },
      {
        src: "/designs/sandbox.png",
        alt: "Sandbox CU-TBI outdoor campaign identity",
        imgClassName: "object-center",
        className:
          "left-[67.42%] top-[5.26%] w-[38.55%] h-[63.97%] z-[2] rotate-[25.88deg] [@media(hover:hover)]:group-hover:translate-x-[4px] [@media(hover:hover)]:group-hover:translate-y-[-11px] [@media(hover:hover)]:group-hover:rotate-[32.3deg]",
      },
      {
        src: "/designs/aifest-thumbnail.jpg",
        alt: "AI Fest 2027 key visual identity",
        imgClassName: "object-center",
        className:
          "left-[35.03%] top-0 w-[38.55%] h-[65.91%] z-[3] rotate-[3.92deg] [@media(hover:hover)]:group-hover:translate-x-[3px] [@media(hover:hover)]:group-hover:translate-y-[-13px] [@media(hover:hover)]:group-hover:rotate-[3.92deg]",
      },
    ],
  },
];

export default function WorkFolders() {
  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-2 sm:gap-14 justify-items-center py-2">
      {FOLDERS.map((folder) => (
        <Link
          key={folder.id}
          href={folder.href}
          aria-label={`${folder.line1} ${folder.line2}`}
          className="group relative block w-full max-w-[262px] sm:w-[224px] aspect-[262/247] select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF] rounded-[20px] active:scale-[0.985] transition-transform duration-200"
        >
          {/* Layer 1: Back plate + ambient shadow */}
          <svg
            viewBox="0 0 262 247"
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full z-0 pointer-events-none ${folder.shadowClass}`}
          >
            <rect x="16.66" y="40" width="229" height="206" rx="19" fill={folder.backFill} />
          </svg>

          {/* Layer 2: 3 fanned preview cards (Center z-[3] on top of Left z-[1] and Right z-[2]) */}
          {folder.cards.map((card) => (
            <div
              key={card.src}
              className={`absolute rounded-[2px] shadow-[0_4px_14px_rgba(0,0,0,0.16)] bg-white overflow-hidden origin-top-left transition-transform duration-300 ease-out will-change-transform pointer-events-none ${card.className}`}
            >
              <img
                src={card.src}
                alt={card.alt}
                draggable={false}
                loading="lazy"
                className={`w-full h-full object-cover ${card.imgClassName || "object-top"}`}
              />
            </div>
          ))}

          {/* Layer 3: Real frosted-glass blur masked to exact POCKET_PATH */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 z-10 pointer-events-none ${
              folder.id === "brand"
                ? "backdrop-blur-[18px] backdrop-brightness-[1.12] backdrop-saturate-[1.15]"
                : "backdrop-blur-[18px]"
            }`}
            style={{
              backdropFilter:
                folder.id === "brand"
                  ? "blur(18px) brightness(1.12) saturate(1.15)"
                  : "blur(18px)",
              WebkitBackdropFilter:
                folder.id === "brand"
                  ? "blur(18px) brightness(1.12) saturate(1.15)"
                  : "blur(18px)",
              WebkitMaskImage: POCKET_MASK,
              maskImage: POCKET_MASK,
              WebkitMaskSize: "100% 100%",
              maskSize: "100% 100%",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
            }}
          />

          {/* Layer 4: Exact Figma gradient fill, tinted hairline, & white top-fade rim */}
          <svg
            viewBox="0 0 262 247"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full z-10 pointer-events-none"
          >
            <defs>
              <linearGradient
                id={`folder-fill-${folder.id}`}
                x1="131"
                y1="70"
                x2="131"
                y2="245.678"
                gradientUnits="userSpaceOnUse"
              >
                <stop
                  offset="0%"
                  stopColor={folder.gradientStart}
                  stopOpacity={folder.gradientStartOpacity}
                />
                <stop
                  offset="100%"
                  stopColor={folder.gradientEnd}
                  stopOpacity={folder.gradientEndOpacity}
                />
              </linearGradient>
              <linearGradient
                id={`folder-rim-${folder.id}`}
                x1="131"
                y1="70"
                x2="131"
                y2="245.678"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="white" stopOpacity="0.6" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </linearGradient>
            </defs>

            <path
              d={POCKET_PATH}
              fill={`url(#folder-fill-${folder.id})`}
              stroke={folder.hairlineColor}
              strokeWidth="0.75"
            />
            <path
              d={POCKET_PATH}
              fill="none"
              stroke={`url(#folder-rim-${folder.id})`}
              strokeWidth="1"
            />
          </svg>

          {/* Layer 5: Label & Arrow */}
          <div className="absolute left-3.5 right-3.5 bottom-3.5 sm:left-[13%] sm:right-[12.5%] sm:bottom-[11%] z-20 flex items-end justify-between pointer-events-none">
            <span
              className={`text-[11.5px] leading-[1.15] font-semibold tracking-[0.02em] sm:text-[15px] sm:leading-[1.16] sm:font-normal sm:tracking-[-0.01em] text-white uppercase${
                folder.id === "brand"
                  ? " [text-shadow:0_1px_2px_rgba(0,0,0,0.14)] sm:[text-shadow:none]"
                  : ""
              }`}
            >
              {folder.line1}
              <br />
              {folder.line2}
            </span>

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 mb-0.5 text-white shrink-0 transition-transform duration-300 ease-out [@media(hover:hover)]:group-hover:translate-x-1"
            >
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </div>
        </Link>
      ))}
    </div>
  );
}
