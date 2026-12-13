import React, { useEffect, useRef } from 'react';
import { MAPS, TILES } from '../game/maps';
import type { MapId } from '../shared/types';

export interface ParchmentCallout {
  dx: number;
  dy: number;
  text: string;
}

interface ParchmentMapCanvasProps {
  mapId: MapId;
  targetX: number;
  targetY: number;
  waxColor: string;
  regionStamp?: string;
  callouts?: ParchmentCallout[];
  /** Number of tiles shown horizontally (default 19) & vertically (default 13) */
  viewW?: number;
  viewH?: number;
}

const TILE_PX = 34;

function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function isWaterTile(t: number | undefined): boolean {
  return t === TILES.WATER_A || t === TILES.WATER_B;
}

function isLavaTile(t: number | undefined): boolean {
  return t === TILES.LAVA_A || t === TILES.LAVA_B;
}

function isBuildingTile(t: number | undefined): boolean {
  return (
    t === TILES.ROOF_RED ||
    t === TILES.ROOF_BLUE ||
    t === TILES.ROOF_GREEN ||
    t === TILES.WALL_WIN ||
    t === TILES.DOOR
  );
}

/**
 * Renders an organic, hand-inked watercolor fantasy map directly from live Solara zone grids
 * onto a crisp 2x DPR canvas — zero flat geometric grid boxes!
 */
