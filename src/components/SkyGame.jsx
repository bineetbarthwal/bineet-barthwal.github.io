"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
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
const MAX_SCROLL_SPEED = 86;
const GATE_SPACING = 140;
const GATE_WIDTH = 24;
const MIN_GAP_HEIGHT = 70;
const GAP_HEIGHT_RATIO = 0.4;
const GAMEOVER_COOLDOWN_MS = 350;

const STORY_BEATS = [
  <>
    Hi{" "}
    <span className="inline-block origin-[70%_70%] animate-emoji-wave">👋</span>{" "}
    I&apos;m Bineet — welcome to the hidden hangar.
  </>,
  <>
    Product &amp; Brand Designer{" "}
    <span className="inline-block animate-emoji-tilt">✏️</span>{" "}
    4+ years into the craft.
  </>,
  <>
    Originally from Dehradun, Uttarakhand{" "}
    <span className="inline-block animate-emoji-pop">🏔️</span>
  </>,
  <>
    Off the clock: mountain treks, music{" "}
    <span className="inline-block animate-emoji-tilt">🎧</span>{" "}
    and fun side builds.
  </>,
  <>
    Mostly living in Figma, Adobe, and late-night prototypes{" "}
    <span className="inline-block animate-emoji-tilt">🌙</span>
  </>,
  <>
    Still flying? You&apos;ve got good reflexes{" "}
    <span className="inline-block animate-emoji-pop">⚡</span>
  </>,
  <>
    Alright, you&apos;ve beaten the hangar — let&apos;s work together{" "}
    <span className="inline-block animate-emoji-wave">🤝</span>
  </>,
];

