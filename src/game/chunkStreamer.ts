import Phaser from 'phaser';
import type { GameMapDef } from './maps';
import {
  ORGANIC_SCALE,
  renderOrganicGroundCanvas,
  type PaintedTerrainPack,
} from './organicTerrain';

const TILE_SIZE = 32;
/** Chunk size in world tiles: 24x24 tiles = 1536x1536px at 2x supersampling (safe on all mobile & desktop GPUs!) */
export const WORLD_CHUNK_TILES = 24;

interface ActiveChunk {
  key: string;
  cx: number;
  cy: number;
  img: Phaser.GameObjects.Image;
}

/**
 * OSRS-style Seamless Open-World Chunk Streamer for Phaser 3.
 * Renders & displays only the active 24x24 tile terrain chunks around the camera so huge
 * seamless worlds stay silky 60fps and well within mobile WebGL texture size limits.
 */
export class WorldChunkStreamer {
  private scene: Phaser.Scene;
  private map: GameMapDef;
  private pack: PaintedTerrainPack;
  private versionTag: string;
  private activeChunks = new Map<string, ActiveChunk>();
  private lastCamChunkX = -999;
  private lastCamChunkY = -999;

  constructor(
    scene: Phaser.Scene,
    map: GameMapDef,
    pack: PaintedTerrainPack,
    versionTag: string,
  ) {
    this.scene = scene;
    this.map = map;
    this.pack = pack;
    this.versionTag = versionTag;
  }

  public updateAroundCamera(cam: Phaser.Cameras.Scene2D.Camera, force = false) {
    const centerWorldX = cam.scrollX + cam.width * 0.5;
    const centerWorldY = cam.scrollY + cam.height * 0.5;
    const camCx = Math.floor(centerWorldX / (WORLD_CHUNK_TILES * TILE_SIZE));
    const camCy = Math.floor(centerWorldY / (WORLD_CHUNK_TILES * TILE_SIZE));
    if (!force && camCx === this.lastCamChunkX && camCy === this.lastCamChunkY) return;
    this.lastCamChunkX = camCx;
    this.lastCamChunkY = camCy;

    const maxCx = Math.ceil(this.map.width / WORLD_CHUNK_TILES) - 1;
    const maxCy = Math.ceil(this.map.height / WORLD_CHUNK_TILES) - 1;
    const needed = new Set<string>();

    // Load a 3x3 chunk ring around the camera (1 chunk margin in every direction so panning never flashes!)
    for (let cy = Math.max(0, camCy - 1); cy <= Math.min(maxCy, camCy + 1); cy++) {
      for (let cx = Math.max(0, camCx - 1); cx <= Math.min(maxCx, camCx + 1); cx++) {
        const key = `${this.versionTag}_${this.map.id}_c${cx}_${cy}`;
        needed.add(key);
        if (!this.activeChunks.has(key)) {
          this.ensureChunk(cx, cy, key);
        }
      }
    }

    // Hide & destroy image objects for far chunks (textures stay cached for instant revisit if needed, or purged on map clear)
    for (const [key, rec] of this.activeChunks.entries()) {
      if (!needed.has(key)) {
        rec.img.destroy();
        this.activeChunks.delete(key);
      }
    }
  }

  private ensureChunk(cx: number, cy: number, key: string) {
    const startX = cx * WORLD_CHUNK_TILES;
    const startY = cy * WORLD_CHUNK_TILES;
    const tilesW = Math.min(WORLD_CHUNK_TILES, this.map.width - startX);
    const tilesH = Math.min(WORLD_CHUNK_TILES, this.map.height - startY);
    if (tilesW <= 0 || tilesH <= 0) return;

    if (!this.scene.textures.exists(key)) {
      const cvs = renderOrganicGroundCanvas(this.map, this.pack, {
        startX,
        startY,
        tilesW,
        tilesH,
      });
      this.scene.textures.addCanvas(key, cvs);
    }

    const img = this.scene.add
      .image(startX * TILE_SIZE, startY * TILE_SIZE, key)
      .setOrigin(0, 0)
      .setScale(1 / ORGANIC_SCALE)
      .setDepth(0);

    this.activeChunks.set(key, { key, cx, cy, img });
  }

  public destroy() {
    for (const rec of this.activeChunks.values()) {
      rec.img.destroy();
    }
    this.activeChunks.clear();
  }
}
