import React, { useEffect, useRef, useState } from 'react';
import { MAPS, TILES } from '../game/maps';
import {
  ORGANIC_SCALE,
  renderOrganicGroundCanvas,
  type PaintedTerrainPack,
} from '../game/organicTerrain';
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
  /** Number of tiles shown horizontally (default 21) & vertically (default 14) */
  viewW?: number;
  viewH?: number;
}

const TILE_PX = 34;

// Module-level cached real game terrain pack + rendered organic map snapshots so Treasure & Clue maps
// show the EXACT real hand-painted terrain (just like the World Atlas & live overworld) instantaneously!
interface LoadedMapAssets {
  pack: PaintedTerrainPack;
  pine?: HTMLImageElement;
  oak?: HTMLImageElement;
  blossom?: HTMLImageElement;
  cottage?: HTMLImageElement;
  sanctuary?: HTMLImageElement;
  shop?: HTMLImageElement;
  waystone?: HTMLImageElement;
  mountainCave?: HTMLImageElement;
}

let cachedAssets: LoadedMapAssets | null = null;
let assetsPromise: Promise<LoadedMapAssets> | null = null;
const mapCanvasCache = new Map<MapId, HTMLCanvasElement>();

function loadImg(src: string): Promise<HTMLImageElement | undefined> {
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => resolve(undefined);
    im.src = src;
  });
}

function ensureMapAssets(): Promise<LoadedMapAssets> {
  if (cachedAssets) return Promise.resolve(cachedAssets);
  if (!assetsPromise) {
    assetsPromise = Promise.all([
      loadImg('/terrain/tex-meadow-grass.jpg?v=p3'),
      loadImg('/terrain/tex-dirt-trail.jpg?v=p3'),
      loadImg('/terrain/tex-cobble.jpg?v=p3'),
      loadImg('/terrain/tex-water.jpg?v=p3'),
      loadImg('/terrain/tex-forest-moss.jpg?v=p3'),
      loadImg('/terrain/tex-cliff-ledge.jpg?v=hd1'),
      loadImg('/terrain/tex-stone-stairs.jpg?v=hd1'),
      loadImg('/terrain/tex-flagstone-path.jpg?v=hd1'),
      loadImg('/terrain/tex-trodden-earth.jpg?v=hd1'),
      loadImg('/sprites/prop-tall-grass.png?v=p3'),
      loadImg('/sprites/prop-boulder.png?v=p3'),
      loadImg('/sprites/prop-canyon-rock.png?v=hd8'),
      loadImg('/sprites/prop-flower-bush.png?v=p3'),
      loadImg('/sprites/prop-signpost.png?v=hd8'),
      loadImg('/sprites/prop-fence.png?v=hd9'),
      loadImg('/sprites/prop-tree-pine.png?v=hd2'),
      loadImg('/sprites/prop-tree-oak.png?v=hd2'),
      loadImg('/sprites/prop-tree-blossom.png?v=hd2'),
      loadImg('/sprites/prop-cottage.png?v=hd4'),
      loadImg('/sprites/prop-sanctuary.png?v=hd4'),
      loadImg('/sprites/prop-shop.png?v=hd4'),
      loadImg('/sprites/prop-waystone.png?v=hd1'),
      loadImg('/sprites/prop-mountain-cave-east.png?v=hd1'),
    ]).then(
      ([
        meadowGrass,
        dirtTrail,
        cobble,
        water,
        forestMoss,
        cliffLedgeTex,
        stoneStairsTex,
        flagstonePath,
        troddenEarth,
        tallGrassProp,
        boulderProp,
        canyonRockProp,
        flowerBushProp,
        signpostProp,
        fenceProp,
        pine,
        oak,
        blossom,
        cottage,
        sanctuary,
        shop,
        waystone,
        mountainCave,
      ]) => {
        cachedAssets = {
          pack: {
            meadowGrass,
            dirtTrail,
            cobble,
            water,
            forestMoss,
            cliffLedgeTex,
            stoneStairsTex,
            flagstonePath,
            troddenEarth,
            tallGrassProp,
            boulderProp,
            canyonRockProp,
            flowerBushProp,
            signpostProp,
            fenceProp,
          },
          pine,
          oak,
          blossom,
          cottage,
          sanctuary,
          shop,
          waystone,
          mountainCave,
        };
        return cachedAssets;
      },
    );
  }
  return assetsPromise;
}

function getRenderedZoneCanvas(mapId: MapId, assets: LoadedMapAssets): HTMLCanvasElement | null {
  const cached = mapCanvasCache.get(mapId);
  if (cached) return cached;
  const mapDef = MAPS[mapId];
  if (!mapDef) return null;
  const cvs = renderOrganicGroundCanvas(mapDef, assets.pack);
  mapCanvasCache.set(mapId, cvs);
  return cvs;
}

