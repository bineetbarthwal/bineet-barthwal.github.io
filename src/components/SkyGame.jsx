"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { BackButton } from "@/components/CaseStudyLayout";
import {
  SKY_COLOR,
  PLANE_W,
  PLANE_H,
  drawSolidCircle,
  drawCumulusCluster,
  drawBiplaneSprite,
} from "@/lib/pixelSky";

const STORAGE_KEY = "bineet_fly_best";
const GRAVITY = 310;
const FLAP_VELOCITY = -124;
const MAX_FALL_SPEED = 165;
const BASE_SCROLL_SPEED = 56;
const MAX_SPEED_MULTIPLIER = 1.45;
const BASE_GATE_SPACING = 140;
const MAX_GATE_SPACING_BOOST = 24;
const GATE_WIDTH = 24;
const MIN_GAP_HEIGHT = 70;
const GAP_HEIGHT_RATIO = 0.4;
const MAX_GAP_TIGHTEN = 0.2;
const DIFFICULTY_START_SCORE = 10;
const DIFFICULTY_CAP_SCORE = 48;
const STORM_START_SCORE = 51;
const STORM_CAP_SCORE = 98;
const TEMPEST_START_SCORE = 100;
const TEMPEST_CAP_SCORE = 140;
const STORM_SPEED_BONUS = 0.43; // 1.45x -> 1.88x across Storm Mode (51–98)
const TEMPEST_SPEED_BONUS = 0.3; // 1.88x -> 2.18x across Tempest Mode (100+)
const STORM_GAP_BONUS = 0.1; // Tightens up to 30% in Storm
const TEMPEST_GAP_BONUS = 0.04; // Tightens up to 34% in Tempest (clamped >= 48 logical px)
const STORM_CALLOUT_DURATION_S = 2.15;
const GAMEOVER_COOLDOWN_MS = 350;
const SHAKE_DURATION_S = 0.11;
const EXHAUST_LIFE_S = 0.25;
const CALLOUT_DURATION_S = 1.2;

