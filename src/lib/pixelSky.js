export const SKY_COLOR = "#5CA4E6";

// 28x13 side-view red biplane sprite matrix (flying left-to-right)
// O=#8C1D18, R=#E03E2D, L=#F47158, W=#FFFFFF, C=#BCE0FD, K=#1E293B
export const BIPLANE_MATRIX = [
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

export const PLANE_W = BIPLANE_MATRIX[0].length;
export const PLANE_H = BIPLANE_MATRIX.length;

export const BIPLANE_COLORS = {
  O: "#8C1D18",
  R: "#E03E2D",
  L: "#F47158",
  W: "#FFFFFF",
  C: "#BCE0FD",
  K: "#1E293B",
};

export function drawSolidCircle(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy));
    ctx.fillRect(icx - dx, icy + dy, dx * 2 + 1, 1);
  }
}

// Top-lit 3-pass cumulus cluster with billowing top and flat horizontal base
export function drawCumulusCluster(ctx, baseX, cluster, isDistant, offsetY = 0) {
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
    // Distant horizon cloud bank (#87BDF0 base shifted (+1,+2), #C2E0FA top at (0,0))
    drawPass(1, 2, "#87BDF0", false);
    drawPass(0, 0, "#C2E0FA", false);
    return;
  }

  // Foreground 3-pass painter's offset: shading strictly on bottom-right underside
  drawPass(2, 3, "#9BC8F3", false);
  drawPass(1, 1, "#C9E2FA", false);
  drawPass(0, 0, "#FFFFFF", true);
}

// Shared 28x13 pixel biplane + optional spinning/static propeller
export function drawBiplaneSprite(ctx, px, py, propPhase, isStaticProp = false) {
  for (let row = 0; row < BIPLANE_MATRIX.length; row++) {
    const line = BIPLANE_MATRIX[row];
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (ch === ".") continue;
      ctx.fillStyle = BIPLANE_COLORS[ch];
      ctx.fillRect(px + col, py + row, 1, 1);
    }
  }

  if (isStaticProp) {
    ctx.fillStyle = "#475569";
    ctx.fillRect(px + 26, py + 4, 1, 3);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(px + 26, py + 7, 1, 1);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(px + 26, py + 8, 1, 2);
    return;
  }

  // Spinning propeller at col 26 alternating between rows 4..9 and 5..8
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
}
