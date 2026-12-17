"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { BackButton } from "@/components/CaseStudyLayout";
import { PLANE_W, PLANE_H, drawSolidCircle } from "@/lib/pixelSky";

const STORAGE_KEY = "bineet_fly_best";
const VIRTUAL_H = 220;
const MIN_LOGICAL_W = 156;

const GRAVITY = 310;
const FLAP_VELOCITY = -124;
const MAX_FALL_SPEED = 165;
const BASE_SCROLL_SPEED = 56;
const MAX_SPEED_MULTIPLIER = 1.45;
const BASE_GATE_SPACING = 140;
const MAX_GATE_SPACING_BOOST = 22;
const GATE_WIDTH = 24;
const MIN_GAP_HEIGHT = 72;
const GAP_HEIGHT_RATIO = 0.4;
const MAX_GAP_TIGHTEN = 0.2;

const DIFFICULTY_START_SCORE = 10;
const DIFFICULTY_CAP_SCORE = 48;
const STORM_START_SCORE = 50;
const STORM_CAP_SCORE = 98;
const NIGHT_START_SCORE = 100;
const NIGHT_CAP_SCORE = 148;
const AURORA_START_SCORE = 150;
const AURORA_CAP_SCORE = 195;

const STORM_SPEED_BONUS = 0.43; // 1.45x -> 1.88x across Storm Chaser (50-99)
const NIGHT_SPEED_BONUS = 0.28; // 1.88x -> 2.16x across Night Flight (100-149)
const AURORA_SPEED_BONUS = 0.22; // 2.16x -> 2.38x across Aurora Mode (150+)
const STORM_GAP_BONUS = 0.1;
const NIGHT_GAP_BONUS = 0.04;
const AURORA_GAP_BONUS = 0.03;

const PHASE_BANNER_MS = 1800;
const STORM_WARNING_BANNER_MS = 2500;
const GAMEOVER_COOLDOWN_MS = 350;
const SHAKE_DURATION_S = 0.12;
const EXHAUST_LIFE_S = 0.28;
const SHIELD_TRAIL_LIFE_S = 0.34;
const SHIELD_SHATTER_LIFE_S = 0.6;

// Sharpened 28x13 pixel biplane sprite with crisp outline and twin-wing contrast
const CRISP_BIPLANE_MATRIX = [
  "...........OOOOOOOOOO.......",
  "..........OLWLLLLLLRRO......",
  "..........ORWRRRRRRRRO......",
  ".OOO........K......K........",
  ".ORRO.....OKGCKO...K..OOO...",
  ".ORROOOOOORRRRRRRRRLLLLROK..",
  "..ORRRRRRRRRRRRRRRRRRRRRKK..",
  "..ORRRRRRRRRRRRRRRRRRRRRKK..",
  "...OOOOOOOOOOOOOOOOOOOOOK...",
  "...........ORWRRRRRRRO......",
  "............OOOOOOOOO.......",
  "..............K....K........",
  ".............KK...KK........",
];

const CRISP_BIPLANE_COLORS = {
  O: "#781611",
  R: "#E03E2D",
  L: "#F97A62",
  W: "#FFFFFF",
  C: "#7DD3FC",
  G: "#E0F2FE",
  K: "#0F172A",
};

function drawCrispBiplaneSprite(ctx, px, py, propPhase, isStaticProp = false) {
  const ix = Math.round(px);
  const iy = Math.round(py);

  for (let row = 0; row < CRISP_BIPLANE_MATRIX.length; row++) {
    const line = CRISP_BIPLANE_MATRIX[row];
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (ch === ".") continue;
      ctx.fillStyle = CRISP_BIPLANE_COLORS[ch];
      ctx.fillRect(ix + col, iy + row, 1, 1);
    }
  }

  if (isStaticProp) {
    ctx.fillStyle = "#475569";
    ctx.fillRect(ix + 26, iy + 4, 1, 3);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(ix + 26, iy + 7, 1, 1);
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(ix + 26, iy + 8, 1, 2);
    return;
  }

  // 3-frame animated crisp propeller blur
  const blade = propPhase % 3;
  if (blade === 0) {
    ctx.fillStyle = "#E0F2FE";
    ctx.fillRect(ix + 26, iy + 3, 1, 8);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(ix + 26, iy + 5, 1, 4);
    ctx.fillRect(ix + 27, iy + 6, 1, 2);
  } else if (blade === 1) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(ix + 26, iy + 5, 1, 4);
    ctx.fillStyle = "#BAE6FD";
    ctx.fillRect(ix + 26, iy + 4, 1, 1);
    ctx.fillRect(ix + 26, iy + 9, 1, 1);
  } else {
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(ix + 26, iy + 4, 1, 6);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(ix + 26, iy + 6, 1, 2);
    ctx.fillStyle = "#BAE6FD";
    ctx.fillRect(ix + 27, iy + 5, 1, 4);
  }
}

const PIXEL_GLYPHS = {
  A: ["0110", "1001", "1111", "1001", "1001"],
  D: ["1110", "1001", "1001", "1001", "1110"],
  E: ["1111", "1000", "1110", "1000", "1111"],
  H: ["1001", "1001", "1111", "1001", "1001"],
  I: ["111", "010", "010", "010", "111"],
  L: ["1000", "1000", "1000", "1000", "1111"],
  S: ["0111", "1000", "0110", "0001", "1110"],
  V: ["1001", "1001", "1001", "0110", "0110"],
  "!": ["1", "1", "1", "0", "1"],
  " ": ["00", "00", "00", "00", "00"],
};

// 6 Sky Phases including low-contrast distant Himalayan ridge colors
const SKY_PALETTES = [
  // 0: 0–9 Rookie (Clear Day)
  {
    skyTop: [78, 152, 224],
    skyMid: [92, 164, 230],
    skyBot: [128, 186, 238],
    mtnFar: [104, 164, 220],
    mtnNear: [86, 148, 208],
    distBase: [135, 189, 240],
    distTop: [194, 224, 250],
    fgLow: [155, 200, 243],
    fgMid: [201, 226, 250],
    fgHigh: [255, 255, 255],
  },
  // 1: 10–24 Pilot (Crisp Afternoon)
  {
    skyTop: [46, 120, 202],
    skyMid: [69, 148, 222],
    skyBot: [120, 184, 238],
    mtnFar: [92, 152, 212],
    mtnNear: [72, 134, 198],
    distBase: [112, 174, 232],
    distTop: [184, 222, 252],
    fgLow: [140, 192, 242],
    fgMid: [198, 228, 255],
    fgHigh: [255, 255, 255],
  },
  // 2: 25–49 Captain (Golden Sunset)
  {
    skyTop: [74, 53, 108],
    skyMid: [179, 91, 99],
    skyBot: [232, 155, 84],
    mtnFar: [142, 86, 106],
    mtnNear: [106, 62, 88],
    distBase: [126, 79, 108],
    distTop: [201, 122, 115],
    fgLow: [156, 98, 110],
    fgMid: [244, 176, 130],
    fgHigh: [255, 231, 196],
  },
  // 3: 50–99 Storm Chaser (Dark Storm)
  {
    skyTop: [26, 44, 72],
    skyMid: [42, 68, 106],
    skyBot: [56, 86, 126],
    mtnFar: [42, 68, 102],
    mtnNear: [31, 52, 80],
    distBase: [34, 54, 84],
    distTop: [60, 86, 120],
    fgLow: [44, 65, 96],
    fgMid: [82, 108, 146],
    fgHigh: [146, 172, 204],
  },
  // 4: 100–149 Sky Legend (Night Flight)
  {
    skyTop: [7, 14, 31],
    skyMid: [13, 27, 56],
    skyBot: [22, 43, 84],
    mtnFar: [16, 33, 66],
    mtnNear: [11, 24, 50],
    distBase: [16, 30, 62],
    distTop: [34, 56, 98],
    fgLow: [22, 38, 70],
    fgMid: [42, 66, 110],
    fgHigh: [96, 126, 170],
  },
  // 5: 150+ Stratosphere Ace (Aurora Mode)
  {
    skyTop: [4, 8, 20],
    skyMid: [9, 20, 44],
    skyBot: [18, 36, 72],
    mtnFar: [14, 30, 58],
    mtnNear: [10, 22, 44],
    distBase: [14, 34, 60],
    distTop: [30, 66, 98],
    fgLow: [18, 42, 68],
    fgMid: [38, 82, 116],
    fgHigh: [110, 174, 192],
  },
];

function createInitialSkyPalette() {
  return {
    skyTop: [...SKY_PALETTES[0].skyTop],
    skyMid: [...SKY_PALETTES[0].skyMid],
    skyBot: [...SKY_PALETTES[0].skyBot],
    mtnFar: [...SKY_PALETTES[0].mtnFar],
    mtnNear: [...SKY_PALETTES[0].mtnNear],
    distBase: [...SKY_PALETTES[0].distBase],
    distTop: [...SKY_PALETTES[0].distTop],
    fgLow: [...SKY_PALETTES[0].fgLow],
    fgMid: [...SKY_PALETTES[0].fgMid],
    fgHigh: [...SKY_PALETTES[0].fgHigh],
  };
}

function lerpTuple(curr, target, factor) {
  curr[0] += (target[0] - curr[0]) * factor;
  curr[1] += (target[1] - curr[1]) * factor;
  curr[2] += (target[2] - curr[2]) * factor;
}

function lerpPalette(currPal, targetPal, factor) {
  for (const key of Object.keys(currPal)) {
    lerpTuple(currPal[key], targetPal[key], factor);
  }
}

function tupleToRgb(c) {
  return `rgb(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])})`;
}

// Compute smooth target palette, foreshadowing Storm Mode from scores 46-49
function computeTargetSkyPalette(score) {
  if (score >= 46 && score < 50) {
    const t = (score - 45) / 5; // 0.2 at 46 -> 0.8 at 49
    const sunset = SKY_PALETTES[2];
    const storm = SKY_PALETTES[3];
    const blended = {};
    for (const key of Object.keys(sunset)) {
      blended[key] = [
        sunset[key][0] + (storm[key][0] - sunset[key][0]) * t,
        sunset[key][1] + (storm[key][1] - sunset[key][1]) * t,
        sunset[key][2] + (storm[key][2] - sunset[key][2]) * t,
      ];
    }
    return blended;
  }

  if (score >= 150) return SKY_PALETTES[5];
  if (score >= 100) return SKY_PALETTES[4];
  if (score >= 50) return SKY_PALETTES[3];
  if (score >= 25) return SKY_PALETTES[2];
  if (score >= 10) return SKY_PALETTES[1];
  return SKY_PALETTES[0];
}

function drawPhaseCloudCluster(ctx, baseX, cluster, isDistant, offsetY, palette) {
  const { puffs, baseY, minX, maxX } = cluster;

  const drawPass = (ox, oy, color, shrinkLower) => {
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(baseX + minX + ox),
      Math.round(baseY + offsetY - 4 + oy),
      maxX - minX,
      8
    );
    for (const [px, py, r, isLower] of puffs) {
      const rad = shrinkLower && isLower ? Math.max(4, r - 1) : r;
      drawSolidCircle(ctx, baseX + px + ox, py + offsetY + oy, rad, color);
    }
  };

  if (isDistant) {
    drawPass(1, 2, tupleToRgb(palette.distBase), false);
    drawPass(0, 0, tupleToRgb(palette.distTop), false);
    return;
  }

  drawPass(2, 3, tupleToRgb(palette.fgLow), false);
  drawPass(1, 1, tupleToRgb(palette.fgMid), false);
  drawPass(0, 0, tupleToRgb(palette.fgHigh), true);
}