const PIXEL_CALLOUT_GLYPHS = {
  A: ["0110", "1001", "1111", "1001", "1001"],
  B: ["1110", "1001", "1110", "1001", "1110"],
  C: ["0111", "1000", "1000", "1000", "0111"],
  D: ["1110", "1001", "1001", "1001", "1110"],
  E: ["1111", "1000", "1110", "1000", "1111"],
  F: ["1111", "1000", "1110", "1000", "1000"],
  G: ["0111", "1000", "1011", "1001", "0111"],
  H: ["1001", "1001", "1111", "1001", "1001"],
  I: ["111", "010", "010", "010", "111"],
  J: ["0011", "0001", "0001", "1001", "0110"],
  K: ["1001", "1010", "1100", "1010", "1001"],
  L: ["1000", "1000", "1000", "1000", "1111"],
  M: ["10001", "11011", "10101", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001"],
  O: ["0110", "1001", "1001", "1001", "0110"],
  P: ["1110", "1001", "1110", "1000", "1000"],
  Q: ["0110", "1001", "1001", "1011", "0111"],
  R: ["1110", "1001", "1110", "1010", "1001"],
  S: ["0111", "1000", "0110", "0001", "1110"],
  T: ["11111", "00100", "00100", "00100", "00100"],
  U: ["1001", "1001", "1001", "1001", "0110"],
  V: ["1001", "1001", "1001", "0110", "0110"],
  W: ["10001", "10001", "10101", "11011", "10001"],
  X: ["1001", "1001", "0110", "1001", "1001"],
  Y: ["1001", "1001", "0110", "0110", "0110"],
  Z: ["1111", "0010", "0100", "1000", "1111"],
  "0": ["0110", "1011", "1101", "1001", "0110"],
  "1": ["010", "110", "010", "010", "111"],
  "2": ["1110", "0001", "0110", "1000", "1111"],
  "3": ["1110", "0001", "0110", "0001", "1110"],
  "4": ["1001", "1001", "1111", "0001", "0001"],
  "5": ["1111", "1000", "1110", "0001", "1110"],
  "6": ["0111", "1000", "1110", "1001", "0110"],
  "7": ["1111", "0001", "0010", "0100", "0100"],
  "8": ["0110", "1001", "0110", "1001", "0110"],
  "9": ["0110", "1001", "0111", "0001", "1110"],
  "+": ["000", "010", "111", "010", "000"],
  "-": ["000", "000", "111", "000", "000"],
  ":": ["0", "1", "0", "1", "0"],
  ".": ["0", "0", "0", "0", "1"],
  "/": ["001", "001", "010", "100", "100"],
  "!": ["1", "1", "1", "0", "1"],
  " ": ["00", "00", "00", "00", "00"],
};

const LOGBOOK_MILESTONES = [
  {
    minScore: 3,
    code: "01/10",
    content: (
      <>
        Raised in Dehradun{" "}
        <span className="inline-block animate-emoji-pop">🏔️</span>{" "}
        Currently designing out of Chandigarh.
      </>
    ),
  },
  {
    minScore: 6,
    code: "02/10",
    content: "MBA in Business Analytics — ended up obsessing over grids instead.",
  },
  {
    minScore: 10,
    code: "03/10",
    content: (
      <>
        Started in graphic design{" "}
        <span className="inline-block animate-emoji-tilt">✏️</span>{" "}
        Stayed for product systems and clean UX.
      </>
    ),
  },
  {
    minScore: 15,
    code: "04/10",
    content: "By day, building brands and product flows for early-stage startups.",
  },
  {
    minScore: 20,
    code: "05/10",
    content: (
      <>
        If a design task repeats twice, I&apos;ll find a way to automate it{" "}
        <span className="inline-block animate-emoji-pop">⚡</span>
      </>
    ),
  },
  {
    minScore: 26,
    code: "06/10",
    content: "Weakness: sharp typography, quiet interfaces, and zero filler.",
  },
  {
    minScore: 32,
    code: "07/10",
    content: (
      <>
        Off the clock: making fun stuff, 10k steps, and mountain highways{" "}
        <span className="inline-block animate-emoji-tilt">🎧</span>
      </>
    ),
  },
  {
    minScore: 38,
    code: "08/10",
    content: "Still measuring every story against Breaking Bad and GoT.",
  },
  {
    minScore: 44,
    code: "09/10",
    content: "Past 40 already? Okay, you\u2019re actually good at this.",
  },
  {
    minScore: 50,
    code: "10/10",
    content: (
      <>
        Logbook complete — you beat the hangar! Say hi at{" "}
        <a
          href="mailto:hello@bineet.in"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="text-[#0268BF] font-medium underline underline-offset-2 hover:text-[#014A8A]"
        >
          hello@bineet.in
        </a>{" "}
        <span className="inline-block origin-[70%_70%] animate-emoji-wave">🤝</span>
      </>
    ),
  },
  {
    minScore: 54,
    code: "50+ ⚡",
    content: (
      <>
        Storm overdrive unlocked{" "}
        <span className="inline-block animate-emoji-pop">⚡</span> Watch for
        denser moving clouds — next goal: 100.
      </>
    ),
  },
  {
    minScore: 100,
    code: "100 👑",
    content: (
      <>
        Sky Legend unlocked{" "}
        <span className="inline-block animate-emoji-pop">👑</span> Tempest
        100+ active — lightning &amp; wind squalls ahead!{" "}
        <a
          href="mailto:hello@bineet.in"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="text-[#0268BF] font-medium underline underline-offset-2 hover:text-[#014A8A]"
        >
          hello@bineet.in
        </a>
      </>
    ),
  },
];

function getActiveLogbookEntry(score) {
  for (let i = LOGBOOK_MILESTONES.length - 1; i >= 0; i--) {
    if (score >= LOGBOOK_MILESTONES[i].minScore) {
      return LOGBOOK_MILESTONES[i];
    }
  }
  return null;
}

function formatScore(n) {
  return String(Math.max(0, Math.min(999, Math.floor(n)))).padStart(3, "0");
}

const PILOT_RANKS = [
  {
    id: "legend",
    label: "SKY LEGEND",
    minScore: 100,
    stars: 5,
    accentHex: "#D97706",
    boxBg: "bg-[#FFFBEB]",
    tagline: "Max rank · Tempest 100+ master",
    nextLabel: null,
    nextThreshold: null,
  },
  {
    id: "ace",
    label: "ACE",
    minScore: 50,
    stars: 4,
    accentHex: "#E03E2D",
    boxBg: "bg-[#FEF2F2]",
    tagline: "Beat the hangar · Storm flyer",
    nextLabel: "Sky Legend",
    nextThreshold: 100,
  },
  {
    id: "captain",
    label: "CAPTAIN",
    minScore: 25,
    stars: 3,
    accentHex: "#1D4ED8",
    boxBg: "bg-[#EFF6FF]",
    tagline: "Leading the squadron",
    nextLabel: "Ace",
    nextThreshold: 50,
  },
  {
    id: "pilot",
    label: "PILOT",
    minScore: 10,
    stars: 2,
    accentHex: "#0268BF",
    boxBg: "bg-[#F0F7FF]",
    tagline: "Steady wings in flight",
    nextLabel: "Captain",
    nextThreshold: 25,
  },
  {
    id: "rookie",
    label: "ROOKIE",
    minScore: 0,
    stars: 1,
    accentHex: "#52525B",
    boxBg: "bg-[#F4F4F5]",
    tagline: "Clear skies ahead",
    nextLabel: "Pilot",
    nextThreshold: 10,
  },
];

function getPilotRankInfo(score) {
  const rank =
    PILOT_RANKS.find((tier) => score >= tier.minScore) ||
    PILOT_RANKS[PILOT_RANKS.length - 1];

  if (!rank.nextThreshold) {
    return {
      ...rank,
      progressPct: 100,
      remaining: 0,
    };
  }

  const span = rank.nextThreshold - rank.minScore;
  const progressPct = Math.max(
    8,
    Math.min(100, Math.round(((score - rank.minScore) / span) * 100))
  );
  return {
    ...rank,
    progressPct,
    remaining: Math.max(1, rank.nextThreshold - score),
  };
}

function RankHeadgearSprite({ rankId, className = null }) {
  if (rankId === "legend") {
    return (
      <svg
        shapeRendering="crispEdges"
        viewBox="0 0 18 14"
        aria-hidden="true"
        className={className || "w-8 h-7"}
      >
        {/* Side pixel wings */}
        <rect x="0" y="3" width="3" height="1" fill="#18181B" />
        <rect x="0" y="4" width="3" height="2" fill="#FFFFFF" />
        <rect x="1" y="6" width="2" height="2" fill="#FDE047" />
        <rect x="2" y="8" width="1" height="1" fill="#B45309" />

        <rect x="15" y="3" width="3" height="1" fill="#18181B" />
        <rect x="15" y="4" width="3" height="2" fill="#FFFFFF" />
        <rect x="15" y="6" width="2" height="2" fill="#FDE047" />
        <rect x="15" y="8" width="1" height="1" fill="#B45309" />

        {/* Gold helmet outline & dome */}
        <rect x="6" y="0" width="6" height="1" fill="#18181B" />
        <rect x="4" y="1" width="2" height="1" fill="#18181B" />
        <rect x="12" y="1" width="2" height="1" fill="#18181B" />
        <rect x="3" y="2" width="1" height="8" fill="#18181B" />
        <rect x="14" y="2" width="1" height="8" fill="#18181B" />

        <rect x="6" y="1" width="6" height="3" fill="#FDE047" />
        <rect x="4" y="2" width="10" height="7" fill="#F59E0B" />
        <rect x="6" y="1" width="4" height="2" fill="#FEF08A" />
        <rect x="8" y="2" width="2" height="2" fill="#E03E2D" />

        {/* Smoked ace visor + glint */}
        <rect x="4" y="5" width="10" height="3" fill="#18181B" />
        <rect x="5" y="5" width="3" height="1" fill="#38BDF8" />
        <rect x="6" y="6" width="2" height="1" fill="#BAE6FD" />
        <rect x="10" y="6" width="2" height="1" fill="#0284C7" />

        {/* Chin & mask */}
        <rect x="5" y="8" width="8" height="4" fill="#92400E" />
        <rect x="6" y="9" width="6" height="2" fill="#27272A" />
        <rect x="8" y="11" width="2" height="2" fill="#18181B" />
      </svg>
    );
  }

  if (rankId === "ace") {
    return (
      <svg
        shapeRendering="crispEdges"
        viewBox="0 0 16 14"
        aria-hidden="true"
        className={className || "w-7 h-7"}
      >
        {/* Helmet outline */}
        <rect x="5" y="0" width="6" height="1" fill="#18181B" />
        <rect x="3" y="1" width="2" height="1" fill="#18181B" />
        <rect x="11" y="1" width="2" height="1" fill="#18181B" />
        <rect x="2" y="2" width="1" height="8" fill="#18181B" />
        <rect x="13" y="2" width="1" height="8" fill="#18181B" />

        {/* White shell + red biplane center stripe */}
        <rect x="5" y="1" width="6" height="3" fill="#FFFFFF" />
        <rect x="3" y="2" width="10" height="7" fill="#F4F4F5" />
        <rect x="11" y="3" width="2" height="5" fill="#D4D4D8" />
        <rect x="7" y="1" width="2" height="3" fill="#E03E2D" />
        <rect x="7" y="1" width="1" height="2" fill="#F47158" />

        {/* Wraparound smoked visor */}
        <rect x="3" y="4" width="10" height="4" fill="#18181B" />
        <rect x="4" y="4" width="8" height="3" fill="#09090B" />
        <rect x="4" y="5" width="3" height="1" fill="#38BDF8" />
        <rect x="5" y="4" width="2" height="1" fill="#BAE6FD" />
        <rect x="9" y="5" width="2" height="1" fill="#0284C7" />

        {/* Cheek plates + oxygen mask */}
        <rect x="3" y="9" width="2" height="2" fill="#52525B" />
        <rect x="11" y="9" width="2" height="2" fill="#52525B" />
        <rect x="5" y="8" width="6" height="4" fill="#27272A" />
        <rect x="6" y="9" width="4" height="2" fill="#52525B" />
        <rect x="7" y="11" width="2" height="2" fill="#18181B" />
      </svg>
    );
  }

  if (rankId === "captain") {
    return (
      <svg
        shapeRendering="crispEdges"
        viewBox="0 0 16 14"
        aria-hidden="true"
        className={className || "w-7 h-7"}
      >
        {/* Flared officer cap outline */}
        <rect x="3" y="1" width="10" height="1" fill="#18181B" />
        <rect x="1" y="2" width="2" height="1" fill="#18181B" />
        <rect x="13" y="2" width="2" height="1" fill="#18181B" />
        <rect x="0" y="3" width="1" height="3" fill="#18181B" />
        <rect x="15" y="3" width="1" height="3" fill="#18181B" />
        <rect x="1" y="6" width="2" height="1" fill="#18181B" />
        <rect x="13" y="6" width="2" height="1" fill="#18181B" />

        {/* Crisp officer crown */}
        <rect x="3" y="2" width="10" height="2" fill="#FFFFFF" />
        <rect x="1" y="3" width="2" height="3" fill="#F1F5F9" />
        <rect x="13" y="3" width="2" height="3" fill="#E2E8F0" />
        <rect x="3" y="4" width="10" height="3" fill="#1E3A8A" />

        {/* Gold wings insignia */}
        <rect x="5" y="3" width="6" height="1" fill="#F59E0B" />
        <rect x="6" y="4" width="4" height="2" fill="#FDE047" />
        <rect x="7" y="4" width="2" height="1" fill="#FFFFFF" />

        {/* Gold braid band & glossy peak visor */}
        <rect x="2" y="7" width="12" height="2" fill="#18181B" />
        <rect x="3" y="7" width="10" height="1" fill="#F59E0B" />
        <rect x="3" y="9" width="10" height="2" fill="#18181B" />
        <rect x="5" y="11" width="6" height="1" fill="#18181B" />
        <rect x="4" y="9" width="3" height="1" fill="#52525B" />
      </svg>
    );
  }

  if (rankId === "pilot") {
    return (
      <svg
        shapeRendering="crispEdges"
        viewBox="0 0 16 14"
        aria-hidden="true"
        className={className || "w-7 h-7"}
      >
        {/* Aviator helmet outline */}
        <rect x="5" y="1" width="6" height="1" fill="#18181B" />
        <rect x="3" y="2" width="2" height="1" fill="#18181B" />
        <rect x="11" y="2" width="2" height="1" fill="#18181B" />
        <rect x="2" y="3" width="1" height="8" fill="#18181B" />
        <rect x="13" y="3" width="1" height="8" fill="#18181B" />
        <rect x="3" y="11" width="2" height="1" fill="#18181B" />
        <rect x="11" y="11" width="2" height="1" fill="#18181B" />

        {/* Saddle leather dome + earflaps */}
        <rect x="5" y="2" width="6" height="8" fill="#9A4D18" />
        <rect x="3" y="3" width="10" height="7" fill="#9A4D18" />
        <rect x="5" y="2" width="4" height="2" fill="#C26A27" />
        <rect x="3" y="9" width="2" height="2" fill="#7C3A10" />
        <rect x="11" y="9" width="2" height="2" fill="#7C3A10" />
        <rect x="5" y="10" width="6" height="2" fill="#52525B" />
        <rect x="4" y="11" width="8" height="1" fill="#27272A" />

        {/* Twin aviator goggles with glass glint */}
        <rect x="2" y="4" width="12" height="4" fill="#18181B" />
        <rect x="7" y="4" width="2" height="1" fill="#9A4D18" />
        <rect x="7" y="7" width="2" height="1" fill="#9A4D18" />
        <rect x="3" y="5" width="3" height="2" fill="#7DD3FC" />
        <rect x="10" y="5" width="3" height="2" fill="#7DD3FC" />
        <rect x="3" y="5" width="1" height="1" fill="#FFFFFF" />
        <rect x="10" y="5" width="1" height="1" fill="#FFFFFF" />
      </svg>
    );
  }

  // Rookie propeller beanie
  return (
    <svg
      shapeRendering="crispEdges"
      viewBox="0 0 16 14"
      aria-hidden="true"
      className={className || "w-7 h-7"}
    >
      {/* Propeller blades & spinner */}
      <rect x="4" y="1" width="8" height="1" fill="#F59E0B" />
      <rect x="5" y="1" width="2" height="1" fill="#FDE047" />
      <rect x="9" y="1" width="2" height="1" fill="#FDE047" />
      <rect x="7" y="1" width="2" height="2" fill="#18181B" />

      {/* Cap outline */}
      <rect x="5" y="3" width="6" height="1" fill="#18181B" />
      <rect x="3" y="4" width="2" height="1" fill="#18181B" />
      <rect x="11" y="4" width="2" height="1" fill="#18181B" />
      <rect x="2" y="5" width="1" height="4" fill="#18181B" />
      <rect x="13" y="5" width="1" height="4" fill="#18181B" />

      {/* Blue panels + white stripe */}
      <rect x="5" y="4" width="6" height="5" fill="#0268BF" />
      <rect x="3" y="5" width="2" height="4" fill="#0268BF" />
      <rect x="11" y="5" width="2" height="4" fill="#0268BF" />
      <rect x="7" y="4" width="2" height="5" fill="#FFFFFF" />
      <rect x="3" y="7" width="2" height="2" fill="#014A8A" />

      {/* Visor brim */}
      <rect x="2" y="9" width="13" height="2" fill="#18181B" />
      <rect x="11" y="11" width="4" height="1" fill="#18181B" />
      <rect x="3" y="9" width="8" height="1" fill="#3F3F46" />
      <rect x="12" y="10" width="2" height="1" fill="#52525B" />
    </svg>
  );
}

function getDifficultyProgress(score) {
  if (score < DIFFICULTY_START_SCORE) return 0;
  return Math.min(
    1,
    (score - DIFFICULTY_START_SCORE) / (DIFFICULTY_CAP_SCORE - DIFFICULTY_START_SCORE)
  );
}

function getStormProgress(score) {
  if (score < STORM_START_SCORE) return 0;
  return Math.min(
    1,
    (score - STORM_START_SCORE) / (STORM_CAP_SCORE - STORM_START_SCORE)
  );
}

function getTempestProgress(score) {
  if (score < TEMPEST_START_SCORE) return 0;
  return Math.min(
    1,
    (score - TEMPEST_START_SCORE) / (TEMPEST_CAP_SCORE - TEMPEST_START_SCORE)
  );
}

function createRainPool(count = 38) {
  return Array.from({ length: count }, (_, i) => ({
    x: ((i * 73) % 440) + Math.random() * 18,
    y: (i * 37) % 240,
    speed: 125 + (i % 4) * 22,
  }));
}

function getTierCalloutSpec(score) {
  if (score === 100) {
    return {
      line1: "100! SKY LEGEND!",
      line2: "TEMPEST 100+ UNLOCKED!",
      line1Color: () => "#D97706",
      line2Color: () => "#E03E2D",
      duration: 2.3,
    };
  }
  if (score === 75) {
    return {
      line1: "HEAVY STORM!",
      line2: "CLOUDS CLOSING IN!",
      line1Color: () => "#D97706",
      line2Color: () => "#E03E2D",
      duration: 1.75,
    };
  }
  if (score === 51) {
    return {
      line1: "STORM MODE!",
      line2: "DENSE WINDS AHEAD!",
      line1Color: (ch) => (ch === "!" ? "#F59E0B" : "#0268BF"),
      line2Color: () => "#E03E2D",
      duration: STORM_CALLOUT_DURATION_S,
    };
  }
  if (score === 50) {
    return {
      line1: "50! HANGAR ACE!",
      line2: "LOGBOOK COMPLETE!",
      line1Color: (ch) => (ch === "!" ? "#F59E0B" : "#0268BF"),
      line2Color: () => "#111111",
      duration: 1.3,
    };
  }
  if (score === 25) {
    return {
      line1: "RANK UP: CAPTAIN!",
      line2: "SPEEDING UP!",
      line1Color: () => "#1D4ED8",
      line2Color: () => "#52525B",
      duration: 1.4,
    };
  }
  if (score === 10) {
    return {
      line1: "RANK UP: PILOT!",
      line2: "STEADY WINGS!",
      line1Color: () => "#0268BF",
      line2Color: () => "#52525B",
      duration: 1.4,
    };
  }
  return null;
}

// Draw collectible Cloud Shield star orb
function drawShieldOrb(ctx, orb, t) {
  if (!orb) return;
  const x = Math.round(orb.x);
  const y = Math.round(orb.y + Math.sin(t * 4.5 + orb.phase) * 2.5);
  const pulse = Math.floor(t * 8) % 2 === 0;

  ctx.fillStyle = "#18181B";
  ctx.fillRect(x - 1, y + 1, 9, 5);
  ctx.fillRect(x + 1, y - 1, 5, 9);

  ctx.fillStyle = pulse ? "#38BDF8" : "#0284C7";
  ctx.fillRect(x, y + 1, 7, 5);
  ctx.fillRect(x + 1, y, 5, 7);

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(x + 2, y + 2, 3, 3);
  ctx.fillStyle = "#BAE6FD";
  ctx.fillRect(x + 1, y + 1, 1, 1);
}

// Draw 100+ Tempest horizontal pulsing electric wisp
function drawStormBolt(ctx, bolt, logicalW, t) {
  const x = Math.round(bolt.x);
  const y = Math.round(bolt.y);

  // Telegraph incoming bolt with tiny edge spark if still approaching offscreen right
  if (x > logicalW - 4 && x < logicalW + 58) {
    if (Math.floor(t * 14) % 2 === 0) {
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(logicalW - 4, y + 1, 3, 3);
      ctx.fillStyle = "#E03E2D";
      ctx.fillRect(logicalW - 3, y + 2, 1, 1);
    }
    return;
  }

  const flicker = Math.floor(t * 14 + bolt.phase) % 2 === 0;
  ctx.fillStyle = "#18181B";
  ctx.fillRect(x, y, 6, 6);

  ctx.fillStyle = flicker ? "#FEB608" : "#F59E0B";
  ctx.fillRect(x + 1, y + 1, 4, 4);
  ctx.fillRect(flicker ? x : x + 5, y + 2, 1, 2);

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(x + 2, y + 2, 2, 2);
}

// Draw dark charcoal pixel storm-cloud obstacle pillar with subtle #FEB608 spark accent
function drawStormPillar(ctx, gate, logicalH, t) {
  const x = Math.round(gate.x);
  const w = GATE_WIDTH;
  const halfGap = Math.round(gate.gapH / 2);
  const topBottom = Math.round(gate.gapY - halfGap);
  const bottomTop = Math.round(gate.gapY + halfGap);
  const puffRadius = 7;

  // Top descending storm column
  if (topBottom > 0) {
    ctx.fillStyle = "#27272A";
    ctx.fillRect(x + 1, 0, w - 2, Math.max(0, topBottom - 4));
    ctx.fillStyle = "#18181B";
    ctx.fillRect(x, 0, 1, Math.max(0, topBottom - 6));
    ctx.fillStyle = "#3F3F46";
    ctx.fillRect(x + 2, 0, 3, Math.max(0, topBottom - 8));

    const capY = topBottom - puffRadius + 1;
    drawSolidCircle(ctx, x + 5, capY - 1, 5, "#18181B");
    drawSolidCircle(ctx, x + 12, capY, 7, "#27272A");
    drawSolidCircle(ctx, x + 19, capY - 1, 5, "#27272A");
    drawSolidCircle(ctx, x + 11, capY - 2, 5, "#3F3F46");

    if (gate.sparkSide === 0 || topBottom > 36) {
      const sy = Math.max(10, topBottom - 16);
      const sx = x + 10;
      const freq = gate.oscAmp > 0 ? 10 : 6;
      const blink = Math.floor(t * freq + gate.id) % 4 !== 0;
      if (blink) {
        ctx.fillStyle = gate.oscAmp > 0 ? "#FEF08A" : "#FEB608";
        ctx.fillRect(sx, sy, 2, 2);
        ctx.fillStyle = "#FEB608";
        ctx.fillRect(sx - 1, sy + 2, 2, 2);
        ctx.fillRect(sx, sy + 4, 1, 2);
      }
    }
  }

  // Bottom rising storm column
  if (bottomTop < logicalH) {
    const h = logicalH - bottomTop;
    ctx.fillStyle = "#27272A";
    ctx.fillRect(x + 1, bottomTop + 4, w - 2, Math.max(0, h - 4));
    ctx.fillStyle = "#18181B";
    ctx.fillRect(x, bottomTop + 6, 1, Math.max(0, h - 6));
    ctx.fillStyle = "#3F3F46";
    ctx.fillRect(x + 2, bottomTop + 8, 3, Math.max(0, h - 8));

    const capY = bottomTop + puffRadius - 1;
    drawSolidCircle(ctx, x + 5, capY + 1, 5, "#18181B");
    drawSolidCircle(ctx, x + 12, capY, 7, "#27272A");
    drawSolidCircle(ctx, x + 19, capY + 1, 5, "#27272A");
    drawSolidCircle(ctx, x + 11, capY + 2, 5, "#3F3F46");

    if ((gate.sparkSide === 1 || gate.oscAmp > 0) && h > 32) {
      const sy = Math.min(logicalH - 12, bottomTop + 11);
      const sx = x + 13;
      const freq = gate.oscAmp > 0 ? 10 : 6;
      const blink = Math.floor(t * freq + gate.id + 2) % 4 !== 0;
      if (blink) {
        ctx.fillStyle = gate.oscAmp > 0 ? "#FEF08A" : "#FEB608";
        ctx.fillRect(sx, sy, 2, 2);
        ctx.fillStyle = "#FEB608";
        ctx.fillRect(sx + 1, sy + 2, 2, 2);
      }
    }
  }
}

function measurePixelLineWidth(text) {
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    const glyph = PIXEL_CALLOUT_GLYPHS[text[i]];
    if (!glyph) continue;
    width += glyph[0].length;
    if (i < text.length - 1 && text[i] !== " " && text[i + 1] !== " ") {
      width += 1;
    }
  }
  return width;
}