export const ParchmentMapCanvas: React.FC<ParchmentMapCanvasProps> = ({
  mapId,
  targetX,
  targetY,
  waxColor,
  regionStamp,
  callouts,
  viewW = 19,
  viewH = 13,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const mapDef = MAPS[mapId];
    if (!canvas || !mapDef) return;

    const dpr = Math.min(2, window.devicePixelRatio || 2);
    const logicalW = viewW * TILE_PX;
    const logicalH = viewH * TILE_PX;
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, logicalW, logicalH);

    const halfW = Math.floor(viewW / 2);
    const halfH = Math.floor(viewH / 2);
    const startX = Math.max(0, Math.min(mapDef.width - viewW, targetX - halfW));
    const startY = Math.max(0, Math.min(mapDef.height - viewH, targetY - halfH));

    const tileAt = (gx: number, gy: number): number | undefined => {
      if (gy < 0 || gy >= mapDef.height || gx < 0 || gx >= mapDef.width) return undefined;
      return mapDef.grid[gy]?.[gx];
    };

    // 1. Soft watercolor terrain base washes (blended organically with soft radial brushes — NO hard tile squares!)
    for (let dy = -1; dy <= viewH; dy++) {
      for (let dx = -1; dx <= viewW; dx++) {
        const gx = startX + dx;
        const gy = startY + dy;
        const t = tileAt(gx, gy);
        const cx = (dx + 0.5) * TILE_PX;
        const cy = (dy + 0.5) * TILE_PX;

        let washColor: string | null = null;
        let radius = TILE_PX * 0.92;
        if (t === TILES.MOSS_FLOOR || t === TILES.MARSH_FLOOR) {
          washColor = 'rgba(104, 134, 72, 0.28)';
        } else if (t === TILES.TALL_GRASS_A || t === TILES.TALL_GRASS_B) {
          washColor = 'rgba(116, 146, 68, 0.30)';
        } else if (t === TILES.SNOW_FLOOR || t === TILES.ICE_FLOOR) {
          washColor = t === TILES.ICE_FLOOR ? 'rgba(147, 197, 253, 0.35)' : 'rgba(241, 245, 249, 0.32)';
        } else if (t === TILES.VOLCANO_FLOOR || t === TILES.ASTRAL_FLOOR) {
          washColor = t === TILES.ASTRAL_FLOOR ? 'rgba(124, 96, 178, 0.24)' : 'rgba(120, 82, 68, 0.28)';
        } else if (t === TILES.BEACH_SAND) {
          washColor = 'rgba(225, 192, 128, 0.34)';
        } else if (t === TILES.DIRT) {
          washColor = 'rgba(176, 132, 76, 0.38)';
          radius = TILE_PX * 0.85;
        } else if (t === TILES.COBBLE || t === TILES.STAIRS) {
          washColor = 'rgba(145, 118, 86, 0.38)';
          radius = TILE_PX * 0.86;
        }

        if (washColor) {
          const grad = ctx.createRadialGradient(cx, cy, TILE_PX * 0.12, cx, cy, radius);
          grad.addColorStop(0, washColor);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 2. Hand-inked cobblestone flecks & dirt trail contour edges (organic curved stones instead of squares!)
    for (let dy = 0; dy < viewH; dy++) {
      for (let dx = 0; dx < viewW; dx++) {
        const gx = startX + dx;
        const gy = startY + dy;
        const t = tileAt(gx, gy);
        const px = dx * TILE_PX;
        const py = dy * TILE_PX;
        const h = hash2(gx, gy);

        if (t === TILES.COBBLE) {
          ctx.strokeStyle = 'rgba(84, 54, 24, 0.42)';
          ctx.fillStyle = 'rgba(186, 158, 118, 0.38)';
          ctx.lineWidth = 0.9;
          const stones = [
            [8 + h * 4, 9, 5.5, 4],
            [22 - h * 3, 12, 5.2, 4.2],
            [14 + h * 3, 24, 6.2, 4.2],
          ];
          for (const [sx, sy, rx, ry] of stones) {
            ctx.beginPath();
            ctx.ellipse(px + sx, py + sy, rx, ry, h * 0.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        } else if (t === TILES.STAIRS) {
          ctx.strokeStyle = 'rgba(82, 50, 22, 0.65)';
          ctx.lineWidth = 1.4;
          for (let s = 0; s < 4; s++) {
            const sy = py + 5 + s * 7.5;
            ctx.beginPath();
            ctx.moveTo(px + 3, sy);
            ctx.lineTo(px + TILE_PX - 3, sy);
            ctx.stroke();
          }
        } else if (t === TILES.DIRT && h > 0.45) {
          ctx.fillStyle = 'rgba(110, 74, 34, 0.34)';
          ctx.beginPath();
          ctx.arc(px + 6 + h * 20, py + 8 + hash2(gy, gx) * 18, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 3. Organic Merged Water & Lava Basins (smooth rounded ink shores + watercolor fill + wave curls!)
    const drawLiquidLayer = (predicate: (t: number | undefined) => boolean, fillMain: string, rimInk: string, waveInk: string) => {
      // Soft outer shoreline shadow & dark ink rim
      ctx.fillStyle = rimInk;
      for (let dy = -1; dy <= viewH; dy++) {
        for (let dx = -1; dx <= viewW; dx++) {
          const gx = startX + dx;
          const gy = startY + dy;
          if (!predicate(tileAt(gx, gy))) continue;
          const cx = (dx + 0.5) * TILE_PX;
          const cy = (dy + 0.5) * TILE_PX;
          ctx.beginPath();
          ctx.arc(cx, cy, TILE_PX * 0.62, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Watercolor interior fill
      ctx.fillStyle = fillMain;
      for (let dy = -1; dy <= viewH; dy++) {
        for (let dx = -1; dx <= viewW; dx++) {
          const gx = startX + dx;
          const gy = startY + dy;
          if (!predicate(tileAt(gx, gy))) continue;
          const cx = (dx + 0.5) * TILE_PX;
          const cy = (dy + 0.5) * TILE_PX;
          ctx.beginPath();
          ctx.arc(cx, cy, TILE_PX * 0.54, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Hand-inked water ripples
      ctx.strokeStyle = waveInk;
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';
      for (let dy = 0; dy < viewH; dy++) {
        for (let dx = 0; dx < viewW; dx++) {
          const gx = startX + dx;
          const gy = startY + dy;
          if (!predicate(tileAt(gx, gy))) continue;
          const h = hash2(gx, gy);
          if (h > 0.35) {
            const wx = dx * TILE_PX + 7 + h * 6;
            const wy = dy * TILE_PX + 12 + hash2(gy, gx) * 10;
            ctx.beginPath();
            ctx.moveTo(wx, wy);
            ctx.quadraticCurveTo(wx + 6, wy - 3, wx + 12, wy);
            ctx.stroke();
          }
        }
      }
    };

    drawLiquidLayer(isWaterTile, 'rgba(72, 140, 168, 0.72)', 'rgba(56, 86, 102, 0.55)', 'rgba(235, 248, 255, 0.72)');
    drawLiquidLayer(isLavaTile, 'rgba(196, 54, 28, 0.78)', 'rgba(84, 24, 14, 0.68)', 'rgba(253, 224, 71, 0.78)');

    // 4. Timber Bridges, Fences, Tall Grass Tufts, Wildflowers, Rocks & Waystones
    for (let dy = 0; dy < viewH; dy++) {
      for (let dx = 0; dx < viewW; dx++) {
        const gx = startX + dx;
        const gy = startY + dy;
        const t = tileAt(gx, gy);
        const px = dx * TILE_PX;
        const py = dy * TILE_PX;
        const cx = px + TILE_PX / 2;
        const cy = py + TILE_PX / 2;
        const h = hash2(gx, gy);

        if (t === TILES.BRIDGE) {
          ctx.fillStyle = '#9c6a38';
          ctx.strokeStyle = '#4a2b10';
          ctx.lineWidth = 1.4;
          ctx.fillRect(px + 1, py + 1, TILE_PX - 2, TILE_PX - 2);
          ctx.strokeRect(px + 1, py + 1, TILE_PX - 2, TILE_PX - 2);
          ctx.lineWidth = 1.0;
          for (let p = 1; p <= 3; p++) {
            const ly = py + (TILE_PX / 4) * p;
            ctx.beginPath();
            ctx.moveTo(px + 2, ly);
            ctx.lineTo(px + TILE_PX - 2, ly);
            ctx.stroke();
          }
        } else if (t === TILES.TALL_GRASS_A || t === TILES.TALL_GRASS_B) {
          ctx.strokeStyle = 'rgba(58, 92, 34, 0.78)';
          ctx.lineWidth = 1.35;
          ctx.lineCap = 'round';
          const tufts = [
            [cx - 8, cy + 7],
            [cx + 3, cy + 9],
            [cx - 2, cy - 1],
          ];
          for (const [tx, ty] of tufts) {
            ctx.beginPath();
            ctx.moveTo(tx - 3, ty);
            ctx.quadraticCurveTo(tx - 4, ty - 5, tx - 6, ty - 8);
            ctx.moveTo(tx, ty);
            ctx.quadraticCurveTo(tx + 0.5, ty - 6, tx + 1, ty - 9);
            ctx.moveTo(tx + 3, ty);
            ctx.quadraticCurveTo(tx + 5, ty - 5, tx + 6, ty - 7);
            ctx.stroke();
          }
        } else if (t === TILES.FLOWERS) {
          const cols = ['#be123c', '#d97706', '#7e22ce'];
          for (let f = 0; f < 3; f++) {
            ctx.fillStyle = cols[(f + Math.floor(h * 3)) % cols.length];
            ctx.beginPath();
            ctx.arc(px + 8 + f * 9, py + 11 + ((f * 7) % 13), 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (t === TILES.FENCE) {
          ctx.strokeStyle = '#5a3617';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(px + 2, cy);
          ctx.lineTo(px + TILE_PX - 2, cy);
          ctx.stroke();
          ctx.fillStyle = '#7c4d21';
          ctx.fillRect(px + 6, cy - 6, 4, 12);
          ctx.fillRect(px + TILE_PX - 10, cy - 6, 4, 12);
        } else if (t === TILES.ROCK || t === TILES.CLIFF || t === TILES.WALL_INT) {
          // Hand-shaded rocky crag / mountain outcrop symbol
          ctx.fillStyle = 'rgba(56, 46, 38, 0.25)';
          ctx.beginPath();
          ctx.ellipse(cx + 2, cy + 7, 13, 6, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = t === TILES.WALL_INT ? '#57534e' : '#7a7064';
          ctx.strokeStyle = '#2d241c';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(cx - 12, cy + 7);
          ctx.lineTo(cx - 8, cy - 6);
          ctx.lineTo(cx + 1, cy - 10);
          ctx.lineTo(cx + 10, cy - 3);
          ctx.lineTo(cx + 12, cy + 7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Ink ridge shading
          ctx.strokeStyle = 'rgba(42, 30, 20, 0.55)';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(cx + 1, cy - 10);
          ctx.lineTo(cx - 1, cy + 6);
          ctx.moveTo(cx + 2, cy - 2);
          ctx.lineTo(cx + 8, cy + 5);
          ctx.stroke();
        } else if (t === TILES.WAYSTONE) {
          // Glowing runic Waystone obelisk cartography symbol!
          ctx.fillStyle = 'rgba(14, 165, 233, 0.26)';
          ctx.beginPath();
          ctx.arc(cx, cy, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0284c7';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 14);
          ctx.lineTo(cx + 7, cy + 8);
          ctx.lineTo(cx, cy + 12);
          ctx.lineTo(cx - 7, cy + 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath();
          ctx.arc(cx, cy - 3, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 5. Detect & Draw Connected Buildings as Charming Hand-Illustrated Medieval Cottages/Halls!
    const visitedBldg = new Set<string>();
    for (let dy = 0; dy < viewH; dy++) {
      for (let dx = 0; dx < viewW; dx++) {
        const gx = startX + dx;
        const gy = startY + dy;
        const key = `${gx},${gy}`;
        if (visitedBldg.has(key) || !isBuildingTile(tileAt(gx, gy))) continue;

        // Flood-fill connected building footprint inside visible window
        const queue: Array<[number, number]> = [[dx, dy]];
        visitedBldg.add(key);
        let minDx = dx, maxDx = dx, minDy = dy, maxDy = dy;
        let roofCol = '#a34433';
        while (queue.length > 0) {
          const [cxD, cyD] = queue.shift()!;
          minDx = Math.min(minDx, cxD);
          maxDx = Math.max(maxDx, cxD);
          minDy = Math.min(minDy, cyD);
          maxDy = Math.max(maxDy, cyD);
          const tt = tileAt(startX + cxD, startY + cyD);
          if (tt === TILES.ROOF_BLUE) roofCol = '#3b6a94';
          else if (tt === TILES.ROOF_GREEN) roofCol = '#3f7a52';
          for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ndx = cxD + ox;
            const ndy = cyD + oy;
            if (ndx < -2 || ndx > viewW + 2 || ndy < -2 || ndy > viewH + 2) continue;
            const nk = `${startX + ndx},${startY + ndy}`;
            if (!visitedBldg.has(nk) && isBuildingTile(tileAt(startX + ndx, startY + ndy))) {
              visitedBldg.add(nk);
              queue.push([ndx, ndy]);
            }
          }
        }

        const bx = minDx * TILE_PX + 2;
        const by = minDy * TILE_PX + 2;
        const bw = (maxDx - minDx + 1) * TILE_PX - 4;
        const bh = (maxDy - minDy + 1) * TILE_PX - 4;

        // Ground shadow
        ctx.fillStyle = 'rgba(42, 26, 12, 0.28)';
        ctx.beginPath();
        ctx.roundRect(bx + 5, by + 6, bw, bh, 6);
        ctx.fill();

        // Timber cottage wall base
        const wallH = Math.max(14, bh * 0.42);
        ctx.fillStyle = '#e7d2a9';
        ctx.strokeStyle = '#3f240e';
        ctx.lineWidth = 1.6;
        ctx.fillRect(bx + 4, by + bh - wallH, bw - 8, wallH);
        ctx.strokeRect(bx + 4, by + bh - wallH, bw - 8, wallH);

        // Arched wooden doorway
        const doorW = Math.min(18, bw * 0.22);
        const doorH = Math.min(16, wallH * 0.72);
        ctx.fillStyle = '#5c3618';
        ctx.fillRect(bx + bw / 2 - doorW / 2, by + bh - doorH, doorW, doorH);

        // Pitched hand-drawn shingled roof
        ctx.fillStyle = roofCol;
        ctx.beginPath();
        ctx.moveTo(bx - 2, by + bh - wallH + 2);
        ctx.lineTo(bx + bw * 0.14, by + 2);
        ctx.lineTo(bx + bw * 0.86, by + 2);
        ctx.lineTo(bx + bw + 2, by + bh - wallH + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Stone chimney cap
        ctx.fillStyle = '#9a8c7b';
        ctx.fillRect(bx + bw * 0.72, by - 5, 11, 14);
        ctx.strokeRect(bx + bw * 0.72, by - 5, 11, 14);
      }
    }

    // 6. Lush Hand-Drawn Organic Trees & Sakura Blossoms (multi-lobe shaded canopies!)
    for (let dy = 0; dy < viewH; dy++) {
      for (let dx = 0; dx < viewW; dx++) {
        const gx = startX + dx;
        const gy = startY + dy;
        const t = tileAt(gx, gy);
        if (t !== TILES.TREE && t !== TILES.PINE) continue;

        const cx = (dx + 0.5) * TILE_PX + (hash2(gx, gy) - 0.5) * 4;
        const cy = (dy + 0.5) * TILE_PX + (hash2(gy, gx) - 0.5) * 4;
        const isOrchardBlossom =
          (mapId === 'sunmeadow_orchard' || mapId === 'sunmeadow_village') && hash2(gx * 3, gy * 5) < 0.28;

        // Soft canopy ground shadow
        ctx.fillStyle = 'rgba(38, 28, 16, 0.24)';
        ctx.beginPath();
        ctx.ellipse(cx + 2.5, cy + 7.5, 12.5, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        if (t === TILES.PINE) {
          // Layered evergreen pine silhouette
          ctx.fillStyle = '#335931';
          ctx.strokeStyle = '#1b3119';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 13);
          ctx.lineTo(cx + 11, cy + 7);
          ctx.lineTo(cx + 4, cy + 5);
          ctx.lineTo(cx + 9, cy + 10);
          ctx.lineTo(cx - 9, cy + 10);
          ctx.lineTo(cx - 4, cy + 5);
          ctx.lineTo(cx - 11, cy + 7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          // Multi-lobe hand-inked deciduous / sakura tree cluster
          const fillMain = isOrchardBlossom ? '#d47c94' : '#4f7a38';
          const fillLight = isOrchardBlossom ? '#f2b8c6' : '#7ba655';
          ctx.fillStyle = fillMain;
          ctx.strokeStyle = isOrchardBlossom ? '#6b293e' : '#253d18';
          ctx.lineWidth = 1.3;
          const lobes = [
            [cx - 6, cy + 1, 8.5],
            [cx + 6, cy + 1, 8.5],
            [cx, cy - 5, 9.5],
          ];
          for (const [lx, ly, lr] of lobes) {
            ctx.beginPath();
            ctx.arc(lx, ly, lr, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          // Sunlit crown highlight
          ctx.fillStyle = fillLight;
          ctx.beginPath();
          ctx.arc(cx - 2, cy - 6, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 7. Double-inked Cartographer Frame
    ctx.strokeStyle = 'rgba(78, 48, 20, 0.72)';
    ctx.lineWidth = 2.0;
    ctx.strokeRect(8, 8, logicalW - 16, logicalH - 16);
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 1.0;
    ctx.strokeStyle = 'rgba(78, 48, 20, 0.5)';
    ctx.strokeRect(13, 13, logicalW - 26, logicalH - 26);
    ctx.setLineDash([]);

    // 8. Handwritten Landmark Callout Ribbons
    if (callouts && callouts.length > 0) {
      ctx.font = 'italic bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const c of callouts) {
        const lx = Math.max(76, Math.min(logicalW - 76, (targetX + c.dx - startX + 0.5) * TILE_PX));
        const ly = Math.max(30, Math.min(logicalH - 28, (targetY + c.dy - startY + 0.5) * TILE_PX));
        const tw = Math.max(82, ctx.measureText(c.text).width + 18);
        ctx.fillStyle = 'rgba(248, 235, 204, 0.88)';
        ctx.strokeStyle = 'rgba(104, 68, 30, 0.75)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(lx - tw / 2, ly - 11, tw, 22, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#3d240b';
        ctx.fillText(c.text, lx, ly + 0.5);
      }
    }

    // 9. Ornate 8-Point Compass Rose (Top-Right)
    const crx = logicalW - 44;
    const cry = 44;
    ctx.save();
    ctx.translate(crx, cry);
    ctx.fillStyle = 'rgba(246, 232, 198, 0.86)';
    ctx.strokeStyle = '#4e2f12';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cardinal pointers
    const drawTri = (ang: number, len: number, col: string) => {
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, -len);
      ctx.lineTo(4.2, -2);
      ctx.lineTo(0, 0);
      ctx.lineTo(-4.2, -2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawTri(0, 17, '#991b1b');
    drawTri(Math.PI, 17, '#4e2f12');
    drawTri(Math.PI / 2, 16, '#6e451d');
    drawTri(-Math.PI / 2, 16, '#6e451d');
    drawTri(Math.PI / 4, 11, '#8c5e30');
    drawTri((3 * Math.PI) / 4, 11, '#8c5e30');
    drawTri(-Math.PI / 4, 11, '#8c5e30');
    drawTri((-3 * Math.PI) / 4, 11, '#8c5e30');

    ctx.fillStyle = '#f6e8c6';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4a260a';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', 0, -25);
    ctx.restore();

    // 10. Region Title Cartouche (Bottom-Left)
    if (regionStamp) {
      ctx.font = 'bold 12px Georgia, serif';
      const rw = Math.max(126, ctx.measureText(regionStamp).width + 24);
      const rx = 20;
      const ry = logicalH - 40;
      ctx.fillStyle = 'rgba(248, 235, 204, 0.92)';
      ctx.strokeStyle = '#5c3917';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(rx, ry, rw, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3d2208';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(regionStamp, rx + rw / 2, ry + 12.5);
    }

    // 11. Bold Wax-Ink Crimson X on the EXACT Clue / Dig Coordinate!
    const xPx = (targetX - startX + 0.5) * TILE_PX;
    const yPx = (targetY - startY + 0.5) * TILE_PX;
    ctx.save();
    ctx.translate(xPx, yPx);
    // Dashed wax halo ring
    ctx.fillStyle = 'rgba(185, 28, 28, 0.14)';
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.setLineDash([4, 3.5]);
    ctx.strokeStyle = waxColor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Cream contrast halo behind the X
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.9)';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11, -11);
    ctx.lineTo(11, 11);
    ctx.moveTo(11, -11);
    ctx.lineTo(-11, 11);
    ctx.stroke();

    // Rich crimson wax-ink X
    ctx.strokeStyle = waxColor;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(-11, -11);
    ctx.lineTo(11, 11);
    ctx.moveTo(11, -11);
    ctx.lineTo(-11, 11);
    ctx.stroke();
    ctx.restore();
  }, [mapId, targetX, targetY, waxColor, regionStamp, callouts, viewW, viewH]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full object-contain select-none mix-blend-multiply"
    />
  );
};