function formatScore(n) {
  return String(Math.max(0, Math.min(999, Math.floor(n)))).padStart(3, "0");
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

export default function SkyGame() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const [gameState, setGameState] = useState("idle"); // "idle" | "playing" | "gameover"
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [showHudCelebration, setShowHudCelebration] = useState(false);

  const bestRef = useRef(0);
  const gameOverAtRef = useRef(0);
  const celebrationTimerRef = useRef(null);
  const engineRef = useRef({
    state: "idle",
    logicalW: 270,
    logicalH: 180,
    planeX: 54,
    planeY: 84,
    planeVy: 0,
    planeTilt: 0,
    score: 0,
    bestAtRunStart: 0,
    celebratedThisRun: false,
    nextGateId: 1,
    lastGapY: 90,
    gates: [],
    trails: [],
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
      if (celebrationTimerRef.current) clearTimeout(celebrationTimerRef.current);
    };
  }, []);

  const spawnConfettiBurst = useCallback((g) => {
    const palette = ["#0268BF", "#FEB608", "#FFFFFF"];
    const cx = g.planeX + Math.round(PLANE_W * 0.55);
    const cy = g.planeY + Math.round(PLANE_H * 0.5);
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.35;
      const speed = 24 + Math.random() * 28;
      g.confetti.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 14,
        size: i % 2 === 0 ? 2 : 1, // crisp 4px / 2px CSS pixel confetti squares
        color: palette[i % palette.length],
        life: 0.85,
        maxLife: 0.85,
      });
    }
  }, []);

  const resetWorld = useCallback((nextState = "idle") => {
    const g = engineRef.current;
    g.state = nextState;
    g.planeX = Math.max(22, Math.round(g.logicalW * 0.2));
    g.planeY = Math.round(g.logicalH * 0.45);
    g.planeVy = 0;
    g.planeTilt = 0;
    g.score = 0;
    g.bestAtRunStart = bestRef.current;
    g.celebratedThisRun = false;
    g.nextGateId = 1;
    g.lastGapY = Math.round(g.logicalH * 0.5);
    g.gates = [];
    g.trails = [];
    g.smoke = [];
    g.confetti = [];
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
    setScore(0);
    setIsNewBest(false);
    setShowHudCelebration(false);
    setGameState(nextState);
  }, []);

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
      g.gates = [];
      g.trails = [];
      g.confetti = [];
      g.score = 0;
      g.bestAtRunStart = bestRef.current;
      g.celebratedThisRun = false;
      setScore(0);
      setIsNewBest(false);
      setShowHudCelebration(false);
      setGameState("playing");
      return;
    }

    if (g.state === "playing") {
      g.planeVy = FLAP_VELOCITY;
    }
  }, []);

  const handleRestart = useCallback(() => {
    resetWorld("playing");
    engineRef.current.planeVy = FLAP_VELOCITY;
  }, [resetWorld]);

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
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const logicalW = Math.max(140, Math.round(rect.width / 2));
      const logicalH = Math.max(120, Math.round(rect.height / 2));
      const g = engineRef.current;

      g.logicalW = logicalW;
      g.logicalH = logicalH;
      g.planeX = Math.max(22, Math.round(logicalW * 0.2));

      void dpr;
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
      const gapH = Math.max(MIN_GAP_HEIGHT, Math.round(g.logicalH * GAP_HEIGHT_RATIO));
      const margin = Math.round(gapH / 2) + 18;
      const minGapY = margin;
      const maxGapY = Math.max(minGapY + 1, g.logicalH - margin - 10);
      const maxDelta = 38;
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

      if (g.state === "idle") {
        g.planeY = Math.round(g.logicalH * 0.44) + Math.sin(g.time * 2.4) * 3;
        g.planeTilt = Math.sin(g.time * 2.4) * 0.045;
        return;
      }

      if (g.state === "playing") {
        // Gentle, readable glide physics
        g.planeVy = Math.min(MAX_FALL_SPEED, g.planeVy + GRAVITY * dt);
        g.planeY += g.planeVy * dt;

        // Gentle ceiling clamp
        if (g.planeY < 2) {
          g.planeY = 2;
          if (g.planeVy < 0) g.planeVy = 0;
        }

        // Smooth pitch tilt
        const targetTilt = Math.max(-0.26, Math.min(0.32, g.planeVy / 280));
        g.planeTilt += (targetTilt - g.planeTilt) * Math.min(1, dt * 10);

        // Floor crash check
        if (g.planeY + PLANE_H >= g.logicalH - 2) {
          g.planeY = g.logicalH - PLANE_H - 2;
          triggerGameOver(g);
          return;
        }

        // White pixel exhaust trail
        if (g.tick % 4 === 0) {
          g.trails.push({ x: g.planeX + 2, y: g.planeY + 6, life: 0.45 });
        }
        for (let i = g.trails.length - 1; i >= 0; i--) {
          g.trails[i].x -= 40 * dt;
          g.trails[i].life -= dt;
          if (g.trails[i].life <= 0) g.trails.splice(i, 1);
        }

        // Mid-flight new-best pixel confetti update
        for (let i = g.confetti.length - 1; i >= 0; i--) {
          const p = g.confetti[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 65 * dt;
          p.life -= dt;
          if (p.life <= 0) g.confetti.splice(i, 1);
        }

        // Relaxed obstacle scroll & spacing
        const scrollSpeed = Math.min(MAX_SCROLL_SPEED, BASE_SCROLL_SPEED + g.score * 0.65);
        if (g.gates.length === 0) {
          spawnGate(g, g.logicalW + 34);
        } else {
          const lastGate = g.gates[g.gates.length - 1];
          if (lastGate.x <= g.logicalW - GATE_SPACING) {
            spawnGate(g, lastGate.x + GATE_SPACING + (Math.random() * 14 - 7));
          }
        }

        // Forgiving inset hitbox (~5px logical / 10px CSS combined inset margin)
        const pHitX = g.planeX + 5;
        const pHitY = g.planeY + 2.5;
        const pHitW = PLANE_W - 10;
        const pHitH = PLANE_H - 5;

        for (let i = g.gates.length - 1; i >= 0; i--) {
          const gate = g.gates[i];
          gate.x -= scrollSpeed * dt;

          // Gate cleared -> score & check mid-flight best celebration
          if (!gate.passed && gate.x + GATE_WIDTH < g.planeX + 5) {
            gate.passed = true;
            g.score += 1;
            setScore(g.score);

            if (g.score > bestRef.current) {
              setIsNewBest(true);
            }

            if (
              g.bestAtRunStart > 0 &&
              !g.celebratedThisRun &&
              g.score > g.bestAtRunStart
            ) {
              g.celebratedThisRun = true;
              spawnConfettiBurst(g);
              setShowHudCelebration(true);
              if (celebrationTimerRef.current) clearTimeout(celebrationTimerRef.current);
              celebrationTimerRef.current = setTimeout(() => {
                setShowHudCelebration(false);
              }, 1600);
            }
          }

          const gHitX = gate.x + 2.5;
          const gHitW = GATE_WIDTH - 5;
          const topHitBottom = gate.gapY - gate.gapH / 2 - 2.5;
          const bottomHitTop = gate.gapY + gate.gapH / 2 + 2.5;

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

      // Game Over smoke & lingering confetti drift
      for (let i = g.confetti.length - 1; i >= 0; i--) {
        const p = g.confetti[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 65 * dt;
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
      const wrapW = Math.max(g.logicalW + 100, 360);
      const offsetY = g.logicalH - 56;
      const t = g.time;

      const backShift = (t * 4.0) % wrapW;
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
        for (const rep of [0, wrapW]) {
          const bx = bank.x - backShift + rep;
          if (bx < -70 || bx > g.logicalW + 70) continue;
          drawCumulusCluster(ctx, bx, bank, true, offsetY);
        }
      }

      const frontShift = (t * 8.0) % wrapW;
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
        for (const rep of [0, wrapW]) {
          const fx = bank.x - frontShift + rep;
          if (fx < -72 || fx > g.logicalW + 72) continue;
          drawCumulusCluster(ctx, fx, bank, false, offsetY);
        }
      }
    };

    const renderScene = () => {
      const g = engineRef.current;

      // 1. Oceanic azure sky matching SpecimenBanner (#5CA4E6)
      ctx.fillStyle = SKY_COLOR;
      ctx.fillRect(0, 0, g.logicalW, g.logicalH);

      // 2. Drifting parallax cumulus clouds
      drawBackgroundClouds(g);

      // 3. White pixel exhaust trail
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      for (const puff of g.trails) {
        if (puff.life > 0.14 || Math.floor(puff.life * 40) % 2 === 0) {
          ctx.fillRect(Math.round(puff.x), Math.round(puff.y), 1, 1);
        }
      }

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

      // 7. Game Over charcoal smoke burst from nose
      for (const s of g.smoke) {
        ctx.fillStyle = s.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, s.life / s.maxLife));
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
      }
      ctx.globalAlpha = 1;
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

  const beatIndex = Math.min(STORY_BEATS.length - 1, Math.floor(score / 2));

  return (
    <main
      onPointerDown={handleViewportPointerDown}
      className="min-h-[100svh] bg-white flex flex-col justify-center px-5 sm:px-6 py-10 overflow-x-clip touch-manipulation select-none"
    >
      <div className="w-full max-w-[590px] mx-auto">
        {/* Top HUD Bar */}
        <div className="mb-3 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="text-[13px] font-medium text-zinc-700 hover:text-[#0268BF] transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF]/40"
          >
            ← Back to home
          </Link>

          <div className="flex items-center gap-3 sm:gap-4 font-mono text-xs tracking-tight tabular-nums">
            {showHudCelebration && (
              <span className="text-[#0268BF] font-mono text-[11px] font-semibold animate-pulse">
                NEW BEST
              </span>
            )}
            <span className="text-zinc-400">BEST {formatScore(bestScore)}</span>
            <span className={isNewBest && score > 0 ? "text-[#0268BF] font-medium" : "text-[#111111] font-medium"}>
              SCORE {formatScore(score)}
            </span>
          </div>
        </div>

        {/* Canvas Playfield (Sharp 0px corners, zero outer border/chrome) */}
        <div
          ref={containerRef}
          className="relative w-full h-[54svh] min-h-[400px] max-h-[480px] sm:h-[360px] sm:min-h-0 sm:max-h-none rounded-none bg-[#5CA4E6] overflow-hidden select-none touch-none"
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

          {/* State 3: Game Over card */}
          {gameState === "gameover" && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute inset-0 flex items-center justify-center px-5 bg-[#111111]/10"
            >
              <div className="w-full max-w-[320px] rounded-[10px] bg-white border border-zinc-200 px-6 py-5 text-center shadow-[0_12px_32px_rgba(15,23,42,0.12)]">
                <h1
                  style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
                  className="font-display font-bold text-[24px] sm:text-[26px] tracking-tight leading-[1.08] text-[#111111]"
                >
                  OFF COURSE<span className="text-[#0268BF]">.</span>
                </h1>

                <p className="mt-2 font-mono text-xs text-zinc-500 tabular-nums">
                  <span>SCORE {formatScore(score)}</span>
                  {isNewBest && score > 0 && (
                    <span className="ml-2 font-semibold text-[#0268BF]">NEW BEST</span>
                  )}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center rounded-[10px] px-4 py-2.5 min-h-[44px] text-sm font-medium border border-zinc-200 bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#0268BF] hover:text-[#0268BF] hover:bg-[#0268BF]/[0.04] transition-all duration-200 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF]"
                  >
                    Back to home
                  </Link>

                  <button
                    type="button"
                    onClick={handleRestart}
                    className="group inline-flex items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#18181B] bg-gradient-to-b from-[#2A2A2D] to-[#121214] border border-[#454549] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.14)] hover:from-[#167BD1] hover:to-[#025BA8] hover:border-[#0268BF] text-white transition-all duration-200 active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0268BF]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="w-[15px] h-[15px] text-white transition-transform duration-300 group-hover:rotate-90"
                    >
                      <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8" />
                      <path d="M21 3v5h-5" />
                    </svg>
                    <span>Fly again</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Fixed Editorial Storytelling Bar */}
        <div className="mt-3 min-h-[36px] flex items-center justify-between gap-4 border-t border-zinc-100 pt-2.5">
          {gameState === "idle" ? (
            <>
              <span className="font-mono text-[11px] text-zinc-400">
                SPACE / TAP TO CLIMB
              </span>
              <span className="font-mono text-[11px] text-zinc-400">
                YOU FOUND THE HANGAR
              </span>
            </>
          ) : (
            <div
              key={beatIndex}
              className="animate-story-unlock flex items-center justify-between gap-4 w-full px-2 -mx-2 py-0.5 rounded-[6px]"
            >
              <p className="text-[13px] text-zinc-700 font-normal leading-snug">
                {STORY_BEATS[beatIndex]}
              </p>
              <span className="font-mono text-[11px] text-[#0268BF] shrink-0 tabular-nums">
                {String(beatIndex + 1).padStart(2, "0")}/07
              </span>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
