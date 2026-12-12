"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const BASE_FLIGHT_SPEED = 32;
const FRAME_INTERVAL_MS = 1000 / 24;

// 28x13 side-view red biplane sprite matrix (flying left-to-right)
// O=#8C1D18, R=#E03E2D, L=#F47158, W=#FFFFFF, C=#BCE0FD, K=#1E293B
const BIPLANE_MATRIX = [
  "...........OOOOOOOOOO.......",
  "..........OLWLLLLLLRRO......",
  "..........ORWRRRRRRRRO......",
  ".OOO........K......K........",
  ".ORRO.....OKCCKO...K..OOO...",
  ".ORROOOOOORRRRRRRRRLLLLROK..",
  "..ORRRRRRRRRRRRRRRRRRRRRKK..",
  "..ORRRRRRRRRRRRRRRRRRRRRKK..",
  "...OOOOOOOOOOOOOOOOOOOOOK...",
  "...........ORWRRRRRRRO......",
  "............OOOOOOOOO.......",
  "..............K....K........",
  ".............KK...KK........",
];

const SPRITE_COLORS = {
  O: "#8C1D18",
  R: "#E03E2D",
  L: "#F47158",
  W: "#FFFFFF",
  C: "#BCE0FD",
  K: "#1E293B",
};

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
const PLANE_W = 28;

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

function createFlagAssets(text, withGreenDot) {
  const textW = measureBitmapText(text);
  const notchDepth = 5;
  const padLeft = 5;
  const dotSection = withGreenDot ? 7 : 0; // 3x3 dot + 4px gap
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

    if (withGreenDot) {
      fctx.fillStyle = "#22C55E";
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

function drawSolidCircle(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy));
    ctx.fillRect(icx - dx, icy + dy, dx * 2 + 1, 1);
  }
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

