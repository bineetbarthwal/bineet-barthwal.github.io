"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  SKY_COLOR,
  PLANE_W,
  PLANE_H,
  drawCumulusCluster,
  drawBiplaneSprite,
} from "@/lib/pixelSky";

const BASE_FLIGHT_SPEED = 32;
const FRAME_INTERVAL_MS = 1000 / 24;
const LAUNCH_DELAY_MS = 100;

// Explicit 4x5 integer bitmap pixel font for A-Z, comma, and space (3px for I/T, 5px for M/W)
const PIXEL_FONT = {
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
  T: ["111", "010", "010", "010", "010"],
  U: ["1001", "1001", "1001", "1001", "0110"],
  V: ["1001", "1001", "1001", "0110", "0110"],
  W: ["10001", "10001", "10101", "11011", "10001"],
  X: ["1001", "1001", "0110", "1001", "1001"],
  Y: ["1001", "1001", "0110", "0110", "0110"],
  Z: ["1111", "0010", "0100", "1000", "1111"],
  ",": ["00", "00", "00", "01", "10"],
};

const FLAG_H = 13;
const ROPE_LEN = 8;

function measureBitmapText(text) {
  let w = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === " ") {
      w += 2;
      continue;
    }
    const glyph = PIXEL_FONT[ch];
    if (!glyph) continue;
    w += glyph[0].length;
    if (i < text.length - 1) {
      w += 1;
    }
  }
  return w;
}

function createFlagAssets(text, dotColor = null) {
  const textW = measureBitmapText(text);
  const notchDepth = 5;
  const padLeft = 5;
  const dotSection = dotColor ? 7 : 0; // 3x3 dot + 4px gap
  const padRight = 5;
  const flagW = notchDepth + padLeft + dotSection + textW + padRight + 1;

  const renderVariant = (bodyColor) => {
    const c = document.createElement("canvas");
    c.width = flagW;
    c.height = FLAG_H;
    const fctx = c.getContext("2d");
    if (!fctx) return c;
    fctx.imageSmoothingEnabled = false;

    const getNotch = (y) => Math.max(0, notchDepth - Math.abs(6 - y));

    // 13px-tall cloth body with subtle swallowtail notch on far-left edge
    fctx.fillStyle = bodyColor;
    for (let y = 0; y < FLAG_H; y++) {
      const notch = getNotch(y);
      fctx.fillRect(notch, y, flagW - notch, 1);
    }

    // Crisp 1px #CBD5E1 top/bottom trim and right/notch edges
    fctx.fillStyle = "#CBD5E1";
    fctx.fillRect(0, 0, flagW, 1);
    fctx.fillRect(0, FLAG_H - 1, flagW, 1);
    fctx.fillRect(flagW - 1, 0, 1, FLAG_H);
    for (let y = 0; y < FLAG_H; y++) {
      fctx.fillRect(getNotch(y), y, 1, 1);
    }

    let cursorX = notchDepth + padLeft;

    if (dotColor) {
      fctx.fillStyle = dotColor;
      fctx.fillRect(cursorX, 5, 3, 3);
      cursorX += dotSection;
    }

    // Crisp #18181B bitmap text vertically centered with 4px top/bottom margin (y = 4..8)
    fctx.fillStyle = "#18181B";
    const textY = 4;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === " ") {
        cursorX += 2;
        continue;
      }
      const glyph = PIXEL_FONT[ch];
      if (!glyph) continue;
      const gw = glyph[0].length;
      for (let gy = 0; gy < glyph.length; gy++) {
        for (let gx = 0; gx < gw; gx++) {
          if (glyph[gy][gx] === "1") {
            fctx.fillRect(cursorX + gx, textY + gy, 1, 1);
          }
        }
      }
      cursorX += gw + 1;
    }

    return c;
  };

  return {
    width: flagW,
    trailEnd: notchDepth + 4,
    normal: renderVariant("#FFFFFF"),
    shaded: renderVariant("#EEF3F8"),
  };
}