// Personal-only portfolio story logbook (no project mentions)
const LOGBOOK_MILESTONES = [
  {
    minScore: 3,
    code: "01/10",
    content: "🏔️ Born & raised in Dehradun, Uttarakhand — mountain air in my DNA.",
  },
  {
    minScore: 8,
    code: "02/10",
    content: "📊 MBA in Business Analytics grad who chose Design over spreadsheets.",
  },
  {
    minScore: 15,
    code: "03/10",
    content: "🎨 4+ years obsessing over clean grids, type & visual craft.",
  },
  {
    minScore: 25,
    code: "04/10",
    content: "Designing brands people remember and interfaces they actually understand.",
  },
  {
    minScore: 35,
    code: "05/10",
    content: "Love making fun stuff in my free time.",
  },
  {
    minScore: 50,
    code: "06/10",
    content: "🎬 Breaking Bad is peak TV. Studio Ghibli is peak comfort.",
  },
  {
    minScore: 65,
    code: "07/10",
    content: "☕ Powered by coffee runs, crispy dosas & late-night playlists.",
  },
  {
    minScore: 80,
    code: "08/10",
    content: "Music & chasing 15k steps daily.",
  },
  {
    minScore: 100,
    code: "09/10",
    content: "✨ Minimal fits, clean desk, zero clutter — on screen and off.",
  },
  {
    minScore: 125,
    code: "10/10",
    content: (
      <>
        🏆 Cool, you are now a Certified sky ace. Come say hi at{" "}
        <a
          href="mailto:hello@bineet.in"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="text-[#0268BF] underline underline-offset-2 hover:text-[#014A8A]"
        >
          hello@bineet.in
        </a>
        !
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
    id: "stratosphere",
    label: "STRATOSPHERE ACE",
    phase: "Aurora Mode",
    minScore: 150,
    stars: 6,
    accentHex: "#059669",
    boxBg: "bg-[#ECFDF5]",
    tagline: "Aurora Mode · Beat Bineet's 149 record",
    nextLabel: null,
    nextThreshold: null,
  },
  {
    id: "legend",
    label: "SKY LEGEND",
    phase: "Night Flight",
    minScore: 100,
    stars: 5,
    accentHex: "#D97706",
    boxBg: "bg-[#FFFBEB]",
    tagline: "Night Flight · Tempest 100+ navigator",
    nextLabel: "Stratosphere Ace",
    nextThreshold: 150,
  },
  {
    id: "storm",
    label: "STORM CHASER",
    phase: "Dark Storm",
    minScore: 50,
    stars: 4,
    accentHex: "#E03E2D",
    boxBg: "bg-[#FEF2F2]",
    tagline: "Dark Storm flyer · Facing dense squalls",
    nextLabel: "Sky Legend",
    nextThreshold: 100,
  },
  {
    id: "captain",
    label: "CAPTAIN",
    phase: "Golden Sunset",
    minScore: 25,
    stars: 3,
    accentHex: "#C2410C",
    boxBg: "bg-[#FFF7ED]",
    tagline: "Golden Sunset · Leading the squadron",
    nextLabel: "Storm Chaser",
    nextThreshold: 50,
  },
  {
    id: "pilot",
    label: "PILOT",
    phase: "Crisp Afternoon",
    minScore: 10,
    stars: 2,
    accentHex: "#0268BF",
    boxBg: "bg-[#F0F7FF]",
    tagline: "Crisp Afternoon · Steady wings",
    nextLabel: "Captain",
    nextThreshold: 25,
  },
  {
    id: "rookie",
    label: "ROOKIE",
    phase: "Clear Day",
    minScore: 0,
    stars: 1,
    accentHex: "#52525B",
    boxBg: "bg-[#F4F4F5]",
    tagline: "Clear Day · Skies ahead",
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

function getPhaseAnnouncement(score) {
  if (score === 150) {
    return {
      id: "aurora-150",
      badge: "✨",
      title: "STRATOSPHERE ACE · AURORA MODE",
      subtitle: "You beat Bineet’s 149 record — aurora ribbons unlocked",
      accent: "#059669",
      duration: PHASE_BANNER_MS,
      isWarning: false,
    };
  }
  if (score === 100) {
    return {
      id: "night-100",
      badge: "🌙",
      title: "SKY LEGEND · NIGHT FLIGHT",
      subtitle: "Follow pillar beacons past wisps & wind squalls",
      accent: "#D97706",
      duration: PHASE_BANNER_MS,
      isWarning: false,
    };
  }
  if (score === 75) {
    return {
      id: "heavy-75",
      badge: "⚡",
      title: "HEAVY SQUALL",
      subtitle: "Rain & winds intensifying toward 100",
      accent: "#E03E2D",
      duration: PHASE_BANNER_MS,
      isWarning: false,
    };
  }
  if (score === 50) {
    return {
      id: "storm-50",
      badge: "⚡",
      title: "RANK UP · STORM CHASER",
      subtitle: "Full Storm Mode active — rain & moving columns",
      accent: "#E03E2D",
      duration: PHASE_BANNER_MS,
      isWarning: false,
    };
  }
  if (score === 46) {
    return {
      id: "storm-ahead-46",
      badge: "⚡",
      title: "STORM AHEAD · BRACE FOR TURBULENCE",
      subtitle: "Skies darkening — Storm Mode hits at 50",
      accent: "#B45309",
      duration: STORM_WARNING_BANNER_MS,
      isWarning: true,
    };
  }
  if (score === 25) {
    return {
      id: "captain-25",
      badge: "🌅",
      title: "RANK UP · CAPTAIN",
      subtitle: "Golden Sunset · Speed rising",
      accent: "#C2410C",
      duration: PHASE_BANNER_MS,
      isWarning: false,
    };
  }
  if (score === 10) {
    return {
      id: "pilot-10",
      badge: "★",
      title: "RANK UP · PILOT",
      subtitle: "Crisp Afternoon · Steady wings",
      accent: "#0268BF",
      duration: PHASE_BANNER_MS,
      isWarning: false,
    };
  }
  return null;
}

function RankHeadgearSprite({ rankId, className = null }) {
  if (rankId === "stratosphere") {
    return (
      <svg
        shapeRendering="crispEdges"
        viewBox="0 0 18 14"
        aria-hidden="true"
        className={className || "w-8 h-7"}
      >
        <rect x="0" y="3" width="3" height="1" fill="#18181B" />
        <rect x="0" y="4" width="3" height="2" fill="#34D399" />
        <rect x="1" y="6" width="2" height="2" fill="#A78BFA" />
        <rect x="15" y="3" width="3" height="1" fill="#18181B" />
        <rect x="15" y="4" width="3" height="2" fill="#34D399" />
        <rect x="15" y="6" width="2" height="2" fill="#A78BFA" />
        <rect x="6" y="0" width="6" height="1" fill="#18181B" />
        <rect x="4" y="1" width="2" height="1" fill="#18181B" />
        <rect x="12" y="1" width="2" height="1" fill="#18181B" />
        <rect x="3" y="2" width="1" height="8" fill="#18181B" />
        <rect x="14" y="2" width="1" height="8" fill="#18181B" />
        <rect x="6" y="1" width="6" height="2" fill="#1E293B" />
        <rect x="4" y="2" width="10" height="7" fill="#0F172A" />
        <rect x="8" y="1" width="2" height="2" fill="#34D399" />
        <rect x="6" y="2" width="2" height="1" fill="#A78BFA" />
        <rect x="10" y="2" width="2" height="1" fill="#A78BFA" />
        <rect x="4" y="5" width="10" height="3" fill="#020617" />
        <rect x="5" y="5" width="4" height="1" fill="#34D399" />
        <rect x="9" y="5" width="4" height="1" fill="#A78BFA" />
        <rect x="6" y="6" width="3" height="1" fill="#A7F3D0" />
        <rect x="5" y="8" width="8" height="4" fill="#1E293B" />
        <rect x="6" y="9" width="6" height="2" fill="#334155" />
        <rect x="8" y="11" width="2" height="2" fill="#10B981" />
      </svg>
    );
  }

  if (rankId === "legend") {
    return (
      <svg
        shapeRendering="crispEdges"
        viewBox="0 0 18 14"
        aria-hidden="true"
        className={className || "w-8 h-7"}
      >
        <rect x="0" y="3" width="3" height="1" fill="#18181B" />
        <rect x="0" y="4" width="3" height="2" fill="#FFFFFF" />
        <rect x="1" y="6" width="2" height="2" fill="#FDE047" />
        <rect x="2" y="8" width="1" height="1" fill="#B45309" />
        <rect x="15" y="3" width="3" height="1" fill="#18181B" />
        <rect x="15" y="4" width="3" height="2" fill="#FFFFFF" />
        <rect x="15" y="6" width="2" height="2" fill="#FDE047" />
        <rect x="15" y="8" width="1" height="1" fill="#B45309" />
        <rect x="6" y="0" width="6" height="1" fill="#18181B" />
        <rect x="4" y="1" width="2" height="1" fill="#18181B" />
        <rect x="12" y="1" width="2" height="1" fill="#18181B" />
        <rect x="3" y="2" width="1" height="8" fill="#18181B" />
        <rect x="14" y="2" width="1" height="8" fill="#18181B" />
        <rect x="6" y="1" width="6" height="3" fill="#FDE047" />
        <rect x="4" y="2" width="10" height="7" fill="#F59E0B" />
        <rect x="6" y="1" width="4" height="2" fill="#FEF08A" />
        <rect x="8" y="2" width="2" height="2" fill="#E03E2D" />
        <rect x="4" y="5" width="10" height="3" fill="#18181B" />
        <rect x="5" y="5" width="3" height="1" fill="#38BDF8" />
        <rect x="6" y="6" width="2" height="1" fill="#BAE6FD" />
        <rect x="10" y="6" width="2" height="1" fill="#0284C7" />
        <rect x="5" y="8" width="8" height="4" fill="#92400E" />
        <rect x="6" y="9" width="6" height="2" fill="#27272A" />
        <rect x="8" y="11" width="2" height="2" fill="#18181B" />
      </svg>
    );
  }

  if (rankId === "storm") {
    return (
      <svg
        shapeRendering="crispEdges"
        viewBox="0 0 16 14"
        aria-hidden="true"
        className={className || "w-7 h-7"}
      >
        <rect x="5" y="0" width="6" height="1" fill="#18181B" />
        <rect x="3" y="1" width="2" height="1" fill="#18181B" />
        <rect x="11" y="1" width="2" height="1" fill="#18181B" />
        <rect x="2" y="2" width="1" height="8" fill="#18181B" />
        <rect x="13" y="2" width="1" height="8" fill="#18181B" />
        <rect x="5" y="1" width="6" height="3" fill="#FFFFFF" />
        <rect x="3" y="2" width="10" height="7" fill="#F4F4F5" />
        <rect x="11" y="3" width="2" height="5" fill="#D4D4D8" />
        <rect x="7" y="1" width="2" height="3" fill="#E03E2D" />
        <rect x="7" y="1" width="1" height="2" fill="#F47158" />
        <rect x="3" y="4" width="10" height="4" fill="#18181B" />
        <rect x="4" y="4" width="8" height="3" fill="#09090B" />
        <rect x="4" y="5" width="3" height="1" fill="#38BDF8" />
        <rect x="5" y="4" width="2" height="1" fill="#BAE6FD" />
        <rect x="9" y="5" width="2" height="1" fill="#0284C7" />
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
        <rect x="3" y="1" width="10" height="1" fill="#18181B" />
        <rect x="1" y="2" width="2" height="1" fill="#18181B" />
        <rect x="13" y="2" width="2" height="1" fill="#18181B" />
        <rect x="0" y="3" width="1" height="3" fill="#18181B" />
        <rect x="15" y="3" width="1" height="3" fill="#18181B" />
        <rect x="1" y="6" width="2" height="1" fill="#18181B" />
        <rect x="13" y="6" width="2" height="1" fill="#18181B" />
        <rect x="3" y="2" width="10" height="2" fill="#FFFFFF" />
        <rect x="1" y="3" width="2" height="3" fill="#F1F5F9" />
        <rect x="13" y="3" width="2" height="3" fill="#E2E8F0" />
        <rect x="3" y="4" width="10" height="3" fill="#1E3A8A" />
        <rect x="5" y="3" width="6" height="1" fill="#F59E0B" />
        <rect x="6" y="4" width="4" height="2" fill="#FDE047" />
        <rect x="7" y="4" width="2" height="1" fill="#FFFFFF" />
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
        <rect x="5" y="1" width="6" height="1" fill="#18181B" />
        <rect x="3" y="2" width="2" height="1" fill="#18181B" />
        <rect x="11" y="2" width="2" height="1" fill="#18181B" />
        <rect x="2" y="3" width="1" height="8" fill="#18181B" />
        <rect x="13" y="3" width="1" height="8" fill="#18181B" />
        <rect x="3" y="11" width="2" height="1" fill="#18181B" />
        <rect x="11" y="11" width="2" height="1" fill="#18181B" />
        <rect x="5" y="2" width="6" height="8" fill="#9A4D18" />
        <rect x="3" y="3" width="10" height="7" fill="#9A4D18" />
        <rect x="5" y="2" width="4" height="2" fill="#C26A27" />
        <rect x="3" y="9" width="2" height="2" fill="#7C3A10" />
        <rect x="11" y="9" width="2" height="2" fill="#7C3A10" />
        <rect x="5" y="10" width="6" height="2" fill="#52525B" />
        <rect x="4" y="11" width="8" height="1" fill="#27272A" />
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

  return (
    <svg
      shapeRendering="crispEdges"
      viewBox="0 0 16 14"
      aria-hidden="true"
      className={className || "w-7 h-7"}
    >
      <rect x="4" y="1" width="8" height="1" fill="#F59E0B" />
      <rect x="5" y="1" width="2" height="1" fill="#FDE047" />
      <rect x="9" y="1" width="2" height="1" fill="#FDE047" />
      <rect x="7" y="1" width="2" height="2" fill="#18181B" />
      <rect x="5" y="3" width="6" height="1" fill="#18181B" />
      <rect x="3" y="4" width="2" height="1" fill="#18181B" />
      <rect x="11" y="4" width="2" height="1" fill="#18181B" />
      <rect x="2" y="5" width="1" height="4" fill="#18181B" />
      <rect x="13" y="5" width="1" height="4" fill="#18181B" />
      <rect x="5" y="4" width="6" height="5" fill="#0268BF" />
      <rect x="3" y="5" width="2" height="4" fill="#0268BF" />
      <rect x="11" y="5" width="2" height="4" fill="#0268BF" />
      <rect x="7" y="4" width="2" height="5" fill="#FFFFFF" />
      <rect x="3" y="7" width="2" height="2" fill="#014A8A" />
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

function getNightProgress(score) {
  if (score < NIGHT_START_SCORE) return 0;
  return Math.min(
    1,
    (score - NIGHT_START_SCORE) / (NIGHT_CAP_SCORE - NIGHT_START_SCORE)
  );
}

function getAuroraProgress(score) {
  if (score < AURORA_START_SCORE) return 0;
  return Math.min(
    1,
    (score - AURORA_START_SCORE) / (AURORA_CAP_SCORE - AURORA_START_SCORE)
  );
}

function createRainPool(count = 72) {
  return Array.from({ length: count }, (_, i) => ({
    nx: ((i * 73) % 500) / 500,
    ny: ((i * 37) % 240) / 240,
    speed: 135 + (i % 4) * 24,
  }));
}

function createStarField(count = 44) {
  return Array.from({ length: count }, (_, i) => ({
    nx: ((i * 97 + 19) % 499) / 499,
    ny: 0.05 + (((i * 61 + 11) % 397) / 397) * 0.58,
    phase: i * 0.83,
    bright: i % 4 === 0,
  }));
}

function createParallaxBirds(count = 3) {
  return Array.from({ length: count }, (_, i) => ({
    x: 90 + i * 115,
    y: 36 + i * 18,
    speed: 14 + i * 3,
    phase: i * 1.4,
  }));
}

function measurePixelLineWidth(text) {
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    const glyph = PIXEL_GLYPHS[text[i]];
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
    const glyph = PIXEL_GLYPHS[ch];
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

// Bobbing pixel energy orb/star pickup with pulsing sparkle pixels
function drawShieldOrb(ctx, orb, t) {
  if (!orb) return;
  const x = Math.round(orb.x);
  const y = Math.round(orb.y + Math.sin(t * 4.5 + orb.phase) * 2.5);
  const pulse = Math.floor(t * 8) % 2 === 0;

  // Orbiting pulsing sparkle pixels
  const sparkStep = Math.floor(t * 10) % 4;
  ctx.fillStyle = "#FDE047";
  if (sparkStep === 0 || sparkStep === 2) {
    ctx.fillRect(x - 3, y - 2, 1, 1);
    ctx.fillRect(x + 9, y + 8, 1, 1);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x + 3, y - 4, 1, 1);
    ctx.fillRect(x + 3, y + 10, 1, 1);
  } else {
    ctx.fillRect(x + 9, y - 2, 1, 1);
    ctx.fillRect(x - 3, y + 8, 1, 1);
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(x - 4, y + 3, 1, 1);
    ctx.fillRect(x + 10, y + 3, 1, 1);
  }

  // Crisp outer pixel contrast frame
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(x - 1, y + 1, 9, 5);
  ctx.fillRect(x + 1, y - 1, 5, 9);

  // Cyan/gold energy core
  ctx.fillStyle = pulse ? "#38BDF8" : "#0284C7";
  ctx.fillRect(x, y + 1, 7, 5);
  ctx.fillRect(x + 1, y, 5, 7);

  ctx.fillStyle = pulse ? "#FFFFFF" : "#FDE047";
  ctx.fillRect(x + 2, y + 2, 3, 3);
  ctx.fillStyle = "#BAE6FD";
  ctx.fillRect(x + 1, y + 1, 1, 1);
}

// Rotating/shimmering cyan & gold pixel energy barrier around the biplane
function drawActiveShieldRing(ctx, cx, cy, t) {
  const shimmer = Math.floor(t * 9) % 3;
  const ix = Math.round(cx);
  const iy = Math.round(cy);

  const ringPts = [
    [-9, -10, 18, 1],
    [-9, 9, 18, 1],
    [-13, -9, 4, 1],
    [9, -9, 4, 1],
    [-13, 8, 4, 1],
    [9, 8, 4, 1],
    [-16, -7, 3, 1],
    [13, -7, 3, 1],
    [-16, 6, 3, 1],
    [13, 6, 3, 1],
    [-18, -5, 1, 10],
    [17, -5, 1, 10],
  ];

  // Subtle dark-blue outer pixel halo for clear visibility over sunlit & snow-bright clouds
  ctx.fillStyle = "rgba(2, 132, 199, 0.72)";
  for (const [dx, dy, w, h] of ringPts) {
    ctx.fillRect(ix + dx, iy + dy + (dy < 0 ? -1 : dy > 5 ? 1 : 0), w, h);
  }

  // Shimmering cyan/sky pixel energy ring
  ctx.fillStyle = shimmer === 0 ? "#38BDF8" : shimmer === 1 ? "#7DD3FC" : "#BAE6FD";
  for (const [dx, dy, w, h] of ringPts) {
    ctx.fillRect(ix + dx, iy + dy, w, h);
  }

  // 4 rotating cyan/gold/white orbital sparks smoothly circling the barrier perimeter
  for (let i = 0; i < 4; i++) {
    const angle = t * 4.4 + (i * Math.PI) / 2;
    const sx = ix + Math.round(Math.cos(angle) * 18);
    const sy = iy + Math.round(Math.sin(angle) * 10);
    ctx.fillStyle = i % 2 === 0 ? "#FDE047" : "#FFFFFF";
    ctx.fillRect(sx, sy, 2, 1);
    ctx.fillRect(sx, sy - 1, 1, 1);
  }
}

function drawStormBolt(ctx, bolt, logicalW, t) {
  const x = Math.round(bolt.x);
  const y = Math.round(bolt.y);

  if (x > logicalW - 4 && x < logicalW + 58) {
    if (Math.floor(t * 14) % 2 === 0) {
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(Math.round(logicalW) - 4, y + 1, 3, 3);
      ctx.fillStyle = "#E03E2D";
      ctx.fillRect(Math.round(logicalW) - 3, y + 2, 1, 1);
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

function drawCloudPillar(ctx, gate, logicalH, t, nightMode, auroraMode) {
  const x = Math.round(gate.x);
  const w = GATE_WIDTH;
  const halfGap = Math.round(gate.gapH / 2);
  const topBottom = Math.round(gate.gapY - halfGap);
  const bottomTop = Math.round(gate.gapY + halfGap);
  const puffRadius = 7;
  const ilh = Math.round(logicalH);

  const bodyCol = nightMode ? "#1E293B" : "#27272A";
  const edgeCol = nightMode ? "#0F172A" : "#18181B";
  const rimCol = auroraMode ? "#34D399" : nightMode ? "#38BDF8" : "#3F3F46";

  if (topBottom > 0) {
    ctx.fillStyle = bodyCol;
    ctx.fillRect(x + 1, 0, w - 2, Math.max(0, topBottom - 4));
    ctx.fillStyle = edgeCol;
    ctx.fillRect(x, 0, 1, Math.max(0, topBottom - 6));
    ctx.fillStyle = nightMode ? "#334155" : "#3F3F46";
    ctx.fillRect(x + 2, 0, 3, Math.max(0, topBottom - 8));

    if (nightMode) {
      ctx.fillStyle = rimCol;
      ctx.fillRect(x + 1, 0, 1, Math.max(0, topBottom - 6));
    }

    const capY = topBottom - puffRadius + 1;
    drawSolidCircle(ctx, x + 5, capY - 1, 5, edgeCol);
    drawSolidCircle(ctx, x + 12, capY, 7, bodyCol);
    drawSolidCircle(ctx, x + 19, capY - 1, 5, bodyCol);
    drawSolidCircle(ctx, x + 11, capY - 2, 5, nightMode ? "#334155" : "#3F3F46");

    if (nightMode) {
      const beaconOn = Math.floor(t * 4 + gate.id) % 3 !== 0;
      const by = Math.max(4, topBottom - 5);
      ctx.fillStyle = beaconOn ? "#F59E0B" : "#92400E";
      ctx.fillRect(x + 10, by, 4, 2);
      if (beaconOn) {
        ctx.fillStyle = "#FEF08A";
        ctx.fillRect(x + 11, by, 2, 1);
      }
    } else if (gate.sparkSide === 0 || topBottom > 36) {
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

  if (bottomTop < ilh) {
    const h = ilh - bottomTop;
    ctx.fillStyle = bodyCol;
    ctx.fillRect(x + 1, bottomTop + 4, w - 2, Math.max(0, h - 4));
    ctx.fillStyle = edgeCol;
    ctx.fillRect(x, bottomTop + 6, 1, Math.max(0, h - 6));
    ctx.fillStyle = nightMode ? "#334155" : "#3F3F46";
    ctx.fillRect(x + 2, bottomTop + 8, 3, Math.max(0, h - 8));

    if (nightMode) {
      ctx.fillStyle = rimCol;
      ctx.fillRect(x + 1, bottomTop + 6, 1, Math.max(0, h - 6));
    }

    const capY = bottomTop + puffRadius - 1;
    drawSolidCircle(ctx, x + 5, capY + 1, 5, edgeCol);
    drawSolidCircle(ctx, x + 12, capY, 7, bodyCol);
    drawSolidCircle(ctx, x + 19, capY + 1, 5, bodyCol);
    drawSolidCircle(ctx, x + 11, capY + 2, 5, nightMode ? "#334155" : "#3F3F46");

    if (nightMode) {
      const beaconOn = Math.floor(t * 4 + gate.id + 1) % 3 !== 0;
      const by = Math.min(ilh - 6, bottomTop + 3);
      ctx.fillStyle = beaconOn ? (auroraMode ? "#34D399" : "#38BDF8") : "#0C4A6E";
      ctx.fillRect(x + 10, by, 4, 2);
      if (beaconOn) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(x + 11, by, 2, 1);
      }
    } else if ((gate.sparkSide === 1 || gate.oscAmp > 0) && h > 32) {
      const sy = Math.min(ilh - 12, bottomTop + 11);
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

export default function SkyGame() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const [gameState, setGameState] = useState("idle"); // "idle" | "playing" | "gameover"
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [scoreCopied, setScoreCopied] = useState(false);
  const [hasShield, setHasShield] = useState(false);
  const [gustState, setGustState] = useState("none");
  const [phaseBanner, setPhaseBanner] = useState(null);

  const bestRef = useRef(0);
  const gameOverAtRef = useRef(0);
  const copyTimerRef = useRef(null);
  const bannerTimerRef = useRef(null);

  const engineRef = useRef({
    state: "idle",
    logicalW: 320,
    logicalH: VIRTUAL_H,
    pixelScale: 2,
    physScale: 1,
    planeX: 56,
    planeY: 98,
    planeVy: 0,
    planeTilt: 0,
    score: 0,
    previousBest: 0,
    celebratedThisRun: false,
    stormBlend: 0,
    nightBlend: 0,
    auroraBlend: 0,
    skyPalette: createInitialSkyPalette(),
    lightningFlash: 0,
    lightningBolt: null,
    nextFlashIn: 3.2,
    hasShield: false,
    invulnTimer: 0,
    nextShieldAtScore: 12,
    shieldOrb: null,
    shieldTrails: [],
    shieldShards: [],
    shieldShockwave: 0,
    shieldShockPos: { x: 0, y: 0 },
    bolts: [],
    popups: [],
    rain: createRainPool(72),
    stars: createStarField(44),
    birds: createParallaxBirds(3),
    windPhase: "calm",
    windTimer: 0,
    windDir: -1,
    shakeTimer: 0,
    nextGateId: 1,
    lastGapY: 110,
    gates: [],
    exhaust: [],
    smoke: [],
    confetti: [],
    time: 0,
    tick: 0,
  });

  const showPhaseBanner = useCallback((bannerSpec) => {
    if (!bannerSpec) return;
    setPhaseBanner(bannerSpec);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => {
      setPhaseBanner(null);
    }, bannerSpec.duration || PHASE_BANNER_MS);
  }, []);

  useEffect(() => {
    const syncTimer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? parseInt(raw, 10) : 0;
        if (!Number.isNaN(parsed) && parsed > 0) {
          bestRef.current = parsed;
          setBestScore(parsed);
        }
      } catch {
        // Ignore storage restrictions
      }
    }, 0);

    return () => {
      window.clearTimeout(syncTimer);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    };
  }, []);

  const spawnExhaustBurst = useCallback((g) => {
    const tailX = g.planeX + 2;
    const tailY = g.planeY + 6;
    for (let i = 0; i < 4; i++) {
      g.exhaust.push({
        x: tailX - i * 1.4,
        y: tailY + ((i % 3) - 1) * 1.1,
        vx: -34 - Math.random() * 14,
        vy: (Math.random() - 0.5) * 10,
        size: i === 0 ? 2 : 1,
        life: EXHAUST_LIFE_S,
        maxLife: EXHAUST_LIFE_S,
      });
    }
  }, []);

  const spawnBurst = useCallback((g, palette, count = 18) => {
    const cx = g.planeX + Math.round(PLANE_W * 0.55);
    const cy = Math.max(24, Math.min(g.planeY + Math.round(PLANE_H * 0.5), g.logicalH * 0.55));
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.95 + (Math.PI * 1.9 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 30 + Math.random() * 34;
      g.confetti.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 22,
        size: i % 3 === 0 ? 3 : 2,
        color: palette[i % palette.length],
        life: 1.05,
        maxLife: 1.05,
      });
    }
  }, []);

  const spawnConfettiBurst = useCallback(
    (g, scoreVal = 0) => {
      const palette =
        scoreVal >= 150
          ? ["#34D399", "#A78BFA", "#FFFFFF", "#FDE047"]
          : scoreVal >= 100
            ? ["#F59E0B", "#FEF08A", "#38BDF8", "#FFFFFF"]
            : ["#0268BF", "#FFFFFF", "#EF4444", "#F59E0B"];
      spawnBurst(g, palette, 20);
    },
    [spawnBurst]
  );

  const spawnShieldPickupBurst = useCallback(
    (g) => spawnBurst(g, ["#38BDF8", "#FDE047", "#FFFFFF", "#0284C7"], 16),
    [spawnBurst]
  );

  const spawnShieldShatter = useCallback((g) => {
    const cx = g.planeX + Math.round(PLANE_W / 2);
    const cy = g.planeY + Math.round(PLANE_H / 2);
    g.shieldShockPos = { x: cx, y: cy };
    g.shieldShockwave = 1.0;

    const palette = ["#FFFFFF", "#38BDF8", "#FDE047", "#0284C7"];
    const shardCount = 18;
    for (let i = 0; i < shardCount; i++) {
      const angle = (Math.PI * 2 * i) / shardCount + (Math.random() - 0.5) * 0.25;
      const ringRadiusX = Math.cos(angle) * 16;
      const ringRadiusY = Math.sin(angle) * 9;
      const speed = 44 + Math.random() * 40;
      g.shieldShards.push({
        x: cx + ringRadiusX,
        y: cy + ringRadiusY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 12,
        w: i % 2 === 0 ? 3 : 2,
        h: i % 2 === 0 ? 1 : 2,
        color: palette[i % palette.length],
        life: SHIELD_SHATTER_LIFE_S,
        maxLife: SHIELD_SHATTER_LIFE_S,
      });
    }
  }, []);

  const resetRunModifiers = useCallback((g) => {
    g.previousBest = bestRef.current;
    g.celebratedThisRun = false;
    g.stormBlend = 0;
    g.nightBlend = 0;
    g.auroraBlend = 0;
    g.skyPalette = createInitialSkyPalette();
    g.lightningFlash = 0;
    g.lightningBolt = null;
    g.nextFlashIn = 3.2;
    g.hasShield = false;
    g.invulnTimer = 0;
    g.nextShieldAtScore = 12;
    g.shieldOrb = null;
    g.shieldTrails = [];
    g.shieldShards = [];
    g.shieldShockwave = 0;
    g.bolts = [];
    g.popups = [];
    g.windPhase = "calm";
    g.windTimer = 0;
    g.windDir = -1;
    g.shakeTimer = 0;
    setHasShield(false);
    setGustState("none");
    setPhaseBanner(null);
    if (bannerTimerRef.current) {
      clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
  }, []);

  const resetWorld = useCallback(
    (nextState = "idle") => {
      const g = engineRef.current;
      g.state = nextState;
      g.planeX = Math.min(92, Math.max(22, Math.round(g.logicalW * 0.18)));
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
    setPhaseBanner(null);

    if (g.score > bestRef.current) {
      bestRef.current = g.score;
      setBestScore(g.score);
      setIsNewBest(true);
      try {
        window.localStorage.setItem(STORAGE_KEY, String(g.score));
      } catch {
        // Ignore storage restrictions
      }
    }
  }, []);

  const flapOrStart = useCallback(() => {
    const g = engineRef.current;

    if (g.state === "idle") {
      g.state = "playing";
      g.planeVy = FLAP_VELOCITY * g.physScale;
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
      g.planeVy = FLAP_VELOCITY * g.physScale;
      spawnExhaustBurst(g);
    }
  }, [resetRunModifiers, spawnExhaustBurst]);

  const handleRestart = useCallback(() => {
    resetWorld("playing");
    const g = engineRef.current;
    g.planeVy = FLAP_VELOCITY * g.physScale;
    g.planeTilt = -0.24;
    spawnExhaustBurst(g);
  }, [resetWorld, spawnExhaustBurst]);

  const handleCopyScore = useCallback(
    (e) => {
      e.stopPropagation();
      const rankInfo = getPilotRankInfo(score);
      const text = `Scored ${score} (${rankInfo.label} · ${rankInfo.phase}) in the hangar — bineet.in/fly`;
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

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    let rafId = null;
    let lastTime = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
      const physW = Math.max(MIN_LOGICAL_W, Math.round(rect.width * dpr));
      const physH = Math.max(190, Math.round(rect.height * dpr));

      let pixelScale = Math.max(
        1,
        Math.round(Math.min(physH / VIRTUAL_H, physW / MIN_LOGICAL_W))
      );
      while (
        pixelScale > 1 &&
        (physW / pixelScale < MIN_LOGICAL_W || physH / pixelScale < 185)
      ) {
        pixelScale -= 1;
      }

      const logicalW = physW / pixelScale;
      const logicalH = physH / pixelScale;

      const g = engineRef.current;
      g.pixelScale = pixelScale;
      g.logicalW = logicalW;
      g.logicalH = logicalH;
      g.physScale = Math.sqrt(logicalH / VIRTUAL_H);
      g.planeX = Math.min(92, Math.max(22, Math.round(logicalW * 0.18)));

      if (canvas.width !== physW || canvas.height !== physH) {
        canvas.width = physW;
        canvas.height = physH;
      }
      ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, 0);
      ctx.imageSmoothingEnabled = false;

      if (g.state === "idle") {
        g.planeY = Math.round(logicalH * 0.45);
        g.lastGapY = Math.round(logicalH * 0.5);
      } else {
        g.planeY = Math.min(g.planeY, logicalH - PLANE_H - 4);
      }
    };

    const spawnGate = (g, spawnX, gateSpacing) => {
      const diff = getDifficultyProgress(g.score);
      const stormDiff = getStormProgress(g.score + 1);
      const nightDiff = getNightProgress(g.score + 1);
      const auroraDiff = getAuroraProgress(g.score + 1);
      const isStormGate = g.score >= 50;
      const isNightGate = g.score >= 100;
      const isAuroraGate = g.score >= 150;

      const baseGapH = Math.max(
        MIN_GAP_HEIGHT,
        Math.min(108, Math.round(g.logicalH * GAP_HEIGHT_RATIO))
      );
      const gapTighten =
        MAX_GAP_TIGHTEN +
        STORM_GAP_BONUS * stormDiff +
        NIGHT_GAP_BONUS * nightDiff +
        AURORA_GAP_BONUS * auroraDiff;
      const gapH = Math.max(52, Math.round(baseGapH * (1 - gapTighten * diff)));

      const oscAmp = isStormGate
        ? Math.round(5 + 7 * stormDiff + 3 * nightDiff + 2 * auroraDiff)
        : 0;
      const oscSpeed = isStormGate
        ? 1.25 + 0.8 * stormDiff + 0.55 * nightDiff + 0.35 * auroraDiff
        : 0;

      const hudTopPad = 24;
      const hudBotPad = 32;
      const minGapY = Math.round(gapH / 2) + hudTopPad + oscAmp;
      const maxGapY = Math.max(
        minGapY + 1,
        Math.round(g.logicalH) - Math.round(gapH / 2) - hudBotPad - oscAmp
      );

      const maxDelta = Math.min(
        isAuroraGate ? 56 : isNightGate ? 52 : isStormGate ? 48 : 42,
        Math.max(30, Math.round(g.logicalH * (isNightGate ? 0.24 : isStormGate ? 0.22 : 0.19)))
      );
      const low = Math.max(minGapY, g.lastGapY - maxDelta);
      const high = Math.min(maxGapY, g.lastGapY + maxDelta);
      const baseGapY = Math.round(low + Math.random() * (high - low));
      g.lastGapY = baseGapY;

      const gateId = g.nextGateId++;
      g.gates.push({
        id: gateId,
        x: Math.round(spawnX),
        gapY: baseGapY,
        baseGapY,
        gapH,
        oscAmp,
        oscSpeed,
        oscPhase: gateId * (isNightGate ? 1.85 : 1.15),
        passed: false,
        sparkSide: gateId % 2,
      });

      if (!g.hasShield && !g.shieldOrb && g.score >= g.nextShieldAtScore) {
        const offsetSign = gateId % 2 === 0 ? -1 : 1;
        g.shieldOrb = {
          x: Math.round(spawnX) + Math.round(GATE_WIDTH / 2) - 3,
          y: baseGapY + offsetSign * Math.min(12, Math.round(gapH * 0.2)),
          phase: gateId * 0.7,
        };
        g.nextShieldAtScore = g.score + 16;
      }

      const boltCadence = g.score >= 120 ? 2 : 3;
      if (isNightGate && g.gates.length > 1 && gateId % boltCadence === 0) {
        const safeMin = 32;
        const safeMax = Math.max(safeMin + 10, Math.round(g.logicalH) - 42);
        const boltY = Math.round(safeMin + Math.random() * (safeMax - safeMin));
        g.bolts.push({
          x: Math.round(spawnX) - Math.round(gateSpacing * 0.5),
          baseY: boltY,
          y: boltY,
          amp: isAuroraGate ? 9 : 7,
          speed: 2.3 + nightDiff * 0.7 + auroraDiff * 0.5,
          phase: gateId * 1.4,
        });
      }
    };

    const consumeShieldRecovery = (g, nudgeVy = -45) => {
      g.hasShield = false;
      g.shieldTrails = [];
      g.invulnTimer = 1.15;
      g.shakeTimer = SHAKE_DURATION_S;
      g.planeVy = nudgeVy * g.physScale;
      spawnShieldShatter(g);
      g.popups.push({
        text: "SHIELD SAVED!",
        x: g.planeX + Math.round(PLANE_W / 2),
        y: Math.max(28, g.planeY - 9),
        color: "#38BDF8",
        life: 1.05,
        maxLife: 1.05,
      });
      setHasShield(false);
      showPhaseBanner({
        id: `shield-saved-${g.tick}`,
        badge: "🛡️",
        title: "SHIELD SAVED YOU",
        subtitle: "Close call — invulnerability active briefly",
        accent: "#0284C7",
        duration: PHASE_BANNER_MS,
        isWarning: false,
      });
    };

    const updatePhysics = (dt) => {
      const g = engineRef.current;
      g.time += dt;
      g.tick += 1;

      if (g.shakeTimer > 0) g.shakeTimer = Math.max(0, g.shakeTimer - dt);
      if (g.invulnTimer > 0) g.invulnTimer = Math.max(0, g.invulnTimer - dt);
      if (g.shieldShockwave > 0) {
        g.shieldShockwave = Math.max(0, g.shieldShockwave - dt * 3.6);
      }

      // Smoothly transition atmospheric sky, mountain ridges, and cloud tints (incl. 46-49 storm foreshadowing)
      const targetPal = computeTargetSkyPalette(g.score);
      lerpPalette(g.skyPalette, targetPal, Math.min(1, dt * 1.4));

      const stormDiff = getStormProgress(g.score);
      const nightDiff = getNightProgress(g.score);
      const auroraDiff = getAuroraProgress(g.score);

      const stormWarmup =
        g.score >= 46 && g.score < 50 ? 0.16 + ((g.score - 46) / 3) * 0.24 : 0;
      const stormTarget =
        g.score >= 50 && g.score < 100
          ? Math.max(0.55, stormDiff)
          : g.score >= 100
            ? 0.35
            : stormWarmup;
      const nightTarget = g.score >= 100 ? Math.max(0.75, nightDiff) : 0;
      const auroraTarget = g.score >= 150 ? Math.max(0.8, auroraDiff) : 0;

      g.stormBlend += (stormTarget - g.stormBlend) * Math.min(1, dt * 1.25);
      g.nightBlend += (nightTarget - g.nightBlend) * Math.min(1, dt * 1.0);
      g.auroraBlend += (auroraTarget - g.auroraBlend) * Math.min(1, dt * 1.0);

      if (g.lightningFlash > 0) {
        g.lightningFlash = Math.max(0, g.lightningFlash - dt * 1.6);
      }
      if (g.lightningBolt) {
        g.lightningBolt.life -= dt;
        if (g.lightningBolt.life <= 0) g.lightningBolt = null;
      }

      // Distant parallax birds during Clear Day & Sunset (scores < 48)
      if (g.score < 48) {
        for (const bird of g.birds) {
          bird.x -= bird.speed * dt;
          if (bird.x < -12) {
            bird.x = g.logicalW + 24 + Math.random() * 48;
            bird.y = Math.round(28 + Math.random() * Math.max(40, g.logicalH * 0.35));
          }
        }
      }

      const isStormActive = g.score >= 50 && g.score < 100;
      const activeRain = isStormActive
        ? Math.round(28 + 38 * stormDiff)
        : g.score >= 100
          ? 20
          : 0;
      if (activeRain > 0) {
        const windDx = (42 + stormDiff * 38) / Math.max(160, g.logicalW);
        const speedNorm = 1 / Math.max(180, g.logicalH);
        for (let i = 0; i < Math.min(g.rain.length, activeRain); i++) {
          const r = g.rain[i];
          r.nx -= windDx * dt;
          r.ny += r.speed * speedNorm * dt;
          if (r.ny > 1.04 || r.nx < -0.04) {
            r.nx = Math.random() * 1.08;
            r.ny = -0.04 - Math.random() * 0.08;
          }
        }
      }

      if (g.state === "idle") {
        g.planeY = Math.round(g.logicalH * 0.44) + Math.sin(g.time * 2.4) * 3;
        g.planeTilt = Math.sin(g.time * 2.4) * 0.045;
        return;
      }

      if (g.state === "playing") {
        if (g.score >= 52) {
          g.nextFlashIn -= dt;
          if (g.nextFlashIn <= 0) {
            g.lightningFlash = g.score >= 100 ? 0.075 : 0.095;
            g.lightningBolt = {
              x: Math.round(g.logicalW * (0.28 + Math.random() * 0.58)),
              segments: Array.from({ length: 6 }, (_, k) => ({
                dx: (k % 2 === 0 ? 1 : -1) * (2 + (k % 3)),
              })),
              life: 0.22,
            };
            g.nextFlashIn =
              (g.score >= 100 ? 4.2 : 4.6 - stormDiff * 1.8) + Math.random() * 2.4;
          }
        }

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
            gustAccel = g.windDir * 54 * g.physScale;
            if (g.windTimer >= 3.2) {
              g.windPhase = "calm";
              g.windTimer = 0;
              setGustState("none");
            }
          }
        }

        g.planeVy = Math.min(
          MAX_FALL_SPEED * g.physScale,
          g.planeVy + (GRAVITY * g.physScale + gustAccel) * dt
        );
        g.planeY += g.planeVy * dt;

        if (g.planeY < 3) {
          g.planeY = 3;
          if (g.planeVy < 0) g.planeVy = 0;
        }

        const flapRef = FLAP_VELOCITY * g.physScale;
        const maxFallRef = MAX_FALL_SPEED * g.physScale;
        const targetTilt =
          g.planeVy < 0
            ? (g.planeVy / flapRef) * -0.314
            : Math.min(0.611, (Math.max(0, g.planeVy - 16) / (maxFallRef - 16)) * 0.611);
        const tiltRate = targetTilt < g.planeTilt ? 16 : 7.5;
        g.planeTilt += (targetTilt - g.planeTilt) * Math.min(1, dt * tiltRate);

        if (g.planeY + PLANE_H >= g.logicalH - 2) {
          if (g.hasShield) {
            g.planeY = g.logicalH - PLANE_H - 6;
            consumeShieldRecovery(g, -118);
          } else if (g.invulnTimer > 0) {
            g.planeY = g.logicalH - PLANE_H - 4;
            g.planeVy = Math.min(0, g.planeVy);
          } else {
            g.planeY = g.logicalH - PLANE_H - 2;
            triggerGameOver(g);
            return;
          }
        }

        // Emit subtle shield barrier light-trail pixels while Shield is active
        if (g.hasShield && g.tick % 4 === 0) {
          const cx = g.planeX + Math.round(PLANE_W / 2);
          const cy = g.planeY + Math.round(PLANE_H / 2);
          const angle = Math.random() * Math.PI * 2;
          g.shieldTrails.push({
            x: cx + Math.cos(angle) * 16,
            y: cy + Math.sin(angle) * 9,
            vx: -36 - Math.random() * 14,
            vy: (Math.random() - 0.5) * 10,
            color: g.tick % 8 === 0 ? "#FDE047" : "#7DD3FC",
            life: SHIELD_TRAIL_LIFE_S,
            maxLife: SHIELD_TRAIL_LIFE_S,
          });
        }

        for (let i = g.shieldTrails.length - 1; i >= 0; i--) {
          const tr = g.shieldTrails[i];
          tr.x += tr.vx * dt;
          tr.y += tr.vy * dt;
          tr.life -= dt;
          if (tr.life <= 0) g.shieldTrails.splice(i, 1);
        }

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

        for (let i = g.shieldShards.length - 1; i >= 0; i--) {
          const sh = g.shieldShards[i];
          sh.x += sh.vx * dt;
          sh.y += sh.vy * dt;
          sh.vy += 90 * dt;
          sh.life -= dt;
          if (sh.life <= 0) g.shieldShards.splice(i, 1);
        }

        for (let i = g.popups.length - 1; i >= 0; i--) {
          const pop = g.popups[i];
          pop.y -= 14 * dt;
          pop.life -= dt;
          if (pop.life <= 0) g.popups.splice(i, 1);
        }

        const diff = getDifficultyProgress(g.score);
        const scrollSpeed =
          BASE_SCROLL_SPEED *
          (1 +
            (MAX_SPEED_MULTIPLIER - 1) * diff +
            STORM_SPEED_BONUS * stormDiff +
            NIGHT_SPEED_BONUS * nightDiff +
            AURORA_SPEED_BONUS * auroraDiff);
        const gateSpacing =
          BASE_GATE_SPACING +
          Math.round(MAX_GATE_SPACING_BOOST * diff) -
          Math.round(24 * stormDiff) -
          Math.round(12 * nightDiff) -
          Math.round(8 * auroraDiff);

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

        const pHitX = g.planeX + 3;
        const pHitY = g.planeY + 3;
        const pHitW = PLANE_W - 6;
        const pHitH = PLANE_H - 6;

        if (g.shieldOrb) {
          g.shieldOrb.x -= scrollSpeed * dt;
          const ox = g.shieldOrb.x;
          const oy = g.shieldOrb.y + Math.sin(g.time * 4.5 + g.shieldOrb.phase) * 2.5;
          if (
            g.planeX + PLANE_W > ox - 3 &&
            g.planeX < ox + 10 &&
            g.planeY + PLANE_H > oy - 3 &&
            g.planeY < oy + 10
          ) {
            g.shieldOrb = null;
            g.hasShield = true;
            setHasShield(true);
            spawnShieldPickupBurst(g);
            g.popups.push({
              text: "SHIELD!",
              x: g.planeX + Math.round(PLANE_W / 2),
              y: g.planeY - 8,
              color: "#FFFFFF",
              life: 0.95,
              maxLife: 0.95,
            });
            showPhaseBanner({
              id: `shield-on-${g.tick}`,
              badge: "★",
              title: "SHIELD ACTIVE",
              subtitle: "Next obstacle hit is absorbed safely",
              accent: "#0268BF",
              duration: PHASE_BANNER_MS,
              isWarning: false,
            });
          } else if (ox < -14) {
            g.shieldOrb = null;
          }
        }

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

          if (!gate.passed && gate.x + GATE_WIDTH < g.planeX + 3) {
            gate.passed = true;
            g.score += 1;
            setScore(g.score);

            if (g.score > bestRef.current) {
              setIsNewBest(true);
            }

            const announcement = getPhaseAnnouncement(g.score);
            const justBeatBest =
              g.previousBest > 0 &&
              !g.celebratedThisRun &&
              g.score > g.previousBest;

            if (justBeatBest) {
              g.celebratedThisRun = true;
            }

            if (announcement && justBeatBest) {
              spawnConfettiBurst(g, g.score);
              showPhaseBanner({
                ...announcement,
                id: `${announcement.id}-best`,
                title: `${announcement.title} · NEW HIGH SCORE!`,
                subtitle: `${announcement.subtitle} (passed ${g.previousBest})`,
              });
            } else if (announcement) {
              if (!announcement.isWarning) {
                spawnConfettiBurst(g, g.score);
              }
              showPhaseBanner(announcement);
            } else if (justBeatBest) {
              spawnConfettiBurst(g, g.score);
              showPhaseBanner({
                id: `record-${g.score}`,
                badge: "★",
                title: "NEW HIGH SCORE!",
                subtitle: `Passed your previous best (${g.previousBest})`,
                accent: "#0268BF",
                duration: PHASE_BANNER_MS,
                isWarning: false,
              });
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

          if (gate.x + GATE_WIDTH < -18) {
            g.gates.splice(i, 1);
          }
        }
        return;
      }

      for (let i = g.shieldTrails.length - 1; i >= 0; i--) {
        const tr = g.shieldTrails[i];
        tr.x += tr.vx * dt;
        tr.y += tr.vy * dt;
        tr.life -= dt;
        if (tr.life <= 0) g.shieldTrails.splice(i, 1);
      }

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

      for (let i = g.shieldShards.length - 1; i >= 0; i--) {
        const sh = g.shieldShards[i];
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.vy += 90 * dt;
        sh.life -= dt;
        if (sh.life <= 0) g.shieldShards.splice(i, 1);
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

    // Celestial layer: Clear sun, low golden Sunset sun, Night moon + stars
    const drawCelestialBodies = (g) => {
      // 1. Daytime / Sunset Pixel Sun
      if (g.stormBlend < 0.9 && g.nightBlend < 0.5) {
        const sunVisibility = Math.max(0, 1 - g.stormBlend * 1.4 - g.nightBlend * 2);
        if (sunVisibility > 0.02) {
          const sunsetMix = Math.min(1, Math.max(0, (g.score - 20) / 14));
          const sunX = Math.round(g.logicalW * (0.82 - sunsetMix * 0.06));
          const sunY = Math.round(g.logicalH * (0.19 + sunsetMix * 0.34));
          ctx.save();
          ctx.globalAlpha = sunVisibility * (sunsetMix > 0.3 ? 0.85 : 0.72);
          drawSolidCircle(
            ctx,
            sunX,
            sunY,
            sunsetMix > 0.3 ? 9 : 7,
            sunsetMix > 0.3 ? "#FDBA74" : "#FEF9C3"
          );
          drawSolidCircle(
            ctx,
            sunX,
            sunY,
            sunsetMix > 0.3 ? 6 : 5,
            sunsetMix > 0.3 ? "#FDE047" : "#FFFBEB"
          );
          ctx.restore();
        }
      }

      // 2. Night Stars & Crescent Moon (100+)
      if (g.nightBlend <= 0.02) return;
      ctx.save();
      for (const star of g.stars) {
        const sx = Math.round(star.nx * g.logicalW);
        const sy = Math.round(star.ny * g.logicalH);
        const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(g.time * 2.2 + star.phase));
        ctx.globalAlpha = g.nightBlend * twinkle * (star.bright ? 0.95 : 0.65);
        ctx.fillStyle = star.bright ? "#FEF08A" : "#E0F2FE";
        ctx.fillRect(sx, sy, 1, 1);
        if (star.bright && twinkle > 0.78) {
          ctx.fillRect(sx - 1, sy, 1, 1);
          ctx.fillRect(sx + 1, sy, 1, 1);
        }
      }

      const moonX = Math.round(g.logicalW * 0.82);
      const moonY = Math.round(g.logicalH * 0.22);
      ctx.globalAlpha = Math.min(0.95, g.nightBlend);
      drawSolidCircle(ctx, moonX, moonY, 8, "#FEF3C7");
      drawSolidCircle(ctx, moonX - 1, moonY - 1, 7, "#FFFBEB");
      drawSolidCircle(ctx, moonX + 3, moonY - 2, 6, tupleToRgb(g.skyPalette.skyTop));
      ctx.restore();
    };

    const drawAuroraRibbons = (g) => {
      if (g.auroraBlend <= 0.02) return;
      ctx.save();
      const baseAlpha = g.auroraBlend * 0.28;
      const stepW = 2;
      const maxX = Math.ceil(g.logicalW);
      for (let x = 0; x < maxX; x += stepW) {
        const wave1 = Math.sin(x * 0.032 + g.time * 0.95);
        const wave2 = Math.cos(x * 0.021 - g.time * 0.65);
        const yTop = Math.round(18 + wave1 * 10 + wave2 * 6);
        const bandH = Math.round(24 + (wave1 + 1) * 9);

        ctx.globalAlpha = baseAlpha * (0.6 + 0.4 * Math.sin(x * 0.04 + g.time));
        ctx.fillStyle = "#10B981";
        ctx.fillRect(x, yTop, stepW, Math.round(bandH * 0.6));

        ctx.globalAlpha = baseAlpha * 0.75;
        ctx.fillStyle = "#8B5CF6";
        ctx.fillRect(x, yTop - 6, stepW, 8);
      }
      ctx.restore();
    };

    // Far Parallax: Dehradun/Himalayan stepped pixel mountain ridge silhouettes
    const drawDistantMountains = (g) => {
      const colW = 2;
      const maxX = Math.ceil(g.logicalW);
      const baseBottom = Math.ceil(g.logicalH);

      // Slow distant ridge
      ctx.fillStyle = tupleToRgb(g.skyPalette.mtnFar);
      const farShift = g.time * 1.6;
      for (let x = 0; x < maxX; x += colW) {
        const sampleX = x + farShift;
        const h1 =
          Math.abs(Math.sin(sampleX * 0.024) * 18 + Math.cos(sampleX * 0.062) * 9) +
          Math.abs(Math.sin(sampleX * 0.011)) * 12;
        const ridgeH = Math.round(26 + h1);
        ctx.fillRect(x, baseBottom - ridgeH, colW, ridgeH);
      }

      // Slightly closer ridge
      ctx.fillStyle = tupleToRgb(g.skyPalette.mtnNear);
      const nearShift = g.time * 2.8;
      for (let x = 0; x < maxX; x += colW) {
        const sampleX = x + nearShift;
        const h2 =
          Math.abs(Math.sin(sampleX * 0.031 + 1.5) * 13 + Math.cos(sampleX * 0.075) * 7);
        const ridgeH = Math.round(18 + h2);
        ctx.fillRect(x, baseBottom - ridgeH, colW, ridgeH);
      }
    };

    // Mid parallax birds during calm/sunset skies
    const drawParallaxBirds = (g) => {
      if (g.score >= 48) return;
      ctx.save();
      ctx.fillStyle = g.score >= 25 ? "#4C1D42" : "#3B70A8";
      ctx.globalAlpha = 0.52;
      for (const bird of g.birds) {
        const bx = Math.round(bird.x);
        const by = Math.round(bird.y);
        const flapUp = Math.floor(g.time * 4.5 + bird.phase) % 2 === 0;
        ctx.fillRect(bx + 2, by + 1, 1, 1); // body dot
        if (flapUp) {
          ctx.fillRect(bx, by, 2, 1);
          ctx.fillRect(bx + 3, by, 2, 1);
        } else {
          ctx.fillRect(bx, by + 2, 2, 1);
          ctx.fillRect(bx + 3, by + 2, 2, 1);
        }
      }
      ctx.restore();
    };

    const drawBackgroundClouds = (g) => {
      const periodW = 340;
      const offsetY = Math.round(g.logicalH) - 56;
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
          drawPhaseCloudCluster(ctx, bx, bank, true, offsetY, g.skyPalette);
        }
      }

      const frontShift = (t * 8.5) % periodW;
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
          drawPhaseCloudCluster(ctx, fx, bank, false, offsetY, g.skyPalette);
        }
      }
    };

    const renderScene = () => {
      const g = engineRef.current;

      ctx.setTransform(g.pixelScale, 0, 0, g.pixelScale, 0, 0);
      ctx.imageSmoothingEnabled = false;

      ctx.save();
      if (g.shakeTimer > 0) {
        const amp = (g.shakeTimer / SHAKE_DURATION_S) * 2.5;
        const sx = Math.round((Math.random() * 2 - 1) * amp);
        const sy = Math.round((Math.random() * 2 - 1) * amp);
        ctx.translate(sx, sy);
      }

      // 1. Stepped atmospheric sky gradient
      const bandTopH = Math.round(g.logicalH * 0.36);
      const bandMidH = Math.round(g.logicalH * 0.36);
      const cw = Math.ceil(g.logicalW) + 8;
      const ch = Math.ceil(g.logicalH) + 8;
      ctx.fillStyle = tupleToRgb(g.skyPalette.skyTop);
      ctx.fillRect(-4, -4, cw, bandTopH + 4);
      ctx.fillStyle = tupleToRgb(g.skyPalette.skyMid);
      ctx.fillRect(-4, bandTopH, cw, bandMidH);
      ctx.fillStyle = tupleToRgb(g.skyPalette.skyBot);
      ctx.fillRect(-4, bandTopH + bandMidH, cw, ch - bandTopH - bandMidH);

      // 2. Celestial sun/moon/stars & aurora ribbons
      drawCelestialBodies(g);
      drawAuroraRibbons(g);

      // 3. Soft lightning bolt & non-blinding wash
      if (g.lightningBolt && g.lightningFlash > 0.01) {
        ctx.save();
        ctx.fillStyle = "#FEF08A";
        ctx.globalAlpha = Math.min(0.45, g.lightningFlash * 4.5);
        let bx = Math.round(g.lightningBolt.x);
        let by = 6;
        for (const seg of g.lightningBolt.segments) {
          ctx.fillRect(bx, by, 1, 9);
          bx += seg.dx;
          by += 8;
        }
        ctx.restore();
      }
      if (g.lightningFlash > 0.005) {
        ctx.fillStyle = `rgba(224, 242, 254, ${g.lightningFlash.toFixed(3)})`;
        ctx.fillRect(0, 0, Math.ceil(g.logicalW), Math.ceil(g.logicalH));
      }

      // 4. Far parallax mountain ridges -> mid parallax birds -> clouds
      drawDistantMountains(g);
      drawParallaxBirds(g);
      drawBackgroundClouds(g);

      // 5. Wind streaks (starts ramping during 46-49 STORM AHEAD warning too)
      if (g.stormBlend > 0.05) {
        ctx.save();
        ctx.fillStyle = "#E0F2FE";
        ctx.globalAlpha = 0.24 * g.stormBlend;
        const streakCount = Math.max(8, Math.round(g.logicalW / 26));
        for (let i = 0; i < streakCount; i++) {
          const speed = 100 + (i % 3) * 28 + g.nightBlend * 30;
          const span = g.logicalW + 36;
          const wx = Math.round(
            g.logicalW + 18 - ((g.time * speed + i * 53) % span)
          );
          const wy = Math.round(14 + ((i * 29) % Math.max(40, g.logicalH - 52)));
          ctx.fillRect(wx, wy, 7 + (i % 2) * 3, 1);
        }
        ctx.restore();
      }

      if (g.score >= 100 && g.windPhase !== "calm") {
        ctx.save();
        ctx.fillStyle = g.windPhase === "active" ? "#FEF08A" : "#E0F2FE";
        ctx.globalAlpha = g.windPhase === "active" ? 0.38 : 0.22;
        const dirY = g.windDir;
        const colCount = Math.max(6, Math.round(g.logicalW / 44));
        for (let i = 0; i < colCount; i++) {
          const gx = Math.round(((i * 58 + 24) % Math.max(80, g.logicalW - 16)));
          const gy = Math.round(
            ((g.time * 72 * dirY + i * 33) % g.logicalH + g.logicalH) % g.logicalH
          );
          ctx.fillRect(gx, gy, 1, 5);
        }
        ctx.restore();
      }

      // Angled pixel rain in Storm Mode (50–99, light rain 100+)
      const drawRainCount =
        g.score >= 50 && g.score < 100
          ? Math.min(g.rain.length, Math.round(28 + 38 * getStormProgress(g.score)))
          : g.score >= 100
            ? 20
            : 0;
      if (drawRainCount > 0) {
        ctx.fillStyle = "rgba(224, 242, 254, 0.42)";
        for (let i = 0; i < drawRainCount; i++) {
          const drop = g.rain[i];
          const rx = Math.round(drop.nx * g.logicalW);
          const ry = Math.round(drop.ny * g.logicalH);
          ctx.fillRect(rx, ry, 1, 2);
          ctx.fillRect(rx - 1, ry + 2, 1, 2);
        }
      }

      // 6. Shield barrier light-trails & exhaust puffs
      for (const tr of g.shieldTrails) {
        ctx.fillStyle = tr.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, tr.life / tr.maxLife));
        ctx.fillRect(Math.round(tr.x), Math.round(tr.y), 1, 1);
      }
      ctx.globalAlpha = 1;

      for (const puff of g.exhaust) {
        ctx.fillStyle = "#FFFFFF";
        ctx.globalAlpha = Math.max(0, Math.min(1, puff.life / puff.maxLife));
        ctx.fillRect(Math.round(puff.x), Math.round(puff.y), puff.size, puff.size);
      }
      ctx.globalAlpha = 1;

      // 7. Obstacle columns
      const nightMode = g.score >= 100;
      const auroraMode = g.score >= 150;
      for (const gate of g.gates) {
        drawCloudPillar(ctx, gate, g.logicalH, g.time, nightMode, auroraMode);
      }

      // 8. Collectible orb & tempest wisps
      drawShieldOrb(ctx, g.shieldOrb, g.time);
      for (const bolt of g.bolts) {
        drawStormBolt(ctx, bolt, g.logicalW, g.time);
      }

      // 9. Crisp pixel biplane + rotating energy barrier
      const px = Math.round(g.planeX);
      const py = Math.round(g.planeY);
      const propPhase = g.state === "gameover" ? 0 : Math.floor(g.tick / 2) % 3;
      const blinkHide = g.invulnTimer > 0 && Math.floor(g.time * 16) % 2 === 1;

      if (!blinkHide) {
        ctx.save();
        ctx.translate(px + Math.round(PLANE_W / 2), py + Math.round(PLANE_H / 2));
        ctx.rotate(g.planeTilt);
        drawCrispBiplaneSprite(
          ctx,
          -Math.round(PLANE_W / 2),
          -Math.round(PLANE_H / 2),
          propPhase,
          g.state === "gameover"
        );
        ctx.restore();
      }

      if (g.hasShield && g.state === "playing") {
        drawActiveShieldRing(
          ctx,
          px + Math.round(PLANE_W / 2),
          py + Math.round(PLANE_H / 2),
          g.time
        );
      }

      if (g.shieldShockwave > 0.01) {
        const sc = g.shieldShockPos;
        const radX = Math.round(16 + (1 - g.shieldShockwave) * 18);
        const radY = Math.round(10 + (1 - g.shieldShockwave) * 13);
        ctx.save();
        ctx.globalAlpha = g.shieldShockwave * 0.9;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(Math.round(sc.x) - radX, Math.round(sc.y) - 2, 1, 4);
        ctx.fillRect(Math.round(sc.x) + radX, Math.round(sc.y) - 2, 1, 4);
        ctx.fillRect(Math.round(sc.x) - 4, Math.round(sc.y) - radY, 8, 1);
        ctx.fillRect(Math.round(sc.x) - 4, Math.round(sc.y) + radY, 8, 1);
        ctx.restore();
      }

      for (const sh of g.shieldShards) {
        ctx.fillStyle = sh.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, sh.life / sh.maxLife));
        ctx.fillRect(Math.round(sh.x), Math.round(sh.y), sh.w, sh.h);
      }
      ctx.globalAlpha = 1;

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
    window.addEventListener("resize", resize);
    resize();
    rafId = requestAnimationFrame(frame);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", resize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [
    showPhaseBanner,
    spawnConfettiBurst,
    spawnShieldPickupBurst,
    spawnShieldShatter,
    triggerGameOver,
  ]);

  const handleViewportPointerDown = (e) => {
    if (e.target instanceof Element && e.target.closest("a, button")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (engineRef.current.state === "gameover") return;
    e.preventDefault();
    flapOrStart();
  };

  const activeLogbook = getActiveLogbookEntry(score);
  const rankInfo = getPilotRankInfo(score);
  const inStormMode = score >= 50 && score < 100;
  const inNightMode = score >= 100 && score < 150;
  const inAuroraMode = score >= 150;

  const flightCueLabel =
    hasShield && gameState === "playing"
      ? `Shield Active · ${rankInfo.phase}`
      : rankInfo.nextLabel
        ? `${rankInfo.phase} · ${rankInfo.remaining} to ${rankInfo.nextLabel}`
        : `${rankInfo.phase} · Max Rank`;

  return (
    <main
      ref={containerRef}
      onPointerDown={handleViewportPointerDown}
      className="relative h-[100dvh] w-screen overflow-hidden bg-[#5CA4E6] touch-none select-none"
    >
      <style>{`.pixel-canvas{image-rendering:-moz-crisp-edges;image-rendering:crisp-edges;image-rendering:pixelated;}.font-pixel,.font-pixel p,.font-pixel span,.font-pixel a,.font-pixel button{font-family:var(--font-pixel),ui-monospace,monospace !important;}@keyframes flyBannerFade{0%{opacity:0;transform:translateY(-6px)}11%{opacity:1;transform:translateY(0)}85%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-4px)}}.animate-fly-banner{animation:flyBannerFade 1800ms cubic-bezier(0.22,1,0.36,1) both;}@keyframes stormBorderPulse{0%,100%{border-color:#F59E0B;box-shadow:3px 3px 0 #111111,0 0 0 1px rgba(245,158,11,0.45)}50%{border-color:#FDE047;box-shadow:3px 3px 0 #111111,0 0 12px rgba(253,224,71,0.55)}}.animate-storm-warn{animation:stormBorderPulse 0.7s steps(2) infinite;}`}</style>

      {/* Full-Viewport Crisp Pixel Canvas */}
      <canvas
        ref={canvasRef}
        aria-label="Pixel biplane sky flight mini-game"
        className="pixel-canvas absolute inset-0 z-0 w-full h-full block cursor-pointer"
      />

      {/* Top Floating HUD Pills (z-40 above modal backdrop blur) */}
      <div className="pointer-events-none fixed top-0 inset-x-0 z-40 flex items-center justify-between gap-2 px-3.5 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="pointer-events-auto font-pixel">
          <BackButton
            href="/"
            label="Back to home"
            className="bg-white/95 backdrop-blur-md border-zinc-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.12)]"
          />
        </div>

        <div className="font-pixel inline-flex items-center gap-2 sm:gap-3 rounded-[10px] px-2.5 sm:px-3 py-1.5 min-h-[34px] bg-white/95 backdrop-blur-md border border-zinc-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.12)] text-[12px] sm:text-[13px] tracking-tight tabular-nums">
          <span
            title={`${rankInfo.label} · ${rankInfo.phase}`}
            className={`inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-[4px] border border-zinc-200/90 ${rankInfo.boxBg}`}
          >
            <RankHeadgearSprite rankId={rankInfo.id} className="w-4 h-3.5" />
            <span
              className="hidden sm:inline text-[11px] font-bold uppercase tracking-[0.06em]"
              style={{ color: rankInfo.accentHex }}
            >
              {rankInfo.label}
            </span>
          </span>

          <span aria-hidden="true" className="w-px h-3.5 bg-zinc-200" />

          <span className="text-zinc-500">BEST {formatScore(bestScore)}</span>
          <span
            className={
              isNewBest && score > 0
                ? "text-[#0268BF] font-bold"
                : inAuroraMode
                  ? "text-[#059669] font-bold"
                  : inNightMode || inStormMode
                    ? "text-[#D97706] font-bold"
                    : "text-[#111111] font-bold"
            }
          >
            SCORE {formatScore(score)}
          </span>
        </div>
      </div>

      {/* Compact Left Status Badges */}
      {gameState === "playing" &&
        (hasShield || inStormMode || inNightMode || inAuroraMode || gustState !== "none") && (
          <div className="font-pixel pointer-events-none fixed top-[58px] sm:top-[62px] left-3.5 sm:left-6 z-20 flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em]">
            {inAuroraMode ? (
              <span className="px-2 py-0.5 rounded-[4px] bg-[#064E3B]/90 backdrop-blur-sm text-[#6EE7B7] border border-[#34D399]/60 shadow-sm">
                ✨ AURORA 150+
              </span>
            ) : inNightMode ? (
              <span className="px-2 py-0.5 rounded-[4px] bg-[#0F172A]/85 backdrop-blur-sm text-[#FDE047] border border-[#F59E0B]/60 shadow-sm">
                🌙 NIGHT FLIGHT
              </span>
            ) : inStormMode ? (
              <span className="px-2 py-0.5 rounded-[4px] bg-[#111111]/80 backdrop-blur-sm text-[#FEF08A] border border-[#F59E0B]/50 shadow-sm">
                {score >= 75 ? "⚡ HEAVY STORM" : "⚡ STORM MODE"}
              </span>
            ) : null}

            {hasShield && (
              <span className="px-2 py-0.5 rounded-[4px] bg-[#0268BF]/95 text-white border border-white/50 shadow-sm">
                ★ SHIELD ACTIVE
              </span>
            )}

            {gustState !== "none" && (
              <span
                className={`px-2 py-0.5 rounded-[4px] border shadow-sm ${
                  gustState.startsWith("warn")
                    ? "bg-white/95 text-[#111111] border-[#111111]/40 animate-pulse"
                    : "bg-[#E03E2D]/95 text-white border-white/50"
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

      {/* Non-Blocking Milestone & Storm Ahead Warning Banner */}
      {phaseBanner && gameState === "playing" && (
        <div
          key={phaseBanner.id}
          style={{ animationDuration: `${phaseBanner.duration || PHASE_BANNER_MS}ms` }}
          className="font-pixel pointer-events-none fixed top-[58px] sm:top-3.5 left-1/2 -translate-x-1/2 z-40 animate-fly-banner w-max max-w-[calc(100vw-2rem)]"
        >
          <div
            className={`rounded-[4px] bg-white/95 backdrop-blur-md border-2 px-3 py-1.5 text-center ${
              phaseBanner.isWarning
                ? "animate-storm-warn border-[#F59E0B]"
                : "border-[#111111] shadow-[3px_3px_0_#111111]"
            }`}
          >
            <p
              className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.07em] leading-tight"
              style={{ color: phaseBanner.accent }}
            >
              {phaseBanner.badge} {phaseBanner.title}
            </p>
            <p className="mt-0.5 text-[11px] sm:text-[12px] text-zinc-600 leading-tight">
              {phaseBanner.subtitle}
            </p>
          </div>
        </div>
      )}

      {/* Idle Start Prompt */}
      {gameState === "idle" && (
        <div className="font-pixel pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-center px-4 text-center">
          <span className="text-[13px] sm:text-sm font-semibold tracking-[0.1em] uppercase text-white bg-[#111111]/45 backdrop-blur-sm border border-white/20 px-4 py-1.5 rounded-[4px]">
            TAP OR PRESS SPACE TO FLY
          </span>
          <span className="mt-2.5 text-[11px] tracking-[0.07em] uppercase text-white/95 bg-[#111111]/30 backdrop-blur-sm px-3 py-1 rounded-[4px]">
            ★ SHIELD PICKUPS · STORM AT 50 · NIGHT AT 100 · AURORA AT 150
          </span>
        </div>
      )}

      {/* Two-Part Bottom Story & Status Pill (z-40 so it stays crisp and unblurred above modal dim) */}
      <div className="pointer-events-none fixed bottom-0 inset-x-0 z-40 flex justify-center px-3.5 sm:px-6 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
        <div className="font-pixel w-full max-w-[760px] rounded-[12px] bg-white/95 backdrop-blur-md border border-[#111111]/15 shadow-[0_4px_20px_rgba(15,23,42,0.18)] px-3.5 sm:px-4 py-2 sm:py-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4">
            {!activeLogbook ? (
              <p className="text-[13.5px] sm:text-[14.5px] leading-[1.35] text-[#27272A]">
                <span className="inline-block origin-[70%_70%] animate-emoji-wave">
                  👋
                </span>{" "}
                Hey, I&apos;m Bineet — welcome to the hidden hangar! Tap to fly.
              </p>
            ) : (
              <p
                key={activeLogbook.code}
                style={{ animationDuration: "240ms" }}
                className="animate-story-unlock pointer-events-auto text-[13.5px] sm:text-[14.5px] leading-[1.35] text-[#111111] px-1 -mx-1 rounded-[4px]"
              >
                {activeLogbook.content}
              </p>
            )}

            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 border-t border-zinc-200/80 sm:border-t-0 pt-1.5 sm:pt-0">
              <span
                className={`text-[11px] sm:text-[11.5px] font-medium tracking-tight px-2 py-0.5 rounded-[5px] border ${
                  hasShield && gameState === "playing"
                    ? "bg-[#0268BF]/10 text-[#0268BF] border-[#0268BF]/25 font-semibold"
                    : "bg-zinc-100/90 text-zinc-700 border-zinc-200/80"
                }`}
              >
                {flightCueLabel}
              </span>

              <span className="text-[11.5px] sm:text-[12px] font-semibold text-[#0268BF] tabular-nums">
                {activeLogbook ? activeLogbook.code : "00/10"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dim/Blur Backdrop (z-20) strictly behind modal (z-30) and HUD bars (z-40) */}
      {gameState === "gameover" && (
        <>
          <div
            aria-hidden="true"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className="fixed inset-0 z-20 bg-[#111111]/22 backdrop-blur-[2px]"
          />

          <div
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center px-4"
          >
            <div className="pointer-events-auto w-full max-w-[344px] sm:max-w-[372px] rounded-[4px] bg-white border-2 border-[#111111] shadow-[4px_4px_0_#111111] px-4 py-4 sm:px-5 sm:py-5 text-center">
              {isNewBest && score > 0 ? (
                <span
                  className={`font-pixel inline-block px-2.5 py-0.5 rounded-[3px] text-white border border-[#111111] text-[11.5px] font-semibold uppercase tracking-[0.1em] ${
                    score >= 150
                      ? "bg-[#059669]"
                      : score >= 100
                        ? "bg-[#D97706]"
                        : "bg-[#0268BF]"
                  }`}
                >
                  {score >= 150
                    ? "STRATOSPHERE ACE · NEW BEST ★"
                    : score >= 100
                      ? "SKY LEGEND · NEW BEST ★"
                      : "NEW RECORD ★"}
                </span>
              ) : score >= 150 ? (
                <span className="font-pixel inline-block px-2.5 py-0.5 rounded-[3px] bg-[#ECFDF5] text-[#047857] border border-[#111111] text-[11.5px] font-semibold uppercase tracking-[0.1em]">
                  STRATOSPHERE ACE ✨
                </span>
              ) : score >= 100 ? (
                <span className="font-pixel inline-block px-2.5 py-0.5 rounded-[3px] bg-[#FEF3C7] text-[#B45309] border border-[#111111] text-[11.5px] font-semibold uppercase tracking-[0.1em]">
                  SKY LEGEND ★
                </span>
              ) : (
                <span className="font-pixel inline-block px-2.5 py-0.5 rounded-[3px] bg-zinc-100 text-[#111111] border border-[#111111] text-[11.5px] font-semibold uppercase tracking-[0.1em]">
                  FLIGHT OVER
                </span>
              )}

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-[4px] border-2 border-[#111111] bg-[#FAFAFA] py-2.5 px-3">
                  <span className="font-pixel block text-[11px] uppercase tracking-[0.1em] text-zinc-500">
                    SCORE
                  </span>
                  <span className="font-pixel mt-0.5 block text-[24px] sm:text-[26px] font-bold leading-none text-[#111111] tabular-nums">
                    {formatScore(score)}
                  </span>
                </div>

                <div className="rounded-[4px] border-2 border-[#111111] bg-[#FAFAFA] py-2.5 px-3">
                  <span className="font-pixel block text-[11px] uppercase tracking-[0.1em] text-zinc-500">
                    BEST
                  </span>
                  <span
                    className={`font-pixel mt-0.5 block text-[24px] sm:text-[26px] font-bold leading-none tabular-nums ${
                      isNewBest && score > 0 ? "text-[#0268BF]" : "text-[#111111]"
                    }`}
                  >
                    {formatScore(bestScore)}
                  </span>
                </div>
              </div>

              <div className="mt-2.5 rounded-[4px] border-2 border-[#111111] bg-[#FAFAFA] p-2.5 flex items-center gap-3 text-left">
                <div
                  className={`w-10 h-10 shrink-0 rounded-[4px] border border-[#111111] flex items-center justify-center ${rankInfo.boxBg}`}
                >
                  <RankHeadgearSprite rankId={rankInfo.id} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[11px] font-bold uppercase tracking-[0.07em] text-[#111111] truncate">
                      RANK ·{" "}
                      <span style={{ color: rankInfo.accentHex }}>
                        {rankInfo.label}
                      </span>
                    </span>
                    <span
                      aria-label={`${rankInfo.stars} of 6 rank stars`}
                      className="font-mono text-[10px] leading-none tracking-tight shrink-0"
                      style={{ color: rankInfo.accentHex }}
                    >
                      {"★".repeat(rankInfo.stars)}
                      <span className="text-zinc-300">
                        {"★".repeat(6 - rankInfo.stars)}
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

              {score >= 150 && (
                <div className="mt-2.5 rounded-[4px] border border-[#059669]/40 bg-[#ECFDF5] px-3 py-2 text-left">
                  <p className="font-sans-custom text-[11.5px] leading-snug text-[#065F46]">
                    Official hangar notice: you actually beat Bineet&apos;s personal high score (149). Screenshot this and claim a coffee at{" "}
                    <a
                      href="mailto:hello@bineet.in"
                      onClick={(e) => e.stopPropagation()}
                      className="font-semibold underline underline-offset-2 text-[#047857]"
                    >
                      hello@bineet.in
                    </a>
                    .
                  </p>
                </div>
              )}

              {/* Action Row: [<-] [PLAY AGAIN] [COPY SCORE] */}
              <div className="mt-4 flex flex-wrap sm:flex-nowrap items-center justify-center gap-2.5">
                <Link
                  href="/"
                  aria-label="Back to home"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center justify-center w-[42px] h-[42px] shrink-0 rounded-[4px] bg-white text-[#111111] border-2 border-[#111111] shadow-[0_3px_0_#111111] hover:bg-zinc-100 active:translate-y-[2px] active:shadow-none transition-[background-color,box-shadow,transform] duration-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF]"
                >
                  <svg
                    shapeRendering="crispEdges"
                    viewBox="0 0 11 11"
                    aria-hidden="true"
                    className="w-3.5 h-3.5 fill-current"
                  >
                    <rect x="4" y="2" width="1" height="1" />
                    <rect x="3" y="3" width="1" height="1" />
                    <rect x="2" y="4" width="1" height="1" />
                    <rect x="1" y="5" width="9" height="1" />
                    <rect x="2" y="6" width="1" height="1" />
                    <rect x="3" y="7" width="1" height="1" />
                    <rect x="4" y="8" width="1" height="1" />
                  </svg>
                </Link>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRestart();
                  }}
                  className="font-pixel inline-flex items-center justify-center gap-2 rounded-[4px] px-4 py-2.5 min-h-[42px] bg-[#111111] text-white border-2 border-[#111111] shadow-[0_4px_0_#3F3F46] hover:bg-[#0268BF] hover:border-[#0268BF] hover:shadow-[0_4px_0_#014A8A] active:translate-y-[3px] active:shadow-none text-[13px] font-bold uppercase tracking-wider transition-[background-color,border-color,box-shadow,transform] duration-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF]"
                >
                  <svg
                    shapeRendering="crispEdges"
                    viewBox="0 0 12 11"
                    aria-hidden="true"
                    className="w-3.5 h-3.5 shrink-0 fill-current"
                  >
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
                  className="font-pixel inline-flex items-center justify-center rounded-[4px] px-3 py-2.5 min-h-[42px] bg-white text-[#111111] border-2 border-[#111111] shadow-[0_3px_0_#111111] hover:bg-zinc-100 active:translate-y-[2px] active:shadow-none text-[12.5px] font-bold uppercase tracking-wider transition-[background-color,box-shadow,transform] duration-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF]"
                >
                  {scoreCopied ? "COPIED!" : "COPY SCORE"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
