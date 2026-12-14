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
const GAMEOVER_COOLDOWN_MS = 350;
const SHAKE_DURATION_S = 0.11;
const EXHAUST_LIFE_S = 0.25;
const CALLOUT_DURATION_S = 1.2;

const PIXEL_CALLOUT_GLYPHS = {
  N: ["10001", "11001", "10101", "10011", "10001"],
  E: ["1111", "1000", "1110", "1000", "1111"],
  W: ["10001", "10001", "10101", "11011", "10001"],
  B: ["1110", "1001", "1110", "1001", "1110"],
  S: ["0111", "1000", "0110", "0001", "1110"],
  T: ["11111", "00100", "00100", "00100", "00100"],
  "!": ["1", "1", "1", "0", "1"],
  " ": ["000", "000", "000", "000", "000"],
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

function getPilotRank(score) {
  if (score >= 50) return "ACE";
  if (score >= 25) return "CAPTAIN";
  if (score >= 10) return "PILOT";
  return "ROOKIE";
}

function getDifficultyProgress(score) {
  if (score < DIFFICULTY_START_SCORE) return 0;
  return Math.min(
    1,
    (score - DIFFICULTY_START_SCORE) / (DIFFICULTY_CAP_SCORE - DIFFICULTY_START_SCORE)
  );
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
      const blink = Math.floor(t * 6 + gate.id) % 4 !== 0;
      if (blink) {
        ctx.fillStyle = "#FEB608";
        ctx.fillRect(sx, sy, 2, 2);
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

    if (gate.sparkSide === 1 && h > 32) {
      const sy = Math.min(logicalH - 12, bottomTop + 11);
      const sx = x + 13;
      const blink = Math.floor(t * 6 + gate.id + 2) % 4 !== 0;
      if (blink) {
        ctx.fillStyle = "#FEB608";
        ctx.fillRect(sx, sy, 2, 2);
        ctx.fillRect(sx + 1, sy + 2, 2, 2);
      }
    }
  }
}

// Draw crisp pixel/mono "NEW BEST!" floating banner near top-center without obstructing flight
function drawNewBestCallout(ctx, logicalW, life) {
  if (life <= 0) return;

  const text = "NEW BEST!";
  const progress = 1 - life / CALLOUT_DURATION_S;
  const alpha = Math.max(0, Math.min(1, life / 0.35));

  let textW = 0;
  for (let i = 0; i < text.length; i++) {
    const glyph = PIXEL_CALLOUT_GLYPHS[text[i]];
    if (!glyph) continue;
    textW += glyph[0].length;
    if (i < text.length - 1 && text[i] !== " " && text[i + 1] !== " ") {
      textW += 1;
    }
  }

  const padX = 4;
  const padY = 3;
  const boxW = textW + padX * 2;
  const boxH = 5 + padY * 2;
  const boxX = Math.round((logicalW - boxW) / 2);
  const boxY = Math.round(14 - progress * 8);

  ctx.save();
  ctx.globalAlpha = alpha;

  // Hard pixel offset shadow & crisp #111111 outline
  ctx.fillStyle = "#111111";
  ctx.fillRect(boxX + 1, boxY + 1, boxW, boxH);
  ctx.fillRect(boxX - 1, boxY - 1, boxW + 2, boxH + 2);

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(boxX, boxY, boxW, boxH);

  let cursorX = boxX + padX;
  const startY = boxY + padY;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const glyph = PIXEL_CALLOUT_GLYPHS[ch];
    if (!glyph) continue;
    ctx.fillStyle = ch === "!" ? "#F59E0B" : "#0268BF";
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
    calloutLife: 0,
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

  const spawnConfettiBurst = useCallback((g) => {
    const palette = ["#0268BF", "#FFFFFF", "#EF4444", "#F59E0B"];
    const cx = g.planeX + Math.round(PLANE_W * 0.55);
    const cy = g.planeY + Math.round(PLANE_H * 0.5);
    for (let i = 0; i < 18; i++) {
      const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.35;
      const speed = 28 + Math.random() * 34;
      g.confetti.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        size: i % 3 === 0 ? 3 : 2, // crisp 6x6 / 4x4 CSS pixel confetti squares
        color: palette[i % palette.length],
        life: 1.05,
        maxLife: 1.05,
      });
    }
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
      g.previousBest = bestRef.current;
      g.celebratedThisRun = false;
      g.calloutLife = 0;
      g.shakeTimer = 0;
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
    []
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
      g.calloutLife = 0;
      g.shakeTimer = 0;
      g.score = 0;
      g.previousBest = bestRef.current;
      g.celebratedThisRun = false;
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
  }, [spawnExhaustBurst]);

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
      const text = `Scored ${score} in the hangar — bineet.in/fly`;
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

    const spawnGate = (g, spawnX) => {
      const diff = getDifficultyProgress(g.score);
      const baseGapH = Math.max(
        MIN_GAP_HEIGHT,
        Math.round(g.logicalH * GAP_HEIGHT_RATIO)
      );
      const gapH = Math.max(
        56,
        Math.round(baseGapH * (1 - MAX_GAP_TIGHTEN * diff))
      );

      const margin = Math.round(gapH / 2) + 18;
      const minGapY = margin;
      const maxGapY = Math.max(minGapY + 1, g.logicalH - margin - 10);

      // Reachable consecutive vertical step even at top difficulty speed
      const maxDelta = Math.min(42, Math.max(28, Math.round(g.logicalH * 0.19)));
      const low = Math.max(minGapY, g.lastGapY - maxDelta);
      const high = Math.min(maxGapY, g.lastGapY + maxDelta);
      const gapY = Math.round(low + Math.random() * (high - low));
      g.lastGapY = gapY;

      g.gates.push({
        id: g.nextGateId++,
        x: spawnX,
        gapY,
        gapH,
        passed: false,
        sparkSide: g.nextGateId % 2,
      });
    };

    const updatePhysics = (dt) => {
      const g = engineRef.current;
      g.time += dt;
      g.tick += 1;

      if (g.shakeTimer > 0) {
        g.shakeTimer = Math.max(0, g.shakeTimer - dt);
      }
      if (g.calloutLife > 0) {
        g.calloutLife = Math.max(0, g.calloutLife - dt);
      }

      if (g.state === "idle") {
        g.planeY = Math.round(g.logicalH * 0.44) + Math.sin(g.time * 2.4) * 3;
        g.planeTilt = Math.sin(g.time * 2.4) * 0.045;
        return;
      }

      if (g.state === "playing") {
        // Vertical glide physics
        g.planeVy = Math.min(MAX_FALL_SPEED, g.planeVy + GRAVITY * dt);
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

        // Floor crash check
        if (g.planeY + PLANE_H >= g.logicalH - 2) {
          g.planeY = g.logicalH - PLANE_H - 2;
          triggerGameOver(g);
          return;
        }

        // Tap/space exhaust puff updates (~250ms drift + fade)
        for (let i = g.exhaust.length - 1; i >= 0; i--) {
          const puff = g.exhaust[i];
          puff.x += puff.vx * dt;
          puff.y += puff.vy * dt;
          puff.life -= dt;
          if (puff.life <= 0) g.exhaust.splice(i, 1);
        }

        // Mid-flight new-best pixel confetti update
        for (let i = g.confetti.length - 1; i >= 0; i--) {
          const p = g.confetti[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 72 * dt;
          p.life -= dt;
          if (p.life <= 0) g.confetti.splice(i, 1);
        }

        // Progressive difficulty curve (relaxed 0–9, smooth ramp 10–48)
        const diff = getDifficultyProgress(g.score);
        const scrollSpeed = BASE_SCROLL_SPEED * (1 + (MAX_SPEED_MULTIPLIER - 1) * diff);
        const gateSpacing = BASE_GATE_SPACING + Math.round(MAX_GATE_SPACING_BOOST * diff);

        if (g.gates.length === 0) {
          spawnGate(g, g.logicalW + 8);
        } else {
          const lastGate = g.gates[g.gates.length - 1];
          if (lastGate.x <= g.logicalW - gateSpacing) {
            spawnGate(g, lastGate.x + gateSpacing + (Math.random() * 14 - 7));
          }
        }

        // Forgiving inset hitbox (~3px inset on all sides of the 28x13 biplane)
        const pHitX = g.planeX + 3;
        const pHitY = g.planeY + 3;
        const pHitW = PLANE_W - 6;
        const pHitH = PLANE_H - 6;

        for (let i = g.gates.length - 1; i >= 0; i--) {
          const gate = g.gates[i];
          gate.x -= scrollSpeed * dt;

          // Gate cleared -> score & check mid-flight record celebration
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
          }

          const gHitX = gate.x + 2;
          const gHitW = GATE_WIDTH - 4;
          const topHitBottom = gate.gapY - gate.gapH / 2 - 1;
          const bottomHitTop = gate.gapY + gate.gapH / 2 + 1;

          const overlapsX = pHitX + pHitW > gHitX && pHitX < gHitX + gHitW;
          if (overlapsX && (pHitY < topHitBottom || pHitY + pHitH > bottomHitTop)) {
            triggerGameOver(g);
            return;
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

      // 1. Oceanic azure sky matching SpecimenBanner (#5CA4E6)
      ctx.fillStyle = SKY_COLOR;
      ctx.fillRect(-4, -4, g.logicalW + 8, g.logicalH + 8);

      // 2. Drifting parallax cumulus clouds
      drawBackgroundClouds(g);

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

      // 5. Pixel biplane with velocity tilt
      const px = Math.round(g.planeX);
      const py = Math.round(g.planeY);
      const propPhase = g.state === "gameover" ? 0 : Math.floor(g.tick / 3) % 2;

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

      // 6. Mid-flight pixel confetti celebration
      for (const p of g.confetti) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // 7. Mid-flight "NEW BEST!" floating pixel callout
      if (g.calloutLife > 0) {
        drawNewBestCallout(ctx, g.logicalW, g.calloutLife);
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
  }, [spawnConfettiBurst, triggerGameOver]);

  const handleViewportPointerDown = (e) => {
    if (e.target instanceof Element && e.target.closest("a, button")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (engineRef.current.state === "gameover") return;
    e.preventDefault();
    flapOrStart();
  };

  const activeLogbook = getActiveLogbookEntry(score);
  const pilotRank = getPilotRank(score);

  return (
    <main
      onPointerDown={handleViewportPointerDown}
      className="min-h-[100svh] bg-white flex flex-col justify-center px-5 sm:px-6 py-10 overflow-x-clip touch-manipulation select-none"
    >
      <div className="max-w-[860px] w-full mx-auto">
        {/* Top HUD Bar */}
        <div className="mb-3 flex items-center justify-between gap-4">
          <BackButton href="/" label="Back to home" />

          <div className="flex items-center gap-3 sm:gap-4 font-mono text-xs tracking-tight tabular-nums">
            <span className="text-zinc-400">BEST {formatScore(bestScore)}</span>
            <span
              className={
                isNewBest && score > 0
                  ? "text-[#0268BF] font-medium"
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

          {/* State 1: Idle prompt */}
          {gameState === "idle" && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center px-4">
              <span className="font-mono text-xs tracking-[0.12em] uppercase text-white/95 bg-[#111111]/25 px-3 py-1.5">
                TAP OR PRESS SPACE TO FLY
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
                  <span className="inline-block px-2.5 py-0.5 rounded-[3px] bg-[#0268BF] text-white border border-[#111111] font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em]">
                    NEW RECORD ★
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

                {/* Pilot Rank Badge */}
                <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[3px] border border-zinc-300 bg-zinc-50 font-mono text-[10px] tracking-[0.1em] uppercase text-zinc-500">
                  <span>PILOT RANK</span>
                  <span className="font-bold text-[#111111]">· {pilotRank}</span>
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