function drawPixelLine(ctx, x0, y0, x1, y1, color) {
  ctx.fillStyle = color;
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const sx = ix0 < ix1 ? 1 : -1;
  const dy = -Math.abs(iy1 - iy0);
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx + dy;

  while (true) {
    ctx.fillRect(ix0, iy0, 1, 1);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      ix0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

function isPointInBox(pt, box) {
  return Boolean(
    pt &&
      box &&
      pt.x >= box.x &&
      pt.x <= box.x + box.width &&
      pt.y >= box.y &&
      pt.y <= box.y + box.height
  );
}

export default function SpecimenBanner() {
  const router = useRouter();
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const planeHitboxRef = useRef({ x: -100, y: -100, width: 0, height: 0 });
  const pointerRef = useRef(null);
  const isLaunchingRef = useRef(false);
  const hasPrefetchedRef = useRef(false);
  const launchTimeoutRef = useRef(null);
  const startLaunchRef = useRef(null);
  const [isPressed, setIsPressed] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);

  // Warm /fly RSC payload and SkyGame client bundle ahead of time
  useEffect(() => {
    let cancelled = false;
    const warmFlyRoute = () => {
      if (cancelled) return;
      hasPrefetchedRef.current = true;
      router.prefetch("/fly", {
        onInvalidate: () => {
          hasPrefetchedRef.current = false;
          warmFlyRoute();
        },
      });
    };
    warmFlyRoute();
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const flagPass1 = createFlagAssets("HI, I AM BINEET", null);
    const flagPass2 = createFlagAssets("AVAILABLE FOR WORK", "#22C55E");
    const flagPass3 = createFlagAssets(
      isCoarsePointer ? "TAP TO FLY" : "CLICK TO FLY",
      "#0268BF"
    );
    const flagPasses = [flagPass1, flagPass2, flagPass3];

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = reducedMotionQuery.matches;

    let logicalW = 270;
    let logicalH = 56;
    let isHovered = false;
    let speedMultiplier = 1;
    let passIndex = 0;
    let flightX = 140;
    let hasInitialized = false;
    let time = 0;
    let tickCount = 0;
    let lastDrawTime = 0;
    let rafId = null;

    const getPlaneBaseY = () => (logicalH > 56 ? 18 : 14);

    const contrails = [];
    const exhaustPuffs = [];
    const puffScheduleMs = [0, 22, 48, 72];
    let launch = null;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      logicalW = Math.max(120, Math.round(rect.width / 2));
      logicalH = window.innerWidth < 640 ? 66 : 56;
      canvas.width = logicalW;
      canvas.height = logicalH;
      ctx.imageSmoothingEnabled = false;

      if (!hasInitialized) {
        flightX = Math.round(logicalW * 0.56);
        hasInitialized = true;
      }

      if (reduceMotion) {
        const centeredX = Math.round((logicalW + flagPass2.width + ROPE_LEN - PLANE_W) / 2);
        drawScene(1.2, centeredX, 0, true, flagPass2);
      }
    };

    const drawClouds = (t) => {
      const wrapW = Math.max(logicalW + 96, 360);
      const cloudOffsetY = logicalH - 56;

      // 2-3 slower distant pale-blue cloud banks low along the horizon
      const backShift = (t * 2.0) % wrapW;
      const distantBanks = [
        {
          x: 24,
          baseY: 50,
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
          x: 146,
          baseY: 51,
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
        {
          x: 266,
          baseY: 50,
          minX: 4,
          maxX: 50,
          puffs: [
            [8, 48, 8, true],
            [18, 44, 10, false],
            [29, 43, 10, false],
            [40, 46, 9, false],
            [46, 49, 7, true],
          ],
        },
      ];

      for (const bank of distantBanks) {
        for (const rep of [0, wrapW]) {
          const bx = bank.x - backShift + rep;
          if (bx < -70 || bx > logicalW + 70) continue;
          drawCumulusCluster(ctx, bx, bank, true, cloudOffsetY);
        }
      }

      // 3-4 bright white foreground cumulus clouds along bottom & peeking from left/right edges
      const frontShift = (t * 4.0) % wrapW;
      const foregroundBanks = [
        {
          x: -6,
          baseY: 53,
          minX: 2,
          maxX: 54,
          puffs: [
            [8, 46, 9, true],
            [16, 39, 11, false],
            [28, 41, 12, false],
            [38, 46, 9, true],
            [48, 50, 8, true],
          ],
        },
        {
          x: 88,
          baseY: 54,
          minX: 4,
          maxX: 60,
          puffs: [
            [10, 51, 8, true],
            [20, 46, 11, false],
            [32, 44, 12, false],
            [44, 47, 10, false],
            [54, 51, 8, true],
          ],
        },
        {
          x: 192,
          baseY: 53,
          minX: 4,
          maxX: 62,
          puffs: [
            [10, 50, 8, true],
            [20, 45, 11, false],
            [33, 42, 13, false],
            [46, 46, 10, false],
            [56, 50, 8, true],
          ],
        },
        {
          x: 294,
          baseY: 53,
          minX: 2,
          maxX: 56,
          puffs: [
            [8, 48, 8, true],
            [18, 41, 11, false],
            [30, 40, 12, false],
            [42, 45, 10, false],
            [50, 50, 8, true],
          ],
        },
      ];

      for (const bank of foregroundBanks) {
        for (const rep of [0, wrapW]) {
          const fx = bank.x - frontShift + rep;
          if (fx < -72 || fx > logicalW + 72) continue;
          drawCumulusCluster(ctx, fx, bank, false, cloudOffsetY);
        }
      }

      // Soft static edge-framing cumulus banks peeking in from left & right borders
      const leftEdgeCluster = {
        baseY: 54,
        minX: -14,
        maxX: 26,
        puffs: [
          [-4, 24, 10, false],
          [6, 30, 9, false],
          [-2, 37, 11, true],
          [10, 41, 9, false],
          [18, 49, 8, true],
          [4, 49, 10, true],
        ],
      };
      drawCumulusCluster(ctx, 0, leftEdgeCluster, false, cloudOffsetY);

      const rightEdgeCluster = {
        baseY: 54,
        minX: -26,
        maxX: 14,
        puffs: [
          [4, 23, 10, false],
          [-6, 29, 9, false],
          [2, 37, 11, true],
          [-10, 41, 9, false],
          [-18, 49, 8, true],
          [-4, 49, 10, true],
        ],
      };
      drawCumulusCluster(ctx, logicalW, rightEdgeCluster, false, cloudOffsetY);
    };

    const drawFlagStrip = (t, activeFlag, leftX, baseY) => {
      const flagW = activeFlag.width;
      let minFlagY = baseY;
      let maxFlagY = baseY + FLAG_H;

      for (let sx = 0; sx < flagW; sx++) {
        const distFromRope = flagW - 1 - sx;
        const ropeRamp = Math.min(1, distFromRope / 12);
        const amplitude = sx < activeFlag.trailEnd ? 1.8 : 1.0 * ropeRamp;
        const wave = Math.sin(t * 4.2 - distFromRope * 0.065);
        const stripOffsetY = Math.round(wave * amplitude);
        const isTrough = wave > 0.35 && distFromRope >= 12;
        const stripY = baseY + stripOffsetY;

        if (stripY < minFlagY) minFlagY = stripY;
        if (stripY + FLAG_H > maxFlagY) maxFlagY = stripY + FLAG_H;

        ctx.drawImage(
          isTrough ? activeFlag.shaded : activeFlag.normal,
          sx,
          0,
          1,
          FLAG_H,
          leftX + sx,
          stripY,
          1,
          FLAG_H
        );
      }

      return { minFlagY, maxFlagY };
    };

    const drawScene = (t, rawPlaneX, tCount, isStatic, activeFlag, launchFrame = null) => {
      // 1. Sky fill (#5CA4E6)
      ctx.fillStyle = SKY_COLOR;
      ctx.fillRect(0, 0, logicalW, logicalH);

      // 2. Top-lit 3-pass cumulus clouds
      drawClouds(t);

      const px = Math.round(rawPlaneX);
      const bobY = isStatic || launchFrame ? 0 : Math.round(Math.sin(t * 2.4) * 0.7);
      const py = launchFrame ? launchFrame.planeY : getPlaneBaseY() + bobY;

      // 3. Subtle dotted 1x1 white contrails trailing from wingtip and tail
      if (!isStatic) {
        ctx.fillStyle = "#FFFFFF";
        for (let i = contrails.length - 1; i >= 0; i--) {
          const puff = contrails[i];
          if (puff.life <= 0) {
            contrails.splice(i, 1);
            continue;
          }
          if (puff.life > 3 || puff.life % 2 === 0) {
            ctx.fillRect(Math.round(puff.x), Math.round(puff.y), 1, 1);
          }
        }
      }

      if (launchFrame) {
        // 4a. Fade & detach trailing flag cleanly over the first ~100ms
        if (launchFrame.flagAlpha > 0) {
          ctx.save();
          ctx.globalAlpha = launchFrame.flagAlpha;
          const detachedLeft = Math.round(launchFrame.detachedFlagLeftX);
          const detachedY = Math.round(launchFrame.detachedFlagBaseY);
          const stubRight = detachedLeft + launchFrame.detachedFlag.width + 2;
          drawPixelLine(ctx, stubRight, detachedY + 5, stubRight - 3, detachedY + 2, "#475569");
          drawPixelLine(ctx, stubRight, detachedY + 6, stubRight - 3, detachedY + 10, "#475569");
          drawFlagStrip(
            launchFrame.detachedTime,
            launchFrame.detachedFlag,
            detachedLeft,
            detachedY
          );
          ctx.restore();
        }

        // 4b. Crisp 2x2 / 3x3 white exhaust puffs trailing behind the tail
        ctx.fillStyle = "#FFFFFF";
        for (const puff of exhaustPuffs) {
          const drawSize = puff.age > 210 ? Math.max(2, puff.size - 1) : puff.size;
          ctx.fillRect(Math.round(puff.x), Math.round(puff.y), drawSize, drawSize);
        }

        // 5. Pitched 28x13 red biplane ascending to the right
        ctx.save();
        ctx.translate(px + 14, py + 7);
        ctx.rotate(launchFrame.pitchRad);
        drawBiplaneSprite(ctx, -14, -7, tCount % 2);
        ctx.restore();

        if (pointerRef.current) {
          canvas.style.cursor = "pointer";
        }
        return;
      }

      // 4. Crisp 1px dark-grey V-bridle (8px) + gently waving 13px cloth flag
      const flagW = activeFlag.width;
      const flagRightX = px - ROPE_LEN;
      const flagLeftX = flagRightX - flagW;
      const flagBaseY = py;
      const ropeAttachX = flagRightX - 1;

      drawPixelLine(ctx, px + 1, py + 5, ropeAttachX, flagBaseY + 2, "#475569");
      drawPixelLine(ctx, px + 1, py + 6, ropeAttachX, flagBaseY + 10, "#475569");

      const { minFlagY, maxFlagY } = drawFlagStrip(t, activeFlag, flagLeftX, flagBaseY);

      // 5. 28x13 side-view red biplane + spinning prop
      drawBiplaneSprite(ctx, px, py, Math.floor(tCount / 2) % 2);

      // Update live CSS-pixel hitbox covering biplane + trailing banner (with 8px padding)
      const combinedLeft = flagLeftX;
      const combinedRight = px + PLANE_W;
      const combinedTop = Math.min(py, minFlagY);
      const combinedBottom = Math.max(py + PLANE_H, maxFlagY);
      const scaleX = (canvas.clientWidth || logicalW * 2) / logicalW;
      const scaleY = (canvas.clientHeight || logicalH * 2) / logicalH;
      const pad = 8;
      planeHitboxRef.current = {
        x: combinedLeft * scaleX - pad,
        y: combinedTop * scaleY - pad,
        width: (combinedRight - combinedLeft) * scaleX + pad * 2,
        height: (combinedBottom - combinedTop) * scaleY + pad * 2,
      };
      if (pointerRef.current) {
        canvas.style.cursor = isPointInBox(pointerRef.current, planeHitboxRef.current)
          ? "pointer"
          : "default";
      }
    };

    const tick = (now) => {
      if (reduceMotion) {
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(tick);

      if (!launch?.active && now - lastDrawTime < FRAME_INTERVAL_MS) return;
      const dt =
        lastDrawTime === 0
          ? FRAME_INTERVAL_MS / 1000
          : Math.min(0.1, (now - lastDrawTime) / 1000);
      lastDrawTime = now;

      time += dt;
      tickCount += 1;

      if (launch?.active) {
        const elapsed = Math.max(0, now - launch.startedAt);
        const progress = Math.min(1, elapsed / LAUNCH_DELAY_MS);
        const accelSpeed = launch.startSpeed + 420 * (progress * progress);
        flightX += dt * accelSpeed;

        const pitchProgress = Math.min(1, elapsed / 55);
        const pitchEase = 1 - Math.pow(1 - pitchProgress, 2);
        const pitchRad = ((-8 * Math.PI) / 180) * pitchEase;
        const climbY = -Math.sin(Math.abs(pitchRad)) * ((flightX - launch.startFlightX) * 0.85);

        const px = Math.round(flightX);
        const py = Math.round(launch.startBaseY + climbY);

        while (
          launch.nextPuffIndex < puffScheduleMs.length &&
          elapsed >= puffScheduleMs[launch.nextPuffIndex]
        ) {
          const idx = launch.nextPuffIndex;
          exhaustPuffs.push({
            x: px - (idx % 2),
            y: py + 6 + ((idx % 3) - 1),
            size: idx % 2 === 0 ? 3 : 2,
            vx: -26 - idx * 5,
            vy: 4 + (idx % 2) * 3,
            age: 0,
          });
          launch.nextPuffIndex += 1;
        }

        for (let i = 0; i < exhaustPuffs.length; i++) {
          exhaustPuffs[i].x += exhaustPuffs[i].vx * dt;
          exhaustPuffs[i].y += exhaustPuffs[i].vy * dt;
          exhaustPuffs[i].age += dt * 1000;
        }

        const flagProgress = Math.min(1, elapsed / 65);
        drawScene(time, flightX, tickCount, false, launch.detachedFlag, {
          planeY: py,
          pitchRad,
          flagAlpha: Math.max(0, 1 - flagProgress),
          detachedFlag: launch.detachedFlag,
          detachedFlagLeftX: launch.detachedFlagLeftX - flagProgress * 3,
          detachedFlagBaseY: launch.detachedFlagBaseY + flagProgress * 1.5,
          detachedTime: launch.detachedTime,
        });
        return;
      }

      const targetMult = isHovered ? 0.5 : 1;
      speedMultiplier += (targetMult - speedMultiplier) * 0.18;

      const activeFlag = flagPasses[passIndex];
      flightX += dt * BASE_FLIGHT_SPEED * speedMultiplier;

      if (flightX - (activeFlag.width + ROPE_LEN) > logicalW + 8) {
        passIndex = (passIndex + 1) % flagPasses.length;
        flightX = -PLANE_W - 4;
      }

      const px = Math.round(flightX);
      const py = getPlaneBaseY() + Math.round(Math.sin(time * 2.4) * 0.7);

      // Update & emit subtle dotted 1x1 white contrails behind wingtip and tail
      for (let i = 0; i < contrails.length; i++) {
        contrails[i].x -= dt * 12;
        contrails[i].life -= 1;
      }
      if (tickCount % 3 === 0) {
        contrails.push({ x: px + 10, y: py + 1, life: 10 });
        contrails.push({ x: px, y: py + 5, life: 9 });
      }

      drawScene(time, flightX, tickCount, false, activeFlag);
    };

    startLaunchRef.current = () => {
      const activeFlag = flagPasses[passIndex];
      const startBobY = Math.round(Math.sin(time * 2.4) * 0.7);
      const startBaseY = getPlaneBaseY() + startBobY;
      const px = Math.round(flightX);
      exhaustPuffs.length = 0;
      launch = {
        active: true,
        startedAt: performance.now(),
        startFlightX: flightX,
        startBaseY,
        startSpeed: BASE_FLIGHT_SPEED * speedMultiplier,
        detachedFlag: activeFlag,
        detachedFlagLeftX: px - ROPE_LEN - activeFlag.width,
        detachedFlagBaseY: startBaseY,
        detachedTime: time,
        nextPuffIndex: 0,
      };
    };

    const handleMouseEnter = () => {
      isHovered = true;
    };

    const handleMouseLeave = () => {
      isHovered = false;
    };

    const handleMotionChange = (e) => {
      reduceMotion = e.matches;
      if (reduceMotion) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        const centeredX = Math.round((logicalW + flagPass2.width + ROPE_LEN - PLANE_W) / 2);
        drawScene(1.2, centeredX, 0, true, flagPass2);
      } else if (rafId === null) {
        lastDrawTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    container.addEventListener("mouseenter", handleMouseEnter);
    container.addEventListener("mouseleave", handleMouseLeave);
    reducedMotionQuery.addEventListener("change", handleMotionChange);

    if (!reduceMotion) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      ro.disconnect();
      container.removeEventListener("mouseenter", handleMouseEnter);
      container.removeEventListener("mouseleave", handleMouseLeave);
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (launchTimeoutRef.current !== null) {
        clearTimeout(launchTimeoutRef.current);
        launchTimeoutRef.current = null;
      }
      isLaunchingRef.current = false;
      startLaunchRef.current = null;
      setIsLaunching(false);
      setIsPressed(false);
    };
  }, []);

  const warmPrefetchOnce = () => {
    if (hasPrefetchedRef.current) return;
    hasPrefetchedRef.current = true;
    router.prefetch("/fly", {
      onInvalidate: () => {
        hasPrefetchedRef.current = false;
      },
    });
  };

  const getCanvasPoint = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleCanvasMouseMove = (e) => {
    const canvas = canvasRef.current;
    const pt = getCanvasPoint(e);
    pointerRef.current = pt;
    const overHitbox = isPointInBox(pt, planeHitboxRef.current);
    if (overHitbox) {
      warmPrefetchOnce();
    }
    if (canvas) {
      canvas.style.cursor = overHitbox ? "pointer" : "default";
    }
  };

  const handleCanvasMouseLeave = () => {
    pointerRef.current = null;
    setIsPressed(false);
    if (canvasRef.current) {
      canvasRef.current.style.cursor = "default";
    }
  };

  const handleCanvasPointerDown = (e) => {
    if (isLaunchingRef.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const pt = getCanvasPoint(e);
    if (!isPointInBox(pt, planeHitboxRef.current)) return;

    warmPrefetchOnce();
    setIsPressed(true);
  };

  const clearPressState = () => {
    setIsPressed(false);
  };

  const handleCanvasClick = (e) => {
    setIsPressed(false);
    if (isLaunchingRef.current) return;
    const pt = getCanvasPoint(e);
    if (!isPointInBox(pt, planeHitboxRef.current)) return;

    isLaunchingRef.current = true;
    setIsLaunching(true);
    warmPrefetchOnce();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push("/fly");
      return;
    }

    startLaunchRef.current?.();
    launchTimeoutRef.current = window.setTimeout(() => {
      router.push("/fly");
    }, LAUNCH_DELAY_MS);
  };

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Pixel-art red biplane towing alternating Hi I am Bineet and Available for work banners across a cumulus cloud sky"
      className="-mx-5 w-[calc(100%+2.5rem)] h-[132px] sm:mx-0 sm:w-full sm:h-[114px] rounded-none bg-[#5CA4E6] overflow-hidden relative select-none"
    >
      <canvas
        ref={canvasRef}
        onMouseMove={handleCanvasMouseMove}
        onMouseLeave={handleCanvasMouseLeave}
        onPointerDown={handleCanvasPointerDown}
        onPointerUp={clearPressState}
        onPointerCancel={clearPressState}
        onClick={handleCanvasClick}
        className={`w-full h-full block rounded-none touch-manipulation transition-[transform,opacity] duration-150 ease-out ${
          isPressed
            ? "scale-[0.99] opacity-90"
            : isLaunching
              ? "opacity-90"
              : "scale-100 opacity-100"
        }`}
        style={{ imageRendering: "pixelated" }}
      />
    </div>
  );
}