/**
 * Renders an authentic overhead map snapshot using the EXACT real hand-painted overworld terrain
 * (curved ponds, dirt roads, stone stairs, cliffs, pines, cottages & Waystones) styled cleanly
 * like a vintage explorer's parchment map with an unmistakable crimson X marking the spot!
 */
export const ParchmentMapCanvas: React.FC<ParchmentMapCanvasProps> = ({
  mapId,
  targetX,
  targetY,
  waxColor,
  regionStamp,
  callouts,
  viewW = 21,
  viewH = 14,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [assetsReady, setAssetsReady] = useState(Boolean(cachedAssets));

  useEffect(() => {
    if (cachedAssets) return;
    let alive = true;
    ensureMapAssets().then(() => {
      if (alive) setAssetsReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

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

    const effViewW = Math.min(viewW, mapDef.width);
    const effViewH = Math.min(viewH, mapDef.height);
    const halfW = Math.floor(effViewW / 2);
    const halfH = Math.floor(effViewH / 2);
    const startX = Math.max(0, Math.min(mapDef.width - effViewW, targetX - halfW));
    const startY = Math.max(0, Math.min(mapDef.height - effViewH, targetY - halfH));
    const scaleX = logicalW / effViewW;
    const scaleY = logicalH / effViewH;

    // 1. Draw the ACTUAL real hand-painted overworld terrain cropped cleanly around the location!
    if (cachedAssets) {
      const fullTerrain = getRenderedZoneCanvas(mapId, cachedAssets);
      if (fullTerrain) {
        const srcTile = 32 * ORGANIC_SCALE; // 64px per tile
        ctx.save();
        // Slight warm explorer-map parchment toning while preserving crystal-clear terrain readability!
        ctx.filter = 'sepia(0.16) saturate(0.95) contrast(1.04)';
        ctx.drawImage(
          fullTerrain,
          startX * srcTile,
          startY * srcTile,
          effViewW * srcTile,
          effViewH * srcTile,
          0,
          0,
          logicalW,
          logicalH,
        );
        ctx.restore();
      }
    } else {
      ctx.fillStyle = '#5c7c46';
      ctx.fillRect(0, 0, logicalW, logicalH);
    }

    // 2. Overlay recognizable overworld landmarks (pines/oaks, cottage roofs, Waystone obelisks) from the real map grid!
    const tileAt = (gx: number, gy: number): number | undefined =>
      gy >= 0 && gy < mapDef.height && gx >= 0 && gx < mapDef.width ? mapDef.grid[gy]?.[gx] : undefined;

    const visitedRoof = new Set<string>();
    for (let dy = 0; dy < effViewH; dy++) {
      for (let dx = 0; dx < effViewW; dx++) {
        const gx = startX + dx;
        const gy = startY + dy;
        const t = tileAt(gx, gy);
        const cx = (dx + 0.5) * scaleX;
        const cy = (dy + 0.5) * scaleY;

        if ((t === TILES.PINE || t === TILES.TREE) && cachedAssets) {
          const treeImg = t === TILES.PINE ? cachedAssets.pine : cachedAssets.oak;
          if (treeImg) {
            const sz = scaleX * 1.48;
            ctx.drawImage(treeImg, cx - sz * 0.5, cy - sz * 0.72, sz, sz);
          }
        } else if (t === TILES.WAYSTONE && cachedAssets?.waystone) {
          const sz = scaleX * 1.5;
          ctx.drawImage(cachedAssets.waystone, cx - sz * 0.5, cy - sz * 0.78, sz, sz);
        } else if (
          (t === TILES.ROOF_RED || t === TILES.ROOF_BLUE || t === TILES.ROOF_GREEN) &&
          !visitedRoof.has(`${gx},${gy}`)
        ) {
          // Group contiguous building roof footprint and stamp a crisp cottage landmark icon!
          let x1 = gx;
          while (
            x1 + 1 < startX + effViewW &&
            (tileAt(x1 + 1, gy) === t || tileAt(x1 + 1, gy) === TILES.WALL_WIN)
          ) {
            x1++;
          }
          let y1 = gy;
          while (
            y1 + 1 < startY + effViewH &&
            (tileAt(gx, y1 + 1) === t ||
              tileAt(gx, y1 + 1) === TILES.WALL_WIN ||
              tileAt(gx, y1 + 1) === TILES.DOOR)
          ) {
            y1++;
          }
          for (let ry = gy; ry <= y1; ry++) {
            for (let rx = gx; rx <= x1; rx++) visitedRoof.add(`${rx},${ry}`);
          }
          const bx = ((gx + x1 + 1) * 0.5 - startX) * scaleX;
          const by = (y1 + 1 - startY) * scaleY;
          const bw = Math.max(scaleX * 3.2, (x1 - gx + 1) * scaleX * 1.15);
          const bh = bw * 0.85;
          const bldgImg =
            t === TILES.ROOF_RED
              ? cachedAssets?.sanctuary || cachedAssets?.cottage
              : t === TILES.ROOF_BLUE
                ? cachedAssets?.shop || cachedAssets?.cottage
                : cachedAssets?.cottage;
          if (bldgImg) {
            ctx.drawImage(bldgImg, bx - bw * 0.5, by - bh * 0.94, bw, bh);
          }
        }
      }
    }

    // Special Landmark: Glimmerstone Cavern towering east-facing mountain cliff on Sunlit Clearing
    if (mapId === 'sunlit_clearing' && cachedAssets?.mountainCave) {
      const mx = (0 - startX) * scaleX;
      const my = (14.5 - startY) * scaleY;
      const mw = 9.0 * scaleX;
      const mh = 18.0 * scaleY;
      if (mx + mw > 0 && my + mh > 0 && mx < logicalW && my < logicalH) {
        ctx.drawImage(cachedAssets.mountainCave, mx, my, mw, mh);
      }
    }

    // 3. Soft warm antique parchment vignette framing the map edges (keeps center crisp & bright!)
    const vig = ctx.createRadialGradient(
      logicalW * 0.5,
      logicalH * 0.5,
      Math.min(logicalW, logicalH) * 0.34,
      logicalW * 0.5,
      logicalH * 0.5,
      Math.max(logicalW, logicalH) * 0.68,
    );
    vig.addColorStop(0, 'rgba(245, 222, 179, 0)');
    vig.addColorStop(0.75, 'rgba(66, 40, 16, 0.16)');
    vig.addColorStop(1, 'rgba(38, 22, 10, 0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, logicalW, logicalH);

    // Thin double cartography frame border
    ctx.strokeStyle = 'rgba(245, 215, 160, 0.72)';
    ctx.lineWidth = 2;
    ctx.strokeRect(6, 6, logicalW - 12, logicalH - 12);
    ctx.strokeStyle = 'rgba(42, 24, 10, 0.65)';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, logicalW - 20, logicalH - 20);

    // 4. Optional hand-inked landmark callouts
    if (callouts && callouts.length > 0) {
      ctx.font = 'bold 11px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const c of callouts) {
        const cx = (targetX + c.dx - startX + 0.5) * scaleX;
        const cy = (targetY + c.dy - startY + 0.5) * scaleY;
        if (cx < 32 || cx > logicalW - 32 || cy < 18 || cy > logicalH - 18) continue;
        const tw = ctx.measureText(c.text).width + 14;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(cx - tw / 2, cy - 10, tw, 20, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        ctx.fillText(c.text, cx, cy);
      }
    }

    // 5. Crisp Compass Rose in Top-Right corner
    const compX = logicalW - 36;
    const compY = 36;
    ctx.save();
    ctx.translate(compX, compY);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(4, -2);
    ctx.lineTo(-4, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(0, 13);
    ctx.lineTo(4, 2);
    ctx.lineTo(-4, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 9px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', 0, -22);
    ctx.restore();

    // 6. Bold Hand-Painted Crimson "X MARKS THE SPOT" right on the exact target tile!
    const txPx = (targetX - startX + 0.5) * scaleX;
    const tyPx = (targetY - startY + 0.5) * scaleY;

    // Soft glowing beacon ring under X so it pops unmistakably over any biome
    ctx.save();
    ctx.fillStyle = 'rgba(254, 243, 199, 0.88)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(txPx, tyPx, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = waxColor || '#dc2626';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(txPx, tyPx, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Bold hand-inked crimson X
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(txPx - 9, tyPx - 9);
    ctx.lineTo(txPx + 9, tyPx + 9);
    ctx.moveTo(txPx + 9, tyPx - 9);
    ctx.lineTo(txPx - 9, tyPx + 9);
    ctx.stroke();

    ctx.strokeStyle = waxColor || '#ef4444';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(txPx - 9, tyPx - 9);
    ctx.lineTo(txPx + 9, tyPx + 9);
    ctx.moveTo(txPx + 9, tyPx - 9);
    ctx.lineTo(txPx - 9, tyPx + 9);
    ctx.stroke();
    ctx.restore();

    // 7. Region title ribbon at bottom-left
    const labelText = regionStamp || mapDef.name;
    ctx.save();
    ctx.font = 'bold 12px "Plus Jakarta Sans", system-ui, sans-serif';
    const rw = ctx.measureText(labelText).width + 20;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(16, logicalH - 38, rw, 24, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, 26, logicalH - 26);
    ctx.restore();
  }, [mapId, targetX, targetY, waxColor, regionStamp, callouts, viewW, viewH, assetsReady]);

  return (
    <div className="relative w-full overflow-hidden bg-[#231912]">
      <canvas ref={canvasRef} className="w-full h-auto block" />
    </div>
  );
};