// Top-lit 3-pass cumulus cluster with billowing top and flat horizontal base
function drawCumulusCluster(ctx, baseX, cluster, isDistant, offsetY = 0) {
  const { puffs, baseY, minX, maxX } = cluster;

  const drawPass = (ox, oy, color, shrinkLower) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(baseX + minX + ox), Math.round(baseY + offsetY - 4 + oy), maxX - minX, 8);
    for (const [px, py, r, isLower] of puffs) {
      const rad = shrinkLower && isLower ? Math.max(4, r - 1) : r;
      drawSolidCircle(ctx, baseX + px + ox, py + offsetY + oy, rad, color);
    }
  };

  if (isDistant) {
    // Distant horizon cloud bank (#8AB6F4 base shifted (+1,+2), #B8DAFC top at (0,0))
    drawPass(1, 2, "#8AB6F4", false);
    drawPass(0, 0, "#B8DAFC", false);
    return;
  }

  // Foreground 3-pass painter's offset: shading strictly on bottom-right underside
  drawPass(2, 3, "#94BDF5", false); // Pass 1: Deep shadow
  drawPass(1, 1, "#CAE4FE", false); // Pass 2: Mid-tone
  drawPass(0, 0, "#FFFFFF", true);  // Pass 3: Bright white top highlight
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

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const flagPass1 = createFlagAssets("HI, I AM BINEET", false);
    const flagPass2 = createFlagAssets("AVAILABLE FOR WORK", true);

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = reducedMotionQuery.matches;

    let logicalW = 270;
    let logicalH = 56;
    let isHovered = false;
    let speedMultiplier = 1;
    let passCount = 1;
    let flightX = 140;
    let hasInitialized = false;
    let time = 0;
    let tickCount = 0;
    let lastDrawTime = 0;
    let rafId = null;

    const getPlaneBaseY = () => (logicalH < 56 ? 9 : 14);

    const contrails = [];

    const resize = () => {
      const rect = container.getBoundingClientRect();
      logicalW = Math.max(120, Math.round(rect.width / 2));
      logicalH = window.innerWidth < 640 ? 46 : 56;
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
      const cloudOffsetY = logicalH < 56 ? -6 : 0;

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

    const drawBiplane = (px, py, tCount) => {
      // Optional sprite swap point: replace matrix loop with ctx.drawImage(biplaneImg, px, py) for /biplane.png
      for (let row = 0; row < BIPLANE_MATRIX.length; row++) {
        const line = BIPLANE_MATRIX[row];
        for (let col = 0; col < line.length; col++) {
          const ch = line[col];
          if (ch === ".") continue;
          ctx.fillStyle = SPRITE_COLORS[ch];
          ctx.fillRect(px + col, py + row, 1, 1);
        }
      }

      // Spinning propeller at col 26 alternating between rows 4..9 and 5..8
      const propPhase = Math.floor(tCount / 2) % 2;
      if (propPhase === 0) {
        ctx.fillStyle = "#E2E8F0";
        ctx.fillRect(px + 26, py + 4, 1, 6);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(px + 26, py + 5, 1, 4);
      } else {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(px + 26, py + 5, 1, 4);
        ctx.fillStyle = "#E2E8F0";
        ctx.fillRect(px + 26, py + 6, 1, 2);
      }
    };

    const drawScene = (t, rawPlaneX, tCount, isStatic, activeFlag) => {
      // 1. Sky fill (#6796E8)
      ctx.fillStyle = "#6796E8";
      ctx.fillRect(0, 0, logicalW, logicalH);

      // 2. Top-lit 3-pass cumulus clouds
      drawClouds(t);

      const px = Math.round(rawPlaneX);
      const bobY = isStatic ? 0 : Math.round(Math.sin(t * 2.4) * 0.7);
      const py = getPlaneBaseY() + bobY;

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

      // 4. Crisp 1px dark-grey V-bridle (8px) + gently waving 13px cloth flag
      const flagW = activeFlag.width;
      const flagRightX = px - ROPE_LEN;
      const flagLeftX = flagRightX - flagW;
      const flagBaseY = py;
      const ropeAttachX = flagRightX - 1;

      drawPixelLine(ctx, px + 1, py + 5, ropeAttachX, flagBaseY + 2, "#475569");
      drawPixelLine(ctx, px + 1, py + 6, ropeAttachX, flagBaseY + 10, "#475569");

      for (let sx = 0; sx < flagW; sx++) {
        const distFromRope = flagW - 1 - sx;
        const ropeRamp = Math.min(1, distFromRope / 12);
        const amplitude = sx < activeFlag.trailEnd ? 1.8 : 1.0 * ropeRamp;
        const wave = Math.sin(t * 4.2 - distFromRope * 0.065);
        const stripOffsetY = Math.round(wave * amplitude);
        const isTrough = wave > 0.35 && distFromRope >= 12;

        ctx.drawImage(
          isTrough ? activeFlag.shaded : activeFlag.normal,
          sx,
          0,
          1,
          FLAG_H,
          flagLeftX + sx,
          flagBaseY + stripOffsetY,
          1,
          FLAG_H
        );
      }

      // 5. 28x13 side-view red biplane + spinning prop
      drawBiplane(px, py, tCount);

      // Update live CSS-pixel hitbox around biplane sprite (with 10px padding)
      const scaleX = (canvas.clientWidth || logicalW * 2) / logicalW;
      const scaleY = (canvas.clientHeight || logicalH * 2) / logicalH;
      const pad = 10;
      planeHitboxRef.current = {
        x: px * scaleX - pad,
        y: py * scaleY - pad,
        width: BIPLANE_MATRIX[0].length * scaleX + pad * 2,
        height: BIPLANE_MATRIX.length * scaleY + pad * 2,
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

      if (now - lastDrawTime < FRAME_INTERVAL_MS) return;
      const dt =
        lastDrawTime === 0
          ? FRAME_INTERVAL_MS / 1000
          : Math.min(0.1, (now - lastDrawTime) / 1000);
      lastDrawTime = now;

      const targetMult = isHovered ? 0.5 : 1;
      speedMultiplier += (targetMult - speedMultiplier) * 0.18;

      time += dt;
      tickCount += 1;

      const activeFlag = passCount % 2 === 1 ? flagPass1 : flagPass2;
      flightX += dt * BASE_FLIGHT_SPEED * speedMultiplier;

      if (flightX - (activeFlag.width + ROPE_LEN) > logicalW + 8) {
        passCount += 1;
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
    };
  }, []);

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
    if (canvas) {
      canvas.style.cursor = isPointInBox(pt, planeHitboxRef.current) ? "pointer" : "default";
    }
  };

  const handleCanvasMouseLeave = () => {
    pointerRef.current = null;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = "default";
    }
  };

  const handleCanvasClick = (e) => {
    const pt = getCanvasPoint(e);
    if (isPointInBox(pt, planeHitboxRef.current)) {
      router.push("/404");
    }
  };

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Pixel-art red biplane towing alternating Hi I am Bineet and Available for work banners across a cumulus cloud sky"
      className="w-full h-[92px] sm:h-[114px] rounded-none border border-zinc-200/80 bg-[#6796E8] overflow-hidden relative select-none"
    >
      <canvas
        ref={canvasRef}
        onMouseMove={handleCanvasMouseMove}
        onMouseLeave={handleCanvasMouseLeave}
        onClick={handleCanvasClick}
        className="w-full h-full block rounded-none"
        style={{ imageRendering: "pixelated" }}
      />
    </div>
  );
}