function drawPixelTextLine(ctx, text, startX, startY, colorMap) {
  let cursorX = startX;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const glyph = PIXEL_CALLOUT_GLYPHS[ch];
    if (!glyph) continue;
    ctx.fillStyle = colorMap(ch);
    for (let r = 0; r < glyph.length; r++) {
      const row = glyph[r];
      for (let c = 0; c < row.length; c++) {
        if (row[c] === "1") {
          ctx.fillRect(cursorX + c, startY + r, 1, 1);
        }
      }
    }
    cursorX += glyph[0].length;
    if (i < text.length - 1 && ch !== " " && text[i + 1] !== " ") {
      cursorX += 1;
    }
  }
}

// Shared pixel-art floating callout renderer (supports 1 or 2 crisp bitmap lines)
function drawPixelCallout(
  ctx,
  logicalW,
  { life, maxLife, line1, line2 = null, line1Color, line2Color = () => "#111111", baseY = 14 }
) {
  if (life <= 0) return;

  const progress = 1 - life / maxLife;
  const alpha = Math.max(0, Math.min(1, life / 0.35));

  const w1 = measurePixelLineWidth(line1);
  const w2 = line2 ? measurePixelLineWidth(line2) : 0;
  const padX = 4;
  const padY = 3;
  const lineGap = line2 ? 3 : 0;
  const boxW = Math.max(w1, w2) + padX * 2;
  const boxH = 5 + (line2 ? 5 + lineGap : 0) + padY * 2;
  const boxX = Math.round((logicalW - boxW) / 2);
  const boxY = Math.round(baseY - progress * 6);

  ctx.save();
  ctx.globalAlpha = alpha;

  // Hard pixel offset shadow & crisp #111111 outline
  ctx.fillStyle = "#111111";
  ctx.fillRect(boxX + 1, boxY + 1, boxW, boxH);
  ctx.fillRect(boxX - 1, boxY - 1, boxW + 2, boxH + 2);

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(boxX, boxY, boxW, boxH);

  const line1X = boxX + Math.round((boxW - w1) / 2);
  drawPixelTextLine(ctx, line1, line1X, boxY + padY, line1Color);

  if (line2) {
    const line2X = boxX + Math.round((boxW - w2) / 2);
    drawPixelTextLine(ctx, line2, line2X, boxY + padY + 5 + lineGap, line2Color);
  }

  ctx.restore();
}

export default function SkyGame() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const [gameState, setGameState] = useState("idle"); // "idle" | "playing" | "gameover"
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [scoreCopied, setScoreCopied] = useState(false);
  const [hasShield, setHasShield] = useState(false);
  const [gustState, setGustState] = useState("none"); // "none" | "warn-up" | "warn-down" | "up" | "down"

  const bestRef = useRef(0);
  const gameOverAtRef = useRef(0);
  const copyTimerRef = useRef(null);
  const engineRef = useRef({
    state: "idle",
    logicalW: 270,
    logicalH: 180,
    planeX: 54,
    planeY: 84,
    planeVy: 0,
    planeTilt: 0,
    score: 0,
    previousBest: 0,
    celebratedThisRun: false,
    tierCallout: null, // { line1, line2, line1Color, line2Color, life, maxLife }
    calloutLife: 0,
    stormBlend: 0,
    tempestBlend: 0,
    lightningFlash: 0,
    nextFlashIn: 3.5,
    hasShield: false,
    invulnTimer: 0,
    nextShieldAtScore: 14,
    shieldOrb: null,
    bolts: [],
    popups: [],
    rain: createRainPool(38),
    windPhase: "calm", // "calm" | "warn" | "active"
    windTimer: 0,
    windDir: -1, // -1 updraft, +1 downdraft
    shakeTimer: 0,
    nextGateId: 1,
    lastGapY: 90,
    gates: [],
    exhaust: [],
    smoke: [],
    confetti: [],
    time: 0,
    tick: 0,
  });

  // Load persisted best score client-side safely
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? parseInt(raw, 10) : 0;
      if (!Number.isNaN(parsed) && parsed > 0) {
        bestRef.current = parsed;
        setBestScore(parsed);
      }
    } catch {
      // Ignore storage access restrictions
    }

    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const spawnExhaustBurst = useCallback((g) => {
    const tailX = g.planeX + 2;
    const tailY = g.planeY + 6;
    for (let i = 0; i < 3; i++) {
      g.exhaust.push({
        x: tailX - i * 1.5,
        y: tailY + (i - 1) * 1.2,
        vx: -34 - Math.random() * 14,
        vy: (Math.random() - 0.5) * 12,
        size: i === 0 ? 2 : 1, // crisp 4x4 / 2x2 CSS pixel squares
        life: EXHAUST_LIFE_S,
        maxLife: EXHAUST_LIFE_S,
      });
    }
  }, []);

  const spawnBurst = useCallback((g, palette, count = 18) => {
    const cx = g.planeX + Math.round(PLANE_W * 0.55);
    const cy = g.planeY + Math.round(PLANE_H * 0.5);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 28 + Math.random() * 34;
      g.confetti.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        size: i % 3 === 0 ? 3 : 2, // crisp 6x6 / 4x4 CSS pixel squares
        color: palette[i % palette.length],
        life: 1.05,
        maxLife: 1.05,
      });
    }
  }, []);

  const spawnConfettiBurst = useCallback(
    (g) => spawnBurst(g, ["#0268BF", "#FFFFFF", "#EF4444", "#F59E0B"], 18),
    [spawnBurst]
  );

  const spawnShieldBurst = useCallback(
    (g) => spawnBurst(g, ["#38BDF8", "#BAE6FD", "#FFFFFF", "#0268BF"], 14),
    [spawnBurst]
  );

  const resetRunModifiers = useCallback((g) => {
    g.previousBest = bestRef.current;
    g.celebratedThisRun = false;
    g.tierCallout = null;
    g.calloutLife = 0;
    g.stormBlend = 0;
    g.tempestBlend = 0;
    g.lightningFlash = 0;
    g.nextFlashIn = 3.5;
    g.hasShield = false;
    g.invulnTimer = 0;
    g.nextShieldAtScore = 14;
    g.shieldOrb = null;
    g.bolts = [];
    g.popups = [];
    g.windPhase = "calm";
    g.windTimer = 0;
    g.windDir = -1;
    g.shakeTimer = 0;
    setHasShield(false);
    setGustState("none");
  }, []);

  const resetWorld = useCallback(
    (nextState = "idle") => {
      const g = engineRef.current;
      g.state = nextState;
      g.planeX = Math.max(22, Math.round(g.logicalW * 0.2));
      g.planeY = Math.round(g.logicalH * 0.45);
      g.planeVy = 0;
      g.planeTilt = 0;
      g.score = 0;
      resetRunModifiers(g);
      g.nextGateId = 1;
      g.lastGapY = Math.round(g.logicalH * 0.5);
      g.gates = [];
      g.exhaust = [];
      g.smoke = [];
      g.confetti = [];
      setScore(0);
      setIsNewBest(false);
      setScoreCopied(false);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      setGameState(nextState);
    },
    [resetRunModifiers]
  );

  const spawnCrashSmoke = (g) => {
    const shades = ["#18181B", "#27272A", "#3F3F46", "#52525B", "#71717A"];
    const noseX = g.planeX + PLANE_W - 4;
    const noseY = g.planeY + 5;
    for (let i = 0; i < 14; i++) {
      const angle = -Math.PI * 0.9 + Math.random() * Math.PI * 0.7;
      const speed = 12 + Math.random() * 26;
      g.smoke.push({
        x: noseX + (Math.random() - 0.5) * 4,
        y: noseY + (Math.random() - 0.5) * 3,
        vx: Math.cos(angle) * speed - 8,
        vy: Math.sin(angle) * speed - 12,
        size: i % 3 === 0 ? 3 : 2,
        color: shades[i % shades.length],
        life: 0.7 + Math.random() * 0.65,
        maxLife: 1.35,
      });
    }
  };

  const triggerGameOver = useCallback((g) => {
    g.state = "gameover";
    g.shakeTimer = SHAKE_DURATION_S;
    gameOverAtRef.current = performance.now();
    spawnCrashSmoke(g);
    setGameState("gameover");

    if (g.score > bestRef.current) {
      bestRef.current = g.score;
      setBestScore(g.score);
      setIsNewBest(true);
      try {
        window.localStorage.setItem(STORAGE_KEY, String(g.score));
      } catch {
        // Ignore storage write restrictions
      }
    }
  }, []);

  const flapOrStart = useCallback(() => {
    const g = engineRef.current;

    if (g.state === "idle") {
      g.state = "playing";
      g.planeVy = FLAP_VELOCITY;
      g.planeTilt = -0.24;
      g.gates = [];
      g.exhaust = [];
      g.confetti = [];
      g.score = 0;
      resetRunModifiers(g);
      spawnExhaustBurst(g);
      setScore(0);
      setIsNewBest(false);
      setScoreCopied(false);
      setGameState("playing");
      return;
    }

    if (g.state === "playing") {
      g.planeVy = FLAP_VELOCITY;
      spawnExhaustBurst(g);
    }
  }, [resetRunModifiers, spawnExhaustBurst]);

  const handleRestart = useCallback(() => {
    resetWorld("playing");
    const g = engineRef.current;
    g.planeVy = FLAP_VELOCITY;
    g.planeTilt = -0.24;
    spawnExhaustBurst(g);
  }, [resetWorld, spawnExhaustBurst]);

  const handleCopyScore = useCallback(
    (e) => {
      e.stopPropagation();
      const rankLabel = getPilotRankInfo(score).label;
      const text = `Scored ${score} (${rankLabel}) in the hangar — bineet.in/fly`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => {
            setScoreCopied(true);
            if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
            copyTimerRef.current = setTimeout(() => setScoreCopied(false), 1500);
          })
          .catch(() => {});
      }
    },
    [score]
  );

  // Keyboard controls (Space & ArrowUp with scroll prevention and 350ms gameover cooldown)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code !== "Space" && e.code !== "ArrowUp") return;
      e.preventDefault();
      if (e.repeat) return;

      const g = engineRef.current;
      if (g.state === "gameover") {
        if (performance.now() - gameOverAtRef.current >= GAMEOVER_COOLDOWN_MS) {
          handleRestart();
        }
        return;
      }

      flapOrStart();
    };

    window.addEventListener("keydown", onKeyDown, { passive: false });
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flapOrStart, handleRestart]);

  // Main 60fps delta-normalized canvas loop
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let rafId = null;
    let lastTime = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const logicalW = Math.max(140, Math.round(rect.width / 2));
      const logicalH = Math.max(120, Math.round(rect.height / 2));
      const g = engineRef.current;

      g.logicalW = logicalW;
      g.logicalH = logicalH;
      g.planeX = Math.max(22, Math.round(logicalW * 0.2));

      canvas.width = logicalW;
      canvas.height = logicalH;
      ctx.imageSmoothingEnabled = false;

      if (g.state === "idle") {
        g.planeY = Math.round(logicalH * 0.45);
        g.lastGapY = Math.round(logicalH * 0.5);
      } else {
        g.planeY = Math.min(g.planeY, logicalH - PLANE_H - 2);
      }
    };

    const spawnGate = (g, spawnX, gateSpacing) => {
      const diff = getDifficultyProgress(g.score);
      const stormDiff = getStormProgress(g.score + 1);
      const tempestDiff = getTempestProgress(g.score + 1);
      const isStormGate = g.score >= 50;
      const isTempestGate = g.score >= 100;
      const baseGapH = Math.max(
        MIN_GAP_HEIGHT,
        Math.round(g.logicalH * GAP_HEIGHT_RATIO)
      );
      const gapTighten =
        MAX_GAP_TIGHTEN + STORM_GAP_BONUS * stormDiff + TEMPEST_GAP_BONUS * tempestDiff;
      const gapH = Math.max(48, Math.round(baseGapH * (1 - gapTighten * diff)));

      const oscAmp = isStormGate
        ? Math.round(5 + 8 * stormDiff + 3 * tempestDiff)
        : 0;
      const oscSpeed = isStormGate
        ? 1.3 + 0.85 * stormDiff + 0.6 * tempestDiff
        : 0;
      const margin = Math.round(gapH / 2) + 18 + oscAmp;
      const minGapY = margin;
      const maxGapY = Math.max(minGapY + 1, g.logicalH - margin - 10);

      // Reachable consecutive vertical step even during storm & tempest winds
      const maxDelta = Math.min(
        isTempestGate ? 52 : isStormGate ? 48 : 42,
        Math.max(28, Math.round(g.logicalH * (isTempestGate ? 0.24 : isStormGate ? 0.22 : 0.19)))
      );
      const low = Math.max(minGapY, g.lastGapY - maxDelta);
      const high = Math.min(maxGapY, g.lastGapY + maxDelta);
      const baseGapY = Math.round(low + Math.random() * (high - low));
      g.lastGapY = baseGapY;

      const gateId = g.nextGateId++;
      g.gates.push({
        id: gateId,
        x: spawnX,
        gapY: baseGapY,
        baseGapY,
        gapH,
        oscAmp,
        oscSpeed,
        oscPhase: gateId * (isTempestGate ? 1.85 : 1.15),
        passed: false,
        sparkSide: gateId % 2,
      });

      // Spawn rare Cloud Shield orb inside a slightly off-center gap
      if (
        !g.hasShield &&
        !g.shieldOrb &&
        g.score >= g.nextShieldAtScore
      ) {
        const offsetSign = gateId % 2 === 0 ? -1 : 1;
        g.shieldOrb = {
          x: spawnX + Math.round(GATE_WIDTH / 2) - 3,
          y: baseGapY + offsetSign * Math.min(12, Math.round(gapH * 0.2)),
          phase: gateId * 0.7,
        };
        g.nextShieldAtScore = g.score + 17;
      }

      // Spawn 100+ Tempest horizontal pulsing lightning wisps in open corridor between gates
      const boltCadence = g.score >= 120 ? 2 : 3;
      if (isTempestGate && g.gates.length > 1 && gateId % boltCadence === 0) {
        const safeMin = 28;
        const safeMax = Math.max(safeMin + 10, g.logicalH - 36);
        const boltY = Math.round(safeMin + Math.random() * (safeMax - safeMin));
        g.bolts.push({
          x: spawnX - Math.round(gateSpacing * 0.5),
          baseY: boltY,
          y: boltY,
          amp: 7,
          speed: 2.3 + tempestDiff * 0.8,
          phase: gateId * 1.4,
        });
      }
    };

    const consumeShieldRecovery = (g, nudgeVy = -45) => {
      g.hasShield = false;
      g.invulnTimer = 1.15;
      g.shakeTimer = 0.08;
      g.planeVy = nudgeVy;
      spawnShieldBurst(g);
      g.popups.push({
        text: "SAVED!",
        x: g.planeX + Math.round(PLANE_W / 2),
        y: g.planeY - 6,
        color: "#38BDF8",
        life: 0.9,
        maxLife: 0.9,
      });
      setHasShield(false);
    };

    const updatePhysics = (dt) => {
      const g = engineRef.current;
      g.time += dt;
      g.tick += 1;

      if (g.shakeTimer > 0) g.shakeTimer = Math.max(0, g.shakeTimer - dt);
      if (g.calloutLife > 0) g.calloutLife = Math.max(0, g.calloutLife - dt);
      if (g.invulnTimer > 0) g.invulnTimer = Math.max(0, g.invulnTimer - dt);
      if (g.tierCallout) {
        g.tierCallout.life = Math.max(0, g.tierCallout.life - dt);
        if (g.tierCallout.life <= 0) g.tierCallout = null;
      }

      const stormDiff = getStormProgress(g.score);
      const tempestDiff = getTempestProgress(g.score);
      const stormTarget = g.score > 50 ? Math.max(0.32, stormDiff) : 0;
      const tempestTarget = g.score >= 100 ? Math.max(0.45, tempestDiff) : 0;
      g.stormBlend += (stormTarget - g.stormBlend) * Math.min(1, dt * 1.1);
      g.tempestBlend += (tempestTarget - g.tempestBlend) * Math.min(1, dt * 0.95);

      if (g.lightningFlash > 0) {
        g.lightningFlash = Math.max(0, g.lightningFlash - dt * 1.35);
      }

      // Update pooled raindrops progressively once Storm Mode starts (51+)
      const targetRainCount =
        g.score > 50
          ? Math.min(g.rain.length, Math.round(8 + 22 * stormDiff + 8 * tempestDiff))
          : 0;
      if (targetRainCount > 0) {
        const rainWind = 34 + stormDiff * 36 + tempestDiff * 24;
        for (let i = 0; i < targetRainCount; i++) {
          const r = g.rain[i];
          r.x -= rainWind * dt;
          r.y += r.speed * dt;
          if (r.y > g.logicalH + 4 || r.x < -8) {
            r.x = Math.random() * (g.logicalW + 32);
            r.y = -4 - Math.random() * 14;
          }
        }
      }

      if (g.state === "idle") {
        g.planeY = Math.round(g.logicalH * 0.44) + Math.sin(g.time * 2.4) * 3;
        g.planeTilt = Math.sin(g.time * 2.4) * 0.045;
        return;
      }

      if (g.state === "playing") {
        // Distant lightning flickers in Storm (55+) & Tempest (100+)
        if (g.score >= 55) {
          g.nextFlashIn -= dt;
          if (g.nextFlashIn <= 0) {
            g.lightningFlash = g.score >= 100 ? 0.14 : 0.09;
            g.nextFlashIn =
              (g.score >= 100 ? 2.4 : 5.2 - stormDiff * 2.0) + Math.random() * 2.2;
          }
        }

        // 100+ Tempest periodic vertical wind gusts (warning -> active squall)
        let gustAccel = 0;
        if (g.score >= 100) {
          g.windTimer += dt;
          if (g.windPhase === "calm" && g.windTimer >= 6.5) {
            g.windPhase = "warn";
            g.windTimer = 0;
            g.windDir = g.nextGateId % 2 === 0 ? -1 : 1;
            setGustState(g.windDir < 0 ? "warn-up" : "warn-down");
          } else if (g.windPhase === "warn" && g.windTimer >= 1.25) {
            g.windPhase = "active";
            g.windTimer = 0;
            setGustState(g.windDir < 0 ? "up" : "down");
          } else if (g.windPhase === "active") {
            gustAccel = g.windDir * 56;
            if (g.windTimer >= 3.2) {
              g.windPhase = "calm";
              g.windTimer = 0;
              setGustState("none");
            }
          }
        }

        // Vertical glide physics + optional Tempest wind gust
        g.planeVy = Math.min(MAX_FALL_SPEED, g.planeVy + (GRAVITY + gustAccel) * dt);
        g.planeY += g.planeVy * dt;

        // Gentle ceiling clamp
        if (g.planeY < 2) {
          g.planeY = 2;
          if (g.planeVy < 0) g.planeVy = 0;
        }

        // Smooth pitch: ~ -18deg (-0.314 rad) on climb, easing down up to ~ +35deg (+0.611 rad)
        const targetTilt =
          g.planeVy < 0
            ? (g.planeVy / FLAP_VELOCITY) * -0.314
            : Math.min(0.611, (Math.max(0, g.planeVy - 16) / (MAX_FALL_SPEED - 16)) * 0.611);
        const tiltRate = targetTilt < g.planeTilt ? 16 : 7.5;
        g.planeTilt += (targetTilt - g.planeTilt) * Math.min(1, dt * tiltRate);

        // Floor crash check (Shield grants one emergency skyward bounce)
        if (g.planeY + PLANE_H >= g.logicalH - 2) {
          if (g.hasShield) {
            g.planeY = g.logicalH - PLANE_H - 4;
            consumeShieldRecovery(g, -115);
          } else if (g.invulnTimer > 0) {
            g.planeY = g.logicalH - PLANE_H - 3;
            g.planeVy = Math.min(0, g.planeVy);
          } else {
            g.planeY = g.logicalH - PLANE_H - 2;
            triggerGameOver(g);
            return;
          }
        }

        // Tap/space exhaust puff updates (~250ms drift + fade)
        for (let i = g.exhaust.length - 1; i >= 0; i--) {
          const puff = g.exhaust[i];
          puff.x += puff.vx * dt;
          puff.y += puff.vy * dt;
          puff.life -= dt;
          if (puff.life <= 0) g.exhaust.splice(i, 1);
        }

        // Mid-flight confetti & floating pixel popups
        for (let i = g.confetti.length - 1; i >= 0; i--) {
          const p = g.confetti[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 72 * dt;
          p.life -= dt;
          if (p.life <= 0) g.confetti.splice(i, 1);
        }

        for (let i = g.popups.length - 1; i >= 0; i--) {
          const pop = g.popups[i];
          pop.y -= 14 * dt;
          pop.life -= dt;
          if (pop.life <= 0) g.popups.splice(i, 1);
        }

        // Progressive difficulty curve (0–48 ramp, 51–98 denser storm, 100+ Tempest)
        const diff = getDifficultyProgress(g.score);
        const scrollSpeed =
          BASE_SCROLL_SPEED *
          (1 +
            (MAX_SPEED_MULTIPLIER - 1) * diff +
            STORM_SPEED_BONUS * stormDiff +
            TEMPEST_SPEED_BONUS * tempestDiff);
        const gateSpacing =
          BASE_GATE_SPACING +
          Math.round(MAX_GATE_SPACING_BOOST * diff) -
          Math.round(26 * stormDiff) -
          Math.round(14 * tempestDiff);

        if (g.gates.length === 0) {
          spawnGate(g, g.logicalW + 8, gateSpacing);
        } else {
          const lastGate = g.gates[g.gates.length - 1];
          if (lastGate.x <= g.logicalW - gateSpacing) {
            spawnGate(
              g,
              lastGate.x + gateSpacing + (Math.random() * 12 - 6),
              gateSpacing
            );
          }
        }

        // Forgiving inset hitbox (~3px inset on all sides of the 28x13 biplane)
        const pHitX = g.planeX + 3;
        const pHitY = g.planeY + 3;
        const pHitW = PLANE_W - 6;
        const pHitH = PLANE_H - 6;

        // Collectible Cloud Shield orb update & pickup check
        if (g.shieldOrb) {
          g.shieldOrb.x -= scrollSpeed * dt;
          const ox = g.shieldOrb.x;
          const oy = g.shieldOrb.y + Math.sin(g.time * 4.5 + g.shieldOrb.phase) * 2.5;
          if (
            g.planeX + PLANE_W > ox - 2 &&
            g.planeX < ox + 9 &&
            g.planeY + PLANE_H > oy - 2 &&
            g.planeY < oy + 9
          ) {
            g.shieldOrb = null;
            g.hasShield = true;
            setHasShield(true);
            spawnShieldBurst(g);
            g.popups.push({
              text: "SHIELD!",
              x: g.planeX + Math.round(PLANE_W / 2),
              y: g.planeY - 6,
              color: "#38BDF8",
              life: 0.95,
              maxLife: 0.95,
            });
          } else if (ox < -12) {
            g.shieldOrb = null;
          }
        }

        // 100+ Tempest lightning wisps move in corridor frame between gates
        for (let i = g.bolts.length - 1; i >= 0; i--) {
          const b = g.bolts[i];
          b.x -= scrollSpeed * dt;
          b.y = b.baseY + Math.sin(g.time * b.speed + b.phase) * b.amp;

          if (
            g.invulnTimer <= 0 &&
            pHitX + pHitW > b.x + 1 &&
            pHitX < b.x + 5 &&
            pHitY + pHitH > b.y + 1 &&
            pHitY < b.y + 5
          ) {
            g.bolts.splice(i, 1);
            if (g.hasShield) {
              consumeShieldRecovery(g, -40);
            } else {
              triggerGameOver(g);
              return;
            }
          } else if (b.x < -12) {
            g.bolts.splice(i, 1);
          }
        }

        for (let i = g.gates.length - 1; i >= 0; i--) {
          const gate = g.gates[i];
          gate.x -= scrollSpeed * dt;
          if (gate.oscAmp > 0) {
            gate.gapY =
              gate.baseGapY +
              Math.sin(g.time * gate.oscSpeed + gate.oscPhase) * gate.oscAmp;
          }

          // Gate cleared -> score & check record / rank-up / storm / 100+ callouts
          if (!gate.passed && gate.x + GATE_WIDTH < g.planeX + 3) {
            gate.passed = true;
            g.score += 1;
            setScore(g.score);

            if (g.score > bestRef.current) {
              setIsNewBest(true);
            }

            if (
              g.previousBest > 0 &&
              !g.celebratedThisRun &&
              g.score > g.previousBest
            ) {
              g.celebratedThisRun = true;
              g.calloutLife = CALLOUT_DURATION_S;
              spawnConfettiBurst(g);
            }

            const tierSpec = getTierCalloutSpec(g.score);
            if (tierSpec) {
              g.tierCallout = {
                ...tierSpec,
                life: tierSpec.duration,
                maxLife: tierSpec.duration,
              };
              if (g.score === 50 || g.score === 51 || g.score === 100) {
                spawnConfettiBurst(g);
              }
            }
          }

          const gHitX = gate.x + 2;
          const gHitW = GATE_WIDTH - 4;
          const topHitBottom = gate.gapY - gate.gapH / 2 - 1;
          const bottomHitTop = gate.gapY + gate.gapH / 2 + 1;

          const overlapsX = pHitX + pHitW > gHitX && pHitX < gHitX + gHitW;
          if (
            g.invulnTimer <= 0 &&
            overlapsX &&
            (pHitY < topHitBottom || pHitY + pHitH > bottomHitTop)
          ) {
            if (g.hasShield) {
              const nudge = pHitY < topHitBottom ? 35 : -75;
              consumeShieldRecovery(g, nudge);
            } else {
              triggerGameOver(g);
              return;
            }
          }

          if (gate.x + GATE_WIDTH < -16) {
            g.gates.splice(i, 1);
          }
        }
        return;
      }

      // Game Over smoke, exhaust & lingering confetti drift
      for (let i = g.exhaust.length - 1; i >= 0; i--) {
        const puff = g.exhaust[i];
        puff.x += puff.vx * dt;
        puff.y += puff.vy * dt;
        puff.life -= dt;
        if (puff.life <= 0) g.exhaust.splice(i, 1);
      }

      for (let i = g.confetti.length - 1; i >= 0; i--) {
        const p = g.confetti[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 72 * dt;
        p.life -= dt;
        if (p.life <= 0) g.confetti.splice(i, 1);
      }

      for (let i = g.smoke.length - 1; i >= 0; i--) {
        const s = g.smoke[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy -= 10 * dt;
        s.life -= dt;
        if (s.life <= 0) g.smoke.splice(i, 1);
      }
    };

    const drawBackgroundClouds = (g) => {
      const periodW = 340;
      const offsetY = g.logicalH - 56;
      const t = g.time;

      const backShift = (t * 4.0) % periodW;
      const distantBanks = [
        {
          x: 20,
          baseY: 51,
          minX: 4,
          maxX: 54,
          puffs: [
            [8, 48, 8, true],
            [18, 43, 10, false],
            [29, 41, 11, false],
            [40, 44, 9, false],
            [50, 48, 8, true],
          ],
        },
        {
          x: 155,
          baseY: 52,
          minX: 4,
          maxX: 58,
          puffs: [
            [8, 49, 8, true],
            [19, 44, 11, false],
            [32, 42, 12, false],
            [44, 45, 9, false],
            [54, 49, 8, true],
          ],
        },
      ];

      for (const bank of distantBanks) {
        for (let rep = 0; rep <= g.logicalW + periodW; rep += periodW) {
          const bx = bank.x - backShift + rep;
          if (bx < -70 || bx > g.logicalW + 70) continue;
          drawCumulusCluster(ctx, bx, bank, true, offsetY);
        }
      }

      const frontShift = (t * 8.0) % periodW;
      const foregroundBanks = [
        {
          x: 0,
          baseY: 54,
          minX: 2,
          maxX: 54,
          puffs: [
            [8, 47, 8, true],
            [18, 41, 10, false],
            [30, 42, 11, false],
            [42, 46, 9, true],
            [50, 50, 7, true],
          ],
        },
        {
          x: 108,
          baseY: 54,
          minX: 4,
          maxX: 60,
          puffs: [
            [10, 50, 8, true],
            [20, 45, 11, false],
            [32, 43, 12, false],
            [44, 46, 10, false],
            [54, 51, 8, true],
          ],
        },
        {
          x: 224,
          baseY: 54,
          minX: 4,
          maxX: 58,
          puffs: [
            [10, 50, 8, true],
            [20, 44, 11, false],
            [32, 42, 12, false],
            [44, 46, 9, false],
            [52, 50, 7, true],
          ],
        },
      ];

      for (const bank of foregroundBanks) {
        for (let rep = 0; rep <= g.logicalW + periodW; rep += periodW) {
          const fx = bank.x - frontShift + rep;
          if (fx < -72 || fx > g.logicalW + 72) continue;
          drawCumulusCluster(ctx, fx, bank, false, offsetY);
        }
      }
    };

    const renderScene = () => {
      const g = engineRef.current;

      ctx.save();
      if (g.shakeTimer > 0) {
        const amp = (g.shakeTimer / SHAKE_DURATION_S) * 2.5;
        const sx = Math.round((Math.random() * 2 - 1) * amp);
        const sy = Math.round((Math.random() * 2 - 1) * amp);
        ctx.translate(sx, sy);
      }

      // 1. Progressive sky color: daylight (#5CA4E6) -> dense Storm (#30558E) -> dark Tempest (#203963)
      if (g.stormBlend > 0.01 || g.tempestBlend > 0.01) {
        const sb = g.stormBlend;
        const tb = g.tempestBlend;
        const stormR = 92 + (48 - 92) * sb;
        const stormG = 164 + (85 - 164) * sb;
        const stormB = 230 + (142 - 230) * sb;
        const r = Math.round(stormR + (32 - stormR) * tb);
        const gr = Math.round(stormG + (57 - stormG) * tb);
        const bl = Math.round(stormB + (99 - stormB) * tb);
        ctx.fillStyle = `rgb(${r}, ${gr}, ${bl})`;
      } else {
        ctx.fillStyle = SKY_COLOR;
      }
      ctx.fillRect(-4, -4, g.logicalW + 8, g.logicalH + 8);

      // Subtle atmospheric lightning wash in Storm / Tempest
      if (g.lightningFlash > 0.005) {
        ctx.fillStyle = `rgba(240, 249, 255, ${g.lightningFlash.toFixed(3)})`;
        ctx.fillRect(0, 0, g.logicalW, g.logicalH);
      }

      // High-altitude horizontal wind streaks during storm & tempest
      if (g.stormBlend > 0.05) {
        ctx.save();
        ctx.fillStyle = "#FFFFFF";
        ctx.globalAlpha = 0.2 * g.stormBlend;
        for (let i = 0; i < 8; i++) {
          const speed = 95 + (i % 3) * 28 + g.tempestBlend * 35;
          const span = g.logicalW + 30;
          const wx = Math.round(
            g.logicalW + 15 - ((g.time * speed + i * 67) % span)
          );
          const wy = Math.round(14 + ((i * 29) % Math.max(40, g.logicalH - 52)));
          ctx.fillRect(wx, wy, 6 + (i % 2) * 3, 1);
        }
        ctx.restore();
      }

      // Vertical squall air-stream cues during 100+ Tempest wind warning/gust
      if (g.score >= 100 && g.windPhase !== "calm") {
        ctx.save();
        ctx.fillStyle = g.windPhase === "active" ? "#FEF08A" : "#E0F2FE";
        ctx.globalAlpha = g.windPhase === "active" ? 0.38 : 0.22;
        const dirY = g.windDir;
        for (let i = 0; i < 6; i++) {
          const gx = Math.round(((i * 68 + 24) % Math.max(80, g.logicalW - 16)));
          const gy = Math.round(
            ((g.time * 72 * dirY + i * 33) % g.logicalH + g.logicalH) % g.logicalH
          );
          ctx.fillRect(gx, gy, 1, 5);
        }
        ctx.restore();
      }

      // 2. Drifting parallax cumulus clouds
      drawBackgroundClouds(g);

      // 2b. Progressively denser diagonal pixel rain once Storm Mode begins (51+)
      const drawRainCount =
        g.score > 50
          ? Math.min(
              g.rain.length,
              Math.round(8 + 22 * getStormProgress(g.score) + 8 * getTempestProgress(g.score))
            )
          : 0;
      if (drawRainCount > 0) {
        ctx.fillStyle = "rgba(224, 242, 254, 0.36)";
        for (let i = 0; i < drawRainCount; i++) {
          const drop = g.rain[i];
          const rx = Math.round(drop.x);
          const ry = Math.round(drop.y);
          ctx.fillRect(rx, ry, 1, 2);
          ctx.fillRect(rx - 1, ry + 2, 1, 2);
        }
      }

      // 3. Crisp white pixel exhaust puffs from tail
      for (const puff of g.exhaust) {
        ctx.fillStyle = "#FFFFFF";
        ctx.globalAlpha = Math.max(0, Math.min(1, puff.life / puff.maxLife));
        ctx.fillRect(Math.round(puff.x), Math.round(puff.y), puff.size, puff.size);
      }
      ctx.globalAlpha = 1;

      // 4. Storm cloud obstacles
      for (const gate of g.gates) {
        drawStormPillar(ctx, gate, g.logicalH, g.time);
      }

      // 4b. Collectible Cloud Shield orb & 100+ Tempest horizontal lightning wisps
      drawShieldOrb(ctx, g.shieldOrb, g.time);
      for (const bolt of g.bolts) {
        drawStormBolt(ctx, bolt, g.logicalW, g.time);
      }

      // 5. Pixel biplane with velocity tilt (blinks softly during shield i-frames)
      const px = Math.round(g.planeX);
      const py = Math.round(g.planeY);
      const propPhase = g.state === "gameover" ? 0 : Math.floor(g.tick / 3) % 2;
      const blinkHide = g.invulnTimer > 0 && Math.floor(g.time * 16) % 2 === 1;

      if (!blinkHide) {
        ctx.save();
        ctx.translate(px + Math.round(PLANE_W / 2), py + Math.round(PLANE_H / 2));
        ctx.rotate(g.planeTilt);
        drawBiplaneSprite(
          ctx,
          -Math.round(PLANE_W / 2),
          -Math.round(PLANE_H / 2),
          propPhase,
          g.state === "gameover"
        );
        ctx.restore();
      }

      // Crisp pixel Cloud Shield halo orbiting the biplane when active
      if (g.hasShield && g.state === "playing") {
        const cx = px + Math.round(PLANE_W / 2);
        const cy = py + Math.round(PLANE_H / 2);
        const pulse = Math.floor(g.time * 6) % 2 === 0;
        ctx.fillStyle = pulse ? "#BAE6FD" : "#38BDF8";
        ctx.fillRect(cx - 16, cy - 5, 1, 10);
        ctx.fillRect(cx + 15, cy - 5, 1, 10);
        ctx.fillRect(cx - 10, cy - 9, 20, 1);
        ctx.fillRect(cx - 10, cy + 8, 20, 1);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(cx - 14, cy - 7, 2, 1);
        ctx.fillRect(cx + 12, cy + 6, 2, 1);
      }

      // 6. Mid-flight pixel confetti celebration & shield popups
      for (const p of g.confetti) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      for (const pop of g.popups) {
        const pw = measurePixelLineWidth(pop.text);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, pop.life / 0.35));
        drawPixelTextLine(
          ctx,
          pop.text,
          Math.round(pop.x - pw / 2),
          Math.round(pop.y),
          () => pop.color
        );
        ctx.restore();
      }

      // 7. Mid-flight pixel banners ("NEW BEST!" & Rank/Storm/Tempest announcements)
      if (g.calloutLife > 0) {
        drawPixelCallout(ctx, g.logicalW, {
          life: g.calloutLife,
          maxLife: CALLOUT_DURATION_S,
          line1: "NEW BEST!",
          line1Color: (ch) => (ch === "!" ? "#F59E0B" : "#0268BF"),
          baseY: 14,
        });
      }

      if (g.tierCallout && g.tierCallout.life > 0) {
        drawPixelCallout(ctx, g.logicalW, {
          life: g.tierCallout.life,
          maxLife: g.tierCallout.maxLife,
          line1: g.tierCallout.line1,
          line2: g.tierCallout.line2,
          line1Color: g.tierCallout.line1Color,
          line2Color: g.tierCallout.line2Color,
          baseY: g.calloutLife > 0 ? 32 : 14,
        });
      }

      // 8. Game Over charcoal smoke burst from nose
      for (const s of g.smoke) {
        ctx.fillStyle = s.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, s.life / s.maxLife));
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    const frame = (now) => {
      const rawDt = lastTime === 0 ? 1 / 60 : (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));

      updatePhysics(dt);
      renderScene();
      rafId = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();
    rafId = requestAnimationFrame(frame);

    return () => {
      ro.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [spawnConfettiBurst, spawnShieldBurst, triggerGameOver]);

  const handleViewportPointerDown = (e) => {
    if (e.target instanceof Element && e.target.closest("a, button")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (engineRef.current.state === "gameover") return;
    e.preventDefault();
    flapOrStart();
  };

  const activeLogbook = getActiveLogbookEntry(score);
  const rankInfo = getPilotRankInfo(score);
  const inStormMode = score > 50 && score < 100;
  const inTempestMode = score >= 100;

  return (
    <main
      onPointerDown={handleViewportPointerDown}
      className="min-h-[100svh] bg-white flex flex-col justify-center px-5 sm:px-6 py-10 overflow-x-clip touch-manipulation select-none"
    >
      <div className="max-w-[860px] w-full mx-auto">
        {/* Top HUD Bar */}
        <div className="mb-3 flex items-center justify-between gap-3">
          <BackButton href="/" label="Back to home" />

          <div className="flex items-center gap-2 sm:gap-3.5 font-mono text-xs tracking-tight tabular-nums">
            <span
              title={`Current rank: ${rankInfo.label}`}
              className={`inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-[4px] border border-zinc-200 ${rankInfo.boxBg}`}
            >
              <RankHeadgearSprite rankId={rankInfo.id} className="w-4 h-3.5" />
              <span
                className="hidden sm:inline text-[10px] font-bold uppercase tracking-[0.06em]"
                style={{ color: rankInfo.accentHex }}
              >
                {rankInfo.label}
              </span>
            </span>
            <span className="text-zinc-400">BEST {formatScore(bestScore)}</span>
            <span
              className={
                isNewBest && score > 0
                  ? "text-[#0268BF] font-medium"
                  : inTempestMode
                    ? "text-[#D97706] font-bold"
                    : inStormMode
                      ? "text-[#D97706] font-semibold"
                      : "text-[#111111] font-medium"
              }
            >
              SCORE {formatScore(score)}
            </span>
          </div>
        </div>

        {/* Canvas Playfield (Sharp 0px corners, zero outer border/chrome) */}
        <div
          ref={containerRef}
          className="relative w-full h-[54svh] min-h-[400px] max-h-[480px] sm:h-[440px] sm:min-h-0 sm:max-h-none rounded-none bg-[#5CA4E6] overflow-hidden select-none touch-none"
        >
          <canvas
            ref={canvasRef}
            aria-label="Pixel biplane sky flight mini-game"
            className="w-full h-full block rounded-none cursor-pointer"
            style={{ imageRendering: "pixelated" }}
          />

          {/* Compact in-flight status badges (shield, storm intensity, 100+ gusts) */}
          {gameState === "playing" &&
            (hasShield || inStormMode || inTempestMode || gustState !== "none") && (
              <div className="absolute top-2.5 left-2.5 pointer-events-none flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.07em]">
                {inTempestMode ? (
                  <span className="px-1.5 py-0.5 rounded-[3px] bg-[#111111]/80 text-[#FDE047] border border-[#F59E0B]/70">
                    👑 TEMPEST 100+
                  </span>
                ) : inStormMode ? (
                  <span className="px-1.5 py-0.5 rounded-[3px] bg-[#111111]/75 text-[#FEF08A] border border-[#F59E0B]/50">
                    {score >= 75 ? "⚡ HEAVY STORM" : "⚡ STORM"}
                  </span>
                ) : null}

                {hasShield && (
                  <span className="px-1.5 py-0.5 rounded-[3px] bg-[#0268BF]/90 text-white border border-white/40">
                    ★ SHIELD
                  </span>
                )}

                {gustState !== "none" && (
                  <span
                    className={`px-1.5 py-0.5 rounded-[3px] border ${
                      gustState.startsWith("warn")
                        ? "bg-white/90 text-[#111111] border-[#111111]/40 animate-pulse"
                        : "bg-[#E03E2D]/90 text-white border-white/40"
                    }`}
                  >
                    {gustState === "warn-up"
                      ? "↑ GUST SOON"
                      : gustState === "warn-down"
                        ? "↓ SQUALL SOON"
                        : gustState === "up"
                          ? "↑ UPDRAFT"
                          : "↓ SQUALL"}
                  </span>
                )}
              </div>
            )}

          {/* State 1: Idle prompt */}
          {gameState === "idle" && (
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center px-4 text-center">
              <span className="font-mono text-xs tracking-[0.12em] uppercase text-white/95 bg-[#111111]/30 px-3 py-1.5">
                TAP OR PRESS SPACE TO FLY
              </span>
              <span className="mt-2 font-mono text-[10px] tracking-[0.08em] uppercase text-white/90 bg-[#111111]/20 px-2.5 py-1">
                GRAB ★ SHIELD · STORM AT 51 · SKY LEGEND AT 100
              </span>
            </div>
          )}

          {/* State 3: Retro Pixel Score Card */}
          {gameState === "gameover" && (
            <div
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute inset-0 flex items-center justify-center px-4 bg-[#111111]/12"
            >
              <div className="w-full max-w-[332px] sm:max-w-[356px] rounded-[4px] bg-white border-2 border-[#111111] shadow-[4px_4px_0_#111111] px-4 py-4 sm:px-5 sm:py-5 text-center">
                {/* Top Badge */}
                {isNewBest && score > 0 ? (
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-[3px] text-white border border-[#111111] font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] ${
                      score >= 100 ? "bg-[#D97706]" : "bg-[#0268BF]"
                    }`}
                  >
                    {score >= 100 ? "SKY LEGEND · NEW BEST ★" : "NEW RECORD ★"}
                  </span>
                ) : score >= 100 ? (
                  <span className="inline-block px-2.5 py-0.5 rounded-[3px] bg-[#FEF3C7] text-[#B45309] border border-[#111111] font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em]">
                    SKY LEGEND ★
                  </span>
                ) : (
                  <span className="inline-block px-2.5 py-0.5 rounded-[3px] bg-zinc-100 text-[#111111] border border-[#111111] font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em]">
                    FLIGHT OVER
                  </span>
                )}

                {/* Two Stat Boxes Side by Side */}
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <div className="rounded-[4px] border-2 border-[#111111] bg-[#FAFAFA] py-2.5 px-3">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-zinc-500">
                      SCORE
                    </span>
                    <span className="mt-0.5 block font-mono text-[22px] sm:text-[24px] font-bold leading-none text-[#111111] tabular-nums">
                      {formatScore(score)}
                    </span>
                  </div>

                  <div className="rounded-[4px] border-2 border-[#111111] bg-[#FAFAFA] py-2.5 px-3">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-zinc-500">
                      BEST
                    </span>
                    <span
                      className={`mt-0.5 block font-mono text-[22px] sm:text-[24px] font-bold leading-none tabular-nums ${
                        isNewBest && score > 0 ? "text-[#0268BF]" : "text-[#111111]"
                      }`}
                    >
                      {formatScore(bestScore)}
                    </span>
                  </div>
                </div>

                {/* Pilot Rank Stamp Card with Pixelated Aviation Headgear */}
                <div className="mt-2.5 rounded-[4px] border-2 border-[#111111] bg-[#FAFAFA] p-2.5 flex items-center gap-3 text-left">
                  <div
                    className={`w-10 h-10 shrink-0 rounded-[4px] border border-[#111111] flex items-center justify-center ${rankInfo.boxBg}`}
                  >
                    <RankHeadgearSprite rankId={rankInfo.id} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#111111] truncate">
                        RANK ·{" "}
                        <span style={{ color: rankInfo.accentHex }}>
                          {rankInfo.label}
                        </span>
                      </span>
                      <span
                        aria-label={`${rankInfo.stars} of 5 rank stars`}
                        className="font-mono text-[10px] leading-none tracking-tight shrink-0"
                        style={{ color: rankInfo.accentHex }}
                      >
                        {"★".repeat(rankInfo.stars)}
                        <span className="text-zinc-300">
                          {"★".repeat(5 - rankInfo.stars)}
                        </span>
                      </span>
                    </div>

                    <p className="mt-0.5 text-[11px] font-sans-custom text-zinc-600 leading-tight truncate">
                      {rankInfo.nextThreshold
                        ? `${rankInfo.tagline} · ${rankInfo.remaining} to ${rankInfo.nextLabel}`
                        : rankInfo.tagline}
                    </p>

                    <div className="mt-1.5 h-1.5 w-full rounded-[2px] bg-zinc-200 overflow-hidden">
                      <div
                        className="h-full transition-[width] duration-300"
                        style={{
                          width: `${rankInfo.progressPct}%`,
                          backgroundColor: rankInfo.accentHex,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Action Row */}
                <div className="mt-4 flex flex-wrap sm:flex-nowrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRestart();
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-[4px] px-4 py-2.5 min-h-[42px] bg-[#111111] text-white border-2 border-[#111111] shadow-[0_4px_0_#3F3F46] hover:bg-[#0268BF] hover:border-[#0268BF] hover:shadow-[0_4px_0_#014A8A] active:translate-y-[3px] active:shadow-none font-mono text-[12px] font-bold uppercase tracking-wider transition-[background-color,border-color,box-shadow,transform] duration-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF]"
                  >
                    <svg
                      shapeRendering="crispEdges"
                      viewBox="0 0 12 11"
                      aria-hidden="true"
                      className="w-3.5 h-3.5 shrink-0 fill-current"
                    >
                      {/* Pixel circular replay arrow */}
                      <rect x="3" y="2" width="5" height="1" />
                      <rect x="2" y="3" width="1" height="5" />
                      <rect x="3" y="8" width="5" height="1" />
                      <rect x="8" y="3" width="1" height="2" />
                      <rect x="6" y="4" width="5" height="1" />
                      <rect x="7" y="5" width="3" height="1" />
                      <rect x="8" y="6" width="1" height="1" />
                    </svg>
                    <span>PLAY AGAIN</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyScore}
                    className="inline-flex items-center justify-center rounded-[4px] px-3 py-2.5 min-h-[42px] bg-white text-[#111111] border-2 border-[#111111] shadow-[0_3px_0_#111111] hover:bg-zinc-100 active:translate-y-[2px] active:shadow-none font-mono text-[11.5px] font-bold uppercase tracking-wider transition-[background-color,box-shadow,transform] duration-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF]"
                  >
                    {scoreCopied ? "COPIED!" : "COPY SCORE"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Fixed Editorial Logbook Bar */}
        <div className="mt-3 border-t border-zinc-100 pt-2.5">
          <div className="min-h-[44px] sm:min-h-[26px] flex items-center justify-between gap-3 sm:gap-4">
            {!activeLogbook ? (
              <div className="flex items-center justify-between gap-3 sm:gap-4 w-full px-1.5 -mx-1.5 py-0.5 rounded-[4px]">
                <p className="font-sans-custom text-[13.5px] sm:text-[14px] leading-[1.45] text-[#27272A]">
                  Hi, I&apos;m Bineet{" "}
                  <span className="inline-block origin-[70%_70%] animate-emoji-wave">
                    👋
                  </span>{" "}
                  Welcome to the hidden hangar — there&apos;s plenty to explore.
                </p>
                <span className="font-mono text-[11px] sm:text-[11.5px] font-medium leading-[1.45] text-zinc-400 shrink-0 tabular-nums">
                  00/10
                </span>
              </div>
            ) : (
              <div
                key={activeLogbook.code}
                style={{ animationDuration: "200ms" }}
                className="animate-story-unlock flex items-center justify-between gap-3 sm:gap-4 w-full px-1.5 -mx-1.5 py-0.5 rounded-[4px]"
              >
                <p className="font-sans-custom text-[13.5px] sm:text-[14px] leading-[1.45] text-[#27272A]">
                  {activeLogbook.content}
                </p>
                <span className="font-mono text-[11px] sm:text-[11.5px] font-medium leading-[1.45] text-[#0268BF] shrink-0 tabular-nums">
                  {activeLogbook.code}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
