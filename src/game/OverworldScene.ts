import Phaser from 'phaser';
import {
  MAPS,
  SOLID_TILES,
  TILES,
  WAYSTONE_HUBS,
  type GameMapDef,
  type MapClueSpot,
  type MapMythicBoss,
  type MapNpc,
  type MapOreNode,
} from './maps';
import { gameBus } from './events';
import { resolveStoryArrowTile, type StoryGuideObjective } from './storyGuide';
import { FRUIT_TREE_SPECS, type FruitTreeKind } from '../shared/items';
import {
  renderOrganicGroundCanvas,
  traceOrganicWaterLoops,
  type PaintedTerrainPack,
} from './organicTerrain';
import { WorldChunkStreamer } from './chunkStreamer';
import { sfx } from './sound';
import { SPECIES, SPECIES_LIST } from '../shared/species';
import { BACK_SPRITES, RIGHT_FACING_SPRITES } from '../shared/spriteFacing';
import {
  buildCustomPlayerSpritesheetAsync,
  buildNpcSpritesheetAsync,
  createDefaultAppearance,
} from '../shared/characterCreator';
import { getQuestForNpc } from '../shared/quests';
import type { MapId, PlayerAppearance } from '../shared/types';

const TILE_SIZE = 32;
const CHAR_W = 32;
const CHAR_H = 48;
// High-DPI text resolution so floating nameplates & world labels stay razor-sharp under 2x-2.8x camera zoom
const CRISP_TEXT_RES =
  typeof window !== 'undefined'
    ? Math.min(4, Math.max(3, Math.ceil((window.devicePixelRatio || 1) * 2)))
    : 3;

export interface OverworldBridgeState {
  mapId: MapId;
  tileX: number;
  tileY: number;
  facing: 'up' | 'down' | 'left' | 'right';
  playerName?: string;
  appearance?: PlayerAppearance;
  starterChosen: boolean;
  leadSpeciesId?: string;
  leadIsRadiant?: boolean;
  collectedPickups: string[];
  visitedMaps?: MapId[];
  unlockedWaystones?: MapId[];
  rankTier?: number;
  defeatedTrainers: string[];
  defeatedMythics: string[];
  activeQuests?: string[];
  completedQuests?: string[];
  questReadyNpcIds?: string[];
  questLeadNpcIds?: string[];
  activeClueSpotIds?: string[];
  inspectedClues?: string[];
  hasFishingRod?: boolean;
  hasPickaxe?: boolean;
  hasShovel?: boolean;
  hasHarvestingSkill?: boolean;
  harvestingLevel?: number;
  timeOfDayOverride?: 'auto' | 'day' | 'sunset' | 'night';
  storyGuideActive?: boolean;
  storyGuideObjective?: StoryGuideObjective | null;
  paused: boolean;
  dialogueOpen?: boolean;
}

export class OverworldScene extends Phaser.Scene {
  private mapDef!: GameMapDef;
  private worldObjects: Phaser.GameObjects.GameObject[] = [];
  private chunkStreamer?: WorldChunkStreamer;
  private currentRegionZoneId = '';
  private regionBannerContainer?: Phaser.GameObjects.Container;
  private animTiles: Array<{ img: Phaser.GameObjects.Image; frameA: number; frameB: number }> = [];
  private waterOverlays: Array<{ sprite: Phaser.GameObjects.TileSprite; speedX: number; phase: number }> = [];
  private sunsetOverlay?: Phaser.GameObjects.Rectangle;
  private nightOverlay?: Phaser.GameObjects.Rectangle;
  private nightLightHalos: Array<{
    halo: Phaser.GameObjects.Image | Phaser.GameObjects.Arc;
    dayAlpha: number;
    nightAlpha: number;
    phase: number;
  }> = [];
  private dayAtmosphereObjs: Array<{ obj: Phaser.GameObjects.Shape; baseAlpha: number }> = [];
  private windSwayProps: Array<{ img: Phaser.GameObjects.Image; phase: number; baseScaleX: number; baseScaleY: number }> = [];
  private windGrassBlades: Array<{ img: Phaser.GameObjects.Image; phase: number }> = [];
  private harvestableTrees: Array<{
    id: string;
    kind: FruitTreeKind;
    tileX: number;
    tileY: number;
    baseX: number;
    baseY: number;
    img: Phaser.GameObjects.Image;
  }> = [];
  private sittableBenches: Array<{
    tileX: number;
    tileY: number;
    worldX: number;
    worldY: number;
    facing: 'south' | 'north' | 'east' | 'west';
    img: Phaser.GameObjects.Image;
  }> = [];
  private mushroomSpots: Array<{
    id: string;
    rarity: 'common' | 'rare';
    tileX: number;
    tileY: number;
    worldX: number;
    worldY: number;
    img: Phaser.GameObjects.Image;
    glow: Phaser.GameObjects.Arc;
  }> = [];
  private isSittingOnBench = false;
  private benchReturnPos: { x: number; y: number } | null = null;
  private benchBobTweens: Phaser.Tweens.Tween[] = [];
  private storyArrowGfx?: Phaser.GameObjects.Graphics;
  private cachedStoryArrowTarget: { mapId: MapId; x: number; y: number } | null = null;
  private lastStoryArrowKey = '';
  private treeCooldownUntil = new Map<string, number>();
  private mushroomCooldownUntil = new Map<string, number>();
  private doorMarkerOverrides = new Map<string, { x: number; y: number }>();
  private reactiveBirds: Array<{
    container: Phaser.GameObjects.Container;
    wing?: Phaser.GameObjects.Ellipse;
    tileX: number;
    tileY: number;
    scared: boolean;
  }> = [];
  private reactiveFrogs: Array<{
    container: Phaser.GameObjects.Container;
    tileX: number;
    tileY: number;
    waterX: number;
    waterY: number;
    jumped: boolean;
  }> = [];
  private activeFishermen: Array<{
    entry: OverworldScene['npcSprites'][number];
    waterDir: 'up' | 'down' | 'left' | 'right';
    waterX: number;
    waterY: number;
    rodGfx: Phaser.GameObjects.Graphics;
    bobber: Phaser.GameObjects.Arc;
    bobberTop: Phaser.GameObjects.Arc;
    phase: number;
    nextShiftAt: number;
    nextRippleAt: number;
    isShifting: boolean;
  }> = [];
  private weatherRainDrops: Array<{ line: Phaser.GameObjects.Rectangle; vx: number; vy: number }> = [];
  private weatherIsRaining = false;
  private weatherNextToggleAt = 0;
  private weatherNextSplashAt = 0;
  private npcTorches: Array<{
    entry: OverworldScene['npcSprites'][number];
    gfx: Phaser.GameObjects.Graphics;
    halo: Phaser.GameObjects.Image;
    phase: number;
    nextSparkAt: number;
  }> = [];
  private nextAmbientBirdAt = 0;
  private proximityPill?: Phaser.GameObjects.Text;
  private lastProximityKey = '';
  private grassTileMap = new Map<string, Phaser.GameObjects.Image>();
  private blockedPropTiles = new Set<string>();
  private isPointerHeld = false;
  private pointerHoldStartTime = 0;
  private heldPointerScreenX = 0;
  private heldPointerScreenY = 0;
  private waystoneVisuals: Array<{
    mapId: MapId;
    sprite: Phaser.GameObjects.Image;
    aura: Phaser.GameObjects.Arc;
    label: Phaser.GameObjects.Text;
  }> = [];
  private animToggle = false;

  private playerSprite!: Phaser.GameObjects.Sprite;
  private playerLabel?: Phaser.GameObjects.Text;
  private followerSprite?: Phaser.GameObjects.Sprite;
  private followerShadow?: Phaser.GameObjects.Ellipse;
  private followerTailGlow?: Phaser.GameObjects.Image;
  private followerAetherAura?: Phaser.GameObjects.Graphics;
  private followerDir: 'up' | 'down' | 'left' | 'right' = 'down';
  private nextFollowerIdleAt = 0;
  private activeMapPickupIds = new Set<string>();
  private mapPickupRolls = new Map<string, { rolledAt: number; chosenId: string | null }>();
  private activeOreIds = new Set<string>();
  private mapOreRolls = new Map<string, { rolledAt: number; ids: string[] }>();
  private standingTorches: Array<{
    x: number;
    y: number;
    gfx: Phaser.GameObjects.Graphics;
    halo: Phaser.GameObjects.Image;
    phase: number;
    nextSparkAt: number;
  }> = [];
  private animatedFountains: Array<{
    x: number;
    y: number;
    scale: number;
    gfx: Phaser.GameObjects.Graphics;
  }> = [];
  private npcSprites: Array<{
    npc: MapNpc;
    spriteId: number;
    sprite: Phaser.GameObjects.Sprite;
    shadow?: Phaser.GameObjects.Ellipse;
    label?: Phaser.GameObjects.Text;
    marker?: Phaser.GameObjects.Text;
    tileX: number;
    tileY: number;
    homeX: number;
    homeY: number;
    facing: 'up' | 'down' | 'left' | 'right';
    isMoving: boolean;
    nextMoveAt: number;
    patrolIdx: number;
  }> = [];
  private mythicSprites = new Map<string, { boss: MapMythicBoss; objs: Phaser.GameObjects.GameObject[] }>();
  private pickupSprites = new Map<string, Phaser.GameObjects.Image>();
  private oreSprites = new Map<string, { vein: MapOreNode; img: Phaser.GameObjects.Image }>();
  private clueSpotObjs = new Map<string, { spot: MapClueSpot; objs: Phaser.GameObjects.GameObject[] }>();
  /** Rare randomly spawned bottled Treasure Map on the current outdoor map */
  private worldMapSpawn: { x: number; y: number; objs: Phaser.GameObjects.GameObject[] } | null = null;
  /** Respawn epoch ms for depleted ore veins */
  private oreDepletedUntil = new Map<string, number>();
  private isBusyFieldAction = false;
  private particles: Array<{ dot: Phaser.GameObjects.Arc; vx: number; vy: number; phase: number }> = [];

  private playerTileX = 12;
  private playerTileY = 14;
  private prevTileX = 12;
  private prevTileY = 15;
  private facing: 'up' | 'down' | 'left' | 'right' = 'up';
  private followerFacingRight = true;
  private isMoving = false;
  private isWarping = false;
  private isApproachingTrainer = false;
  private warpCooldownUntil = 0;
  /** Random-timer rematch schedule (epoch ms) keyed by trainer NPC id */
  private trainerRematchReadyAt = new Map<string, number>();
  /** Short per-trainer sight cooldown (epoch ms) so passing a trainer doesn't spam-roll every tile */
  private trainerSightCooldownUntil = new Map<string, number>();
  private sanctuaryReturnTarget: { mapId: MapId; tileX: number; tileY: number } = (() => {
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem('wildbound_return_target') : null;
      if (raw) {
        const parsed = JSON.parse(raw) as { mapId?: MapId; tileX?: number; tileY?: number };
        if (parsed.mapId && MAPS[parsed.mapId] && typeof parsed.tileX === 'number' && typeof parsed.tileY === 'number') {
          return { mapId: parsed.mapId, tileX: parsed.tileX, tileY: parsed.tileY };
        }
      }
    } catch {
      // ignore
    }
    return { mapId: 'sunmeadow_village' as MapId, tileX: 40, tileY: 15 };
  })();
  private stepCount = 0;

  // OSRS-style click/tap-to-move & click-to-interact state
  private walkPath: Array<{ x: number; y: number }> = [];
  private pendingInteractTarget: { x: number; y: number } | null = null;
  private clickMarker?: Phaser.GameObjects.Arc;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    G: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
  };

  private virtualDir: 'up' | 'down' | 'left' | 'right' | null = null;
  private virtualSprint = false;
  private bridgeState: OverworldBridgeState;

  constructor(initialState: OverworldBridgeState) {
    super({ key: 'OverworldScene' });
    this.bridgeState = initialState;
    this.loadOreRespawns();
  }

  private loadOreRespawns() {
    try {
      const raw = window.localStorage.getItem('wildbound_ore_respawns_v1');
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, number>;
      const now = Date.now();
      for (const [id, until] of Object.entries(parsed)) {
        if (typeof until === 'number' && until > now) {
          this.oreDepletedUntil.set(id, until);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  private saveOreRespawns() {
    try {
      const now = Date.now();
      const obj: Record<string, number> = {};
      this.oreDepletedUntil.forEach((until, id) => {
        if (until > now) obj[id] = until;
      });
      window.localStorage.setItem('wildbound_ore_respawns_v1', JSON.stringify(obj));
    } catch {
      // Ignore storage errors
    }
  }

  private formatRemainingOreTime(remainingMs: number): string {
    const totalSec = Math.max(1, Math.ceil(remainingMs / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    if (mins >= 60) return 'about 1 hour';
    if (mins > 0) return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
    return `${secs}s`;
  }

  preload() {
    this.load.spritesheet('tileset', '/sprites/tileset.png', {
      frameWidth: TILE_SIZE,
      frameHeight: TILE_SIZE,
      margin: 1,
      spacing: 2,
    });
    this.load.spritesheet('characters', '/sprites/characters.png', {
      frameWidth: CHAR_W,
      frameHeight: CHAR_H,
    });
    // HD-2D Painted Buildings & Layered Props (cache-busted so phones immediately fetch fresh art)
    const v = 'hd2';
    this.load.image('prop_oak', `/sprites/prop-tree-oak.png?v=${v}`);
    this.load.image('prop_pine', `/sprites/prop-tree-pine.png?v=${v}`);
    this.load.image('prop_blossom', '/sprites/prop-tree-blossom.png?v=hd7');
    this.load.image('prop_lab', '/sprites/prop-lab.png?v=hd5');
    this.load.image('prop_sanctuary', '/sprites/prop-sanctuary.png?v=hd5');
    this.load.image('prop_clinic', '/sprites/prop-clinic.png?v=hd8');
    this.load.image('prop_shop', '/sprites/prop-shop.png?v=hd5');
    this.load.image('prop_cottage', '/sprites/prop-cottage.png?v=hd4');
    this.load.image('prop_cottage_3q_left', '/sprites/prop-cottage-3q-left.png?v=25d1');
    this.load.image('prop_cottage_3q_right', '/sprites/prop-cottage-3q-right.png?v=25d1');
    this.load.image('prop_house_thatch_left', '/sprites/prop-house-thatch-left.png?v=h1');
    this.load.image('prop_house_slate_right', '/sprites/prop-house-slate-right.png?v=h1');
    this.load.image('prop_house_redtile_front', '/sprites/prop-house-redtile-front.png?v=h1');
    this.load.image('prop_house_mossstone_left', '/sprites/prop-house-mossstone-left.png?v=h1');
    this.load.image('prop_syndicate_relay', '/sprites/prop-syndicate-relay.png?v=h1');
    this.load.image('prop_crystal_plinth', '/sprites/prop-crystal-plinth.png?v=h1');
    this.load.image('prop_stable_25d', '/sprites/prop-stable-25d.png?v=t1');
    this.load.image('prop_chicken_coop_25d', '/sprites/prop-chicken-coop-25d.png?v=t1');
    this.load.image('prop_carpenter_shed_25d', '/sprites/prop-carpenter-shed-25d.png?v=t1');
    this.load.image('prop_horse_25d', '/sprites/prop-horse-25d.png?v=t1');
    this.load.image('prop_chicken_25d', '/sprites/prop-chicken-25d.png?v=t1');
    this.load.image('prop_fountain_25d', '/sprites/prop-fountain-25d.png?v=f1');
    this.load.image('prop_bridge_stone_arch', '/sprites/prop-bridge-stone-arch.png?v=c1');
    this.load.image('prop_barn_red', '/sprites/prop-barn-red.png?v=c1');
    this.load.image('prop_stall_striped', '/sprites/prop-stall-striped.png?v=c1');
    this.load.image('prop_stall_green', '/sprites/prop-stall-green.png?v=c1');
    this.load.image('prop_cart_stall', '/sprites/prop-cart-stall.png?v=c1');
    this.load.image('prop_stone_wall_h', '/sprites/prop-stone-wall-h.png?v=c1');
    this.load.image('prop_house_shingle_right', '/sprites/prop-house-shingle-right.png?v=c1');
    this.load.image('prop_clothesline', '/sprites/prop-clothesline.png?v=c1');
    this.load.image('prop_guildhall_c1', '/sprites/prop-guildhall-c1.png?v=c1');
    this.load.image('prop_lodge_c1', '/sprites/prop-lodge-c1.png?v=c1');
    this.load.image('prop_cottage_blue_c1', '/sprites/prop-cottage-blue-c1.png?v=c1');
    this.load.image('prop_bench_north', '/sprites/prop-bench-north.png?v=b1');
    this.load.image('prop_bench_east', '/sprites/prop-bench-east.png?v=b1');
    this.load.image('player_sit_down', '/sprites/player-sit-down.png?v=s1');
    this.load.image('player_sit_right', '/sprites/player-sit-right.png?v=s1');
    for (const st of ['bramblet', 'blazeling', 'finspark']) {
      this.load.image(`kin_${st}_sit_down`, `/sprites/${st}-sit-down.png?v=s3`);
      this.load.image(`kin_${st}_sit_right`, `/sprites/${st}-sit-right.png?v=s3`);
    }
    this.load.image('prop_pine_25d', '/sprites/prop-pine-25d.png?v=25d1');
    this.load.image('prop_oak_25d', '/sprites/prop-oak-25d.png?v=25d1');
    this.load.image('prop_int_desk', '/sprites/prop-int-desk.png?v=hd3');
    this.load.image('prop_int_display_case', '/sprites/prop-int-display-case.png?v=hd3');
    this.load.image('prop_int_bed', '/sprites/prop-int-bed.png?v=hd3');
    this.load.image('prop_int_healer_bed', '/sprites/prop-int-healer-bed.png?v=hd5');
    this.load.image('prop_int_apothecary', '/sprites/prop-int-apothecary.png?v=hd3');
    this.load.image('prop_int_counter', '/sprites/prop-int-counter.png?v=hd3');
    this.load.image('prop_int_plant', '/sprites/prop-int-plant.png?v=hd3');
    this.load.image('prop_int_fireplace', '/sprites/prop-int-fireplace.png?v=hd3');
    this.load.image('prop_int_bookshelf', '/sprites/prop-int-bookshelf.png?v=hd7');
    this.load.image('prop_int_vault', '/sprites/prop-int-vault.png?v=hd8');
    this.load.image('prop_int_fountain', '/sprites/prop-int-fountain.png?v=hd8');
    this.load.image('prop_signpost', '/sprites/prop-signpost.png?v=hd8');
    this.load.image('prop_fence', '/sprites/prop-fence.png?v=hd9');
    this.load.image('prop_woodpile', '/sprites/prop-woodpile.png?v=hd9');
    this.load.image('prop_bakery_barrels', '/sprites/prop-bakery-barrels.png?v=hd9');
    this.load.image('prop_orchard_stand', '/sprites/prop-orchard-stand.png?v=hd1');
    this.load.image('prop_orchard_sapling', '/sprites/prop-orchard-sapling.png?v=hd1');
    this.load.image('prop_tree_sunapple', '/sprites/prop-tree-sunapple.png?v=25d1');
    this.load.image('prop_tree_pear', '/sprites/prop-tree-pear.png?v=25d1');
    this.load.image('prop_tree_sunfig', '/sprites/prop-tree-sunfig.png?v=25d1');
    this.load.image('prop_tree_starfruit', '/sprites/prop-tree-starfruit.png?v=25d1');
    this.load.image('prop_mushroom_cluster', '/sprites/prop-mushroom-cluster.png?v=25d1');
    this.load.image('prop_mushroom_stand', '/sprites/prop-mushroom-stand.png?v=25d1');
    this.load.image('prop_mushroom_stand_3q_left', '/sprites/prop-mushroom-stand-3q-left.png?v=25d1');
    this.load.image('prop_songbird', '/sprites/prop-songbird.png?v=hd1');
    this.load.image('prop_notice_board', '/sprites/prop-notice-board.png?v=hd6');
    this.load.image('prop_stone_well', '/sprites/prop-stone-well.png?v=hd7');
    this.load.image('prop_mooring_stone', '/sprites/prop-mooring-stone.png?v=hd7');
    this.load.image('prop_archway', `/sprites/prop-archway.png?v=${v}`);
    this.load.image('prop_plaza', `/sprites/prop-plaza.png?v=${v}`);
    this.load.image('prop_lamp', '/sprites/prop-lamp.png?v=hd7');
    this.load.image('prop_bench', '/sprites/prop-bench.png?v=hd7');
    this.load.image('prop_sanctum', `/sprites/prop-sanctum.png?v=${v}`);
    this.load.image('prop_canyon_rock', '/sprites/prop-canyon-rock.png?v=hd8');
    this.load.image('prop_snow', `/sprites/prop-tree-snow.png?v=${v}`);
    this.load.image('prop_marsh', '/sprites/prop-tree-marsh.png?v=hd8');
    this.load.image('prop_palm', '/sprites/prop-palm.png?v=hd8');
    this.load.image('prop_shrine', '/sprites/prop-mythic-shrine.png?v=hd8');
    this.load.image('prop_pickup', '/sprites/prop-pickup.png?v=hd8');
    this.load.image('prop_ore_vein', '/sprites/prop-ore-vein.png?v=hd3');
    this.load.image('prop_waystone', '/sprites/prop-waystone.png?v=hd1');
    this.load.image('prop_frog', '/sprites/prop-frog.png?v=hd1');
    // Biome Settlement Buildings matching Solara Continent Atlas!
    this.load.image('prop_adobe_house', '/sprites/prop-adobe-house.png?v=hd1');
    this.load.image('prop_marsh_hut', '/sprites/prop-marsh-hut.png?v=hd1');
    this.load.image('prop_harbor_house', '/sprites/prop-harbor-house.png?v=hd1');
    this.load.image('prop_lighthouse', '/sprites/prop-lighthouse.png?v=hd1');
    this.load.image('prop_snow_cabin', '/sprites/prop-snow-cabin.png?v=hd1');
    this.load.image('prop_forge_keep', '/sprites/prop-forge-keep.png?v=hd1');
    // Atlas-Matched Signature World Landmarks (Ruins, Cave Mouth, Crystals, Mine Beams, Waterwheels, Mesa Arches, Bazaar, Boats, Braziers!)
    this.load.image('prop_ruin_arch', '/sprites/prop-ruin-arch.png?v=hd1');
    this.load.image('prop_ruin_pillar', '/sprites/prop-ruin-pillar.png?v=hd1');
    this.load.image('prop_cave_mouth', '/sprites/prop-cave-mouth.png?v=hd1');
    this.load.image('prop_mountain_cave_east', '/sprites/prop-mountain-cave-east.png?v=hd1');
    this.load.image('prop_crystal_cluster', '/sprites/prop-crystal-cluster.png?v=hd1');
    this.load.image('prop_mine_beam', '/sprites/prop-mine-beam.png?v=hd1');
    this.load.image('prop_waterwheel', '/sprites/prop-waterwheel.png?v=hd1');
    this.load.image('prop_mesa_arch', '/sprites/prop-mesa-arch.png?v=hd1');
    this.load.image('prop_market_stall', '/sprites/prop-market-stall.png?v=hd1');
    this.load.image('prop_boat', '/sprites/prop-boat.png?v=hd1');
    this.load.image('prop_brazier', '/sprites/prop-brazier.png?v=hd1');

    // Hand-Painted Seamless Terrain Textures & Organic Nature Prop Kit (Phase 2/3)
    this.load.image('tex_meadow_grass', '/terrain/tex-meadow-grass.jpg?v=p3');
    this.load.image('tex_dirt_trail', '/terrain/tex-dirt-trail.jpg?v=p3');
    this.load.image('tex_cobble', '/terrain/tex-cobble.jpg?v=p3');
    this.load.image('tex_water', '/terrain/tex-water.jpg?v=p3');
    this.load.image('tex_forest_moss', '/terrain/tex-forest-moss.jpg?v=p3');
    this.load.image('tex_cliff_ledge', '/terrain/tex-cliff-ledge.jpg?v=hd1');
    this.load.image('tex_stone_stairs', '/terrain/tex-stone-stairs.jpg?v=hd1');
    this.load.image('tex_flagstone_path', '/terrain/tex-flagstone-path.jpg?v=hd1');
    this.load.image('tex_trodden_earth', '/terrain/tex-trodden-earth.jpg?v=hd1');
    this.load.image('prop_tall_grass', '/sprites/prop-tall-grass.png?v=p3');
    this.load.image('prop_bridge_v', '/sprites/prop-bridge-v.png?v=p3');
    this.load.image('prop_boulder', '/sprites/prop-boulder.png?v=p3');
    this.load.image('prop_fallen_log', '/sprites/prop-fallen-log.png?v=p3');
    this.load.image('prop_flower_bush', '/sprites/prop-flower-bush.png?v=p3');

    for (let i = 1; i <= 16; i++) {
      this.load.image(`npc_hd_${i}`, `/sprites/npc-${i}-down.png?v=hd3`);
    }
    this.load.image('npc_angler_fish_right', '/sprites/npc-angler-fish-right.png?v=hd1');
    for (const sp of SPECIES_LIST) {
      this.load.image(`kin_${sp.id}`, `/sprites/${sp.spriteKey}.png?v=${v}`);
    }
    for (const backId of BACK_SPRITES) {
      this.load.image(`kin_${backId}_back`, `/sprites/${backId}-back.png?v=${v}`);
    }
    for (const starterId of ['blazeling', 'finspark', 'bramblet']) {
      this.load.image(`kin_${starterId}_ow_up`, `/sprites/${starterId}-ow-up.png?v=hd1`);
      this.load.spritesheet(`kin_${starterId}_walk`, `/sprites/${starterId}-walk.png?v=hd1`, {
        frameWidth: 128,
        frameHeight: 128,
      });
    }
  }

  create() {
    this.createCharacterAnims();
    this.createFollowerAnims();
    this.setupControls();
    this.loadMap(
      this.bridgeState.mapId,
      this.bridgeState.tileX,
      this.bridgeState.tileY,
      this.bridgeState.facing,
      false,
    );
    void this.buildCustomPlayerTextureAsync();
    void this.buildAllNpcTexturesAsync();

    this.scale.on('resize', this.updateCameraLayout);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.updateCameraLayout);
    });

    this.time.addEvent({
      delay: 520,
      loop: true,
      callback: () => {
        this.animToggle = !this.animToggle;
        for (const t of this.animTiles) {
          t.img.setFrame(this.animToggle ? t.frameB : t.frameA);
        }
      },
    });
  }

  public syncExternalState(next: Partial<OverworldBridgeState>) {
    const prevLead = this.bridgeState.leadSpeciesId;
    const prevCollected = this.bridgeState.collectedPickups.length;
    const prevDefeated = this.bridgeState.defeatedTrainers.length;
    const prevMythics = this.bridgeState.defeatedMythics.length;
    const prevWaystones = (this.bridgeState.unlockedWaystones ?? []).length;
    const prevStarter = this.bridgeState.starterChosen;
    const prevMarkerKey = [
      String(this.bridgeState.rankTier ?? 0),
      (this.bridgeState.activeQuests ?? []).join(','),
      (this.bridgeState.completedQuests ?? []).join(','),
      (this.bridgeState.questReadyNpcIds ?? []).join(','),
      (this.bridgeState.questLeadNpcIds ?? []).join(','),
    ].join('|');
    const prevClueKey = [
      (this.bridgeState.activeClueSpotIds ?? []).join(','),
      (this.bridgeState.inspectedClues ?? []).join(','),
    ].join('|');

    const wasPaused = this.bridgeState.paused;
    const wasDialogueOpen = !!this.bridgeState.dialogueOpen;
    this.bridgeState = { ...this.bridgeState, ...next };
    if (!this.scene || !this.sys?.isActive()) return;

    // Safeguard: immediately stop walking animation & clear click ring whenever entering battle/dialogue/modal
    if ((!wasPaused && this.bridgeState.paused) || (!wasDialogueOpen && this.bridgeState.dialogueOpen)) {
      this.isMoving = false;
      this.clearWalkPath();
      this.stopPlayerAnim();
    }

    // Safeguard: when unpausing (e.g. after battle/dialogue), never leave movement, walk anim, or camera fade stuck
    if (wasPaused && !this.bridgeState.paused) {
      this.isMoving = false;
      this.isWarping = false;
      this.clearWalkPath();
      this.stopPlayerAnim();
      if (this.cameras?.main) {
        this.cameras.main.resetFX();
      }
    }

    const nextMarkerKey = [
      String(this.bridgeState.rankTier ?? 0),
      (this.bridgeState.activeQuests ?? []).join(','),
      (this.bridgeState.completedQuests ?? []).join(','),
      (this.bridgeState.questReadyNpcIds ?? []).join(','),
      (this.bridgeState.questLeadNpcIds ?? []).join(','),
    ].join('|');
    const nextClueKey = [
      (this.bridgeState.activeClueSpotIds ?? []).join(','),
      (this.bridgeState.inspectedClues ?? []).join(','),
    ].join('|');
    const nextWaystones = (this.bridgeState.unlockedWaystones ?? []).length;

    if (prevLead !== this.bridgeState.leadSpeciesId || prevStarter !== this.bridgeState.starterChosen) {
      this.refreshFollower();
      this.refreshNpcMarkers();
    }
    if (prevCollected !== this.bridgeState.collectedPickups.length) {
      this.refreshPickups();
      this.refreshNpcMarkers();
    }
    if (prevDefeated !== this.bridgeState.defeatedTrainers.length || prevMarkerKey !== nextMarkerKey) {
      this.refreshNpcMarkers();
    }
    if (prevClueKey !== nextClueKey) {
      this.refreshClueSpots();
    }
    if (prevMythics !== this.bridgeState.defeatedMythics.length) {
      this.refreshMythics();
    }
    if (prevWaystones !== nextWaystones) {
      this.refreshWaystones();
    }
  }

  public markTrainerBattled(trainerId: string) {
    const now = Date.now();
    // Random rematch cooldown between 90s and 210s (1.5 to 3.5 minutes)
    const cooldownMs = 90_000 + Math.floor(Math.random() * 120_000);
    this.trainerRematchReadyAt.set(trainerId, now + cooldownMs);
    this.trainerSightCooldownUntil.set(trainerId, now + 20_000);
    const entry = this.npcSprites.find((n) => n.npc.id === trainerId);
    if (entry) {
      entry.nextMoveAt = this.time.now + 6000;
    }
    this.refreshNpcMarkers();
  }

  /** Smoothly walk an NPC (e.g. Kael leaving Wayfarer Lab) to an exit tile and remove them */
  public walkNpcOutAndRemove(npcId: string, exitX: number, exitY: number) {
    const entry = this.npcSprites.find((n) => n.npc.id === npcId);
    if (!entry || !entry.sprite.active) return;
    entry.nextMoveAt = this.time.now + 60_000;

    const stepTowardExit = () => {
      if (!entry.sprite.active) return;
      if (entry.tileX === exitX && entry.tileY === exitY) {
        sfx.blip();
        const targets = [entry.sprite, entry.shadow, entry.label, entry.marker].filter(Boolean);
        this.tweens.add({
          targets,
          alpha: 0,
          duration: 240,
          onComplete: () => {
            entry.sprite.destroy();
            entry.shadow?.destroy();
            entry.label?.destroy();
            entry.marker?.destroy();
            this.npcSprites = this.npcSprites.filter((n) => n !== entry);
          },
        });
        return;
      }
      const dx = exitX - entry.tileX;
      const dy = exitY - entry.tileY;
      // Prefer moving horizontally toward the center aisle first, then straight down to the door
      let nx = entry.tileX;
      let ny = entry.tileY;
      let dir: 'up' | 'down' | 'left' | 'right' = 'down';
      if (dx !== 0 && (dy === 0 || (nx + (dx > 0 ? 1 : -1) !== this.playerTileX || ny !== this.playerTileY))) {
        nx += dx > 0 ? 1 : -1;
        dir = dx > 0 ? 'right' : 'left';
      } else if (dy !== 0) {
        ny += dy > 0 ? 1 : -1;
        dir = dy > 0 ? 'down' : 'up';
      }
      // Step smoothly even past player if needed so Kael never gets stuck inside the lab
      this.moveNpcOneTile(entry, nx, ny, dir, 175, () => {
        stepTowardExit();
      });
    };

    stepTowardExit();
  }

  /**
   * Locks player movement while a defeated villain/Syndicate scout turns and sprints rapidly
   * off-screen (leaving dust puffs behind their boots), then disappears and unlocks movement!
   */
  public fleeNpcOffscreen(npcId: string, preferredDir?: 'down' | 'right' | 'left' | 'up') {
    const entry = this.npcSprites.find((n) => n.npc.id === npcId);
    if (!entry || !entry.sprite.active) return;

    this.isApproachingTrainer = true;
    this.clearWalkPath();
    this.stopPlayerAnim();
    entry.nextMoveAt = this.time.now + 120_000;

    // Pick a crisp escape direction away from the player toward the nearest open path/edge
    let dir: 'down' | 'right' | 'left' | 'up' = preferredDir ?? 'down';
    if (!preferredDir) {
      if (entry.tileY >= this.playerTileY) dir = 'down';
      else if (entry.tileX >= this.playerTileX) dir = 'right';
      else dir = 'left';
    }
    const dx = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
    const dy = dir === 'down' ? 1 : dir === 'up' ? -1 : 0;

    let stepsLeft = 14;
    const sprintStep = () => {
      if (!entry.sprite.active) {
        this.isApproachingTrainer = false;
        return;
      }
      const cam = this.cameras.main;
      const vw = cam.worldView;
      const offScreen =
        entry.sprite.x < vw.x - 40 ||
        entry.sprite.x > vw.right + 40 ||
        entry.sprite.y < vw.y - 40 ||
        entry.sprite.y > vw.bottom + 56 ||
        entry.tileY < 0 ||
        entry.tileY >= this.mapDef.height;

      if (offScreen || stepsLeft <= 0) {
        const targets = [entry.sprite, entry.shadow, entry.label, entry.marker].filter(Boolean);
        this.tweens.add({
          targets,
          alpha: 0,
          duration: 180,
          onComplete: () => {
            entry.sprite.destroy();
            entry.shadow?.destroy();
            entry.label?.destroy();
            entry.marker?.destroy();
            this.npcSprites = this.npcSprites.filter((n) => n !== entry);
            this.isApproachingTrainer = false;
          },
        });
        return;
      }

      // Kick up tiny running dust puffs behind the departing character's boots!
      for (let i = 0; i < 2; i++) {
        const puff = this.add
          .circle(
            entry.tileX * TILE_SIZE + TILE_SIZE / 2 + (Math.random() - 0.5) * 8,
            entry.tileY * TILE_SIZE + TILE_SIZE - 4,
            2.6,
            0xd6c29f,
            0.6,
          )
          .setDepth(100 + Math.max(0, entry.tileY) * 10 + 4);
        this.tweens.add({
          targets: puff,
          y: puff.y - 7,
          scale: 2,
          alpha: 0,
          duration: 240,
          onComplete: () => puff.destroy(),
        });
      }

      stepsLeft--;
      let nx = entry.tileX + dx;
      let ny = entry.tileY + dy;
      let stepDir: 'up' | 'down' | 'left' | 'right' = dir;
      // If the player is standing directly in the escape path, sidestep cleanly around them first!
      if (nx === this.playerTileX && ny === this.playerTileY) {
        if (dy !== 0) {
          nx = entry.tileX + 1;
          ny = entry.tileY;
          stepDir = 'right';
        } else {
          nx = entry.tileX;
          ny = entry.tileY + 1;
          stepDir = 'down';
        }
      }
      this.moveNpcOneTile(entry, nx, ny, stepDir, 108, () => {
        sprintStep();
      });
    };

    sprintStep();
  }

  public teleportTo(mapId: MapId, tileX: number, tileY: number, facing: 'up' | 'down' | 'left' | 'right' = 'down') {
    this.isMoving = false;
    this.isWarping = false;
    this.isApproachingTrainer = false;
    this.clearWalkPath();
    if (this.cameras?.main) {
      this.cameras.main.resetFX();
    }
    this.loadMap(mapId, tileX, tileY, facing, false);
  }

  public setVirtualDirection(dir: 'up' | 'down' | 'left' | 'right' | null) {
    this.virtualDir = dir;
  }

  public setVirtualSprint(active: boolean) {
    this.virtualSprint = active;
  }

  public triggerInteract() {
    if (
      this.bridgeState.paused ||
      this.isMoving ||
      this.isWarping ||
      this.isApproachingTrainer ||
      this.isBusyFieldAction
    ) {
      return;
    }
    this.handleInteract();
  }

  public depleteOreVein(veinId: string) {
    // Tiered ore respawn timers (5 min for common surface veins up to 60 min for rare apex veins)
    const rec = this.oreSprites.get(veinId);
    const tier =
      rec?.vein.tier ??
      this.mapDef?.oreNodes?.find((v) => v.id === veinId)?.tier ??
      'surface';
    const MIN = 60_000;
    const respawnMs =
      tier === 'apex'
        ? 50 * MIN + Math.floor(Math.random() * 15 * MIN) // 50–65 minutes
        : tier === 'deep'
          ? 35 * MIN + Math.floor(Math.random() * 10 * MIN) // 35–45 minutes
          : tier === 'cavern'
            ? 18 * MIN + Math.floor(Math.random() * 8 * MIN) // 18–26 minutes
            : 15 * MIN + Math.floor(Math.random() * 7 * MIN); // 15–22 minutes
    this.oreDepletedUntil.set(veinId, Date.now() + respawnMs);
    this.saveOreRespawns();
    if (rec && rec.img.active) {
      const cx = rec.img.x;
      const cy = rec.img.y;
      for (let i = 0; i < 6; i++) {
        const spark = this.add
          .circle(cx + (Math.random() - 0.5) * 14, cy + (Math.random() - 0.5) * 10, 2.5, 0xfbbf24, 1)
          .setDepth(640);
        this.tweens.add({
          targets: spark,
          x: spark.x + (Math.random() - 0.5) * 28,
          y: spark.y - 12 - Math.random() * 14,
          alpha: 0,
          duration: 360,
          onComplete: () => spark.destroy(),
        });
      }
      rec.img.setAlpha(0.28).setTint(0x475569);
    }
  }

  public useToolFromBag(toolId: 'reed_rod' | 'iron_pickaxe' | 'iron_shovel'): { ok: boolean; message?: string } {
    if (!this.mapDef || this.isMoving || this.isWarping || this.isBusyFieldAction) {
      return { ok: false, message: 'Finish moving first before using a tool!' };
    }
    if (toolId === 'iron_shovel') {
      if (this.mapDef.isInterior) {
        return { ok: false, message: 'You can’t dig indoors! Step outside to use your Relic-Hunter’s Shovel.' };
      }
      this.startShovelDig();
      return { ok: true };
    }
    const adjDirs: Array<{ dx: number; dy: number; dir: 'up' | 'down' | 'left' | 'right' }> = [
      { dx: this.facing === 'left' ? -1 : this.facing === 'right' ? 1 : 0, dy: this.facing === 'up' ? -1 : this.facing === 'down' ? 1 : 0, dir: this.facing },
      { dx: 0, dy: -1, dir: 'up' },
      { dx: 0, dy: 1, dir: 'down' },
      { dx: -1, dy: 0, dir: 'left' },
      { dx: 1, dy: 0, dir: 'right' },
    ];
    if (toolId === 'reed_rod') {
      for (const d of adjDirs) {
        const tx = this.playerTileX + d.dx;
        const ty = this.playerTileY + d.dy;
        const tile = this.mapDef.grid[ty]?.[tx];
        if (tile === TILES.WATER_A || tile === TILES.WATER_B) {
          this.faceToward(tx, ty);
          this.startFishingCast(tx, ty);
          return { ok: true };
        }
      }
      return { ok: false, message: 'Walk right up to a pond, brook, or shoreline first to cast your Fishing Rod!' };
    }
    if (toolId === 'iron_pickaxe') {
      const now = Date.now();
      for (const d of adjDirs) {
        const tx = this.playerTileX + d.dx;
        const ty = this.playerTileY + d.dy;
        const vein = this.mapDef.oreNodes?.find(
          (v) => v.x === tx && v.y === ty && this.activeOreIds.has(v.id),
        );
        if (vein) {
          const until = this.oreDepletedUntil.get(vein.id) ?? 0;
          if (now < until) {
            return {
              ok: false,
              message: `That Ore Vein has been mined clean — fresh ore will surface in ${this.formatRemainingOreTime(until - now)}.`,
            };
          }
          this.faceToward(tx, ty);
          gameBus.emit('interact:ore_vein', { vein });
          return { ok: true };
        }
      }
      return { ok: false, message: 'Stand right next to a sparkling Ore Vein to swing your Pickaxe!' };
    }
    return { ok: false };
  }

  public startFishingCast(waterX: number, waterY: number) {
    if (this.isBusyFieldAction || this.isWarping) return;
    this.isBusyFieldAction = true;
    this.clearWalkPath();
    this.stopPlayerAnim();
    sfx.splash();

    const wx = waterX * TILE_SIZE + TILE_SIZE / 2;
    const wy = waterY * TILE_SIZE + TILE_SIZE / 2;
    const ripple = this.add.circle(wx, wy, 5, 0x38bdf8, 0.28).setStrokeStyle(2, 0xe0f2fe, 0.95).setDepth(540);
    const bobber = this.add.circle(wx, wy, 3.5, 0xf43f5e, 1).setStrokeStyle(1.2, 0xffffff, 1).setDepth(545);
    const statusTxt = this.add
      .text(this.playerSprite.x, this.playerSprite.y - 60, 'Casting...', {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#e0f2fe',
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        padding: { x: 6, y: 2 },
        resolution: CRISP_TEXT_RES,
      })
      .setOrigin(0.5)
      .setDepth(660);

    this.tweens.add({
      targets: ripple,
      scale: { from: 0.7, to: 2.3 },
      alpha: { from: 0.95, to: 0.1 },
      duration: 620,
      repeat: 1,
    });
    this.tweens.add({
      targets: bobber,
      y: wy + 2.5,
      duration: 280,
      yoyo: true,
      repeat: 3,
    });

    this.time.delayedCall(650, () => {
      if (statusTxt.active) statusTxt.setText('... ! A BITE !');
      sfx.encounter();
    });
    this.time.delayedCall(1080, () => {
      ripple.destroy();
      bobber.destroy();
      statusTxt.destroy();
      this.isBusyFieldAction = false;
      gameBus.emit('interact:water', { mapId: this.mapDef.id, tileX: waterX, tileY: waterY });
    });
  }

  public startShovelDig() {
    if (!this.mapDef || this.mapDef.isInterior || this.isBusyFieldAction || this.isWarping || this.isMoving) {
      return;
    }
    this.isBusyFieldAction = true;
    this.clearWalkPath();
    this.stopPlayerAnim();
    sfx.dig();

    const cx = this.playerTileX * TILE_SIZE + TILE_SIZE / 2;
    const cy = this.playerTileY * TILE_SIZE + TILE_SIZE / 2 + 6;
    const baseDepth = 100 + this.playerTileY * 10 + 7;

    // Subtle player dig bob
    const origY = this.playerSprite.y;
    this.tweens.add({
      targets: this.playerSprite,
      y: origY + 4,
      duration: 130,
      yoyo: true,
      repeat: 1,
      ease: 'Quad.easeInOut',
    });

    // Animated shovel blade swooping into the ground
    const handle = this.add.rectangle(cx + 8, cy - 12, 3, 18, 0xb45309).setAngle(-28).setDepth(baseDepth + 1);
    const blade = this.add.polygon(cx + 3, cy - 2, [0, 0, 9, 0, 7, 9, 2, 9], 0xcbd5e1).setStrokeStyle(1, 0x334155).setDepth(baseDepth + 1);
    this.tweens.add({
      targets: [handle, blade],
      y: '+=7',
      angle: '+=18',
      duration: 140,
      yoyo: true,
      repeat: 1,
      ease: 'Sine.easeInOut',
    });

    // Floating status badge
    const statusTxt = this.add
      .text(this.playerSprite.x, this.playerSprite.y - 60, 'Digging...', {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fde68a',
        backgroundColor: 'rgba(15, 23, 42, 0.88)',
        padding: { x: 6, y: 2 },
        resolution: CRISP_TEXT_RES,
      })
      .setOrigin(0.5)
      .setDepth(660);

    // Spray earthy dirt clods outward!
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.4;
      const dist = 12 + Math.random() * 16;
      const clod = this.add
        .circle(cx, cy + 2, 2.2 + Math.random() * 1.4, i % 2 === 0 ? 0x92400e : 0xb45309, 0.95)
        .setDepth(baseDepth);
      this.tweens.add({
        targets: clod,
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * (dist * 0.55) - 10,
        alpha: 0,
        duration: 420,
        delay: i * 18,
        ease: 'Quad.easeOut',
        onComplete: () => clod.destroy(),
      });
    }

    // Fresh dug-earth pit mark that gently fades over a few seconds
    const pit = this.add
      .ellipse(cx, cy + 4, 18, 9, 0x451a03, 0.62)
      .setStrokeStyle(1.2, 0x78350f, 0.7)
      .setDepth(5);
    this.track(pit);
    this.tweens.add({
      targets: pit,
      alpha: 0,
      duration: 6000,
      delay: 2500,
      onComplete: () => pit.destroy(),
    });

    this.time.delayedCall(520, () => {
      handle.destroy();
      blade.destroy();
      statusTxt.destroy();
      this.isBusyFieldAction = false;
      gameBus.emit('action:dig', {
        mapId: this.mapDef.id,
        tileX: this.playerTileX,
        tileY: this.playerTileY,
      });
    });
  }

  public playTreasureChestReveal(tileX: number, tileY: number, accentHex = '#f59e0b') {
    sfx.chestOpen();
    const cx = tileX * TILE_SIZE + TILE_SIZE / 2;
    const cy = tileY * TILE_SIZE + TILE_SIZE / 2;
    const accentNum = parseInt(accentHex.replace('#', ''), 16) || 0xf59e0b;

    const glow = this.add.circle(cx, cy - 6, 18, accentNum, 0.35).setDepth(640);
    const chestBody = this.add
      .rectangle(cx, cy + 2, 24, 16, 0x78350f, 1)
      .setStrokeStyle(2, 0xfbbf24)
      .setDepth(645);
    const chestBand = this.add
      .rectangle(cx, cy - 2, 24, 4, 0xf59e0b, 1)
      .setDepth(646);
    const clasp = this.add.rectangle(cx, cy + 1, 5, 6, 0xfef08a, 1).setDepth(647);

    this.tweens.add({
      targets: [chestBody, chestBand, clasp],
      y: '-=16',
      duration: 450,
      ease: 'Back.easeOut',
    });
    this.tweens.add({
      targets: glow,
      scale: { from: 0.6, to: 2.2 },
      alpha: { from: 0.85, to: 0 },
      duration: 750,
      onComplete: () => glow.destroy(),
    });

    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16;
      const dist = 24 + Math.random() * 24;
      const spark = this.add
        .circle(cx, cy - 6, 3, i % 2 === 0 ? 0xfef08a : accentNum, 1)
        .setDepth(650);
      this.tweens.add({
        targets: spark,
        x: cx + Math.cos(ang) * dist,
        y: cy - 14 + Math.sin(ang) * dist,
        alpha: 0,
        duration: 680,
        ease: 'Cubic.easeOut',
        onComplete: () => spark.destroy(),
      });
    }

    this.time.delayedCall(1200, () => {
      chestBody.destroy();
      chestBand.destroy();
      clasp.destroy();
    });
  }

  private resolveNpcSpriteId(npc: MapNpc): number {
    if (npc.spriteId && npc.spriteId >= 1 && npc.spriteId <= 16) return npc.spriteId;
    return Math.max(1, Math.min(6, npc.spriteRow === 0 ? 6 : npc.spriteRow));
  }

  private getDirIdleFrame(dir: 'up' | 'down' | 'left' | 'right'): number {
    return dir === 'down' ? 0 : dir === 'up' ? 3 : dir === 'left' ? 6 : 9;
  }

  private setNpcFacing(entry: OverworldScene['npcSprites'][number], dir: 'up' | 'down' | 'left' | 'right') {
    entry.facing = dir;
    if (!entry.sprite || !entry.sprite.active) return;
    // House pets render their Wildkin sprite — never overwrite with human NPC sheets!
    if (entry.npc.petSpeciesId) {
      entry.sprite.setFlipX(dir === 'left');
      return;
    }
    const sheetKey = `npc_sheet_${entry.spriteId}`;
    if (this.textures.exists(sheetKey)) {
      entry.sprite.anims.stop();
      entry.sprite.setFlipX(false);
      entry.sprite.setOrigin(0.5, 0.92);
      entry.sprite.setTexture(sheetKey, this.getDirIdleFrame(dir));
      entry.sprite.setDisplaySize(38, 56);
    } else {
      entry.sprite.setOrigin(0.5, 0.92);
      entry.sprite.setFlipX(dir === 'left');
    }
  }

  private async buildAllNpcTexturesAsync() {
    const dirs: Array<'down' | 'up' | 'left' | 'right'> = ['down', 'up', 'left', 'right'];
    await Promise.all(
      Array.from({ length: 16 }, (_, idx) => idx + 1).map(async (id) => {
        const sheetKey = `npc_sheet_${id}`;
        if (this.textures.exists(sheetKey)) return;
        try {
          const canvas = await buildNpcSpritesheetAsync(id);
          if (!this.scene || !this.textures) return;
          if (this.textures.exists(sheetKey)) this.textures.remove(sheetKey);
          const tex = this.textures.addCanvas(sheetKey, canvas);
          if (!tex) return;
          for (let i = 0; i < 12; i++) {
            tex.add(i, 0, i * 64, 0, 64, 96);
          }
          dirs.forEach((dir, dIdx) => {
            const base = dIdx * 3;
            const animKey = `npc_${id}_${dir}`;
            if (this.anims.exists(animKey)) this.anims.remove(animKey);
            this.anims.create({
              key: animKey,
              frames: [
                { key: sheetKey, frame: base + 1 },
                { key: sheetKey, frame: base },
                { key: sheetKey, frame: base + 2 },
                { key: sheetKey, frame: base },
              ],
              frameRate: 8,
              repeat: -1,
            });
          });
          // Immediately upgrade any live human NPCs using this spriteId on the active map (never house pets!)
          for (const entry of this.npcSprites) {
            if (!entry.npc.petSpeciesId && entry.spriteId === id && entry.sprite.active && !entry.isMoving) {
              this.setNpcFacing(entry, entry.facing);
            }
          }
        } catch {
          // Graceful fallback to static front portrait
        }
      }),
    );
  }

  private async buildCustomPlayerTextureAsync() {
    const appearance = this.bridgeState.appearance ?? createDefaultAppearance('male');
    try {
      const canvas = await buildCustomPlayerSpritesheetAsync(appearance);
      if (!this.scene || !this.sys?.isActive()) return;
      if (this.textures.exists('player_custom')) {
        this.textures.remove('player_custom');
      }
      this.textures.addSpriteSheet('player_custom', canvas as unknown as HTMLImageElement, {
        frameWidth: 64,
        frameHeight: 96,
      });
      const dirs: Array<'down' | 'up' | 'left' | 'right'> = ['down', 'up', 'left', 'right'];
      dirs.forEach((dir, dIdx) => {
        const base = dIdx * 3;
        const pKey = `player_${dir}`;
        if (this.anims.exists(pKey)) this.anims.remove(pKey);
        this.anims.create({
          key: pKey,
          frames: [
            { key: 'player_custom', frame: base + 1 },
            { key: 'player_custom', frame: base },
            { key: 'player_custom', frame: base + 2 },
            { key: 'player_custom', frame: base },
          ],
          frameRate: 5,
          repeat: -1,
        });
      });
      if (this.playerSprite && this.playerSprite.active) {
        const idleFrame =
          this.facing === 'down' ? 0 : this.facing === 'up' ? 3 : this.facing === 'left' ? 6 : 9;
        this.playerSprite.setTexture('player_custom', idleFrame);
        this.playerSprite.setDisplaySize(38, 56);
      }
    } catch {
      // Fallback cleanly if needed
    }
  }

  private createCharacterAnims() {
    const dirs: Array<'down' | 'up' | 'left' | 'right'> = ['down', 'up', 'left', 'right'];
    for (let row = 0; row < 6; row++) {
      dirs.forEach((dir, dIdx) => {
        const base = row * 12 + dIdx * 3;
        const key = `char_${row}_${dir}`;
        if (!this.anims.exists(key)) {
          this.anims.create({
            key,
            frames: [
              { key: 'characters', frame: base + 1 },
              { key: 'characters', frame: base },
              { key: 'characters', frame: base + 2 },
              { key: 'characters', frame: base },
            ],
            frameRate: 9,
            repeat: -1,
          });
        }
      });
    }
  }

  private setupControls() {
    if (!this.input.keyboard) return;
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = {
      W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      G: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.G),
      SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      SHIFT: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
    };
    this.keys.G.on('down', () => {
      if (
        this.bridgeState.paused ||
        this.isMoving ||
        this.isWarping ||
        this.isApproachingTrainer ||
        this.isBusyFieldAction
      ) {
        return;
      }
      if (this.bridgeState.hasShovel && !this.mapDef?.isInterior) {
        this.startShovelDig();
      }
    });
    this.keys.E.on('down', () => this.triggerInteract());
    this.keys.SPACE.on('down', () => this.triggerInteract());

    // OSRS-style Click / Tap-to-Move, Hold-to-Walk & Click-to-Interact (works on both PC mouse & Phone touch!)
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.isWarping || this.isApproachingTrainer || this.isBusyFieldAction || !this.mapDef) return;
      if (pointer.rightButtonDown()) return;
      if (this.bridgeState.paused) {
        // If only a dialogue box is open, clicking anywhere on the map dismisses it and walks there!
        if (this.bridgeState.dialogueOpen) {
          gameBus.emit('dialogue:dismiss', {});
          this.bridgeState.paused = false;
          this.bridgeState.dialogueOpen = false;
          this.handleWorldClick(pointer.worldX, pointer.worldY);
        }
        return;
      }
      const clickTx = Math.floor(pointer.worldX / TILE_SIZE);
      const clickTy = Math.floor(pointer.worldY / TILE_SIZE);
      const hitDoor =
        this.mapDef.grid[clickTy]?.[clickTx] === TILES.DOOR ||
        this.mapDef.grid[clickTy + 1]?.[clickTx] === TILES.DOOR;
      if (!hitDoor && !this.findInteractableAt(clickTx, clickTy, pointer.worldX, pointer.worldY)) {
        this.isPointerHeld = true;
        this.pointerHoldStartTime = this.time.now;
        this.heldPointerScreenX = pointer.x;
        this.heldPointerScreenY = pointer.y;
      } else {
        this.isPointerHeld = false;
      }
      this.handleWorldClick(pointer.worldX, pointer.worldY);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.isPointerHeld) {
        this.heldPointerScreenX = pointer.x;
        this.heldPointerScreenY = pointer.y;
        if (!pointer.isDown) {
          this.isPointerHeld = false;
        }
      }
      if (this.bridgeState.paused || !this.mapDef || !this.game.canvas) return;
      const tx = Math.floor(pointer.worldX / TILE_SIZE);
      const ty = Math.floor(pointer.worldY / TILE_SIZE);
      const hoverDoor =
        this.mapDef.grid[ty]?.[tx] === TILES.DOOR ||
        this.mapDef.grid[ty + 1]?.[tx] === TILES.DOOR;
      const target = hoverDoor || this.findInteractableAt(tx, ty, pointer.worldX, pointer.worldY);
      this.game.canvas.style.cursor = target ? 'pointer' : 'default';
    });

    this.input.on('pointerup', () => {
      this.isPointerHeld = false;
    });
    this.input.on('gameout', () => {
      this.isPointerHeld = false;
    });
  }

  private clearWalkPath() {
    this.walkPath = [];
    this.pendingInteractTarget = null;
    this.clickMarker?.destroy();
    this.clickMarker = undefined;
  }

  private spawnClickMarker(tx: number, ty: number, color: number) {
    this.clickMarker?.destroy();
    let cx = tx * TILE_SIZE + TILE_SIZE / 2;
    let cy = ty * TILE_SIZE + TILE_SIZE / 2;

    // Snap click ring cleanly to the exact visual center of any building doorway, tree trunk base, mushroom cluster, or bench!
    const tile = this.mapDef?.grid[ty]?.[tx];
    const hitTree = this.harvestableTrees.find((tr) => tr.tileX === tx && tr.tileY === ty);
    const hitMush = this.mushroomSpots.find((m) => m.tileX === tx && m.tileY === ty);
    const hitBench = this.sittableBenches.find((b) => b.tileX === tx && b.tileY === ty);
    if (hitTree) {
      cx = hitTree.baseX;
      cy = hitTree.baseY;
    } else if (hitMush) {
      cx = hitMush.worldX;
      cy = hitMush.worldY - 3;
    } else if (hitBench) {
      cx = hitBench.worldX;
      cy = hitBench.worldY - 6;
    } else if (tile === TILES.DOOR) {
      const override = this.doorMarkerOverrides.get(`${tx},${ty}`);
      if (override) {
        cx = override.x;
        cy = override.y;
      } else {
        let minX = tx;
        let maxX = tx;
        while (minX > 0 && this.mapDef.grid[ty]?.[minX - 1] === TILES.DOOR) minX--;
        while (maxX < this.mapDef.width - 1 && this.mapDef.grid[ty]?.[maxX + 1] === TILES.DOOR) maxX++;
        cx = ((minX + maxX) / 2) * TILE_SIZE + TILE_SIZE / 2;
        cy = ty * TILE_SIZE + TILE_SIZE * 0.62;
      }
    }

    const ring = this.add
      .circle(cx, cy, 13, color, 0.16)
      .setStrokeStyle(2.5, color, 0.95)
      .setDepth(520);
    this.clickMarker = ring;
    this.tweens.add({
      targets: ring,
      scale: { from: 0.65, to: 1.12 },
      alpha: { from: 0.95, to: 0.25 },
      duration: 520,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private findInteractableAt(
    tx: number,
    ty: number,
    worldX?: number,
    worldY?: number,
  ): { x: number; y: number } | null {
    if (!this.mapDef) return null;
    // Check exact tile first, then tile below (because 32x48 NPC sprites extend 1 tile upward!)
    const checkNpc = (x: number, y: number) =>
      this.npcSprites.some((e) => e.tileX === x && e.tileY === y);
    if (checkNpc(tx, ty)) return { x: tx, y: ty };
    if (checkNpc(tx, ty + 1)) return { x: tx, y: ty + 1 };

    // Check sittable benches by visual bounds!
    if (this.sittableBenches.length > 0) {
      for (const bench of this.sittableBenches) {
        if (!bench.img.active) continue;
        if (worldX !== undefined && worldY !== undefined) {
          const b = bench.img.getBounds();
          if (worldX >= b.x && worldX <= b.right && worldY >= b.y && worldY <= b.bottom) {
            return { x: bench.tileX, y: bench.tileY };
          }
        } else if (bench.tileX === tx && bench.tileY === ty) {
          return { x: bench.tileX, y: bench.tileY };
        }
      }
    }

    // Check wild mushroom foraging spots (completely silent/non-interactive until Harvesting is unlocked!)
    if (this.bridgeState.hasHarvestingSkill && this.mushroomSpots.length > 0) {
      for (const spot of this.mushroomSpots) {
        if (!spot.img.active) continue;
        if (worldX !== undefined && worldY !== undefined) {
          const b = spot.img.getBounds();
          if (worldX >= b.x - 4 && worldX <= b.right + 4 && worldY >= b.y - 4 && worldY <= b.bottom + 4) {
            return { x: spot.tileX, y: spot.tileY };
          }
        } else if (spot.tileX === tx && spot.tileY === ty) {
          return { x: spot.tileX, y: spot.tileY };
        }
      }
    }

    // Check interactive harvestable fruit/blossom trees (completely silent/non-interactive until Harvesting is unlocked!)
    if (this.bridgeState.hasHarvestingSkill && worldX !== undefined && worldY !== undefined && this.harvestableTrees.length > 0) {
      let bestTree: { tileX: number; tileY: number; distSq: number } | null = null;
      for (const tree of this.harvestableTrees) {
        if (!tree.img.active) continue;
        const b = tree.img.getBounds();
        // Slightly inset outer transparent margin so clicking the center/canopy/trunk feels exact
        const padX = b.width * 0.14;
        const padTop = b.height * 0.1;
        if (
          worldX >= b.x + padX &&
          worldX <= b.right - padX &&
          worldY >= b.y + padTop &&
          worldY <= b.bottom
        ) {
          const cx = b.centerX;
          const cy = b.centerY;
          const d = (worldX - cx) ** 2 + (worldY - cy) ** 2;
          if (!bestTree || d < bestTree.distSq) {
            bestTree = { tileX: tree.tileX, tileY: tree.tileY, distSq: d };
          }
        }
      }
      if (bestTree) return { x: bestTree.tileX, y: bestTree.tileY };
    } else if (this.bridgeState.hasHarvestingSkill && this.harvestableTrees.length > 0) {
      const hitTree = this.harvestableTrees.find(
        (t) => t.tileX === tx && (t.tileY === ty || t.tileY === ty + 1),
      );
      if (hitTree) return { x: hitTree.tileX, y: hitTree.tileY };
    }

    const checkMythic = (x: number, y: number) =>
      !!this.mapDef.mythics?.some(
        (m) => m.x === x && m.y === y && !this.bridgeState.defeatedMythics.includes(m.id),
      );
    if (checkMythic(tx, ty)) return { x: tx, y: ty };
    if (checkMythic(tx, ty + 1)) return { x: tx, y: ty + 1 };

    if (
      this.mapDef.pickups.some(
        (p) =>
          p.x === tx &&
          p.y === ty &&
          this.activeMapPickupIds.has(p.id) &&
          !this.bridgeState.collectedPickups.includes(p.id),
      )
    ) {
      return { x: tx, y: ty };
    }
    if (this.mapDef.oreNodes?.some((v) => v.x === tx && v.y === ty && this.activeOreIds.has(v.id))) {
      return { x: tx, y: ty };
    }
    if (this.mapDef.clueSpots?.some((c) => c.x === tx && c.y === ty)) {
      return { x: tx, y: ty };
    }
    if (this.worldMapSpawn && this.worldMapSpawn.x === tx && this.worldMapSpawn.y === ty) {
      return { x: tx, y: ty };
    }
    if (this.mapDef.signs.some((s) => s.x === tx && s.y === ty)) {
      return { x: tx, y: ty };
    }
    const tile = this.mapDef.grid[ty]?.[tx];
    if (
      tile === TILES.STARTER_TABLE ||
      tile === TILES.FOUNTAIN ||
      tile === TILES.VAULT_PC ||
      tile === TILES.WAYSTONE
    ) {
      return { x: tx, y: ty };
    }
    if (
      (tile === TILES.WATER_A || tile === TILES.WATER_B) &&
      this.bridgeState.hasFishingRod &&
      this.mapDef.waterEncounters &&
      this.mapDef.waterEncounters.length > 0
    ) {
      return { x: tx, y: ty };
    }
    return null;
  }

  private findPath(
    startX: number,
    startY: number,
    goalX: number,
    goalY: number,
  ): Array<{ x: number; y: number }> | null {
    if (startX === goalX && startY === goalY) return [];
    const w = this.mapDef.width;
    const h = this.mapDef.height;
    const visited = new Uint8Array(w * h);
    const parent = new Int32Array(w * h).fill(-1);
    const queue: number[] = [];

    const startIdx = startY * w + startX;
    visited[startIdx] = 1;
    queue.push(startIdx);

    const dirs = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ];

    let head = 0;
    let found = false;
    while (head < queue.length) {
      const curr = queue[head++];
      const cx = curr % w;
      const cy = (curr - cx) / w;
      if (cx === goalX && cy === goalY) {
        found = true;
        break;
      }
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const nIdx = ny * w + nx;
        if (visited[nIdx]) continue;
        if (!this.canWalkToSilent(nx, ny)) continue;
        visited[nIdx] = 1;
        parent[nIdx] = curr;
        queue.push(nIdx);
      }
    }

    if (!found) return null;
    const path: Array<{ x: number; y: number }> = [];
    let cur = goalY * w + goalX;
    while (cur !== startIdx && cur !== -1) {
      const cx = cur % w;
      const cy = (cur - cx) / w;
      path.push({ x: cx, y: cy });
      cur = parent[cur];
    }
    path.reverse();
    return path;
  }

  private handleWorldClick(worldX: number, worldY: number) {
    if (this.isSittingOnBench) {
      this.standUpFromBench();
    }
    const tx = Math.floor(worldX / TILE_SIZE);
    const ty = Math.floor(worldY / TILE_SIZE);
    if (tx < 0 || ty < 0 || tx >= this.mapDef.width || ty >= this.mapDef.height) return;

    // 0. Clicked directly on a building's wooden doorway (bottom threshold OR upper half of the door)?
    const directDoor =
      this.mapDef.grid[ty]?.[tx] === TILES.DOOR
        ? { x: tx, y: ty }
        : this.mapDef.grid[ty + 1]?.[tx] === TILES.DOOR
          ? { x: tx, y: ty + 1 }
          : null;
    if (directDoor && this.canWalkToSilent(directDoor.x, directDoor.y)) {
      const path = this.findPath(this.playerTileX, this.playerTileY, directDoor.x, directDoor.y);
      if (path && path.length > 0) {
        this.walkPath = path;
        this.pendingInteractTarget = null;
        this.spawnClickMarker(directDoor.x, directDoor.y, 0x38bdf8);
      }
      return;
    }

    // 1. Clicked an NPC, Harvestable Tree, Mythic Shrine, Pickup, Sign, or Interactive Object?
    const interactTarget = this.findInteractableAt(tx, ty, worldX, worldY);
    if (interactTarget) {
      const clickedBench = this.sittableBenches.find(
        (b) => b.tileX === interactTarget.x && b.tileY === interactTarget.y,
      );
      if (clickedBench) {
        const frontX =
          clickedBench.facing === 'east'
            ? clickedBench.tileX + 1
            : clickedBench.facing === 'west'
              ? clickedBench.tileX - 1
              : clickedBench.tileX;
        const frontY =
          clickedBench.facing === 'north'
            ? clickedBench.tileY - 1
            : clickedBench.facing === 'south'
              ? clickedBench.tileY + 1
              : clickedBench.tileY;
        if (this.playerTileX === frontX && this.playerTileY === frontY && !this.isMoving) {
          this.clearWalkPath();
          this.sitOnBench(clickedBench);
          return;
        }
        if (this.canWalkToSilent(frontX, frontY)) {
          const path = this.findPath(this.playerTileX, this.playerTileY, frontX, frontY);
          if (path && path.length > 0) {
            this.walkPath = path;
            this.pendingInteractTarget = { x: clickedBench.tileX, y: clickedBench.tileY };
            this.spawnClickMarker(clickedBench.tileX, clickedBench.tileY, 0xfbbf24);
          }
        }
        return;
      }

      const dist = Math.abs(interactTarget.x - this.playerTileX) + Math.abs(interactTarget.y - this.playerTileY);
      if (dist === 1 && !this.isMoving) {
        this.clearWalkPath();
        this.faceToward(interactTarget.x, interactTarget.y);
        this.handleInteract();
        return;
      }
      // Pathfind to the shortest reachable adjacent walkable tile!
      const adj = [
        { x: interactTarget.x, y: interactTarget.y + 1 },
        { x: interactTarget.x, y: interactTarget.y - 1 },
        { x: interactTarget.x - 1, y: interactTarget.y },
        { x: interactTarget.x + 1, y: interactTarget.y },
      ];
      let bestPath: Array<{ x: number; y: number }> | null = null;
      for (const cand of adj) {
        if (!this.canWalkToSilent(cand.x, cand.y) && !(cand.x === this.playerTileX && cand.y === this.playerTileY)) {
          continue;
        }
        const p = this.findPath(this.playerTileX, this.playerTileY, cand.x, cand.y);
        if (p && (!bestPath || p.length < bestPath.length)) {
          bestPath = p;
        }
      }
      if (bestPath) {
        this.walkPath = bestPath;
        this.pendingInteractTarget = interactTarget;
        this.spawnClickMarker(interactTarget.x, interactTarget.y, 0xfbbf24);
      }
      return;
    }

    // 2. Clicked a ground / doorway tile: pathfind directly (preferring adjacent DOOR if clicking a doorframe!)
    let destX = tx;
    let destY = ty;
    if (!this.canWalkToSilent(destX, destY)) {
      const candidates = [
        { x: tx, y: ty + 1 },
        { x: tx, y: ty - 1 },
        { x: tx - 1, y: ty },
        { x: tx + 1, y: ty },
      ];
      const near =
        candidates.find(
          (c) => this.mapDef.grid[c.y]?.[c.x] === TILES.DOOR && this.canWalkToSilent(c.x, c.y),
        ) ?? candidates.find((c) => this.canWalkToSilent(c.x, c.y));
      if (!near) return;
      destX = near.x;
      destY = near.y;
    }

    const path = this.findPath(this.playerTileX, this.playerTileY, destX, destY);
    if (path && path.length > 0) {
      this.walkPath = path;
      this.pendingInteractTarget = null;
      this.spawnClickMarker(destX, destY, 0x38bdf8);
    }
  }

  private faceToward(targetX: number, targetY: number) {
    const dx = targetX - this.playerTileX;
    const dy = targetY - this.playerTileY;
    if (Math.abs(dx) >= Math.abs(dy)) {
      this.facing = dx >= 0 ? 'right' : 'left';
    } else {
      this.facing = dy >= 0 ? 'down' : 'up';
    }
    this.stopPlayerAnim();
    this.updateFollowerFacing(this.facing);
  }

  private updateStoryGuideArrow(time: number) {
    if (
      !this.bridgeState.storyGuideActive ||
      !this.bridgeState.storyGuideObjective ||
      !this.playerSprite?.active ||
      !this.mapDef
    ) {
      this.storyArrowGfx?.setVisible(false);
      return;
    }

    const obj = this.bridgeState.storyGuideObjective;
    const key = `${this.mapDef.id}|${obj.targetMap}|${obj.targetNpcId ?? ''}|${obj.targetClueSpotId ?? ''}|${obj.targetPickupId ?? ''}|${this.playerTileX},${this.playerTileY}`;
    if (key !== this.lastStoryArrowKey) {
      this.lastStoryArrowKey = key;
      const tile = resolveStoryArrowTile(this.mapDef.id, this.playerTileX, this.playerTileY, obj);
      this.cachedStoryArrowTarget = tile ? { mapId: this.mapDef.id, x: tile.x, y: tile.y } : null;
    }

    const target = this.cachedStoryArrowTarget;
    if (!target || target.mapId !== this.mapDef.id) {
      this.storyArrowGfx?.setVisible(false);
      return;
    }

    if (!this.storyArrowGfx || !this.storyArrowGfx.scene) {
      this.storyArrowGfx = this.add.graphics().setDepth(98);
    }

    const px = this.playerSprite.x;
    const py = this.playerSprite.y - 2;
    const tx = target.x * TILE_SIZE + TILE_SIZE / 2;
    const ty = target.y * TILE_SIZE + TILE_SIZE / 2;
    const dx = tx - px;
    const dy = ty - py;
    const dist = Math.hypot(dx, dy);

    if (dist < TILE_SIZE * 0.9) {
      this.storyArrowGfx.setVisible(false);
      return;
    }

    const angle = Math.atan2(dy, dx);
    const pulse = Math.sin(time * 0.0055) * 2.5;
    const orbitR = 23 + pulse;
    const tipX = px + Math.cos(angle) * (orbitR + 9);
    const tipY = py + Math.sin(angle) * (orbitR + 9) * 0.78;
    const baseX = px + Math.cos(angle) * orbitR;
    const baseY = py + Math.sin(angle) * orbitR * 0.78;
    const perpX = -Math.sin(angle);
    const perpY = Math.cos(angle) * 0.78;

    const g = this.storyArrowGfx;
    g.setVisible(true);
    g.clear();
    g.setDepth(Math.max(8, this.playerSprite.depth - 1));

    // Subtle golden compass ring at the player's feet
    g.lineStyle(1.4, 0xfbbf24, 0.34);
    g.strokeEllipse(px, py + 2, 42, 30);

    // Outer soft glow chevron
    g.fillStyle(0xf59e0b, 0.32);
    g.beginPath();
    g.moveTo(tipX + Math.cos(angle) * 3, tipY + Math.sin(angle) * 2.4);
    g.lineTo(baseX + perpX * 8.5, baseY + perpY * 8.5);
    g.lineTo(baseX - Math.cos(angle) * 3, baseY - Math.sin(angle) * 2.4);
    g.lineTo(baseX - perpX * 8.5, baseY - perpY * 8.5);
    g.closePath();
    g.fillPath();

    // Crisp bright gold directional pointer
    g.fillStyle(0xfef08a, 0.96);
    g.lineStyle(1.4, 0x92400e, 0.92);
    g.beginPath();
    g.moveTo(tipX, tipY);
    g.lineTo(baseX + perpX * 6, baseY + perpY * 6);
    g.lineTo(baseX - Math.cos(angle) * 2, baseY - Math.sin(angle) * 1.6);
    g.lineTo(baseX - perpX * 6, baseY - perpY * 6);
    g.closePath();
    g.fillPath();
    g.strokePath();
  }

  private createFollowerAnims() {
    const dirs: Array<{ name: 'down' | 'left' | 'right' | 'up'; row: number }> = [
      { name: 'down', row: 0 },
      { name: 'left', row: 1 },
      { name: 'right', row: 2 },
      { name: 'up', row: 3 },
    ];
    for (const starterId of ['blazeling', 'finspark', 'bramblet']) {
      const sheetKey = `kin_${starterId}_walk`;
      if (!this.textures.exists(sheetKey)) continue;
      for (const { name, row } of dirs) {
        const animKey = `follow_${starterId}_${name}`;
        if (this.anims.exists(animKey)) continue;
        this.anims.create({
          key: animKey,
          frames: this.anims.generateFrameNumbers(sheetKey, {
            start: row * 4,
            end: row * 4 + 3,
          }),
          frameRate: 7,
          repeat: -1,
        });
      }
    }
  }

  private getFollowerIdleFrame(dir: 'up' | 'down' | 'left' | 'right'): number {
    return dir === 'down' ? 0 : dir === 'left' ? 4 : dir === 'right' ? 8 : 12;
  }

  private stopFollowerAnim() {
    if (!this.followerSprite || !this.followerSprite.active) return;
    const id = this.bridgeState.leadSpeciesId;
    if (id && this.textures.exists(`kin_${id}_walk`)) {
      this.followerSprite.anims.stop();
      this.followerSprite.setFrame(this.getFollowerIdleFrame(this.followerDir));
    }
  }

  private updateFollowerFacing(
    dir: 'up' | 'down' | 'left' | 'right',
    walking = false,
    forceDir = false,
  ) {
    if (!this.followerSprite || !this.bridgeState.leadSpeciesId) return;
    const id = this.bridgeState.leadSpeciesId;

    // Always face directly toward the player's tile unless forceDir is set (e.g. sitting on a bench together!)
    let faceDir: 'up' | 'down' | 'left' | 'right' = dir;
    if (!forceDir) {
      const dxToPlayer = this.playerTileX - this.prevTileX;
      const dyToPlayer = this.playerTileY - this.prevTileY;
      if (dxToPlayer !== 0 || dyToPlayer !== 0) {
        if (Math.abs(dxToPlayer) >= Math.abs(dyToPlayer)) {
          faceDir = dxToPlayer > 0 ? 'right' : 'left';
        } else {
          faceDir = dyToPlayer > 0 ? 'down' : 'up';
        }
      }
    }
    this.followerDir = faceDir;

    // True 4-direction x 4-frame hand-painted walk cycle spritesheet!
    const walkSheetKey = `kin_${id}_walk`;
    if (this.textures.exists(walkSheetKey)) {
      if (this.followerSprite.texture.key !== walkSheetKey) {
        this.followerSprite.setTexture(walkSheetKey, this.getFollowerIdleFrame(faceDir));
      }
      this.followerSprite.setFlipX(false);
      this.followerSprite.setDisplaySize(38, 38);
      const animKey = `follow_${id}_${faceDir}`;
      if (walking && this.anims.exists(animKey)) {
        this.followerSprite.anims.play(animKey, true);
      } else {
        this.followerSprite.anims.stop();
        this.followerSprite.setFrame(this.getFollowerIdleFrame(faceDir));
      }
      return;
    }

    const owUpKey = `kin_${id}_ow_up`;
    const backKey = this.textures.exists(owUpKey) ? owUpKey : `kin_${id}_back`;
    if (faceDir === 'up' && this.textures.exists(backKey)) {
      if (this.followerSprite.texture.key !== backKey) {
        this.followerSprite.setTexture(backKey);
        this.followerSprite.setDisplaySize(34, 34);
      }
      this.followerSprite.setFlipX(false);
      return;
    }

    const frontKey = `kin_${id}`;
    if (this.followerSprite.texture.key !== frontKey && this.textures.exists(frontKey)) {
      this.followerSprite.setTexture(frontKey);
      this.followerSprite.setDisplaySize(34, 34);
    }
    if (faceDir === 'right') this.followerFacingRight = true;
    else if (faceDir === 'left') this.followerFacingRight = false;
    const naturallyFacesRight = RIGHT_FACING_SPRITES.has(id);
    this.followerSprite.setFlipX(this.followerFacingRight !== naturallyFacesRight);
  }

  /**
   * Detects seamless open-world sub-region crossings (e.g. Sunmeadow Village <-> Sunmeadow Farmlands)
   * and displays a sleek gilded RPG Region Banner + updates the HUD zone title with zero loading screen!
   */
  private updateActiveRegionZone(tx: number, ty: number, announce: boolean) {
    const zones = this.mapDef?.regionZones;
    if (!zones || zones.length === 0) return;
    const hit = zones.find((z) => tx >= z.minX && tx <= z.maxX && ty >= z.minY && ty <= z.maxY);
    if (!hit || hit.id === this.currentRegionZoneId) return;
    this.currentRegionZoneId = hit.id;
    if (!announce) return;

    gameBus.emit('map:changed', {
      mapId: this.mapDef.id,
      name: hit.name,
      subtitle: hit.subtitle,
    });

    this.regionBannerContainer?.destroy();
    const cam = this.cameras.main;
    const cx = cam.width * 0.5;
    const topY = 58;
    const bg = this.add.graphics();
    bg.fillStyle(0x140e08, 0.86);
    bg.fillRoundedRect(-145, -24, 290, 48, 12);
    bg.lineStyle(1.6, 0xfbbf24, 0.85);
    bg.strokeRoundedRect(-145, -24, 290, 48, 12);

    const titleTxt = this.add
      .text(0, -6, `✦ ${hit.name.toUpperCase()} ✦`, {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fef08a',
        resolution: CRISP_TEXT_RES,
      })
      .setOrigin(0.5);
    const subTxt = this.add
      .text(0, 11, hit.subtitle, {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: '9.5px',
        color: '#e2e8f0',
        resolution: CRISP_TEXT_RES,
      })
      .setOrigin(0.5);

    const banner = this.add
      .container(cx, topY - 12, [bg, titleTxt, subTxt])
      .setScrollFactor(0)
      .setDepth(920)
      .setAlpha(0);
    this.regionBannerContainer = banner;

    this.tweens.add({
      targets: banner,
      y: topY,
      alpha: 1,
      duration: 320,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.time.delayedCall(2100, () => {
          if (!banner.active) return;
          this.tweens.add({
            targets: banner,
            y: topY - 10,
            alpha: 0,
            duration: 420,
            ease: 'Quad.easeIn',
            onComplete: () => {
              if (banner.active) banner.destroy();
              if (this.regionBannerContainer === banner) this.regionBannerContainer = undefined;
            },
          });
        });
      },
    });
  }

  private clearMap() {
    this.clearWalkPath();
    this.chunkStreamer?.destroy();
    this.chunkStreamer = undefined;
    this.currentRegionZoneId = '';
    this.worldObjects.forEach((o) => o.destroy());
    this.worldObjects = [];
    this.animTiles = [];
    this.waterOverlays = [];
    this.sunsetOverlay = undefined;
    this.nightOverlay = undefined;
    this.nightLightHalos = [];
    this.dayAtmosphereObjs = [];
    this.windSwayProps = [];
    this.windGrassBlades = [];
    this.harvestableTrees = [];
    this.sittableBenches = [];
    this.mushroomSpots = [];
    this.doorMarkerOverrides.clear();
    this.isSittingOnBench = false;
    this.benchReturnPos = null;
    this.benchBobTweens.forEach((tw) => tw.stop());
    this.benchBobTweens = [];
    this.loadHarvestCooldowns();
    this.reactiveBirds = [];
    this.reactiveFrogs = [];
    this.activeFishermen.forEach((f) => {
      f.rodGfx.destroy();
      f.bobber.destroy();
      f.bobberTop.destroy();
    });
    this.activeFishermen = [];
    this.weatherRainDrops = [];
    this.weatherIsRaining = false;
    this.npcTorches.forEach((t) => {
      t.gfx.destroy();
      t.halo.destroy();
    });
    this.npcTorches = [];
    this.standingTorches.forEach((t) => {
      t.gfx.destroy();
      t.halo.destroy();
    });
    this.standingTorches = [];
    this.animatedFountains.forEach((f) => f.gfx.destroy());
    this.animatedFountains = [];
    this.proximityPill?.destroy();
    this.proximityPill = undefined;
    this.lastProximityKey = '';
    this.grassTileMap.clear();
    this.blockedPropTiles.clear();
    this.isPointerHeld = false;
    this.waystoneVisuals = [];
    this.npcSprites.forEach((n) => {
      n.sprite.destroy();
      n.shadow?.destroy();
      n.label?.destroy();
      n.marker?.destroy();
    });
    this.npcSprites = [];
    this.mythicSprites.forEach((m) => m.objs.forEach((o) => o.destroy()));
    this.mythicSprites.clear();
    this.pickupSprites.forEach((s) => s.destroy());
    this.pickupSprites.clear();
    this.oreSprites.forEach((o) => o.img.destroy());
    this.oreSprites.clear();
    this.clueSpotObjs.forEach((c) => c.objs.forEach((o) => o.destroy()));
    this.clueSpotObjs.clear();
    if (this.worldMapSpawn) {
      this.worldMapSpawn.objs.forEach((o) => o.destroy());
      this.worldMapSpawn = null;
    }
    this.particles.forEach((p) => p.dot.destroy());
    this.particles = [];
    this.playerSprite?.destroy();
    this.playerLabel?.destroy();
    this.followerSprite?.destroy();
    this.followerSprite = undefined;
    this.followerShadow?.destroy();
    this.followerShadow = undefined;
    this.followerTailGlow?.destroy();
    this.followerTailGlow = undefined;
    this.followerAetherAura?.destroy();
    this.followerAetherAura = undefined;
  }

  private track<T extends Phaser.GameObjects.GameObject>(obj: T): T {
    this.worldObjects.push(obj);
    return obj;
  }

  private loadMap(
    mapId: MapId,
    tileX: number,
    tileY: number,
    facing: 'up' | 'down' | 'left' | 'right',
    withFade: boolean,
  ) {
    const doBuild = () => {
      this.clearMap();
      this.mapDef = MAPS[mapId];

      // Safeguard: clamp & verify spawn tile so a save can never spawn out-of-bounds or inside a wall
      let safeX = Math.max(1, Math.min(this.mapDef.width - 2, tileX));
      let safeY = Math.max(1, Math.min(this.mapDef.height - 2, tileY));
      if (!this.canWalkToSilent(safeX, safeY)) {
        const cx = Math.floor(this.mapDef.width / 2);
        const cy = Math.floor(this.mapDef.height / 2);
        let found = false;
        for (let r = 0; r <= Math.max(this.mapDef.width, this.mapDef.height) && !found; r++) {
          for (let dy = -r; dy <= r && !found; dy++) {
            for (let dx = -r; dx <= r && !found; dx++) {
              if (this.canWalkToSilent(cx + dx, cy + dy)) {
                safeX = cx + dx;
                safeY = cy + dy;
                found = true;
              }
            }
          }
        }
      }

      this.playerTileX = safeX;
      this.playerTileY = safeY;
      const behindX = safeX + (facing === 'left' ? 1 : facing === 'right' ? -1 : 0);
      const behindY = safeY + (facing === 'up' ? 1 : facing === 'down' ? -1 : 0);
      this.prevTileX = Math.max(1, Math.min(this.mapDef.width - 2, behindX));
      this.prevTileY = Math.max(1, Math.min(this.mapDef.height - 2, behindY));
      this.facing = facing;
      if (facing === 'right') this.followerFacingRight = true;
      else if (facing === 'left') this.followerFacingRight = false;
      this.isMoving = false;

      // 1. Base Ground Layer (Chunked 24x24 Streamer for Large Seamless Worlds; Single 2x Canvas for Smaller Zones)
      const useOrganic = !this.mapDef.isInterior;
      if (useOrganic) {
        const getSrc = (k: string): HTMLImageElement | HTMLCanvasElement | undefined => {
          if (!this.textures.exists(k)) return undefined;
          const img = this.textures.get(k).getSourceImage();
          return img instanceof HTMLImageElement || img instanceof HTMLCanvasElement ? img : undefined;
        };
        const pack: PaintedTerrainPack = {
          meadowGrass: getSrc('tex_meadow_grass'),
          dirtTrail: getSrc('tex_dirt_trail'),
          cobble: getSrc('tex_cobble'),
          water: getSrc('tex_water'),
          forestMoss: getSrc('tex_forest_moss'),
          tallGrassProp: getSrc('prop_tall_grass'),
          boulderProp: getSrc('prop_boulder'),
          canyonRockProp: getSrc('prop_canyon_rock'),
          flowerBushProp: getSrc('prop_flower_bush'),
          signpostProp: getSrc('prop_signpost'),
          fenceProp: getSrc('prop_fence'),
          cliffLedgeTex: getSrc('tex_cliff_ledge'),
          stoneStairsTex: getSrc('tex_stone_stairs'),
          flagstonePath: getSrc('tex_flagstone_path'),
          troddenEarth: getSrc('tex_trodden_earth'),
        };

        const useChunkedWorld = this.mapDef.width > 44 || this.mapDef.height > 44;
        if (useChunkedWorld) {
          this.chunkStreamer = new WorldChunkStreamer(this, this.mapDef, pack, 'organic_chunk_v1');
        } else {
          const texKey = `organic_ground_v26_${mapId}`;
          if (!this.textures.exists(texKey)) {
            const groundCanvas = renderOrganicGroundCanvas(this.mapDef, pack);
            this.textures.addCanvas(texKey, groundCanvas);
          }
          this.track(
            this.add
              .image(0, 0, texKey)
              .setOrigin(0, 0)
              .setDisplaySize(this.mapDef.width * TILE_SIZE, this.mapDef.height * TILE_SIZE)
              .setDepth(1),
          );
        }

        // Calm, gently swaying animated water clipped strictly to the smooth curved pond contour!
        if (this.textures.exists('tex_water')) {
          const waterLoops = traceOrganicWaterLoops(this.mapDef, TILE_SIZE, true);
          if (waterLoops.length > 0) {
            // Compute bounding box of all water loops so we only render 1 single masked TileSprite!
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            const maskGfx = this.track(this.make.graphics({ x: 0, y: 0 }, false));
            maskGfx.fillStyle(0xffffff, 1);
            for (const pts of waterLoops) {
              if (pts.length < 3) continue;
              maskGfx.beginPath();
              maskGfx.moveTo(pts[0].x, pts[0].y);
              for (let i = 0; i < pts.length; i++) {
                const p = pts[i];
                if (p.x < minX) minX = p.x;
                if (p.y < minY) minY = p.y;
                if (p.x > maxX) maxX = p.x;
                if (p.y > maxY) maxY = p.y;
                maskGfx.lineTo(p.x, p.y);
              }
              maskGfx.closePath();
              maskGfx.fillPath();
            }
            const mask = maskGfx.createGeometryMask();
            const runW = Math.max(32, maxX - minX + 16);
            const runH = Math.max(32, maxY - minY + 16);
            const ts = this.track(
              this.add
                .tileSprite((minX + maxX) / 2, (minY + maxY) / 2, runW, runH, 'tex_water')
                .setTileScale(0.26, 0.26)
                .setAlpha(0.6)
                .setDepth(2)
                .setMask(mask),
            );
            this.waterOverlays.push({
              sprite: ts,
              speedX: 0,
              phase: 0.4,
            });
          }
        }
      }

      for (let y = 0; y < this.mapDef.height; y++) {
        for (let x = 0; x < this.mapDef.width; x++) {
          const tileId = this.mapDef.grid[y][x];
          if (!useOrganic) {
            const img = this.track(
              this.add
                .image(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, 'tileset', tileId)
                .setDepth(1),
            );
            if (tileId === TILES.TALL_GRASS_A) {
              this.grassTileMap.set(`${x},${y}`, img);
            } else if (tileId === TILES.BOOKSHELF && this.textures.exists('prop_int_bookshelf')) {
              this.track(
                this.add
                  .image(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2 - 2, 'prop_int_bookshelf')
                  .setOrigin(0.5, 0.5)
                  .setDisplaySize(34, 38)
                  .setDepth(46),
              );
            } else if (tileId === TILES.VAULT_PC && this.textures.exists('prop_int_vault')) {
              this.track(
                this.add
                  .image(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2 - 2, 'prop_int_vault')
                  .setOrigin(0.5, 0.5)
                  .setDisplaySize(34, 42)
                  .setDepth(47),
              );
            } else if (tileId === TILES.FOUNTAIN && this.textures.exists('prop_int_fountain')) {
              this.track(
                this.add
                  .image(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, 'prop_int_fountain')
                  .setOrigin(0.5, 0.5)
                  .setDisplaySize(34, 34)
                  .setDepth(46),
              );
            } else if (tileId === TILES.WATER_A) {
              this.animTiles.push({ img, frameA: TILES.WATER_A, frameB: TILES.WATER_B });
            } else if (tileId === TILES.LAVA_A) {
              this.animTiles.push({ img, frameA: TILES.LAVA_A, frameB: TILES.LAVA_B });
            }
          } else {
            // Crisp animated sunlit water ripples & sparkling crests drifting on top of flowing water!
            if (tileId === TILES.WATER_A || tileId === TILES.WATER_B) {
              const phase = (x * 7 + y * 13) % 5;
              const wx = x * TILE_SIZE + 8 + ((x * 11 + y * 5) % 14);
              const wy = y * TILE_SIZE + 8 + ((x * 3 + y * 9) % 14);

              const wave = this.track(
                this.add
                  .ellipse(wx, wy, 12, 2.4, 0xe0f2fe, 0.45)
                  .setDepth(3),
              );
              this.tweens.add({
                targets: wave,
                x: wx + 4,
                scaleX: { from: 0.78, to: 1.18 },
                alpha: { from: 0.12, to: 0.5 },
                duration: 2400 + phase * 320,
                delay: phase * 220,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
              });

              if ((x + y) % 2 === 0) {
                const sx = x * TILE_SIZE + 16;
                const sy = y * TILE_SIZE + 21;
                const crest = this.track(
                  this.add
                    .ellipse(sx, sy, 8, 1.8, 0xffffff, 0.48)
                    .setDepth(3),
                );
                this.tweens.add({
                  targets: crest,
                  x: sx - 3,
                  y: sy - 1,
                  scaleX: { from: 0.65, to: 1.15 },
                  alpha: { from: 0.08, to: 0.52 },
                  duration: 2100 + ((x * 5 + y * 3) % 4) * 280,
                  yoyo: true,
                  repeat: -1,
                  ease: 'Sine.easeInOut',
                });
              }
            } else if ((tileId === TILES.LAVA_A || tileId === TILES.LAVA_B) && (x + y) % 2 === 0) {
              const lx = x * TILE_SIZE + 16;
              const ly = y * TILE_SIZE + 16;
              const ember = this.track(
                this.add
                  .circle(lx, ly, 4.5, 0xfde047, 0.38)
                  .setDepth(2),
              );
              this.tweens.add({
                targets: ember,
                scale: { from: 0.7, to: 1.35 },
                alpha: { from: 0.2, to: 0.62 },
                duration: 1100 + ((x * 3 + y) % 3) * 250,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
              });
            }
          }

          // Render biome-matched overlapping 2.5D HD trees & rock spires globally!
          if (tileId === TILES.TREE || tileId === TILES.PINE) {
            const isLush25dZone =
              mapId !== 'frostspire_pass' &&
              mapId !== 'bogveil_marsh' &&
              mapId !== 'rustcanyon_trail' &&
              mapId !== 'cinderpeak_wastes' &&
              mapId !== 'astral_summit';
            const staggerX = isLush25dZone ? ((x * 7 + y * 11) % 13) - 6 : (y % 2) * 5 - 2;
            const staggerY = isLush25dZone ? ((x * 5 + y * 9) % 7) - 3 : 0;
            const isSouthRim = isLush25dZone && y >= this.mapDef.height - 2;
            const use25dPine =
              isLush25dZone &&
              !isSouthRim &&
              (tileId === TILES.PINE || (x * 13 + y * 7) % 3 === 0) &&
              this.textures.exists('prop_pine_25d');
            const use25dOak = isLush25dZone && !use25dPine && this.textures.exists('prop_oak_25d');
            const treeKey = use25dPine
              ? 'prop_pine_25d'
              : use25dOak
                ? 'prop_oak_25d'
                : mapId === 'frostspire_pass'
                  ? 'prop_snow'
                  : mapId === 'bogveil_marsh'
                    ? 'prop_marsh'
                    : tileId === TILES.PINE
                      ? 'prop_pine'
                      : 'prop_oak';
            this.track(
              this.add
                .ellipse(
                  x * TILE_SIZE + TILE_SIZE / 2 + staggerX + 4,
                  y * TILE_SIZE + TILE_SIZE - 4 + staggerY,
                  isLush25dZone ? 58 : 44,
                  isLush25dZone ? 20 : 14,
                  0x071a0e,
                  isLush25dZone ? 0.44 : 0.34,
                )
                .setDepth(5),
            );
            const treeScale = use25dPine
              ? 0.56 + ((x * 3 + y * 5) % 4) * 0.035
              : use25dOak
                ? isSouthRim
                  ? 0.48 + ((x * 5 + y * 3) % 3) * 0.03
                  : 0.62 + ((x * 5 + y * 3) % 4) * 0.035
                : 0.76;
            const treeImg = this.track(
              this.add
                .image(
                  x * TILE_SIZE + TILE_SIZE / 2 + staggerX,
                  y * TILE_SIZE + TILE_SIZE - 2 + staggerY,
                  treeKey,
                )
                .setOrigin(0.5, 0.92)
                .setScale(treeScale)
                .setDepth(100 + y * 10 + (use25dPine ? 2 : 0)),
            );
            if ((x * 7 + y * 13) % 5 === 0 && (treeKey === 'prop_oak' || treeKey === 'prop_oak_25d')) {
              treeImg.setTint(0xe8ffe8);
            }
            if (!this.mapDef.isInterior) {
              this.windSwayProps.push({
                img: treeImg,
                phase: x * 0.45 + y * 0.28,
                baseScaleX: treeImg.scaleX,
                baseScaleY: treeImg.scaleY,
              });
            }
          } else if (tileId === TILES.ROCK && (mapId === 'rustcanyon_trail' || mapId === 'astral_summit') && (x + y) % 2 === 0) {
            const spire = this.track(
              this.add
                .image(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE - 2, 'prop_canyon_rock')
                .setOrigin(0.5, 0.9)
                .setScale(0.68)
                .setDepth(100 + y * 10),
            );
            if (mapId === 'astral_summit') spire.setTint(0xa5b4fc);
          } else if (tileId === TILES.WAYSTONE) {
            const wx = x * TILE_SIZE + TILE_SIZE / 2;
            const wy = y * TILE_SIZE + TILE_SIZE * 0.86;
            this.track(
              this.add.ellipse(wx, wy - 2, 36, 13, 0x0b1724, 0.42).setDepth(100 + y * 10),
            );
            const aura = this.track(
              this.add.circle(wx, wy - 28, 22, 0x38bdf8, 0.24).setDepth(100 + y * 10 + 1),
            );
            const obelisk = this.track(
              this.add
                .image(wx, wy, 'prop_waystone')
                .setOrigin(0.5, 0.88)
                .setDisplaySize(46, 69)
                .setDepth(100 + y * 10 + 3),
            );
            this.tweens.add({
              targets: aura,
              scale: { from: 0.92, to: 1.18 },
              alpha: { from: 0.14, to: 0.34 },
              duration: 1200,
              yoyo: true,
              repeat: -1,
              ease: 'Sine.easeInOut',
            });
            const label = this.track(
              this.add
                .text(wx, wy - 66, '✦ Waystone', {
                  fontFamily: '"Plus Jakarta Sans", sans-serif',
                  fontSize: '9px',
                  fontStyle: 'bold',
                  color: '#7dd3fc',
                  backgroundColor: 'rgba(10, 18, 30, 0.78)',
                  padding: { x: 4, y: 1 },
                  resolution: CRISP_TEXT_RES,
                })
                .setOrigin(0.5)
                .setDepth(602),
            );
            this.waystoneVisuals.push({ mapId, sprite: obelisk, aura, label });
          }
        }
      }
      this.refreshWaystones();

      // 2. Decorative Architectural Overlays, Plaza Medallion, Lamps, Benches & Exit Labels!
      this.decorateMapProps(mapId);
      this.renderExitLabels();

      // 3. Ground Item Pickups, Mineable Ore Veins, Clue Landmarks & Mythic Guardian Boss Shrines
      this.refreshPickups();
      this.refreshOreNodes();
      this.refreshClueSpots();
      this.trySpawnWorldTreasureMap();
      this.refreshMythics();

      // 4. Painted HD Anime Chibi NPCs + soft cast sunlight shadows + floating nameplates!
      this.trainerSightCooldownUntil.clear();
      this.isApproachingTrainer = false;
      const nowEpoch = Date.now();
      for (const npc of this.mapDef.npcs) {
        // Kael leaves Wayfarer Lab & Sunlit Clearing permanently (and Syndicate scouts flee) once defeated!
        if (
          (npc.id === 'rival_kael' || npc.id === 'rival_kael_clearing' || npc.id.startsWith('syndicate_')) &&
          this.bridgeState.defeatedTrainers.includes(npc.id)
        ) {
          continue;
        }
        const px = npc.x * TILE_SIZE + TILE_SIZE / 2;
        const py = npc.y * TILE_SIZE + TILE_SIZE;
        const isPet = !!npc.petSpeciesId;
        const petTexKey = isPet ? `kin_${npc.petSpeciesId}` : '';
        const spriteId = this.resolveNpcSpriteId(npc);
        const sheetKey = `npc_sheet_${spriteId}`;
        const hasSheet = !isPet && this.textures.exists(sheetKey);
        const fallbackKey = `npc_hd_${spriteId}`;
        const idleFrame = this.getDirIdleFrame(npc.facing);

        const shadow = this.add
          .ellipse(px + (isPet ? 0 : 2), py + (isPet ? 1 : -2), isPet ? 18 : 24, isPet ? 6 : 9, 0x0b1724, 0.36)
          .setDepth(100 + npc.y * 10 + 1);
        const sprite = isPet && this.textures.exists(petTexKey)
          ? this.add
              .sprite(px, py + 2, petTexKey)
              .setOrigin(0.5, 0.92)
              .setDisplaySize(30, 30)
              .setDepth(100 + npc.y * 10 + 4)
          : this.add
              .sprite(
                px,
                py + 2,
                hasSheet ? sheetKey : this.textures.exists(fallbackKey) ? fallbackKey : 'characters',
                hasSheet ? idleFrame : 0,
              )
              .setOrigin(0.5, 0.92)
              .setDisplaySize(38, 56)
              .setDepth(100 + npc.y * 10 + 4);
        if (isPet) {
          // Gentle vertical bob without fractional scale warping so crisp outlines never shimmer/crawl
          this.tweens.add({
            targets: sprite,
            y: py + 0.5,
            duration: 1350 + Math.floor(Math.random() * 350),
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        } else if (!hasSheet && npc.facing === 'left') {
          sprite.setFlipX(true);
        }

        const label = this.add
          .text(px, isPet ? py - 32 : py - 49, npc.name, {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '8.5px',
            fontStyle: 'bold',
            color: isPet ? '#a7f3d0' : npc.trainerTeam ? '#fde68a' : '#f1f5f9',
            backgroundColor: 'rgba(10, 16, 26, 0.78)',
            padding: { x: 4, y: 1.5 },
            resolution: CRISP_TEXT_RES,
          })
          .setOrigin(0.5)
          .setDepth(600);

        const marker = this.add
          .text(px, isPet ? py - 48 : py - 66, '!', {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '11px',
            color: '#facc15',
            stroke: '#1e1b4b',
            strokeThickness: 4,
            resolution: CRISP_TEXT_RES,
          })
          .setOrigin(0.5)
          .setDepth(610);

        this.npcSprites.push({
          npc,
          spriteId,
          sprite,
          shadow,
          label,
          marker,
          tileX: npc.x,
          tileY: npc.y,
          homeX: npc.x,
          homeY: npc.y,
          facing: npc.facing,
          isMoving: false,
          nextMoveAt: this.time.now + 1600 + Math.floor(Math.random() * 2400),
          patrolIdx: 0,
        });
      }
      this.refreshNpcMarkers();
      this.spawnLivingWorldAtmosphere(mapId);
      this.initLivingFishermen();
      this.initNightTorches();

      // 5. Follower Wildkin
      this.refreshFollower();

      // 6. Custom Painted HD Anime Player Wayfarer + floating nameplate
      const pDirOffset = facing === 'down' ? 0 : facing === 'up' ? 3 : facing === 'left' ? 6 : 9;
      const ppx = this.playerTileX * TILE_SIZE + TILE_SIZE / 2;
      const ppy = this.playerTileY * TILE_SIZE + TILE_SIZE;
      const hasCustom = this.textures.exists('player_custom');
      this.playerSprite = this.add
        .sprite(ppx, ppy + 2, hasCustom ? 'player_custom' : 'characters', pDirOffset)
        .setOrigin(0.5, 0.92)
        .setDisplaySize(38, 56)
        .setDepth(100 + this.playerTileY * 10 + 5);

      this.playerLabel = this.add
        .text(ppx, ppy - 49, this.bridgeState.playerName || 'Hero', {
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          fontSize: '8.5px',
          fontStyle: 'bold',
          color: '#7dd3fc',
          backgroundColor: 'rgba(10, 16, 26, 0.78)',
          padding: { x: 4, y: 1.5 },
          resolution: CRISP_TEXT_RES,
        })
        .setOrigin(0.5)
        .setDepth(605);

      // 7. Dynamic Biome Weather & Atmospheric Particles!
      if (!this.mapDef.isInterior) {
        const wType = this.mapDef.weather ?? (mapId === 'sunlit_clearing' ? 'fireflies' : 'pollen');
        const count = wType === 'snow' ? 42 : wType === 'embers' ? 32 : wType === 'stars' ? 36 : 20;
        const color =
          wType === 'snow'
            ? 0xffffff
            : wType === 'embers'
              ? 0xfb923c
              : wType === 'mist'
                ? 0xc084fc
                : wType === 'stars'
                  ? 0xfef08a
                  : wType === 'fireflies'
                    ? 0x67e8f9
                    : 0xfef08a;
        for (let i = 0; i < count; i++) {
          const dot = this.add
            .circle(
              Math.random() * this.mapDef.width * TILE_SIZE,
              Math.random() * this.mapDef.height * TILE_SIZE,
              wType === 'snow' ? 2.4 : wType === 'embers' ? 2.6 : 2.0,
              color,
              0.78,
            )
            .setDepth(550);
          this.particles.push({
            dot,
            vx: wType === 'snow' ? -14 - Math.random() * 14 : (Math.random() - 0.5) * 14,
            vy: wType === 'snow' ? 22 + Math.random() * 18 : wType === 'embers' ? -22 - Math.random() * 18 : -5 - Math.random() * 9,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }

      // 8. Responsive HD-2D Camera Layout (fills full widescreen on PC with zero void, stays crisp on mobile)
      this.updateCameraLayout();
      if (this.chunkStreamer) {
        this.cameras.main.centerOn(ppx, ppy);
        this.chunkStreamer.updateAroundCamera(this.cameras.main, true);
      }
      this.updateActiveRegionZone(this.playerTileX, this.playerTileY, false);

      const initialZone = this.mapDef.regionZones?.find(
        (z) =>
          this.playerTileX >= z.minX &&
          this.playerTileX <= z.maxX &&
          this.playerTileY >= z.minY &&
          this.playerTileY <= z.maxY,
      );
      gameBus.emit('map:changed', {
        mapId: this.mapDef.id,
        name: initialZone?.name ?? this.mapDef.name,
        subtitle: initialZone?.subtitle ?? this.mapDef.subtitle,
      });
      gameBus.emit('player:moved', {
        mapId: this.mapDef.id,
        tileX: this.playerTileX,
        tileY: this.playerTileY,
        facing: this.facing,
      });
      this.checkWaystoneProximity();
    this.updateProximityHints();
    };

    const prevWasInterior = this.mapDef?.isInterior ?? false;
    const nextIsInterior = MAPS[mapId]?.isInterior ?? false;
    if (withFade && (prevWasInterior !== nextIsInterior)) {
      sfx.doorCreak();
    }
    this.isWarping = true;
    this.isMoving = false;
    this.clearWalkPath();
    this.cameras.main.resetFX();
    doBuild();

    if (withFade) {
      this.cameras.main.fadeIn(180, 8, 12, 20);
      this.warpCooldownUntil = this.time.now + 320;
      this.time.delayedCall(150, () => {
        this.isWarping = false;
      });
    } else {
      this.isWarping = false;
      this.warpCooldownUntil = this.time.now + 200;
    }
  }

  private updateCameraLayout = () => {
    if (!this.mapDef || !this.cameras?.main) return;
    const cam = this.cameras.main;
    const worldW = this.mapDef.width * TILE_SIZE;
    const worldH = this.mapDef.height * TILE_SIZE;
    const viewW = Math.max(320, this.scale.width);
    const viewH = Math.max(240, this.scale.height);

    let zoom: number;
    if (this.mapDef.isInterior) {
      const fitZoom = Math.min((viewW * 0.88) / worldW, (viewH * 0.88) / worldH);
      zoom = Math.max(1.5, Math.min(2.35, fitZoom));
    } else {
      // Global 2.5D three-quarter mid-level camera framing across all outdoor maps in Solara!
      const coverZoom = Math.max(viewW / worldW, viewH / worldH);
      zoom = Math.max(1.08, Math.min(2.2, coverZoom * 0.84));
    }

    cam.setZoom(zoom);
    cam.setRoundPixels(true);

    const visibleWorldW = viewW / zoom;
    const visibleWorldH = viewH / zoom;
    const padX = Math.max(0, (visibleWorldW - worldW) / 2);
    const padY = Math.max(0, (visibleWorldH - worldH) / 2);

    cam.setBounds(-padX, -padY, worldW + padX * 2, worldH + padY * 2);
    if (this.playerSprite && this.playerSprite.active) {
      cam.startFollow(this.playerSprite, true, 0.16, 0.16);
    }
    cam.setBackgroundColor(this.mapDef.isInterior ? '#0b1118' : '#18422b');
  };

  private renderExitLabels() {
    if (!this.mapDef || this.mapDef.isInterior) return;
    const groups = new Map<string, { edge: 'N' | 'S' | 'W' | 'E'; targetMap: MapId; xs: number[]; ys: number[] }>();
    for (const w of this.mapDef.warps) {
      let edge: 'N' | 'S' | 'W' | 'E' | null = null;
      if (w.y === 0) edge = 'N';
      else if (w.y === this.mapDef.height - 1) edge = 'S';
      else if (w.x === 0) edge = 'W';
      else if (w.x === this.mapDef.width - 1) edge = 'E';
      if (!edge) continue;
      const key = `${edge}:${w.targetMap}`;
      const existing = groups.get(key);
      if (existing) {
        existing.xs.push(w.x);
        existing.ys.push(w.y);
      } else {
        groups.set(key, { edge, targetMap: w.targetMap, xs: [w.x], ys: [w.y] });
      }
    }

    for (const g of groups.values()) {
      const target = MAPS[g.targetMap];
      if (!target) continue;
      const avgX = g.xs.reduce((a, b) => a + b, 0) / g.xs.length;
      const avgY = g.ys.reduce((a, b) => a + b, 0) / g.ys.length;
      const arrow = g.edge === 'N' ? '▲' : g.edge === 'S' ? '▼' : g.edge === 'W' ? '◀' : '▶';
      const px =
        g.edge === 'W'
          ? 2.2 * TILE_SIZE
          : g.edge === 'E'
            ? (this.mapDef.width - 2.2) * TILE_SIZE
            : (avgX + 0.5) * TILE_SIZE;
      const py =
        g.edge === 'N'
          ? 1.15 * TILE_SIZE
          : g.edge === 'S'
            ? (this.mapDef.height - 1.15) * TILE_SIZE
            : (avgY + 0.5) * TILE_SIZE;

      this.track(
        this.add
          .text(px, py, `${arrow} ${target.name}`, {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '10px',
            fontStyle: 'bold',
            color: '#fef08a',
            backgroundColor: 'rgba(15, 23, 42, 0.86)',
            padding: { x: 6, y: 3 },
            resolution: CRISP_TEXT_RES,
          })
          .setOrigin(0.5)
          .setDepth(620),
      );
    }
  }

  /**
   * Emits soft, rising chimney smoke wisps cleanly out of the TOP flue opening of a chimney.
   */
  private addChimneySmoke(tileX: number, tileY: number) {
    const bx = tileX * TILE_SIZE;
    const by = tileY * TILE_SIZE;
    for (let p = 0; p < 4; p++) {
      const puff = this.track(
        this.add
          .circle(bx, by, 2.8 + (p % 2) * 0.7, 0xf1f5f9, 0.42)
          .setDepth(420),
      );
      this.tweens.add({
        targets: puff,
        x: bx + 6 + p * 2.2,
        y: by - 36 - p * 6,
        scale: { from: 0.65, to: 2.35 },
        alpha: { from: 0.42, to: 0 },
        duration: 2700 + p * 320,
        delay: p * 680,
        repeat: -1,
        ease: 'Sine.easeOut',
      });
    }
  }

  private decorateMapProps(mapId: MapId) {
    if (mapId === 'sunmeadow_village') {
      // =========================================================================
      // CONCEPT 1: RIVERBEND STORYBOOK VILLAGE (Compact 54x48 Proportions!)
      // =========================================================================
      // 1. Wildbound Guildhall (NW Plaza: x=23..28, y=11..15; doors at x=26..27, y=15)
      this.track(this.add.ellipse(26.0 * TILE_SIZE, 15.95 * TILE_SIZE, 204, 48, 0x091c10, 0.34).setDepth(6));
      const guildKey = this.textures.exists('prop_guildhall_c1') ? 'prop_guildhall_c1' : 'prop_lab';
      const guildImg = this.track(
        this.add
          .image(26.0 * TILE_SIZE, 16.1 * TILE_SIZE, guildKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 15 * 10 + 1),
      );
      if (guildKey === 'prop_guildhall_c1') {
        guildImg.setDisplaySize(212, 221);
        const doorPt = { x: 26.0 * TILE_SIZE - 106 + 212 * 0.72, y: 16.1 * TILE_SIZE - 221 * 0.94 + 221 * 0.81 };
        this.doorMarkerOverrides.set('26,15', doorPt);
        this.doorMarkerOverrides.set('27,15', doorPt);
      }

      // 2. Sanctuary Lodge (NE Plaza: x=35..40, y=11..15; doors at x=36..37, y=15)
      this.track(this.add.ellipse(38.0 * TILE_SIZE, 15.95 * TILE_SIZE, 204, 48, 0x091c10, 0.34).setDepth(6));
      const lodgeKey = this.textures.exists('prop_lodge_c1') ? 'prop_lodge_c1' : 'prop_sanctuary';
      const lodgeImg = this.track(
        this.add
          .image(38.0 * TILE_SIZE, 16.1 * TILE_SIZE, lodgeKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 15 * 10 + 1),
      );
      if (lodgeKey === 'prop_lodge_c1') {
        lodgeImg.setDisplaySize(210, 212);
        const doorPt = { x: 38.0 * TILE_SIZE - 105 + 210 * 0.31, y: 16.1 * TILE_SIZE - 212 * 0.94 + 212 * 0.80 };
        this.doorMarkerOverrides.set('36,15', doorPt);
        this.doorMarkerOverrides.set('37,15', doorPt);
      }

      // 3. Outfitter Supply Shop (West Plaza Blue Cottage: x=20..24, y=18..21; doors at x=23..24, y=21)
      this.track(this.add.ellipse(22.2 * TILE_SIZE, 21.95 * TILE_SIZE, 174, 46, 0x091c10, 0.34).setDepth(6));
      const shopKey = this.textures.exists('prop_cottage_blue_c1') ? 'prop_cottage_blue_c1' : 'prop_shop';
      const shopImg = this.track(
        this.add
          .image(22.2 * TILE_SIZE, 22.15 * TILE_SIZE, shopKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 21 * 10 + 1),
      );
      if (shopKey === 'prop_cottage_blue_c1') {
        shopImg.setDisplaySize(172, 168);
        const doorPt = { x: 22.2 * TILE_SIZE - 86 + 172 * 0.80, y: 22.15 * TILE_SIZE - 168 * 0.94 + 168 * 0.78 };
        this.doorMarkerOverrides.set('23,21', doorPt);
        this.doorMarkerOverrides.set('24,21', doorPt);
      }

      // 4. Baker Talia's Hearth Bakery (East Plaza Red Cottage: x=39..43, y=18..21; doors at x=40..41, y=21)
      this.track(this.add.ellipse(41.2 * TILE_SIZE, 22.0 * TILE_SIZE, 180, 46, 0x091c10, 0.36).setDepth(6));
      const taliaKey = this.textures.exists('prop_house_redtile_front') ? 'prop_house_redtile_front' : 'prop_cottage';
      const taliaImg = this.track(
        this.add
          .image(41.2 * TILE_SIZE, 22.15 * TILE_SIZE, taliaKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 21 * 10 + 1),
      );
      if (taliaKey === 'prop_house_redtile_front') {
        taliaImg.setDisplaySize(180, 150);
        const doorPt = { x: 41.2 * TILE_SIZE - 90 + 180 * 0.35, y: 22.15 * TILE_SIZE - 150 * 0.94 + 150 * 0.80 };
        this.doorMarkerOverrides.set('40,21', doorPt);
        this.doorMarkerOverrides.set('41,21', doorPt);
      }

      // 5. Your Home Cottage (Upper-West Thatch Hillside Cottage: doors at x=17..18, y=15)
      this.track(this.add.ellipse(18.5 * TILE_SIZE, 16.0 * TILE_SIZE, 170, 46, 0x091c10, 0.36).setDepth(6));
      const homeKey = this.textures.exists('prop_house_thatch_left') ? 'prop_house_thatch_left' : 'prop_cottage';
      const homeImg = this.track(
        this.add
          .image(18.5 * TILE_SIZE, 16.15 * TILE_SIZE, homeKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 15 * 10 + 1),
      );
      if (homeKey === 'prop_house_thatch_left') {
        homeImg.setDisplaySize(172, 167);
        const doorPt = { x: 18.5 * TILE_SIZE - 86 + 172 * 0.21, y: 16.15 * TILE_SIZE - 167 * 0.94 + 167 * 0.76 };
        this.doorMarkerOverrides.set('17,15', doorPt);
        this.doorMarkerOverrides.set('18,15', doorPt);
      }

      // 6. Carpenter Rowan's Cottage (Mid-West Brown-Shingle Cottage: doors at x=11..12, y=20)
      this.track(this.add.ellipse(11.4 * TILE_SIZE, 21.0 * TILE_SIZE, 174, 46, 0x091c10, 0.36).setDepth(6));
      const rowanKey = this.textures.exists('prop_house_shingle_right') ? 'prop_house_shingle_right' : 'prop_cottage';
      const rowanImg = this.track(
        this.add
          .image(11.4 * TILE_SIZE, 21.15 * TILE_SIZE, rowanKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 20 * 10 + 1),
      );
      if (rowanKey === 'prop_house_shingle_right') {
        rowanImg.setDisplaySize(176, 162);
        const doorPt = { x: 11.4 * TILE_SIZE - 88 + 176 * 0.66, y: 21.15 * TILE_SIZE - 162 * 0.94 + 162 * 0.78 };
        this.doorMarkerOverrides.set('11,20', doorPt);
        this.doorMarkerOverrides.set('12,20', doorPt);
      }

      // 7. Kael's Family Cottage (Lower-West Thatch Cottage: doors at x=13..14, y=27)
      this.track(this.add.ellipse(14.5 * TILE_SIZE, 28.0 * TILE_SIZE, 170, 46, 0x091c10, 0.34).setDepth(6));
      const kaelKey = this.textures.exists('prop_house_thatch_left') ? 'prop_house_thatch_left' : 'prop_cottage';
      const kaelImg = this.track(
        this.add
          .image(14.5 * TILE_SIZE, 28.15 * TILE_SIZE, kaelKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 27 * 10 + 1),
      );
      if (kaelKey === 'prop_house_thatch_left') {
        kaelImg.setDisplaySize(172, 167);
        const doorPt = { x: 14.5 * TILE_SIZE - 86 + 172 * 0.21, y: 28.15 * TILE_SIZE - 167 * 0.94 + 167 * 0.76 };
        this.doorMarkerOverrides.set('13,27', doorPt);
        this.doorMarkerOverrides.set('14,27', doorPt);
      }

      // 8. Keeper Orin's Lore Cottage (Upper-East Thatch Cottage: doors at x=44..45, y=12)
      this.track(this.add.ellipse(45.5 * TILE_SIZE, 13.0 * TILE_SIZE, 170, 46, 0x091c10, 0.36).setDepth(6));
      const orinKey = this.textures.exists('prop_house_thatch_left') ? 'prop_house_thatch_left' : 'prop_cottage';
      const orinImg = this.track(
        this.add
          .image(45.5 * TILE_SIZE, 13.15 * TILE_SIZE, orinKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 12 * 10 + 1),
      );
      if (orinKey === 'prop_house_thatch_left') {
        orinImg.setDisplaySize(172, 167);
        const doorPt = { x: 45.5 * TILE_SIZE - 86 + 172 * 0.21, y: 13.15 * TILE_SIZE - 167 * 0.94 + 167 * 0.76 };
        this.doorMarkerOverrides.set('44,12', doorPt);
        this.doorMarkerOverrides.set('45,12', doorPt);
      }

      // 9. Herbalist Fern's Cottage (Mid-East Thatch Cottage: doors at x=49..50, y=18)
      this.track(this.add.ellipse(50.5 * TILE_SIZE, 19.0 * TILE_SIZE, 170, 46, 0x091c10, 0.36).setDepth(6));
      const fernImg = this.track(
        this.add
          .image(50.5 * TILE_SIZE, 19.15 * TILE_SIZE, orinKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 18 * 10 + 1),
      );
      if (orinKey === 'prop_house_thatch_left') {
        fernImg.setDisplaySize(172, 167);
        const doorPt = { x: 50.5 * TILE_SIZE - 86 + 172 * 0.21, y: 19.15 * TILE_SIZE - 167 * 0.94 + 167 * 0.76 };
        this.doorMarkerOverrides.set('49,18', doorPt);
        this.doorMarkerOverrides.set('50,18', doorPt);
      }

      // 10. Miller Pip's Cottage (Lower-East Moss-Stone Cottage: doors at x=47..48, y=25)
      this.track(this.add.ellipse(48.5 * TILE_SIZE, 26.0 * TILE_SIZE, 172, 46, 0x091c10, 0.36).setDepth(6));
      const pipKey = this.textures.exists('prop_house_mossstone_left') ? 'prop_house_mossstone_left' : 'prop_cottage';
      const pipImg = this.track(
        this.add
          .image(48.5 * TILE_SIZE, 26.15 * TILE_SIZE, pipKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 25 * 10 + 1),
      );
      if (pipKey === 'prop_house_mossstone_left') {
        pipImg.setDisplaySize(172, 159);
        const doorPt = { x: 48.5 * TILE_SIZE - 86 + 172 * 0.25, y: 26.15 * TILE_SIZE - 159 * 0.94 + 159 * 0.79 };
        this.doorMarkerOverrides.set('47,25', doorPt);
        this.doorMarkerOverrides.set('48,25', doorPt);
      }

      // 11. Central Market Square Fountain + 4 Inward-Facing Benches + 4 Market Stalls (Tight Concept 1 Framing!)
      if (this.textures.exists('prop_fountain_25d')) {
        const fx = 31.5 * TILE_SIZE;
        const fy = 20.0 * TILE_SIZE;
        this.track(this.add.ellipse(fx, fy - 4, 124, 38, 0x091c10, 0.30).setDepth(6));
        this.placeSolidLandmarkProp('prop_fountain_25d', 31.5, 20.0, 0.58, [[-1, -1], [0, -1], [-1, 0], [0, 0]]);
        this.addAnimatedFountainWater(fx, fy, 0.58, 100 + 20 * 10 + 9);
      }
      this.placeSolidBench(31.5, 17.5, 0.58, 'south');
      this.placeSolidBench(29.0, 20.0, 0.58, 'east');
      this.placeSolidBench(34.0, 20.0, 0.58, 'west');
      this.placeSolidBench(31.5, 22.3, 0.58, 'north');

      // Market Stalls hugging the circular plaza rim
      if (this.textures.exists('prop_stall_striped')) {
        this.placeSolidLandmarkProp('prop_stall_striped', 27.6, 17.5, 0.66, [[-1, 0], [0, 0]]);
      }
      if (this.textures.exists('prop_stall_green')) {
        this.placeSolidLandmarkProp('prop_stall_green', 35.5, 17.5, 0.66, [[0, 0], [1, 0]]);
      }
      if (this.textures.exists('prop_market_stall')) {
        this.placeSolidLandmarkProp('prop_market_stall', 36.1, 21.8, 0.72, [[0, 0], [1, 0]]);
      }
      if (this.textures.exists('prop_cart_stall')) {
        this.placeSolidLandmarkProp('prop_cart_stall', 27.4, 24.4, 0.64, [[0, 0]]);
      }

      // Twin Arched Stone Bridges spanning the winding river on both sides of the Waystone Peninsula!
      if (this.textures.exists('prop_bridge_stone_arch')) {
        for (const bx of [24.0, 39.0]) {
          this.track(
            this.add
              .image(bx * TILE_SIZE, 29.4 * TILE_SIZE, 'prop_bridge_stone_arch')
              .setOrigin(0.5, 0.68)
              .setDisplaySize(166, 84)
              .setDepth(28),
          );
        }
      }

      // Low Mossy Stone Garden Walls & Cottage Clotheslines (Concept 1 village charm!)
      if (this.textures.exists('prop_stone_wall_h')) {
        for (const [wx, wy] of [
          [12.5, 29.0],
          [16.0, 29.0],
          [40.5, 23.2],
          [47.0, 26.8],
          [50.2, 26.8],
        ]) {
          this.track(
            this.add
              .image(wx * TILE_SIZE, wy * TILE_SIZE, 'prop_stone_wall_h')
              .setOrigin(0.5, 0.85)
              .setDisplaySize(92, 25)
              .setDepth(100 + Math.floor(wy) * 10 + 1),
          );
          this.blockedPropTiles.add(`${Math.floor(wx)},${Math.floor(wy)}`);
        }
      }
      if (this.textures.exists('prop_clothesline')) {
        for (const [cx, cy] of [
          [21.4, 15.2],
          [18.0, 27.2],
        ]) {
          this.track(
            this.add
              .image(cx * TILE_SIZE, cy * TILE_SIZE, 'prop_clothesline')
              .setOrigin(0.5, 0.88)
              .setDisplaySize(68, 55)
              .setDepth(100 + Math.floor(cy) * 10 + 2),
          );
          this.blockedPropTiles.add(`${Math.floor(cx)},${Math.floor(cy)}`);
        }
      }

      // Curated Sunmeadow Village & Farmlands fruit trees (mix of Sunapple & Blossom Peach!) + shaded wild mushroom spots
      const villageTrees: Array<[number, number, FruitTreeKind]> = [
        [21.5, 11.4, 'peach'],
        [41.5, 11.4, 'sunapple'],
        [8.5, 23.4, 'peach'],
        [46.5, 17.5, 'sunapple'],
        [51.2, 25.0, 'peach'],
        [30.5, 36.2, 'sunapple'],
        [46.5, 34.8, 'peach'],
      ];
      for (const [bx, by, kind] of villageTrees) {
        this.placeSolidFruitTree(bx, by, 0.84, kind);
      }
      this.placeWildMushroomSpot('village_mush_ne', 50.5, 8.5, 'common');

      // 12. SUNMEADOW FARMLANDS (SW) — Red Timber Barn (enterable!) + Natural Grazing/Walking Horses + Chicken Coop!
      if (this.textures.exists('prop_barn_red')) {
        this.track(this.add.ellipse(21.0 * TILE_SIZE, 38.8 * TILE_SIZE, 198, 50, 0x091c10, 0.36).setDepth(6));
        this.track(
          this.add
            .image(21.0 * TILE_SIZE, 39.1 * TILE_SIZE, 'prop_barn_red')
            .setOrigin(0.5, 0.94)
            .setDisplaySize(202, 180)
            .setDepth(100 + 38 * 10 + 1),
        );
        const doorPt = { x: 21.0 * TILE_SIZE - 101 + 202 * 0.72, y: 39.1 * TILE_SIZE - 180 * 0.94 + 180 * 0.82 };
        this.doorMarkerOverrides.set('21,38', doorPt);
        this.doorMarkerOverrides.set('22,38', doorPt);
      }

      // 3 Chestnut Farm Horses in the fenced SW pasture — natural wandering + pausing to graze
      if (this.textures.exists('prop_horse_25d')) {
        const paddockBounds = { minX: 16.5 * TILE_SIZE, maxX: 24.8 * TILE_SIZE, minY: 41.6 * TILE_SIZE, maxY: 44.2 * TILE_SIZE };
        const horseStarts: Array<[number, number, boolean]> = [
          [17.8, 42.4, false],
          [21.0, 43.4, true],
          [24.0, 42.5, false],
        ];
        for (const [hx, hy, flip] of horseStarts) {
          const wx = hx * TILE_SIZE;
          const wy = hy * TILE_SIZE;
          const shadow = this.track(this.add.ellipse(wx, wy + 2, 42, 13, 0x091c10, 0.30).setDepth(7));
          const horse = this.track(
            this.add
              .image(wx, wy, 'prop_horse_25d')
              .setOrigin(0.5, 0.92)
              .setScale(0.62)
              .setFlipX(flip)
              .setDepth(100 + Math.floor(hy) * 10 + 3),
          );
          const roamStep = () => {
            if (!horse.active) return;
            const grazeFirst = Math.random() < 0.55;
            if (grazeFirst) {
              this.tweens.add({
                targets: horse,
                scaleY: 0.57,
                angle: horse.flipX ? -4 : 4,
                duration: 650,
                yoyo: true,
                hold: 1500 + Math.random() * 1400,
                ease: 'Sine.easeInOut',
                onComplete: () => this.time.delayedCall(600 + Math.random() * 1200, roamStep),
              });
            } else {
              const nx = Phaser.Math.Clamp(horse.x + (Math.random() - 0.5) * 74, paddockBounds.minX, paddockBounds.maxX);
              const ny = Phaser.Math.Clamp(horse.y + (Math.random() - 0.5) * 38, paddockBounds.minY, paddockBounds.maxY);
              horse.setFlipX(nx < horse.x);
              const dist = Math.hypot(nx - horse.x, ny - horse.y);
              const dur = Math.max(900, Math.round(dist * 26));
              this.tweens.add({
                targets: horse,
                x: nx,
                y: ny,
                duration: dur,
                ease: 'Sine.easeInOut',
                onUpdate: () => {
                  if (!horse.active) return;
                  shadow.setPosition(horse.x, horse.y + 2);
                  horse.setDepth(100 + Math.floor(horse.y / TILE_SIZE) * 10 + 3);
                },
                onComplete: () => this.time.delayedCall(1200 + Math.random() * 1600, roamStep),
              });
            }
          };
          this.time.delayedCall(400 + Math.random() * 1800, roamStep);
        }
      }

      // Cozy Chicken Coop & 4 animated pecking hens beside the Red Barn
      if (this.textures.exists('prop_chicken_coop_25d')) {
        this.track(this.add.ellipse(28.0 * TILE_SIZE, 37.4 * TILE_SIZE, 92, 26, 0x091c10, 0.30).setDepth(6));
        this.placeSolidLandmarkProp('prop_chicken_coop_25d', 28.0, 37.5, 0.64, [[-1, 0], [0, 0]]);
      }
      if (this.textures.exists('prop_chicken_25d')) {
        const hens: Array<[number, number, boolean, number]> = [
          [26.8, 38.4, false, 0],
          [28.0, 38.8, true, 420],
          [29.1, 38.4, false, 810],
          [28.5, 39.2, true, 1180],
        ];
        for (const [cx, cy, flip, delay] of hens) {
          const wx = cx * TILE_SIZE;
          const wy = cy * TILE_SIZE;
          this.track(this.add.ellipse(wx, wy + 2, 16, 6, 0x091c10, 0.28).setDepth(7));
          const hen = this.track(
            this.add
              .image(wx, wy, 'prop_chicken_25d')
              .setOrigin(0.5, 0.92)
              .setScale(0.54)
              .setFlipX(flip)
              .setDepth(100 + Math.floor(cy) * 10 + 3),
          );
          this.tweens.add({
            targets: hen,
            y: wy - 2.2,
            angle: flip ? -5 : 5,
            duration: 620,
            delay,
            yoyo: true,
            repeat: -1,
            repeatDelay: 900,
            ease: 'Sine.easeInOut',
          });
        }
      }

      // 13. SUNMEADOW FARMLANDS (SE) — Carpenter Rowan's Open-Air Woodworking Shed & Timber Yard below the SE Bridge!
      if (this.textures.exists('prop_carpenter_shed_25d')) {
        this.track(this.add.ellipse(43.5 * TILE_SIZE, 34.4 * TILE_SIZE, 148, 40, 0x091c10, 0.34).setDepth(6));
        this.placeSolidLandmarkProp('prop_carpenter_shed_25d', 43.5, 34.5, 0.66, [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0]], undefined, false);
      }

      // Cozy Wrought-Iron Streetlamps framing the Market Square & Twin Bridges
      const lamps: Array<[number, number, boolean]> = [
        [27.8, 18.2, false],
        [35.2, 18.2, true],
        [27.8, 23.0, false],
        [35.2, 23.0, true],
        [27.4, 25.8, false],
        [35.6, 25.8, true],
      ];
      for (const [lx, ly, flipLantern] of lamps) {
        this.track(
          this.add
            .image(lx * TILE_SIZE, ly * TILE_SIZE, 'prop_lamp')
            .setOrigin(0.5, 0.92)
            .setScale(0.70)
            .setFlipX(flipLantern)
            .setDepth(100 + Math.floor(ly) * 10 + 2),
        );
        const haloX = lx * TILE_SIZE + (flipLantern ? -8 : 8);
        this.addLanternLightPool(haloX, ly * TILE_SIZE - 8, 56, lx * 0.7);
      }

      // Cozy Yard Props (woodpiles & bakery barrels)
      if (this.textures.exists('prop_woodpile')) {
        for (const [wx, wy, bx, by] of [
          [20.2, 21.8, 20, 21],
          [43.8, 21.8, 43, 21],
        ] as Array<[number, number, number, number]>) {
          this.track(this.add.ellipse(wx * TILE_SIZE, wy * TILE_SIZE + 4, 30, 10, 0x0f172a, 0.32).setDepth(100 + Math.floor(wy) * 10));
          this.track(this.add.image(wx * TILE_SIZE, wy * TILE_SIZE, 'prop_woodpile').setOrigin(0.5, 0.78).setDisplaySize(30, 30).setDepth(100 + Math.floor(wy) * 10 + 2));
          this.blockedPropTiles.add(`${bx},${by}`);
        }
      }
      if (this.textures.exists('prop_bakery_barrels')) {
        this.track(this.add.ellipse(38.8 * TILE_SIZE, 21.8 * TILE_SIZE + 4, 30, 10, 0x0f172a, 0.32).setDepth(100 + 21 * 10));
        this.track(this.add.image(38.8 * TILE_SIZE, 21.8 * TILE_SIZE, 'prop_bakery_barrels').setOrigin(0.5, 0.78).setDisplaySize(32, 30).setDepth(100 + 21 * 10 + 2));
        this.blockedPropTiles.add('38,21');
      }

      // Warm doorway/window glow pools at Sunset & Night
      for (const [wx, wy] of [
        [26.5, 15.4],
        [36.5, 15.4],
        [23.5, 21.4],
        [40.5, 21.4],
        [17.5, 15.4],
        [11.5, 20.4],
        [13.5, 27.4],
        [44.5, 12.4],
        [49.5, 18.4],
        [47.5, 25.4],
      ]) {
        this.addLanternLightPool(wx * TILE_SIZE, wy * TILE_SIZE, 46, wx * 0.4 + wy * 0.2);
      }

      // Medieval Town Notice Board at NW corner of Market Square (tile 28, 16)
      if (this.textures.exists('prop_notice_board')) {
        this.track(this.add.ellipse(28.5 * TILE_SIZE, 16.85 * TILE_SIZE, 34, 11, 0x0f172a, 0.34).setDepth(100 + 16 * 10));
        this.track(this.add.image(28.5 * TILE_SIZE, 16.85 * TILE_SIZE, 'prop_notice_board').setOrigin(0.5, 0.88).setDisplaySize(42, 50).setDepth(100 + 16 * 10 + 3));
        this.blockedPropTiles.add('28,16');
      }

      // Cozy drifting chimney smoke wisps rising directly out of Concept 1 cottage chimneys!
      const chimneys: Array<[number, number]> = [
        [27.2, 10.6],   // Guildhall chimney
        [39.3, 10.8],   // Sanctuary Lodge chimney
        [21.4, 17.6],   // Outfitter Shop chimney
        [43.4, 17.8],   // Baker Talia's Hearth Bakery chimney
        [19.1, 12.2],   // Your Home Cottage chimney
        [10.8, 16.9],   // Carpenter Rowan's Cottage chimney
        [15.1, 24.2],   // Kael's Cottage chimney
        [46.1, 9.2],    // Keeper Orin's Cottage chimney
        [51.1, 15.2],   // Herbalist Fern's Cottage chimney
        [47.9, 22.0],   // Miller Pip's Cottage chimney
      ];
      for (const [cx, cy] of chimneys) {
        this.addChimneySmoke(cx, cy);
      }

      // Free-roaming tapered Koi fish cruising along the winding southern river!
      const koiZones: Array<{ minX: number; maxX: number; minY: number; maxY: number; col: number }> = [
        { minX: 14.0, maxX: 19.5, minY: 29.5, maxY: 31.2, col: 0xf97316 },
        { minX: 28.5, maxX: 34.5, minY: 28.6, maxY: 30.2, col: 0xfbbf24 },
        { minX: 30.0, maxX: 34.0, minY: 28.8, maxY: 30.2, col: 0xf97316 },
        { minX: 43.0, maxX: 49.0, minY: 27.6, maxY: 29.2, col: 0xfef08a },
      ];
      for (const kz of koiZones) {
        const startX = ((kz.minX + kz.maxX) / 2) * TILE_SIZE;
        const startY = ((kz.minY + kz.maxY) / 2) * TILE_SIZE;
        const fishCont = this.track(
          this.add.container(startX, startY).setDepth(3).setAlpha(0.56),
        );
        const body = this.add.graphics();
        body.fillStyle(kz.col, 1);
        body.fillEllipse(1, 0, 10, 4.2);
        body.fillTriangle(5, 0, 1, -2.1, 1, 2.1);
        body.fillStyle(0xffffff, 0.45);
        body.fillEllipse(2, -0.5, 3.2, 1.5);
        body.fillStyle(kz.col, 0.75);
        body.fillTriangle(1, -2, -1.5, -4.5, -2.5, -1.5);
        body.fillTriangle(1, 2, -1.5, 4.5, -2.5, 1.5);
        const tail = this.add.graphics();
        tail.fillStyle(kz.col, 0.9);
        tail.fillTriangle(-4, 0, -9, -3.5, -7.5, 0);
        tail.fillTriangle(-4, 0, -9, 3.5, -7.5, 0);
        fishCont.add([body, tail]);

        this.tweens.add({
          targets: tail,
          angle: { from: -15, to: 15 },
          duration: 320 + Math.floor(Math.random() * 140),
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });

        const swimNext = () => {
          if (!fishCont.active) return;
          const nx = (kz.minX + Math.random() * (kz.maxX - kz.minX)) * TILE_SIZE;
          const ny = (kz.minY + Math.random() * (kz.maxY - kz.minY)) * TILE_SIZE;
          const dist = Math.hypot(nx - fishCont.x, ny - fishCont.y);
          const targetRot = Math.atan2(ny - fishCont.y, nx - fishCont.x);
          this.tweens.add({
            targets: fishCont,
            rotation: targetRot,
            duration: 380,
            ease: 'Sine.easeInOut',
          });
          this.tweens.add({
            targets: fishCont,
            x: nx,
            y: ny,
            duration: Math.max(1800, dist * 46),
            ease: 'Sine.easeInOut',
            onComplete: () => {
              this.time.delayedCall(500 + Math.random() * 1100, swimNext);
            },
          });
        };
        this.time.delayedCall(200 + Math.random() * 800, swimNext);
      }

      // Free-roaming twin-winged butterflies wandering naturally from flower to flower across meadows!
      const butterflyZones: Array<{ cx: number; cy: number; rx: number; ry: number; col: number }> = [
        { cx: 6.2, cy: 16.0, rx: 2.6, ry: 1.8, col: 0xfbbf24 },
        { cx: 22.5, cy: 23.0, rx: 2.8, ry: 1.8, col: 0x7dd3fc },
        { cx: 26.0, cy: 13.6, rx: 2.8, ry: 1.8, col: 0xf472b6 },
        { cx: 18.0, cy: 14.5, rx: 3.0, ry: 1.6, col: 0xfde047 },
      ];
      for (const bz of butterflyZones) {
        const bfCont = this.track(
          this.add.container(bz.cx * TILE_SIZE, bz.cy * TILE_SIZE).setDepth(450),
        );
        const wingL = this.add.graphics();
        wingL.fillStyle(bz.col, 0.92);
        wingL.fillEllipse(-3, -1.5, 5.5, 4.2);
        wingL.fillEllipse(-2.2, 2.0, 3.8, 3.2);
        wingL.fillStyle(0xffffff, 0.55);
        wingL.fillCircle(-3.4, -1.8, 1.1);
        const wingR = this.add.graphics();
        wingR.fillStyle(bz.col, 0.92);
        wingR.fillEllipse(3, -1.5, 5.5, 4.2);
        wingR.fillEllipse(2.2, 2.0, 3.8, 3.2);
        wingR.fillStyle(0xffffff, 0.55);
        wingR.fillCircle(3.4, -1.8, 1.1);
        const body = this.add.ellipse(0, 0, 1.6, 5.5, 0x1e293b, 0.92);
        bfCont.add([wingL, wingR, body]);

        this.tweens.add({
          targets: [wingL, wingR],
          scaleX: { from: 0.25, to: 1.05 },
          duration: 160 + Math.floor(Math.random() * 50),
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });

        const flutterNext = () => {
          if (!bfCont.active) return;
          const nx = (bz.cx + (Math.random() * 2 - 1) * bz.rx) * TILE_SIZE;
          const ny = (bz.cy + (Math.random() * 2 - 1) * bz.ry) * TILE_SIZE;
          const dist = Math.hypot(nx - bfCont.x, ny - bfCont.y);
          bfCont.setRotation((nx - bfCont.x) * 0.004);
          this.tweens.add({
            targets: bfCont,
            x: nx,
            y: ny,
            duration: Math.max(1500, dist * 28),
            ease: 'Sine.easeInOut',
            onComplete: () => {
              // Rest gently on a flower for a moment before fluttering to the next!
              this.time.delayedCall(600 + Math.random() * 1400, flutterNext);
            },
          });
        };
        this.time.delayedCall(150 + Math.random() * 700, flutterNext);
      }
      this.placeSolidBench(8.1, 13.3, 0.8);
    } else if (mapId === 'route_1') {
      // North Clearing Archway Gate (centered over x=25..28 -> midpoint 27.0!)
      this.track(
        this.add
          .image(27 * TILE_SIZE, 2.2 * TILE_SIZE, 'prop_archway')
          .setOrigin(0.5, 0.85)
          .setDepth(100 + 2 * 10 + 6),
      );
      // Crossroads Camp Plaza Medallion, Benches & Trailside Lanterns
      this.track(
        this.add
          .image(27 * TILE_SIZE, 21.5 * TILE_SIZE, 'prop_plaza')
          .setScale(0.76)
          .setAlpha(0.72)
          .setDepth(4),
      );
      for (const [lx, ly] of [
        [23.2, 34.2],
        [29.8, 34.2],
        [23.2, 19.2],
        [30.8, 19.2],
        [14.2, 12.2],
        [39.8, 12.2],
      ]) {
        this.track(
          this.add
            .image(lx * TILE_SIZE, ly * TILE_SIZE, 'prop_lamp')
            .setOrigin(0.5, 0.92)
            .setScale(0.72)
            .setDepth(100 + Math.floor(ly) * 10 + 2),
        );
      }
      for (const [bx, by] of [
        [25.2, 18.8],
        [28.8, 18.8],
      ]) {
        this.placeSolidBench(bx, by, 0.78);
      }
      for (const [bx, by, kind] of [
        [7.4, 24.4, 'sunapple'],
        [46.6, 24.4, 'sunapple'],
        [19.2, 8.2, 'peach'],
        [34.8, 8.2, 'pear'],
        [15.2, 39.2, 'sunapple'],
        [38.8, 39.2, 'peach'],
      ] as Array<[number, number, FruitTreeKind]>) {
        this.placeSolidFruitTree(bx, by, 0.84, kind);
      }
      this.placeWildMushroomSpot('route1_mush_w', 6.5, 11.2, 'common');
      this.placeWildMushroomSpot('route1_mush_e', 47.5, 11.2, 'rare');
      // Hand-painted mossy fallen hollow logs nestled along woodland rims (solid collision!)
      for (const [fx, fy, flip] of [
        [6.5, 25.4, false],
        [47.5, 13.4, true],
        [20.5, 31.2, false],
      ] as Array<[number, number, boolean]>) {
        this.placeSolidFallenLog(fx, fy, flip, 0.58);
      }
      // Cozy scenic route decorations for West Meadow Lane
    } else if (mapId === 'orchard_trail') {
      for (const [bx, by, kind] of [
        [24.5, 4.5, 'sunapple'],
        [6.5, 15.5, 'peach'],
      ] as Array<[number, number, FruitTreeKind]>) {
        this.placeSolidFruitTree(bx, by, 0.86, kind);
      }
      this.placeWildMushroomSpot('lane_mush_1', 29.5, 4.5, 'common');
      this.placeSolidBench(13.5, 12.6, 0.6);
      for (const [lx, ly, flipX] of [[14.8, 8.8, false], [19.8, 8.8, true]] as Array<[number, number, boolean]>) {
        if (this.textures.exists('prop_streetlamp')) {
          this.track(
            this.add
              .image(lx * TILE_SIZE, ly * TILE_SIZE, 'prop_streetlamp')
              .setOrigin(0.5, 0.94)
              .setScale(0.74)
              .setFlipX(flipX)
              .setDepth(100 + Math.floor(ly) * 10 + 4),
          );
        }
      }
    } else if (mapId === 'sunmeadow_orchard') {
      // 2.5D Three-Quarter Mid-Level Prototype (34x28): 3 Spaciously Staggered Hamlet Buildings with exact 1:1 door warps!
      // 1) NW Ridge: Hazel & Elder Maeve's Orchard Farmhouse (front-facing cottage, doors at x=10..11, y=5 -> orchard_cottage)
      this.track(
        this.add
          .ellipse(11.0 * TILE_SIZE + 4, 6.0 * TILE_SIZE - 4, 168, 42, 0x091c10, 0.34)
          .setDepth(6),
      );
      this.track(
        this.add
          .image(11.0 * TILE_SIZE, 6.12 * TILE_SIZE, 'prop_cottage')
          .setOrigin(0.5, 0.96)
          .setScale(1.06)
          .setDepth(100 + 5 * 10 + 1),
      );
      this.addChimneySmoke(12.36, 2.2);

      // 2) NE Riverbank: Sapling Keeper's Cottage (3/4 front-left door squarely over warp x=20, y=6 — spacious yard above Market!)
      this.track(
        this.add
          .ellipse(21.55 * TILE_SIZE + 4, 7.05 * TILE_SIZE - 4, 174, 48, 0x091c10, 0.36)
          .setDepth(6),
      );
      const growerKey = this.textures.exists('prop_cottage_3q_left') ? 'prop_cottage_3q_left' : 'prop_cottage';
      const growerImg = this.track(
        this.add
          .image(21.55 * TILE_SIZE, 7.18 * TILE_SIZE, growerKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 6 * 10 + 1),
      );
      if (growerKey === 'prop_cottage_3q_left') {
        growerImg.setDisplaySize(176, 168);
        this.addChimneySmoke(20.9, 2.35);
        // Exact visual center of the 3/4 front-left arched wooden door
        this.doorMarkerOverrides.set('20,6', {
          x: 21.55 * TILE_SIZE - 88 + 176 * 0.285,
          y: 7.18 * TILE_SIZE - 168 * 0.94 + 168 * 0.76,
        });
      } else {
        growerImg.setTint(0xe3f7e8);
        this.addChimneySmoke(22.81, 3.36);
      }

      // 3) SW Grove: The Orchard Cider House (3/4 front-right door squarely over warp x=10, y=21!)
      this.track(
        this.add
          .ellipse(9.25 * TILE_SIZE + 4, 22.05 * TILE_SIZE - 4, 180, 50, 0x091c10, 0.36)
          .setDepth(6),
      );
      const ciderKey = this.textures.exists('prop_cottage_3q_right') ? 'prop_cottage_3q_right' : 'prop_cottage';
      const ciderImg = this.track(
        this.add
          .image(9.25 * TILE_SIZE, 22.18 * TILE_SIZE, ciderKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 21 * 10 + 1),
      );
      if (ciderKey === 'prop_cottage_3q_right') {
        ciderImg.setDisplaySize(184, 179);
        this.addChimneySmoke(8.35, 17.0);
        // Exact visual center of the 3/4 front-right arched wooden door
        this.doorMarkerOverrides.set('10,21', {
          x: 9.25 * TILE_SIZE - 92 + 184 * 0.75,
          y: 22.18 * TILE_SIZE - 179 * 0.94 + 179 * 0.82,
        });
      } else {
        ciderImg.setTint(0xffe7c2);
        this.addChimneySmoke(10.81, 18.36);
      }

      // Hand-Painted Young Growing Orchard Tree Saplings (well-spaced on clean open grass, zero tall weeds or water!)
      if (this.textures.exists('prop_orchard_sapling')) {
        const saplingRows: Array<[number, number]> = [
          [13.8, 3.2],
          [18.2, 3.2],
          [24.2, 7.4],
          [19.8, 11.4],
          [4.2, 16.6],
          [8.8, 17.6],
          [12.2, 24.5],
          [18.2, 23.2],
        ];
        for (const [sx, sy] of saplingRows) {
          const sap = this.track(
            this.add
              .image(sx * TILE_SIZE, sy * TILE_SIZE, 'prop_orchard_sapling')
              .setOrigin(0.5, 0.92)
              .setDisplaySize(30, 46)
              .setDepth(100 + Math.floor(sy) * 10 + 1),
          );
          this.windSwayProps.push({
            img: sap,
            phase: sx * 0.6 + sy * 0.4,
            baseScaleX: sap.scaleX,
            baseScaleY: sap.scaleY,
          });
        }
      }

      // Spacious Central Orchard Market Square (Wide-open bridge entrance on the east, zero crowding!)
      this.track(
        this.add
          .image(14.2 * TILE_SIZE, 14.2 * TILE_SIZE, 'prop_plaza')
          .setScale(0.92)
          .setAlpha(0.68)
          .setDepth(4),
      );
      if (this.textures.exists('prop_orchard_stand')) {
        // North side of Market Square: Pippin's Fruit Stand behind him so Pippin stands cleanly out in front at (14, 12)!
        this.track(
          this.add
            .image(14.5 * TILE_SIZE, 11.95 * TILE_SIZE, 'prop_orchard_stand')
            .setOrigin(0.5, 0.9)
            .setDisplaySize(86, 68)
            .setDepth(100 + 11 * 10 + 2),
        );
        this.blockedPropTiles.add('14,11');
        this.blockedPropTiles.add('15,11');
      }
      if (this.textures.exists('prop_bakery_barrels')) {
        for (const [bx, by, blockKey] of [
          [12.2, 11.7, '12,11'],
          [16.8, 11.7, '16,11'],
          [6.4, 21.5, '6,21'],
        ] as const) {
          this.track(
            this.add
              .image(bx * TILE_SIZE, by * TILE_SIZE, 'prop_bakery_barrels')
              .setOrigin(0.5, 0.88)
              .setDisplaySize(34, 34)
              .setDepth(100 + Math.floor(by) * 10 + 1),
          );
          this.blockedPropTiles.add(blockKey);
        }
      }
      if (this.textures.exists('prop_woodpile')) {
        this.track(
          this.add
            .image(7.4 * TILE_SIZE, 5.6 * TILE_SIZE, 'prop_woodpile')
            .setOrigin(0.5, 0.88)
            .setDisplaySize(34, 28)
            .setDepth(100 + 5 * 10 + 1),
        );
      }
      if (this.textures.exists('prop_stone_well')) {
        // Cozy open Stone Well in the southwest corner of the Market Square (zero overlap with NE cottage!)
        this.track(
          this.add
            .image(11.0 * TILE_SIZE, 16.8 * TILE_SIZE, 'prop_stone_well')
            .setOrigin(0.5, 0.88)
            .setDisplaySize(44, 48)
            .setDepth(100 + 16 * 10 + 2),
        );
        this.blockedPropTiles.add('11,16');
      }
      // West side of Market Square: Mycologist Fern's 3/4 Front-Right Mushroom Stall (Fern stands cleanly out in front at (10, 14)!)
      const mushStandKey = this.textures.exists('prop_mushroom_stand_3q_left')
        ? 'prop_mushroom_stand_3q_left'
        : 'prop_mushroom_stand';
      if (this.textures.exists(mushStandKey)) {
        this.track(
          this.add
            .image(8.9 * TILE_SIZE, 14.6 * TILE_SIZE, mushStandKey)
            .setOrigin(0.5, 0.9)
            .setFlipX(mushStandKey === 'prop_mushroom_stand_3q_left')
            .setDisplaySize(88, 76)
            .setDepth(100 + 13 * 10 + 2),
        );
        this.blockedPropTiles.add('8,13');
        this.blockedPropTiles.add('9,13');
        this.blockedPropTiles.add('8,14');
        this.blockedPropTiles.add('9,14');
      }
      // Sittable Market Courtyard Bench cleanly framing the south edge of the spacious plaza!
      this.placeSolidBench(14.5, 16.9, 0.76);

      // Curated Mature Fruit Trees: generously spaced on dry reachable grass (zero water, zero tall weeds!)
      const mulchGfx = this.track(this.add.graphics().setDepth(3));
      const orchardRows: Array<[number, number, number, FruitTreeKind]> = [
        // 4 Mature Sunapple Trees (Lv. 1) spaced widely across the main orchard
        [5.5, 4.5, 0.86, 'sunapple'],
        [3.8, 12.2, 0.84, 'sunapple'],
        [22.8, 10.5, 0.86, 'sunapple'],
        [15.8, 24.5, 0.88, 'sunapple'],
        // 1 Blossom Peach Tree (Lv. 10) on the open SW lawn
        [4.8, 18.2, 0.9, 'peach'],
        // 1 Golden Pear Tree (Lv. 25) on the open SE riverbank lawn
        [22.5, 16.8, 0.88, 'pear'],
        // 1 Honeyed Sunfig Tree (Lv. 45) on the sunny central-north lawn
        [15.5, 8.5, 0.86, 'sunfig'],
        // 1 Sovereign Starfruit Tree (Lv. 70) on the scenic SE river-mouth meadow
        [20.8, 24.5, 0.92, 'starfruit'],
      ];
      for (const [bx, by, sc, kind] of orchardRows) {
        // Soft dark canopy ground shadow + warm mulched tree ring
        mulchGfx.fillStyle(0x092012, 0.28);
        mulchGfx.fillEllipse(bx * TILE_SIZE + 4, by * TILE_SIZE - 2, 56, 22);
        mulchGfx.fillStyle(0x6b4423, 0.52);
        mulchGfx.fillEllipse(bx * TILE_SIZE, by * TILE_SIZE - 4, 24, 11);
        this.placeSolidFruitTree(bx, by, sc, kind);
      }

      // Sparse Timed Wild Battle Mushroom Clusters tucked on clean shaded open grass (zero tall weeds!)
      this.placeWildMushroomSpot('orchard_mush_nw', 6.2, 3.2, 'common');
      this.placeWildMushroomSpot('orchard_mush_ne', 24.4, 3.4, 'common');
      this.placeWildMushroomSpot('orchard_mush_sw', 9.5, 24.8, 'rare');

      // Warm Orchard Market Square & River-Bridge Streetlamps with soft dusk/night light pools
      for (const [lx, ly] of [
        [10.8, 12.2],
        [17.8, 12.2],
        [17.8, 16.6],
        [24.6, 12.5],
        [24.6, 16.4],
        [29.4, 16.4],
      ]) {
        this.track(
          this.add
            .image(lx * TILE_SIZE, ly * TILE_SIZE, 'prop_lamp')
            .setOrigin(0.5, 0.92)
            .setScale(0.72)
            .setDepth(100 + Math.floor(ly) * 10 + 2),
        );
        this.addLanternLightPool(lx * TILE_SIZE, ly * TILE_SIZE - 8, 56, lx * 0.5 + ly * 0.3);
      }
    } else if (mapId === 'dewdrop_brook') {
      // Old Angler Finn's Brookside Cabin (north-west bank x: 6..11, y: 2..5; 2-tile door at x=8..9 -> midpoint 9.0!)
      this.track(
        this.add
          .image(9 * TILE_SIZE, 5.1 * TILE_SIZE, 'prop_cottage')
          .setOrigin(0.5, 0.96)
          .setDepth(100 + 4 * 10 + 1),
      );
      this.addChimneySmoke(10.31, 1.36);
      for (const [bx, by] of [
        [5.2, 8.5],
        [10.8, 4.6],
        [16.2, 4.6],
        [23.5, 11.4],
      ]) {
        this.placeSolidBlossomTree(bx, by, 0.76);
      }
      for (const [lx, ly] of [
        [11.2, 10.6],
        [15.8, 10.6],
      ]) {
        this.track(
          this.add
            .image(lx * TILE_SIZE, ly * TILE_SIZE, 'prop_lamp')
            .setOrigin(0.5, 0.92)
            .setScale(0.72)
            .setDepth(100 + Math.floor(ly) * 10 + 2),
        );
      }
      this.placeSolidBench(9.5, 15.2, 0.78);
      this.placeWildMushroomSpot('brook_mush_ne', 23.2, 12.2, 'common');
    } else if (mapId === 'sunlit_clearing') {
      // Waystone Ranger Outpost Cabin nestled on its mid-west grassy knoll (3/4 front-right cottage, doors at x=14..15, y=25!)
      this.track(this.add.ellipse(13.8 * TILE_SIZE, 26.05 * TILE_SIZE, 180, 50, 0x091c10, 0.36).setDepth(6));
      const outpostKey = this.textures.exists('prop_cottage_3q_right') ? 'prop_cottage_3q_right' : 'prop_cottage';
      const outpostImg = this.track(
        this.add
          .image(13.8 * TILE_SIZE, 26.2 * TILE_SIZE, outpostKey)
          .setOrigin(0.5, 0.94)
          .setDepth(100 + 25 * 10 + 1),
      );
      if (outpostKey === 'prop_cottage_3q_right') {
        outpostImg.setDisplaySize(184, 179);
        const doorPt = { x: 13.8 * TILE_SIZE - 92 + 184 * 0.75, y: 26.2 * TILE_SIZE - 179 * 0.94 + 179 * 0.82 };
        this.doorMarkerOverrides.set('14,25', doorPt);
        this.doorMarkerOverrides.set('15,25', doorPt);
      }
      this.placeWildMushroomSpot('clearing_mush_nw', 14.5, 15.5, 'common');
      this.placeWildMushroomSpot('clearing_mush_ne', 48.5, 17.5, 'rare');
      this.addChimneySmoke(16.31, 22.36);
      // Grand Ancient Plaza Sanctuary Medallion centered dead-on the single Waystone Obelisk at (27, 13)!
      this.track(
        this.add
          .image(27.5 * TILE_SIZE, 13.55 * TILE_SIZE, 'prop_plaza')
          .setScale(1.04)
          .setAlpha(0.84)
          .setDepth(4),
      );
      // Iconic Ancient Mossy Stone Ruin Arches & Crumbled Columns surrounding the Waystone Sanctuary (matches Solara Atlas!)
      if (this.textures.exists('prop_ruin_arch')) {
        // Grand Southern Sanctuary Ruin Archway (open beneath so players walk straight through the ruins!)
        this.track(
          this.add
            .image(27.5 * TILE_SIZE, 18.2 * TILE_SIZE, 'prop_ruin_arch')
            .setOrigin(0.5, 0.88)
            .setScale(0.76)
            .setDepth(100 + 18 * 10 + 7),
        );
        // Twin Northwest & Northeast Ruin Arches framing the Elevated Waystone Plaza!
        this.placeSolidLandmarkProp('prop_ruin_arch', 22.8, 11.6, 0.68, [[-1, 0], [1, 0]]);
        this.placeSolidLandmarkProp('prop_ruin_arch', 32.2, 11.6, 0.68, [[-1, 0], [1, 0]]);
      }
      if (this.textures.exists('prop_ruin_pillar')) {
        for (const [px, py, sc] of [
          [21.4, 15.8, 0.74],
          [33.6, 15.8, 0.74],
          [23.8, 9.6, 0.66],
          [31.2, 9.6, 0.66],
          [24.4, 17.6, 0.62],
          [30.6, 17.6, 0.62],
        ]) {
          this.placeSolidLandmarkProp('prop_ruin_pillar', px, py, sc, [[0, 0]]);
        }
      }
      // MASSIVE TOWERING EAST-FACING MOUNTAINSIDE CLIFF WALL along the West Edge (x=0, y=14.5..32.5)
      // Bleeds seamlessly off the western horizon into the pine forest so you cannot see the end of the mountain!
      if (this.textures.exists('prop_mountain_cave_east')) {
        this.track(
          this.add
            .image(0, 14.5 * TILE_SIZE, 'prop_mountain_cave_east')
            .setOrigin(0, 0)
            .setDisplaySize(315, 576)
            .setDepth(100 + 25 * 10 + 4),
        );
        // Solid mountain cliff footprint (leaves x=5..7, y=26..28 open so players walk straight WEST into the dark cavern mouth!)
        for (let my = 15; my <= 32; my++) {
          const maxCol = my <= 24 ? 7 : my === 25 ? 6 : my <= 28 ? 4 : my === 29 ? 5 : 6;
          for (let mx = 0; mx <= maxCol; mx++) {
            this.blockedPropTiles.add(`${mx},${my}`);
          }
        }
        // Plant two rustic standing wooden ground torches squarely on the flat ground flanking both sides of the cave mouth (auto-lit at night!)
        this.addStandingGroundTorch(8.35, 27.15, 0.7);
        this.addStandingGroundTorch(6.05, 28.55, 2.3);
        // Clean floating cave plaque right above the carved stone archway
        this.track(
          this.add
            .text(6.4 * TILE_SIZE, 23.6 * TILE_SIZE, '◀ Glimmerstone Cavern', {
              fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
              fontSize: '11px',
              fontStyle: 'bold',
              color: '#fef08a',
              backgroundColor: 'rgba(15, 23, 42, 0.86)',
              padding: { x: 7, y: 3 },
            })
            .setOrigin(0.5)
            .setResolution(2)
            .setDepth(625),
        );
      }
      // Mystical blossom trees framing the Elevated Waystone Sanctuary & foothills
      for (const [bx, by] of [
        [20.2, 12.2],
        [35.8, 12.2],
        [19.5, 17.5],
        [36.5, 17.5],
        [9.8, 24.5],
        [45.5, 31.2],
      ]) {
        this.placeSolidBlossomTree(bx, by, 0.84);
      }
      for (const [lx, ly] of [
        [24.5, 22.8],
        [31.5, 22.8],
        [24.2, 36.2],
        [31.8, 36.2],
        [17.8, 26.2],
      ]) {
        this.track(
          this.add
            .image(lx * TILE_SIZE, ly * TILE_SIZE, 'prop_lamp')
            .setOrigin(0.5, 0.92)
            .setScale(0.72)
            .setDepth(100 + Math.floor(ly) * 10 + 2),
        );
      }
      // Mossy fallen hollow logs tucked along foothill & woodland edges (solid collision!)
      for (const [fx, fy, flip] of [
        [15.5, 31.2, false],
        [40.2, 36.4, true],
        [14.2, 11.4, false],
        [42.2, 9.6, true],
      ] as Array<[number, number, boolean]>) {
        this.placeSolidFallenLog(fx, fy, flip, 0.58);
      }
      this.track(
        this.add
          .image(28 * TILE_SIZE, 2.2 * TILE_SIZE, 'prop_archway')
          .setOrigin(0.5, 0.85)
          .setDepth(100 + 2 * 10 + 6),
      );
    } else if (mapId === 'glimmer_cavern') {
      // TRUE DARK UNDERGROUND CRYSTAL CAVERN!
      // Deep atmospheric subterranean shadow layer lit dramatically by glowing crystals & mine timber lanterns!
      this.track(
        this.add
          .rectangle(-1000, -1000, 4400, 3200, 0x050918, 0.44)
          .setOrigin(0, 0)
          .setScrollFactor(0)
          .setDepth(610),
      );
      // Glowing Crystal Rotunda Floor Medallion centered at (23, 18)
      this.track(
        this.add
          .image(23.5 * TILE_SIZE, 18.2 * TILE_SIZE, 'prop_plaza')
          .setScale(0.95)
          .setAlpha(0.38)
          .setTint(0x38bdf8)
          .setDepth(4),
      );
      // Glowing Cyan & Amethyst Crystal Formations scattered throughout chambers & beside underground crystal pools!
      if (this.textures.exists('prop_crystal_cluster')) {
        for (const [cx, cy, sc] of [
          [18.8, 15.2, 0.62],
          [28.2, 15.2, 0.62],
          [18.8, 21.0, 0.58],
          [28.2, 21.0, 0.58],
          [9.5, 11.2, 0.64],
          [8.8, 15.6, 0.54],
          [38.5, 20.8, 0.64],
          [36.8, 25.5, 0.56],
          [18.5, 6.2, 0.58],
          [27.8, 6.2, 0.58],
          [15.2, 27.2, 0.56],
          [30.5, 27.2, 0.56],
          [42.2, 15.2, 0.52],
          [42.2, 19.6, 0.52],
        ]) {
          this.placeSolidLandmarkProp('prop_crystal_cluster', cx, cy, sc, [[0, 0]]);
          this.addCavernCrystalGlow(cx * TILE_SIZE, cy * TILE_SIZE - 12, 92, cx * 0.4 + cy * 0.2, 0x38bdf8);
        }
      }
      // Rustic Oak Mine Timber Support Beams with Hanging Warm Amber Miner's Lanterns!
      if (this.textures.exists('prop_mine_beam')) {
        for (const [mx, my] of [
          [40.5, 15.8],
          [35.5, 15.8],
          [30.5, 15.8],
          [20.2, 14.5],
          [26.8, 14.5],
          [14.5, 16.2],
          [20.5, 8.8],
          [26.5, 8.8],
          [18.5, 26.8],
          [28.5, 26.8],
        ]) {
          this.placeSolidLandmarkProp('prop_mine_beam', mx, my, 0.68, [[0, 0]]);
          this.addCavernCrystalGlow(mx * TILE_SIZE + 8, my * TILE_SIZE - 18, 110, mx * 0.7, 0xfbbf24);
        }
      }
    } else if (mapId === 'elder_grove') {
      // Centered dead-on the Elder Moss Hollow Waystone Obelisk at (20, 14)! Natural weathered stone (no neon green tint).
      this.track(
        this.add
          .image(20.5 * TILE_SIZE, 14.55 * TILE_SIZE, 'prop_plaza')
          .setScale(0.92)
          .setAlpha(0.78)
          .setDepth(4),
      );
      // Weathered grey stone ruin arch & mossy pillars framing the Firefly Shrine!
      if (this.textures.exists('prop_ruin_arch')) {
        this.placeSolidLandmarkProp('prop_ruin_arch', 20.5, 11.4, 0.72, [[-1, 0], [1, 0]]);
      }
      if (this.textures.exists('prop_ruin_pillar')) {
        for (const [px, py] of [
          [16.2, 13.5],
          [24.8, 13.5],
          [16.6, 17.5],
          [24.4, 17.5],
        ]) {
          this.placeSolidLandmarkProp('prop_ruin_pillar', px, py, 0.68, [[0, 0]]);
        }
      }
      for (const [bx, by] of [
        [13.2, 10.2],
        [27.2, 10.2],
        [27.4, 20.4],
        [12.5, 20.6],
      ]) {
        this.placeSolidBlossomTree(bx, by, 0.82, 0xd8b4fe);
      }
      for (const [fx, fy, flip] of [
        [8.2, 18.4, false],
        [26.5, 25.4, true],
      ] as Array<[number, number, boolean]>) {
        this.placeSolidFallenLog(fx, fy, flip, 0.58);
      }
    } else if (mapId === 'whispering_woods') {
      // Master Wren's Canopy Hermit Cabin (x: 13..17, y: 15..17; 2-tile door at x=15..16 -> midpoint 16.0!)
      this.track(
        this.add
          .image(16 * TILE_SIZE, 18.1 * TILE_SIZE, 'prop_cottage')
          .setOrigin(0.5, 0.96)
          .setDepth(100 + 17 * 10 + 1),
      );
      this.track(
        this.add
          .image(27 * TILE_SIZE, 2.2 * TILE_SIZE, 'prop_archway')
          .setOrigin(0.5, 0.85)
          .setDepth(100 + 2 * 10 + 6),
      );
      this.track(
        this.add
          .image(27 * TILE_SIZE, 19.2 * TILE_SIZE, 'prop_plaza')
          .setScale(0.78)
          .setAlpha(0.7)
          .setDepth(4),
      );
      // Weathered Ancient Ruin Monoliths matching the mystical forest heart painted on the Atlas!
      if (this.textures.exists('prop_ruin_arch')) {
        this.placeSolidLandmarkProp('prop_ruin_arch', 27.0, 15.8, 0.68, [[-1, 0], [1, 0]]);
      }
      if (this.textures.exists('prop_ruin_pillar')) {
        for (const [px, py] of [
          [22.4, 18.8],
          [31.6, 18.8],
          [23.2, 23.2],
          [30.8, 23.2],
        ]) {
          this.placeSolidLandmarkProp('prop_ruin_pillar', px, py, 0.66, [[0, 0]]);
        }
      }
      for (const [bx, by] of [
        [21.2, 16.4],
        [32.8, 16.4],
        [10.8, 29.2],
        [42.8, 15.2],
      ]) {
        this.placeSolidBlossomTree(bx, by, 0.8);
      }
      for (const [lx, ly] of [
        [23.2, 21.2],
        [30.8, 21.2],
        [23.2, 33.4],
      ]) {
        this.track(
          this.add
            .image(lx * TILE_SIZE, ly * TILE_SIZE, 'prop_lamp')
            .setOrigin(0.5, 0.92)
            .setScale(0.72)
            .setDepth(100 + Math.floor(ly) * 10 + 2),
        );
      }
      for (const [fx, fy, flip] of [
        [18.5, 22.6, false],
        [36.5, 22.4, true],
        [19.2, 34.4, false],
        [34.5, 13.8, true],
      ] as Array<[number, number, boolean]>) {
        this.placeSolidFallenLog(fx, fy, flip, 0.6);
      }
      this.placeSolidBench(27, 17.5, 0.8);
      this.placeWildMushroomSpot('woods_mush_w', 14.5, 19.5, 'rare');
      this.placeWildMushroomSpot('woods_mush_e', 39.5, 29.5, 'rare');
    } else if (mapId === 'millbrook_town') {
      // Millbrook River City — Grand Plaza Medallion centered dead-on Waystone Obelisk at (22, 14)!
      this.track(
        this.add
          .image(22.5 * TILE_SIZE, 14.55 * TILE_SIZE, 'prop_plaza')
          .setScale(0.95)
          .setDepth(4),
      );
      // Domed Green-Roof Verdant Trial Sanctum (NW terrace: door at x=10..11, y=10)
      this.track(
        this.add
          .image(11 * TILE_SIZE, 11.1 * TILE_SIZE, 'prop_sanctum')
          .setOrigin(0.5, 0.96)
          .setDepth(100 + 10 * 10 + 1),
      );
      // Collector's Cottage (North-Center: door at x=21..22, y=9)
      this.track(
        this.add
          .image(21.5 * TILE_SIZE, 10.1 * TILE_SIZE, 'prop_cottage')
          .setOrigin(0.5, 0.96)
          .setDepth(100 + 9 * 10 + 1),
      );
      this.addChimneySmoke(22.8, 6.3);
      // Millbrook Emergency Clinic (NE terrace: door at x=30..31, y=10)
      this.track(
        this.add
          .image(31 * TILE_SIZE, 11.1 * TILE_SIZE, 'prop_clinic')
          .setOrigin(0.5, 0.96)
          .setDepth(100 + 10 * 10 + 1),
      );
      // Millbrook Outfitter Supply Shop (SW riverbank: door at x=9, y=29)
      this.track(
        this.add
          .image(9.5 * TILE_SIZE, 30.2 * TILE_SIZE, 'prop_shop')
          .setOrigin(0.5, 0.96)
          .setDepth(100 + 29 * 10 + 1),
      );
      // Riverside Millhouse Cottage (SE riverbank: door at x=34..35, y=29)
      this.track(
        this.add
          .image(34.5 * TILE_SIZE, 30.1 * TILE_SIZE, 'prop_cottage')
          .setOrigin(0.5, 0.96)
          .setTint(0xfef3c7)
          .setDepth(100 + 29 * 10 + 1),
      );
      this.addChimneySmoke(35.8, 26.3);
      // ICONIC TWIN MILLBROOK WATERWHEELS mounted right along the stone riverbank between the twin bridges!
      if (this.textures.exists('prop_waterwheel')) {
        for (const [wx, wy] of [
          [19.2, 22.0],
          [24.8, 22.0],
        ]) {
          this.placeSolidLandmarkProp('prop_waterwheel', wx, wy, 0.72, [[0, -1]]);
          // Gentle continuous whitewater foam ripples churning right below each turning waterwheel!
          const foam = this.track(
            this.add
              .ellipse(wx * TILE_SIZE - 4, (wy + 0.55) * TILE_SIZE, 34, 12, 0xe0f2fe, 0.45)
              .setDepth(6),
          );
          this.tweens.add({
            targets: foam,
            scaleX: { from: 0.85, to: 1.22 },
            alpha: { from: 0.28, to: 0.58 },
            duration: 950,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        }
      }
      // Riverside Market Bazaar Stalls flanking Millbrook's South Quay!
      if (this.textures.exists('prop_market_stall')) {
        this.placeSolidLandmarkProp('prop_market_stall', 17.5, 28.2, 0.62, [[-1, 0], [0, 0]]);
        this.placeSolidLandmarkProp('prop_market_stall', 26.5, 28.2, 0.62, [[0, 0], [1, 0]]);
      }
      for (const [bx, by] of [
        [5.2, 11.4],
        [5.2, 17.6],
        [38.2, 11.4],
        [39.2, 27.4],
        [5.2, 27.6],
      ]) {
        this.placeSolidBlossomTree(bx, by, 0.8);
      }
      for (const [lx, ly] of [
        [18.2, 12.6],
        [26.2, 12.6],
        [12.2, 19.2],
        [31.4, 19.2],
        [17.2, 26.2],
        [27.2, 26.2],
      ]) {
        this.track(
          this.add
            .image(lx * TILE_SIZE, ly * TILE_SIZE, 'prop_lamp')
            .setOrigin(0.5, 0.92)
            .setScale(0.72)
            .setDepth(100 + Math.floor(ly) * 10 + 2),
        );
        this.addLanternLightPool(lx * TILE_SIZE, ly * TILE_SIZE - 8, 56, lx * 0.4);
      }
    } else if (mapId === 'rustcanyon_trail') {
      // Redmesa Adobe Pueblo Town & Sandstone Arches — Waystone Plaza at (33, 15)!
      this.track(
        this.add
          .image(33.5 * TILE_SIZE, 15.55 * TILE_SIZE, 'prop_plaza')
          .setScale(0.95)
          .setTint(0xfde68a)
          .setDepth(4),
      );
      // Iconic Towering Red Sandstone Natural Mesa Arches spanning the canyon trails (matches Solara Atlas!)
      if (this.textures.exists('prop_mesa_arch')) {
        // West Canyon Entrance Arch (walk right underneath!)
        this.track(
          this.add
            .image(11.0 * TILE_SIZE, 18.8 * TILE_SIZE, 'prop_mesa_arch')
            .setOrigin(0.5, 0.88)
            .setScale(0.84)
            .setDepth(100 + 18 * 10 + 7),
        );
        // Upper North Canyon Rim Arch!
        this.track(
          this.add
            .image(21.0 * TILE_SIZE, 9.6 * TILE_SIZE, 'prop_mesa_arch')
            .setOrigin(0.5, 0.88)
            .setScale(0.8)
            .setDepth(100 + 9 * 10 + 7),
        );
        // Southern Mesa Arch framing the south canyon loop!
        this.track(
          this.add
            .image(21.5 * TILE_SIZE, 27.6 * TILE_SIZE, 'prop_mesa_arch')
            .setOrigin(0.5, 0.88)
            .setScale(0.78)
            .setDepth(100 + 27 * 10 + 7),
        );
      }
      // 3 Redmesa Adobe Pueblo Buildings!
      if (this.textures.exists('prop_adobe_house')) {
        // NE Adobe Sanctuary (door at x=33..34, y=8)
        this.track(
          this.add
            .image(34 * TILE_SIZE, 9.15 * TILE_SIZE, 'prop_adobe_house')
            .setOrigin(0.5, 0.96)
            .setDepth(100 + 8 * 10 + 1),
        );
        // SE Adobe Outfitter (door at x=33..34, y=26)
        this.track(
          this.add
            .image(34 * TILE_SIZE, 27.15 * TILE_SIZE, 'prop_adobe_house')
            .setOrigin(0.5, 0.96)
            .setDepth(100 + 26 * 10 + 1),
        );
        // NW Redmesa Pueblo Villa (door at x=26..27, y=10)
        this.track(
          this.add
            .image(26.5 * TILE_SIZE, 11.15 * TILE_SIZE, 'prop_adobe_house')
            .setOrigin(0.5, 0.96)
            .setScale(0.92)
            .setDepth(100 + 10 * 10 + 1),
        );
      }
      // Colorful Redmesa Sandstone Bazaar Market Stalls (matches painted pink/red bazaar awnings on Atlas!)
      if (this.textures.exists('prop_market_stall')) {
        this.placeSolidLandmarkProp('prop_market_stall', 28.5, 14.2, 0.64, [[-1, 0], [0, 0]]);
        this.placeSolidLandmarkProp('prop_market_stall', 38.0, 14.2, 0.64, [[0, 0], [1, 0]]);
        this.placeSolidLandmarkProp('prop_market_stall', 28.5, 20.5, 0.62, [[-1, 0], [0, 0]]);
      }
      for (const [lx, ly] of [
        [29.5, 12.2],
        [37.2, 12.2],
        [29.5, 19.2],
        [37.2, 19.2],
        [22.5, 15.2],
      ]) {
        this.track(
          this.add
            .image(lx * TILE_SIZE, ly * TILE_SIZE, 'prop_lamp')
            .setOrigin(0.5, 0.92)
            .setScale(0.72)
            .setDepth(100 + Math.floor(ly) * 10 + 2),
        );
        this.addLanternLightPool(lx * TILE_SIZE, ly * TILE_SIZE - 8, 56, lx);
      }
    } else if (mapId === 'bogveil_marsh') {
      // Mirehaven Stilt Village — centered Waystone Plaza at (22, 13) + 3 mossy stilt huts over lotus lagoons!
      this.track(
        this.add
          .image(22.5 * TILE_SIZE, 13.55 * TILE_SIZE, 'prop_plaza')
          .setScale(0.88)
          .setTint(0x6ee7b7)
          .setAlpha(0.78)
          .setDepth(4),
      );
      if (this.textures.exists('prop_marsh_hut')) {
        // 1) NW Lagoon Sanctuary Stilt Hut (door at x=11..12, y=8)
        this.track(
          this.add
            .image(12.2 * TILE_SIZE, 9.25 * TILE_SIZE, 'prop_marsh_hut')
            .setOrigin(0.5, 0.94)
            .setDepth(100 + 8 * 10 + 1),
        );
        this.addChimneySmoke(12.8, 4.95);
        this.addLanternLightPool(12.2 * TILE_SIZE, 8.4 * TILE_SIZE, 64, 1.2);
        // 2) NE Lagoon Alchespire Supply Stilt Hut (door at x=32..33, y=8)
        this.track(
          this.add
            .image(33.2 * TILE_SIZE, 9.25 * TILE_SIZE, 'prop_marsh_hut')
            .setOrigin(0.5, 0.94)
            .setDepth(100 + 8 * 10 + 1),
        );
        this.addChimneySmoke(33.8, 4.95);
        this.addLanternLightPool(33.2 * TILE_SIZE, 8.4 * TILE_SIZE, 64, 2.7);
        // 3) SE Lagoon Bayou Herb Stilt Hut (door at x=32..33, y=26)
        this.track(
          this.add
            .image(33.2 * TILE_SIZE, 27.25 * TILE_SIZE, 'prop_marsh_hut')
            .setOrigin(0.5, 0.94)
            .setDepth(100 + 26 * 10 + 1),
        );
        this.addChimneySmoke(33.8, 22.95);
        this.addLanternLightPool(33.2 * TILE_SIZE, 26.4 * TILE_SIZE, 64, 4.1);
      }
      // Moored Bayou Wooden Skiff Boats gently bobbing beside the stilt boardwalks (matches Atlas!)
      if (this.textures.exists('prop_boat')) {
        for (const [bx, by, flip] of [
          [16.2, 13.0, false],
          [28.0, 22.5, true],
        ] as Array<[number, number, boolean]>) {
          const boat = this.track(
            this.add
              .image(bx * TILE_SIZE, by * TILE_SIZE, 'prop_boat')
              .setOrigin(0.5, 0.65)
              .setScale(0.58)
              .setFlipX(flip)
              .setTint(0xd9f99d)
              .setDepth(100 + Math.floor(by) * 10),
          );
          this.tweens.add({
            targets: boat,
            y: boat.y + 2.6,
            angle: { from: -1.8, to: 1.8 },
            duration: 2100,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        }
      }
      // Weeping Marsh Willow Trees framing the misty bayou lagoons!
      if (this.textures.exists('prop_marsh')) {
        for (const [tx, ty] of [
          [7.2, 13.5],
          [17.5, 7.2],
          [27.5, 7.2],
          [38.5, 13.8],
          [17.2, 23.2],
          [39.2, 26.5],
        ]) {
          this.placeSolidLandmarkProp('prop_marsh', tx, ty, 0.88, [[0, 0]]);
        }
      }
      for (const [lx, ly] of [
        [10.2, 15.6],
        [18.8, 15.6],
        [26.2, 15.6],
        [34.5, 15.6],
        [20.2, 10.6],
        [25.2, 10.6],
        [20.2, 21.6],
        [25.2, 21.6],
      ]) {
        this.track(
          this.add
            .image(lx * TILE_SIZE, ly * TILE_SIZE, 'prop_lamp')
            .setOrigin(0.5, 0.92)
            .setScale(0.72)
            .setDepth(100 + Math.floor(ly) * 10 + 2),
        );
        this.addLanternLightPool(lx * TILE_SIZE, ly * TILE_SIZE - 8, 62, lx * 0.6);
      }
    } else if (mapId === 'sunken_coast') {
      // Tideport Whitewashed Harbor City — Waystone Plaza at (22, 17), 4 Blue-Roof Harbor Houses, Piers, Sailboats & Beacon Lighthouse!
      this.track(
        this.add
          .image(22.5 * TILE_SIZE, 17.55 * TILE_SIZE, 'prop_plaza')
          .setScale(0.92)
          .setTint(0xbae6fd)
          .setAlpha(0.84)
          .setDepth(4),
      );
      if (this.textures.exists('prop_harbor_house')) {
        // 1) NW Harbor Outfitter (door at x=10..11, y=13)
        this.track(
          this.add
            .image(11 * TILE_SIZE, 14.15 * TILE_SIZE, 'prop_harbor_house')
            .setOrigin(0.5, 0.96)
            .setDepth(100 + 13 * 10 + 1),
        );
        this.addChimneySmoke(10.05, 10.15);
        // 2) SW Harbor Sanctuary Villa (door at x=9..10, y=25)
        this.track(
          this.add
            .image(10 * TILE_SIZE, 26.15 * TILE_SIZE, 'prop_harbor_house')
            .setOrigin(0.5, 0.96)
            .setDepth(100 + 25 * 10 + 1),
        );
        this.addChimneySmoke(9.05, 22.15);
        // 3) North-Center Sea-Captain Villa (door at x=15..16, y=11)
        this.track(
          this.add
            .image(16.2 * TILE_SIZE, 12.15 * TILE_SIZE, 'prop_harbor_house')
            .setOrigin(0.5, 0.96)
            .setScale(0.92)
            .setDepth(100 + 11 * 10 + 1),
        );
        // 4) East Harborfront Trading House (door at x=31..32, y=15)
        this.track(
          this.add
            .image(32 * TILE_SIZE, 16.15 * TILE_SIZE, 'prop_harbor_house')
            .setOrigin(0.5, 0.96)
            .setDepth(100 + 15 * 10 + 1),
        );
        this.addChimneySmoke(31.05, 12.15);
      }
      // Iconic Tideport Beacon Lighthouse crowning the SE Harbor Headland (matches Atlas!)
      if (this.textures.exists('prop_lighthouse')) {
        this.track(
          this.add
            .image(40.5 * TILE_SIZE, 28.4 * TILE_SIZE, 'prop_lighthouse')
            .setOrigin(0.5, 0.95)
            .setScale(1.08)
            .setDepth(100 + 28 * 10 + 2),
        );
        this.addLanternLightPool(40.5 * TILE_SIZE, 23.0 * TILE_SIZE, 120, 0.5);
      }
      // Moored Coastal Sailboats gently rocking alongside Tideport's wooden harbor piers!
      if (this.textures.exists('prop_boat')) {
        for (const [bx, by, flip] of [
          [19.2, 26.5, false],
          [26.5, 27.2, true],
          [32.5, 26.2, false],
        ] as Array<[number, number, boolean]>) {
          const boat = this.track(
            this.add
              .image(bx * TILE_SIZE, by * TILE_SIZE, 'prop_boat')
              .setOrigin(0.5, 0.65)
              .setScale(0.66)
              .setFlipX(flip)
              .setDepth(100 + Math.floor(by) * 10),
          );
          this.tweens.add({
            targets: boat,
            y: boat.y + 3,
            angle: { from: -2.2, to: 2.2 },
            duration: 2300,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        }
      }
      // Harborfront Spice & Fish Market Stalls along Tideport's quay!
      if (this.textures.exists('prop_market_stall')) {
        this.placeSolidLandmarkProp('prop_market_stall', 26.5, 16.0, 0.62, [[0, 0], [1, 0]]);
        this.placeSolidLandmarkProp('prop_market_stall', 14.5, 19.8, 0.6, [[-1, 0], [0, 0]]);
      }
      // Coastal Tropical Palms framing Tideport's sandy beaches & piers
      for (const [px, py] of [
        [5.2, 13.5],
        [12.2, 8.2],
        [27.2, 11.4],
        [35.2, 19.6],
        [36.4, 29.2],
        [12.4, 28.6],
      ]) {
        this.placeSolidLandmarkProp('prop_palm', px, py, 0.86, [[0, 0]]);
      }
    } else if (mapId === 'frostspire_pass') {
      // Frosthearth Alpine Log Village — Waystone Plaza at (22, 15), 4 Snow-Blanketed Log Cabins & Glowing Glacial Crystals!
      this.track(
        this.add
          .image(22.5 * TILE_SIZE, 15.55 * TILE_SIZE, 'prop_plaza')
          .setScale(0.92)
          .setTint(0xe0f2fe)
          .setAlpha(0.84)
          .setDepth(4),
      );
      if (this.textures.exists('prop_snow_cabin')) {
        // 1) NW Refuge Lodge (door at x=10..11, y=8)
        this.track(
          this.add
            .image(11 * TILE_SIZE, 9.15 * TILE_SIZE, 'prop_snow_cabin')
            .setOrigin(0.5, 0.96)
            .setDepth(100 + 8 * 10 + 1),
        );
        this.addChimneySmoke(11.85, 5.05);
        this.addLanternLightPool(11 * TILE_SIZE, 8.4 * TILE_SIZE, 56, 1.1);
        // 2) SW Outfitter Cabin (door at x=10..11, y=26)
        this.track(
          this.add
            .image(11 * TILE_SIZE, 27.15 * TILE_SIZE, 'prop_snow_cabin')
            .setOrigin(0.5, 0.96)
            .setDepth(100 + 26 * 10 + 1),
        );
        this.addChimneySmoke(11.85, 23.05);
        this.addLanternLightPool(11 * TILE_SIZE, 26.4 * TILE_SIZE, 56, 2.3);
        // 3) SE Garrick's Expedition Cabin (door at x=33..34, y=26)
        this.track(
          this.add
            .image(34 * TILE_SIZE, 27.15 * TILE_SIZE, 'prop_snow_cabin')
            .setOrigin(0.5, 0.96)
            .setDepth(100 + 26 * 10 + 1),
        );
        this.addChimneySmoke(34.85, 23.05);
        this.addLanternLightPool(34 * TILE_SIZE, 26.4 * TILE_SIZE, 56, 3.7);
        // 4) North-Center Hearthside Alpine Inn (door at x=16..17, y=8)
        this.track(
          this.add
            .image(17.2 * TILE_SIZE, 9.15 * TILE_SIZE, 'prop_snow_cabin')
            .setOrigin(0.5, 0.96)
            .setScale(0.92)
            .setDepth(100 + 8 * 10 + 1),
        );
        this.addChimneySmoke(18.0, 5.2);
        this.addLanternLightPool(17.2 * TILE_SIZE, 8.4 * TILE_SIZE, 56, 4.9);
      }
      // Shimmering Ice-Tinted Glacier Crystals lining the frozen lake shore!
      if (this.textures.exists('prop_crystal_cluster')) {
        for (const [cx, cy, sc] of [
          [11.2, 16.5, 0.56],
          [34.2, 16.5, 0.56],
          [15.5, 19.6, 0.5],
          [29.5, 19.6, 0.5],
          [26.5, 7.2, 0.52],
        ]) {
          this.placeSolidLandmarkProp('prop_crystal_cluster', cx, cy, sc, [[0, 0]], 0xe0f2fe);
          this.addCavernCrystalGlow(cx * TILE_SIZE, cy * TILE_SIZE - 10, 74, cx * 0.4, 0x7dd3fc);
        }
      }
      // Frosted Snow Pines nestled around Frosthearth!
      if (this.textures.exists('prop_snow')) {
        for (const [px, py] of [
          [6.5, 11.5],
          [38.5, 11.5],
          [6.5, 28.5],
          [40.2, 28.5],
          [27.2, 23.2],
        ]) {
          this.placeSolidLandmarkProp('prop_snow', px, py, 0.88, [[0, 0]]);
        }
      }
      for (const [lx, ly] of [
        [19.2, 13.6],
        [26.2, 13.6],
        [19.2, 22.8],
        [26.2, 22.8],
        [13.4, 22.8],
        [31.6, 22.8],
      ]) {
        this.track(
          this.add
            .image(lx * TILE_SIZE, ly * TILE_SIZE, 'prop_lamp')
            .setOrigin(0.5, 0.92)
            .setScale(0.72)
            .setDepth(100 + Math.floor(ly) * 10 + 2),
        );
        this.addLanternLightPool(lx * TILE_SIZE, ly * TILE_SIZE - 8, 58, lx * 0.5);
      }
    } else if (mapId === 'cinderpeak_wastes') {
      // Emberforge Volcanic Citadel — Waystone Plaza at (22, 17), Basalt Forge Keeps & Roaring Forged-Iron Braziers!
      this.track(
        this.add
          .image(22.5 * TILE_SIZE, 17.55 * TILE_SIZE, 'prop_plaza')
          .setScale(0.95)
          .setTint(0xfdba74)
          .setAlpha(0.78)
          .setDepth(4),
      );
      if (this.textures.exists('prop_forge_keep')) {
        // West Sanctuary Bastion (door at x=12..13, y=24)
        this.track(
          this.add
            .image(13 * TILE_SIZE, 25.15 * TILE_SIZE, 'prop_forge_keep')
            .setOrigin(0.5, 0.96)
            .setDepth(100 + 24 * 10 + 1),
        );
        this.addChimneySmoke(14.15, 21.2);
        this.addLanternLightPool(13 * TILE_SIZE, 24.5 * TILE_SIZE, 72, 1.4);
        // East Forge Armory (door at x=31..32, y=24)
        this.track(
          this.add
            .image(32 * TILE_SIZE, 25.15 * TILE_SIZE, 'prop_forge_keep')
            .setOrigin(0.5, 0.96)
            .setDepth(100 + 24 * 10 + 1),
        );
        this.addChimneySmoke(33.15, 21.2);
        this.addLanternLightPool(32 * TILE_SIZE, 24.5 * TILE_SIZE, 72, 2.9);
      }
      // Roaring Volcanic Forged-Iron Fire Braziers lighting Emberforge's obsidian ramparts & Mythic Altars!
      if (this.textures.exists('prop_brazier')) {
        for (const [bx, by] of [
          [18.5, 15.2],
          [26.5, 15.2],
          [18.5, 20.2],
          [26.5, 20.2],
          [8.2, 15.2],
          [37.2, 15.2],
          [10.5, 9.2],
          [35.5, 9.2],
        ]) {
          this.placeSolidLandmarkProp('prop_brazier', bx, by, 0.56, [[0, 0]]);
          this.addCavernCrystalGlow(bx * TILE_SIZE, by * TILE_SIZE - 10, 96, bx * 0.5, 0xf97316);
        }
      }
    } else if (mapId === 'astral_summit') {
      // Floating Celestial Sky-Island — Starlight Ruin Arches, Pillars & Twin Shimmering Sky-Waterfalls!
      this.track(
        this.add
          .image(19.5 * TILE_SIZE, 13.5 * TILE_SIZE, 'prop_plaza')
          .setScale(1.12)
          .setTint(0xc4b5fd)
          .setAlpha(0.8)
          .setDepth(4),
      );
      this.track(
        this.add
          .image(19.5 * TILE_SIZE, 22.5 * TILE_SIZE, 'prop_plaza')
          .setScale(0.88)
          .setTint(0xa5b4fc)
          .setAlpha(0.74)
          .setDepth(4),
      );
      // Starlight-Tinted Celestial Temple Arches lining the ascent to Grand Champion Aurelia & #100 Aetherion!
      if (this.textures.exists('prop_ruin_arch')) {
        for (const [ax, ay, sc] of [
          [19.5, 28.5, 0.78],
          [19.5, 18.2, 0.78],
          [19.5, 9.6, 0.84],
        ]) {
          this.track(
            this.add
              .image(ax * TILE_SIZE, ay * TILE_SIZE, 'prop_ruin_arch')
              .setOrigin(0.5, 0.88)
              .setScale(sc)
              .setTint(0xc4b5fd)
              .setDepth(100 + Math.floor(ay) * 10 + 7),
          );
          this.addCavernCrystalGlow(ax * TILE_SIZE, (ay - 1) * TILE_SIZE, 105, ay * 0.3, 0xa78bfa);
        }
      }
      if (this.textures.exists('prop_ruin_pillar')) {
        for (const [px, py] of [
          [15.2, 25.4],
          [24.2, 25.4],
          [14.2, 15.8],
          [25.2, 15.8],
          [14.5, 10.6],
          [24.8, 10.6],
          [16.2, 6.2],
          [23.2, 6.2],
        ]) {
          this.placeSolidLandmarkProp('prop_ruin_pillar', px, py, 0.72, [[0, 0]], 0xd8b4fe);
        }
      }
      // Animated shimmering sky-waterfall mist clouds pouring off the Twin Sky-Falls!
      for (const wx of [9.5, 30.5]) {
        for (let m = 0; m < 3; m++) {
          const mist = this.track(
            this.add
              .ellipse(wx * TILE_SIZE, (30.5 + m * 0.9) * TILE_SIZE, 54 + m * 14, 22, 0xe0f2fe, 0.38)
              .setDepth(12),
          );
          this.tweens.add({
            targets: mist,
            scaleX: { from: 0.86, to: 1.24 },
            alpha: { from: 0.2, to: 0.52 },
            y: mist.y + 8,
            duration: 1600 + m * 380,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        }
      }
    } else if (this.mapDef?.isInterior) {
      this.decorateInteriorProps(mapId);
    }
    // Cinematic golden-hour diagonal sunlight shafts & drifting cloud shadows across sunlit outdoor zones!
    if (!this.mapDef.isInterior) {
      // Dual-layer seamless Day -> Golden Sunset -> Violet Twilight -> Bright Moonlit Night overlays (ZERO color snaps!)
      this.sunsetOverlay = this.track(
        this.add
          .rectangle(-1000, -1000, 4400, 3200, 0xea580c, 1)
          .setOrigin(0, 0)
          .setAlpha(0)
          .setScrollFactor(0)
          .setDepth(611),
      );
      this.nightOverlay = this.track(
        this.add
          .rectangle(-1000, -1000, 4400, 3200, 0x05091c, 1)
          .setOrigin(0, 0)
          .setAlpha(0)
          .setScrollFactor(0)
          .setDepth(612),
      );

      // Slow drifting cloud shadows gliding lazily across sunlit outdoor zones (NEVER inside underground Glimmerstone Cavern!)
      const mapWpx = this.mapDef.width * TILE_SIZE;
      const mapHpx = this.mapDef.height * TILE_SIZE;
      if (mapId !== 'glimmer_cavern') {
        for (let c = 0; c < 4; c++) {
          const cx = ((c * 310) % Math.max(400, mapWpx));
          const cy = 90 + ((c * 210) % Math.max(260, mapHpx - 140));
          const cloud = this.track(
            this.add
              .ellipse(cx, cy, 220 + (c % 2) * 80, 95 + (c % 3) * 28, 0x0f172a, 0.055)
              .setDepth(605),
          );
          this.dayAtmosphereObjs.push({ obj: cloud, baseAlpha: 0.055 });
          this.tweens.add({
            targets: cloud,
            x: { from: -180, to: mapWpx + 200 },
            duration: 28_000 + c * 5500,
            delay: c * 6200,
            repeat: -1,
            ease: 'Linear',
          });
        }
      }

      // Biome-specific living ambient particles!
      if (mapId === 'sunmeadow_orchard') {
        // Drifting pink cherry-blossom petals floating lazily across Blossom Orchard
        for (let i = 0; i < 14; i++) {
          const px = Math.random() * mapWpx;
          const py = Math.random() * mapHpx;
          const petal = this.track(
            this.add
              .ellipse(px, py, 5.5, 3.2, i % 2 === 0 ? 0xfbcfe8 : 0xf9a8d4, 0.85)
              .setAngle(Math.random() * 180)
              .setDepth(585),
          );
          this.tweens.add({
            targets: petal,
            x: px + 110 + Math.random() * 90,
            y: py + 80 + Math.random() * 70,
            angle: petal.angle + 220,
            alpha: { from: 0.85, to: 0.1 },
            duration: 5200 + Math.random() * 2600,
            delay: i * 350,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        }
      } else if (mapId === 'whispering_woods' || mapId === 'elder_grove') {
        // Glowing golden-lime forest fireflies blinking gently among the shaded trees!
        for (let i = 0; i < 16; i++) {
          const fx = 64 + Math.random() * Math.max(200, mapWpx - 128);
          const fy = 64 + Math.random() * Math.max(200, mapHpx - 128);
          const fly = this.track(
            this.add
              .circle(fx, fy, 3.2, i % 2 === 0 ? 0xfde047 : 0xbef264, 0.65)
              .setBlendMode(Phaser.BlendModes.ADD)
              .setDepth(585),
          );
          this.tweens.add({
            targets: fly,
            x: fx + (Math.random() - 0.5) * 60,
            y: fy + (Math.random() - 0.5) * 44,
            alpha: { from: 0.12, to: 0.9 },
            scale: { from: 0.7, to: 1.35 },
            duration: 2100 + Math.random() * 1800,
            delay: i * 180,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        }
      } else if (mapId === 'sunmeadow_village' || mapId === 'route_1') {
        // Floating sunlit dandelion seeds drifting softly across the meadows
        for (let i = 0; i < 10; i++) {
          const dx = Math.random() * mapWpx;
          const dy = Math.random() * mapHpx;
          const seed = this.track(
            this.add.circle(dx, dy, 2.2, 0xfef9c3, 0.58).setDepth(585),
          );
          this.tweens.add({
            targets: seed,
            x: dx + 95,
            y: dy - 28 + Math.random() * 56,
            alpha: { from: 0.15, to: 0.68 },
            duration: 6400 + Math.random() * 2800,
            delay: i * 520,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        }
      }

      if (
        mapId === 'sunmeadow_village' ||
        mapId === 'route_1' ||
        mapId === 'sunmeadow_orchard' ||
        mapId === 'dewdrop_brook' ||
        mapId === 'sunlit_clearing' ||
        mapId === 'millbrook_town'
      ) {
        for (let i = 0; i < 3; i++) {
          const beam = this.track(
            this.add
              .rectangle(160 + i * 260, 180, 88, 720, 0xfef3c7, 0.048)
              .setAngle(24)
              .setScrollFactor(0.22)
              .setDepth(610),
          );
          this.dayAtmosphereObjs.push({ obj: beam, baseAlpha: 0.048 });
          this.tweens.add({
            targets: beam,
            x: beam.x + 42,
            duration: 5200 + i * 1100,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        }
      }
    }
  }

  private ensureSoftLightTexture() {
    if (this.textures.exists('fx_soft_light')) return;
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const c = size / 2;
    const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
    grad.addColorStop(0.0, 'rgba(255, 226, 156, 0.76)');
    grad.addColorStop(0.22, 'rgba(251, 191, 72, 0.44)');
    grad.addColorStop(0.50, 'rgba(245, 158, 11, 0.18)');
    grad.addColorStop(0.78, 'rgba(217, 119, 6, 0.05)');
    grad.addColorStop(1.0, 'rgba(217, 119, 6, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    this.textures.addCanvas('fx_soft_light', canvas);
  }

  private addLanternLightPool(x: number, y: number, radius = 58, phase = 0) {
    this.ensureSoftLightTexture();
    // Soft, realistic elliptical golden light reflecting naturally across cobblestones (ZERO hard circle edge!)
    const outer = this.track(
      this.add
        .image(x, y + 6, 'fx_soft_light')
        .setDisplaySize(radius * 2.9, radius * 1.95)
        .setAlpha(0.04)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(615),
    );
    // Warm glowing flame bloom right around the hanging lantern glass
    const inner = this.track(
      this.add
        .image(x, y - 16, 'fx_soft_light')
        .setDisplaySize(radius * 1.15, radius * 1.15)
        .setAlpha(0.1)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(616),
    );
    this.nightLightHalos.push({ halo: outer, dayAlpha: 0.02, nightAlpha: 0.34, phase });
    this.nightLightHalos.push({ halo: inner, dayAlpha: 0.05, nightAlpha: 0.38, phase: phase + 1.1 });
  }

  /**
   * Living-world atmosphere pass:
   * 1) Warm glowing cottage windows & doorway hearthlight spill at dusk/night
   * 2) Water reflections, surface ripples & delicate drifting bridge/brook mist
   * 3) Reactive perched songbirds, pond-bank frogs & Waystone/lantern fireflies
   * 4) Gentle passing weather (soft golden valley mist & light spring sunshowers)
   */
  private spawnLivingWorldAtmosphere(mapId: MapId) {
    if (this.mapDef.isInterior) return;
    const w = this.mapDef.width;
    const h = this.mapDef.height;
    const grid = this.mapDef.grid;
    const isWater = (tx: number, ty: number) => {
      const t = grid[ty]?.[tx];
      return t === TILES.WATER_A || t === TILES.WATER_B;
    };

    const waterBankCandidates: Array<{ x: number; y: number; wx: number; wy: number }> = [];
    const birdCandidates: Array<{ x: number; y: number }> = [];
    const bridgeTiles: Array<{ x: number; y: number }> = [];

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const t = grid[y][x];
        const cx = x * TILE_SIZE + TILE_SIZE / 2;
        const cy = y * TILE_SIZE + TILE_SIZE / 2;

        // 1. Cozy amber cottage window halos & soft doorway hearthlight spill at dusk/night (true radial gradient!)
        if (t === TILES.DOOR) {
          this.ensureSoftLightTexture();
          const phase = x * 0.6 + y * 0.4;
          const doorSpill = this.track(
            this.add
              .image(cx, cy + 20, 'fx_soft_light')
              .setDisplaySize(86, 52)
              .setAlpha(0.01)
              .setBlendMode(Phaser.BlendModes.ADD)
              .setDepth(614),
          );
          const leftWin = this.track(
            this.add
              .image(cx - 28, cy - 22, 'fx_soft_light')
              .setDisplaySize(46, 40)
              .setAlpha(0.01)
              .setBlendMode(Phaser.BlendModes.ADD)
              .setDepth(616),
          );
          const rightWin = this.track(
            this.add
              .image(cx + 28, cy - 22, 'fx_soft_light')
              .setDisplaySize(46, 40)
              .setAlpha(0.01)
              .setBlendMode(Phaser.BlendModes.ADD)
              .setDepth(616),
          );
          this.nightLightHalos.push(
            { halo: doorSpill, dayAlpha: 0.01, nightAlpha: 0.24, phase },
            { halo: leftWin, dayAlpha: 0.01, nightAlpha: 0.28, phase: phase + 0.8 },
            { halo: rightWin, dayAlpha: 0.01, nightAlpha: 0.28, phase: phase + 1.9 },
          );
        }

        // 2. Waystone dusk/night fireflies orbiting gently around ancient Waystones
        if (t === TILES.WAYSTONE) {
          for (let f = 0; f < 4; f++) {
            const ang = (f / 4) * Math.PI * 2;
            const ff = this.track(
              this.add
                .circle(cx + Math.cos(ang) * 20, cy - 8 + Math.sin(ang) * 12, 2.3, 0x7dd3fc, 0.05)
                .setBlendMode(Phaser.BlendModes.ADD)
                .setDepth(617),
            );
            this.nightLightHalos.push({ halo: ff, dayAlpha: 0.04, nightAlpha: 0.78, phase: f * 1.4 });
            this.tweens.add({
              targets: ff,
              x: cx + Math.cos(ang + 1.8) * 26,
              y: cy - 16 + Math.sin(ang + 1.8) * 16,
              duration: 2800 + f * 480,
              yoyo: true,
              repeat: -1,
              ease: 'Sine.easeInOut',
            });
          }
        }

        // 3. Water reflections (soft shimmering bank reflections on northern water edges)
        if (isWater(x, y)) {
          const above = grid[y - 1]?.[x];
          if (above === TILES.TREE || above === TILES.PINE || above === TILES.GRASS || above === TILES.FLOWERS) {
            if ((x + y) % 2 === 0) {
              const refTint = above === TILES.TREE || above === TILES.PINE ? 0x166534 : 0x3f8f4e;
              const refl = this.track(
                this.add
                  .ellipse(cx, cy - 4, 24, 10, refTint, 0.16)
                  .setDepth(2),
              );
              this.tweens.add({
                targets: refl,
                scaleX: { from: 0.88, to: 1.14 },
                alpha: { from: 0.1, to: 0.22 },
                duration: 2600 + ((x * 5 + y * 3) % 4) * 350,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
              });
            }
          }
        }

        // Collect bridge tiles for drifting waterway mist
        if (t === TILES.BRIDGE) {
          bridgeTiles.push({ x, y });
        }

        // Collect frog candidates (walkable grass/dirt adjacent to water)
        if (t === TILES.GRASS || t === TILES.DIRT || t === TILES.FLOWERS) {
          const adjWater = [
            [x, y + 1],
            [x, y - 1],
            [x + 1, y],
            [x - 1, y],
          ].find(([wx, wy]) => isWater(wx, wy));
          if (adjWater && (x * 7 + y * 11) % 3 === 0) {
            waterBankCandidates.push({ x, y, wx: adjWater[0], wy: adjWater[1] });
          }
        }

        // Collect bird perch candidates (fences or meadow edges)
        if ((t === TILES.FENCE || t === TILES.FLOWERS) && (x * 13 + y * 5) % 4 === 0) {
          birdCandidates.push({ x, y });
        }

        // Subtle live breeze-swaying tall-grass blade accents across wild meadows
        if (
          (t === TILES.TALL_GRASS_A || t === TILES.TALL_GRASS_B) &&
          (x + y) % 2 === 0 &&
          this.textures.exists('prop_tall_grass')
        ) {
          const blade = this.track(
            this.add
              .image(cx + ((x * 5 + y * 3) % 7) - 3, cy + 8, 'prop_tall_grass')
              .setOrigin(0.5, 0.9)
              .setDisplaySize(TILE_SIZE * 0.92, TILE_SIZE * 0.84)
              .setAlpha(0.72)
              .setDepth(4),
          );
          if ((x * 7 + y * 11) % 2 === 0) blade.setFlipX(true);
          this.windGrassBlades.push({ img: blade, phase: x * 0.42 + y * 0.28 });
        }
      }
    }

    // 4. Delicate drifting bridge & brook mist wisps
    const mistCount = Math.min(6, Math.max(bridgeTiles.length > 0 ? 3 : 0, mapId === 'dewdrop_brook' || mapId === 'bogveil_marsh' ? 5 : 0));
    for (let i = 0; i < mistCount; i++) {
      const anchor = bridgeTiles[i % Math.max(1, bridgeTiles.length)] ?? {
        x: Math.floor((w * (i + 1)) / (mistCount + 1)),
        y: Math.floor(h * 0.5),
      };
      const mx = anchor.x * TILE_SIZE + TILE_SIZE / 2;
      const my = anchor.y * TILE_SIZE + TILE_SIZE / 2;
      const mist = this.track(
        this.add
          .ellipse(mx, my, 92 + (i % 3) * 28, 28 + (i % 2) * 10, 0xf0f9ff, 0.11)
          .setDepth(590),
      );
      this.tweens.add({
        targets: mist,
        x: mx + (i % 2 === 0 ? 48 : -48),
        alpha: { from: 0.05, to: 0.15 },
        duration: 6200 + i * 950,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // 5. Reactive Perched Songbirds (HD hand-painted songbirds — same crisp small size!)
    const birdTints: Array<number | undefined> = [undefined, 0xffd1d1, 0xfff3b0];
    const isHarshOrCave =
      mapId === 'glimmer_cavern' ||
      mapId === 'cinderpeak_wastes' ||
      mapId === 'frostspire_pass' ||
      mapId === 'astral_summit';
    const maxBirds = isHarshOrCave ? 0 : Math.min(4, birdCandidates.length);
    for (let i = 0; i < maxBirds; i++) {
      const pick = birdCandidates[Math.floor((i * birdCandidates.length) / maxBirds)];
      const bx = pick.x * TILE_SIZE + TILE_SIZE / 2;
      const by = pick.y * TILE_SIZE + TILE_SIZE / 2 - 4;
      const shadow = this.add.ellipse(0, 5.5, 10, 3.4, 0x0f172a, 0.3);
      let container: Phaser.GameObjects.Container;
      let wing: Phaser.GameObjects.Ellipse | undefined;
      if (this.textures.exists('prop_songbird')) {
        const birdImg = this.add.image(0, 0, 'prop_songbird').setDisplaySize(18, 15);
        const tint = birdTints[i % birdTints.length];
        if (tint !== undefined) birdImg.setTint(tint);
        container = this.track(
          this.add.container(bx, by, [shadow, birdImg]).setDepth(100 + pick.y * 10 + 9),
        );
      } else {
        const body = this.add.ellipse(0, 0, 8, 5.5, 0x3b82f6, 0.96);
        wing = this.add.ellipse(-1, -1, 6, 3.2, 0x1d4ed8, 0.96);
        container = this.track(
          this.add.container(bx, by, [shadow, body, wing]).setDepth(100 + pick.y * 10 + 9),
        );
      }
      if (i % 2 === 1) container.setScale(-1, 1);
      // Cute occasional perched hop
      this.tweens.add({
        targets: container,
        y: by - 2.5,
        duration: 280,
        yoyo: true,
        repeat: -1,
        repeatDelay: 2200 + i * 700,
        ease: 'Quad.easeOut',
      });
      this.reactiveBirds.push({ container, wing, tileX: pick.x, tileY: pick.y, scared: false });
    }

    // 6. Reactive Pond-Bank Frogs (HD painted mottled emerald frogs that leap into water on approach!)
    const maxFrogs = isHarshOrCave || mapId === 'sunken_coast' ? 0 : Math.min(3, waterBankCandidates.length);
    for (let i = 0; i < maxFrogs; i++) {
      const pick = waterBankCandidates[Math.floor((i * waterBankCandidates.length) / maxFrogs)];
      const fx = pick.x * TILE_SIZE + TILE_SIZE / 2;
      const fy = pick.y * TILE_SIZE + TILE_SIZE / 2 + 2;
      const shadow = this.add.ellipse(0, 3.2, 9.5, 3.6, 0x0f172a, 0.32);
      let frogVisual: Phaser.GameObjects.Image | Phaser.GameObjects.Ellipse;
      if (this.textures.exists('prop_frog')) {
        const img = this.add.image(0, 0, 'prop_frog').setDisplaySize(13, 13);
        // Flip horizontally if the adjacent water lies to the left so the frog angles naturally toward the pond
        if (pick.wx < pick.x) img.setFlipX(true);
        frogVisual = img;
      } else {
        frogVisual = this.add.ellipse(0, 0, 8, 6, 0x22c55e, 0.96);
      }
      const baseScaleX = frogVisual.scaleX;
      const baseScaleY = frogVisual.scaleY;
      const container = this.track(
        this.add.container(fx, fy, [shadow, frogVisual]).setDepth(100 + pick.y * 10 + 4),
      );
      // Subtle realistic breathing throat/body pulse relative to the frog's actual scaled size
      this.tweens.add({
        targets: frogVisual,
        scaleY: { from: baseScaleY, to: baseScaleY * 1.07 },
        scaleX: { from: baseScaleX, to: baseScaleX * 0.96 },
        duration: 950 + i * 240,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      this.reactiveFrogs.push({
        container,
        tileX: pick.x,
        tileY: pick.y,
        waterX: pick.wx,
        waterY: pick.wy,
        jumped: false,
      });
    }

    // 7. Gentle Passing Weather Pool (Light Spring Sunshowers on outdoor meadow/brook maps)
    const canRain =
      mapId === 'sunmeadow_village' ||
      mapId === 'route_1' ||
      mapId === 'sunmeadow_orchard' ||
      mapId === 'dewdrop_brook' ||
      mapId === 'whispering_woods' ||
      mapId === 'sunlit_clearing' ||
      mapId === 'millbrook_town' ||
      mapId === 'bogveil_marsh';
    if (canRain) {
      const viewW = this.scale.width || 960;
      const viewH = this.scale.height || 640;
      for (let i = 0; i < 42; i++) {
        const drop = this.track(
          this.add
            .rectangle(
              Math.random() * viewW,
              Math.random() * viewH,
              1.4,
              13 + Math.random() * 7,
              0xe0f2fe,
              0.34,
            )
            .setAngle(14)
            .setScrollFactor(0)
            .setVisible(false)
            .setDepth(640),
        );
        this.weatherRainDrops.push({ line: drop, vx: -75 - Math.random() * 25, vy: 360 + Math.random() * 110 });
      }
      // Subtle chance of a gentle passing sunshower in watery zones, otherwise clear for 1.5-3 min
      this.weatherIsRaining = mapId === 'dewdrop_brook' && Math.random() < 0.35;
      this.weatherNextToggleAt = this.time.now + (this.weatherIsRaining ? 24_000 : 75_000 + Math.random() * 90_000);
      for (const d of this.weatherRainDrops) d.line.setVisible(this.weatherIsRaining);
    }
  }

  /**
   * Brings fishermen/anglers standing near water to life with a wooden fishing rod,
   * curved taut line, bobbing red-and-white cork bobber, water ripples, and natural
   * periodic spot-shifting along the bank!
   */
  private initLivingFishermen() {
    if (this.mapDef.isInterior) return;
    const isWater = (tx: number, ty: number) => {
      const t = this.mapDef.grid[ty]?.[tx];
      return t === TILES.WATER_A || t === TILES.WATER_B;
    };
    const findWaterNear = (tx: number, ty: number): { dir: 'up' | 'down' | 'left' | 'right'; wx: number; wy: number } | null => {
      const checks: Array<{ dir: 'up' | 'down' | 'left' | 'right'; dx: number; dy: number }> = [
        { dir: 'down', dx: 0, dy: 1 },
        { dir: 'right', dx: 1, dy: 0 },
        { dir: 'left', dx: -1, dy: 0 },
        { dir: 'up', dx: 0, dy: -1 },
      ];
      for (const c of checks) {
        if (isWater(tx + c.dx, ty + c.dy)) {
          return { dir: c.dir, wx: tx + c.dx, wy: ty + c.dy };
        }
      }
      for (const c of checks) {
        if (isWater(tx + c.dx * 2, ty + c.dy * 2)) {
          return { dir: c.dir, wx: tx + c.dx * 2, wy: ty + c.dy * 2 };
        }
      }
      return null;
    };

    for (const entry of this.npcSprites) {
      if (entry.npc.petSpeciesId) continue;
      const lower = entry.npc.name.toLowerCase();
      if (!lower.includes('angler') && !lower.includes('riverfolk') && !lower.includes('fisher')) continue;
      const spot = findWaterNear(entry.tileX, entry.tileY);
      if (!spot) continue;

      this.setNpcFacing(entry, spot.dir);
      const rodGfx = this.track(this.add.graphics().setDepth(100 + Math.max(entry.tileY, spot.wy) * 10 + 6));
      const bx = spot.wx * TILE_SIZE + TILE_SIZE / 2;
      const by = spot.wy * TILE_SIZE + TILE_SIZE / 2;
      const bobber = this.track(this.add.circle(bx, by, 3.2, 0xef4444, 0.96).setDepth(6));
      const bobberTop = this.track(this.add.circle(bx, by - 1.2, 2.2, 0xffffff, 0.96).setDepth(7));

      this.activeFishermen.push({
        entry,
        waterDir: spot.dir,
        waterX: spot.wx,
        waterY: spot.wy,
        rodGfx,
        bobber,
        bobberTop,
        phase: Math.random() * Math.PI * 2,
        nextShiftAt: this.time.now + 14_000 + Math.floor(Math.random() * 9000),
        nextRippleAt: this.time.now + 1200 + Math.floor(Math.random() * 1400),
        isShifting: false,
      });
    }
  }

  /**
   * Gives outdoor villagers, scouts, and travelers realistic flickering hand-held torches
   * that automatically light up at dusk/night with animated 3-layer fire, rising ember sparks,
   * and a live moving radial firelight pool that follows them as they stroll (strictly outdoors!).
   */
  private initNightTorches() {
    if (this.mapDef.isInterior) return;
    this.ensureSoftLightTexture();
    const fishermanIds = new Set(this.activeFishermen.map((f) => f.entry.npc.id));

    for (let i = 0; i < this.npcSprites.length; i++) {
      const entry = this.npcSprites[i];
      if (entry.npc.petSpeciesId || fishermanIds.has(entry.npc.id)) continue;
      // Give ~60% of outdoor NPCs a night torch so towns & trails feel organic and lived-in
      const hash = entry.npc.id.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
      if (hash % 5 === 0 || hash % 5 === 3) continue;

      const gfx = this.track(this.add.graphics().setDepth(100 + entry.tileY * 10 + 7).setVisible(false));
      const halo = this.track(
        this.add
          .image(entry.sprite.x, entry.sprite.y - 20, 'fx_soft_light')
          .setDisplaySize(145, 118)
          .setAlpha(0)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(615)
          .setVisible(false),
      );

      this.npcTorches.push({
        entry,
        gfx,
        halo,
        phase: i * 1.7 + (hash % 7) * 0.4,
        nextSparkAt: this.time.now + 400 + (i * 230) % 900,
      });
    }
  }

  private spawnWaterSplashRing(x: number, y: number, maxRadius = 14) {
    const ring = this.add
      .circle(x, y, 2.5, 0xffffff, 0)
      .setStrokeStyle(1.4, 0xe0f2fe, 0.72)
      .setDepth(5);
    this.tweens.add({
      targets: ring,
      scale: maxRadius / 2.5,
      alpha: 0,
      duration: 680,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private updateLivingWorldAtmosphere(time: number, delta: number) {
    if (this.mapDef?.isInterior) return;
    const dt = delta / 1000;

    // 1. Gentle living breeze wave across trees, blossom canopies & wild tall grass
    for (const prop of this.windSwayProps) {
      if (!prop.img.active) continue;
      const wave = Math.sin(time * 0.00145 + prop.phase);
      prop.img.setAngle(wave * 1.45);
      prop.img.setScale(prop.baseScaleX * (1 + wave * 0.012), prop.baseScaleY);
    }
    for (const blade of this.windGrassBlades) {
      if (!blade.img.active) continue;
      // Very subtle gentle breeze on idle tall grass so wading through it feels drastic by contrast!
      const wave = Math.sin(time * 0.0016 + blade.phase);
      blade.img.setAngle(wave * 2.1);
    }

    // 2. Reactive perched songbirds flutter away when player approaches
    for (const bird of this.reactiveBirds) {
      if (bird.scared || !bird.container.active) continue;
      const dist = Math.hypot(this.playerTileX - bird.tileX, this.playerTileY - bird.tileY);
      if (dist <= 2.4) {
        bird.scared = true;
        sfx.villageBird();
        this.tweens.killTweensOf(bird.container);
        const flyDir = bird.container.x >= this.playerSprite.x ? 1 : -1;
        bird.container.setScale(flyDir, 1);
        bird.container.setDepth(635);
        if (bird.wing) {
          this.tweens.add({
            targets: bird.wing,
            scaleY: { from: 1, to: -1.4 },
            duration: 85,
            yoyo: true,
            repeat: 12,
          });
        } else {
          this.tweens.add({
            targets: bird.container,
            angle: { from: -12, to: 10 },
            duration: 95,
            yoyo: true,
            repeat: 10,
          });
        }
        this.tweens.add({
          targets: bird.container,
          x: bird.container.x + flyDir * 170,
          y: bird.container.y - 135,
          alpha: 0,
          duration: 1250,
          ease: 'Quad.easeIn',
          onComplete: () => {
            if (bird.container.active) bird.container.destroy();
          },
        });
      }
    }

    // 3. Reactive pond-bank frogs leap into water with splash ripples when player approaches
    for (const frog of this.reactiveFrogs) {
      if (frog.jumped || !frog.container.active) continue;
      const dist = Math.hypot(this.playerTileX - frog.tileX, this.playerTileY - frog.tileY);
      if (dist <= 2.5) {
        frog.jumped = true;
        const destX = frog.waterX * TILE_SIZE + TILE_SIZE / 2;
        const destY = frog.waterY * TILE_SIZE + TILE_SIZE / 2;
        const midX = (frog.container.x + destX) / 2;
        const midY = Math.min(frog.container.y, destY) - 18;
        this.tweens.add({
          targets: frog.container,
          x: midX,
          y: midY,
          duration: 180,
          ease: 'Quad.easeOut',
          onComplete: () => {
            if (!frog.container.active) return;
            this.tweens.add({
              targets: frog.container,
              x: destX,
              y: destY,
              scale: 0.45,
              alpha: 0,
              duration: 170,
              ease: 'Quad.easeIn',
              onComplete: () => {
                this.spawnWaterSplashRing(destX, destY, 16);
                this.time.delayedCall(150, () => this.spawnWaterSplashRing(destX, destY, 11));
                if (frog.container.active) frog.container.destroy();
              },
            });
          },
        });
      }
    }

    // 4. Gentle passing spring sunshower weather
    if (this.weatherRainDrops.length > 0) {
      if (time >= this.weatherNextToggleAt) {
        this.weatherIsRaining = !this.weatherIsRaining;
        this.weatherNextToggleAt =
          time + (this.weatherIsRaining ? 24_000 + Math.random() * 14_000 : 85_000 + Math.random() * 95_000);
        for (const d of this.weatherRainDrops) {
          if (d.line.active) d.line.setVisible(this.weatherIsRaining);
        }
      }
      if (this.weatherIsRaining) {
        const viewW = this.scale.width || 960;
        const viewH = this.scale.height || 640;
        for (const d of this.weatherRainDrops) {
          if (!d.line.active) continue;
          d.line.x += d.vx * dt;
          d.line.y += d.vy * dt;
          if (d.line.y > viewH + 20 || d.line.x < -20) {
            d.line.x = Math.random() * (viewW + 120);
            d.line.y = -18 - Math.random() * 40;
          }
        }
        if (time >= this.weatherNextSplashAt) {
          this.weatherNextSplashAt = time + 190;
          const cam = this.cameras.main;
          const sx = cam.scrollX + Math.random() * cam.width;
          const sy = cam.scrollY + Math.random() * cam.height;
          this.spawnWaterSplashRing(sx, sy, 7);
        }
      }
    }

    // 5. Living Fishermen: dedicated painted two-handed fishing pose + exact rod-tip line + bobbing cork + shoreline shift!
    const isWater = (tx: number, ty: number) => {
      const t = this.mapDef.grid[ty]?.[tx];
      return t === TILES.WATER_A || t === TILES.WATER_B;
    };
    const hasFishingPose = this.textures.exists('npc_angler_fish_right');
    for (const f of this.activeFishermen) {
      if (!f.entry.sprite.active || !f.rodGfx.active) continue;
      f.rodGfx.clear();

      // Resume facing water after chatting with player
      if (!f.isShifting && !f.entry.isMoving && !this.bridgeState.paused && f.entry.facing !== f.waterDir && time >= f.entry.nextMoveAt) {
        this.setNpcFacing(f.entry, f.waterDir);
      }
      const hideRod = f.isShifting || f.entry.isMoving || f.entry.facing !== f.waterDir;
      f.bobber.setVisible(!hideRod);
      f.bobberTop.setVisible(!hideRod);

      const baseX = f.entry.tileX * TILE_SIZE + TILE_SIZE / 2;
      const baseY = f.entry.tileY * TILE_SIZE + TILE_SIZE / 2;

      if (hideRod) {
        if (f.entry.sprite.texture.key === 'npc_angler_fish_right') {
          this.setNpcFacing(f.entry, f.entry.facing);
          if (!f.entry.isMoving) {
            f.entry.sprite.setPosition(baseX, baseY + 2);
            f.entry.shadow?.setPosition(baseX + 2, baseY - 2);
            f.entry.label?.setPosition(baseX, baseY - 49);
            f.entry.marker?.setPosition(baseX, baseY - 66);
          }
        }
      } else {
        // Keep the angler's boots planted cleanly on dry grass right near the bank
        const bankOffX = f.waterDir === 'right' ? -4 : f.waterDir === 'left' ? 4 : 0;
        const bankOffY = f.waterDir === 'down' ? -4 : f.waterDir === 'up' ? 3 : 0;
        f.entry.sprite.setPosition(baseX + bankOffX, baseY + 2 + bankOffY);
        f.entry.shadow?.setPosition(baseX + 2 + bankOffX, baseY - 2 + bankOffY);
        f.entry.label?.setPosition(baseX + bankOffX, baseY - 58 + bankOffY);
        f.entry.marker?.setPosition(baseX + bankOffX, baseY - 74 + bankOffY);

        // Choose east (3/4 front-right) or west (3/4 front-left) facing so the painted rod arches naturally over the water
        let faceLeft = f.waterDir === 'left';
        if (f.waterDir === 'down' || f.waterDir === 'up') {
          const waterRight = isWater(f.waterX + 1, f.waterY);
          const waterLeft = isWater(f.waterX - 1, f.waterY);
          if (!waterRight && waterLeft) faceLeft = true;
        }

        // Subtle bobbing motion + occasional fish nibble dip
        const nibble = Math.sin(time * 0.0017 + f.phase) > 0.94 ? Math.sin(time * 0.032) * 2.4 : 0;
        const bobY = Math.sin(time * 0.004 + f.phase) * 1.3 + nibble;

        // Place bobber smoothly under/out from the painted arched rod tip over real water
        let castTileX = f.waterX;
        let castTileY = f.waterY;
        if (f.waterDir === 'down') {
          const shiftX = faceLeft ? -1 : 1;
          if (isWater(f.waterX + shiftX, f.waterY)) {
            castTileX = f.waterX + shiftX * 0.9;
            castTileY = f.waterY + 0.15;
          }
        } else if (f.waterDir === 'right') {
          castTileX = f.waterX + 0.15;
          castTileY = f.waterY + 0.05;
        } else if (f.waterDir === 'left') {
          castTileX = f.waterX - 0.15;
          castTileY = f.waterY + 0.05;
        }
        const bx = castTileX * TILE_SIZE + TILE_SIZE / 2 + Math.cos(time * 0.0018 + f.phase) * 1.3;
        const by = castTileY * TILE_SIZE + TILE_SIZE / 2 + bobY;
        f.bobber.setPosition(bx, by);
        f.bobberTop.setPosition(bx, by - 1.3);

        let tipX = f.entry.sprite.x + (faceLeft ? -29.5 : 29.5);
        let tipY = f.entry.sprite.y - 50.0;

        if (hasFishingPose) {
          // Use the dedicated hand-painted two-handed fishing pose sprite (feet anchored dead-center on shadow!)
          const fishW = 44;
          const fishH = 54;
          f.entry.sprite.anims.stop();
          if (f.entry.sprite.texture.key !== 'npc_angler_fish_right') {
            f.entry.sprite.setTexture('npc_angler_fish_right');
          }
          f.entry.sprite.setFlipX(faceLeft);
          f.entry.sprite.setOrigin(faceLeft ? 0.68 : 0.32, 0.95);
          f.entry.sprite.setDisplaySize(fishW, fishH);
          // Exact measured painted rod tip in normalized sprite coords: (0.9908, 0.0239)
          const tipOffX = (0.9908 - 0.32) * fishW;
          const tipOffY = (0.0239 - 0.95) * fishH;
          tipX = f.entry.sprite.x + (faceLeft ? -tipOffX : tipOffX);
          tipY = f.entry.sprite.y + tipOffY;
        }

        const rodDepth = 100 + Math.max(f.entry.tileY, f.waterY) * 10 + 7;
        f.rodGfx.setDepth(rodDepth);

        // Fine silver-white taut fishing line arcing smoothly from the painted rod tip down to the bobber
        const lineMidX = (tipX + bx) * 0.5 + (faceLeft ? -2 : 2);
        const lineMidY = (tipY + by) * 0.5 + 3.5;
        f.rodGfx.lineStyle(1.15, 0xf8fafc, 0.85);
        f.rodGfx.beginPath();
        f.rodGfx.moveTo(tipX, tipY);
        f.rodGfx.lineTo(lineMidX, lineMidY);
        f.rodGfx.lineTo(bx, by);
        f.rodGfx.strokePath();

        if (time >= f.nextRippleAt) {
          f.nextRippleAt = time + 2100 + Math.floor(Math.random() * 2400);
          this.spawnWaterSplashRing(bx, by, nibble !== 0 ? 15 : 10);
        }
      }

      // Periodically reel in, stroll 1 tile along the shoreline to a new water-adjacent spot, and cast again!
      if (
        !f.isShifting &&
        !f.entry.isMoving &&
        !this.bridgeState.paused &&
        time >= f.nextShiftAt
      ) {
        f.nextShiftAt = time + 16_000 + Math.floor(Math.random() * 10_000);
        const dirs: Array<{ dir: 'up' | 'down' | 'left' | 'right'; dx: number; dy: number }> = [
          { dir: 'left', dx: -1, dy: 0 },
          { dir: 'right', dx: 1, dy: 0 },
          { dir: 'up', dx: 0, dy: -1 },
          { dir: 'down', dx: 0, dy: 1 },
        ];
        // Find adjacent walkable tiles within 2 tiles of home that still border water
        const spotOptions: Array<{
          stepDir: 'up' | 'down' | 'left' | 'right';
          nx: number;
          ny: number;
          waterDir: 'up' | 'down' | 'left' | 'right';
          wx: number;
          wy: number;
        }> = [];
        for (const d of dirs) {
          const nx = f.entry.tileX + d.dx;
          const ny = f.entry.tileY + d.dy;
          if (Math.max(Math.abs(nx - f.entry.homeX), Math.abs(ny - f.entry.homeY)) > 2) continue;
          if (!this.canNpcStepTo(nx, ny, f.entry.npc.id)) continue;
          const adjWater = dirs.find((wd) => isWater(nx + wd.dx, ny + wd.dy));
          if (adjWater) {
            spotOptions.push({
              stepDir: d.dir,
              nx,
              ny,
              waterDir: adjWater.dir,
              wx: nx + adjWater.dx,
              wy: ny + adjWater.dy,
            });
          }
        }
        if (spotOptions.length > 0) {
          const pick = spotOptions[Math.floor(Math.random() * spotOptions.length)];
          f.isShifting = true;
          this.setNpcFacing(f.entry, pick.stepDir);
          this.moveNpcOneTile(f.entry, pick.nx, pick.ny, pick.stepDir, 300);
          this.time.delayedCall(340, () => {
            f.waterDir = pick.waterDir;
            f.waterX = pick.wx;
            f.waterY = pick.wy;
            if (f.entry.sprite.active) {
              this.setNpcFacing(f.entry, pick.waterDir);
            }
            f.isShifting = false;
            this.spawnWaterSplashRing(
              pick.wx * TILE_SIZE + TILE_SIZE / 2,
              pick.wy * TILE_SIZE + TILE_SIZE / 2,
              13,
            );
          });
        }
      }
    }

    // 6. Dusk/Night Outdoor Villager Torches: realistic 3-layer dancing fire, rising embers & live moving firelight!
    if (this.npcTorches.length > 0) {
      const { night } = this.getTimeOfDayBlend();
      const torchStrength = Math.max(0, Math.min(1, (night - 0.18) / 0.42));
      for (const t of this.npcTorches) {
        if (!t.entry.sprite.active || !t.gfx.active || !t.halo.active) continue;
        t.gfx.clear();
        if (torchStrength <= 0.02) {
          t.gfx.setVisible(false);
          t.halo.setVisible(false);
          continue;
        }
        t.gfx.setVisible(true);
        t.halo.setVisible(true);

        const f = t.entry.facing;
        // Anchor directly onto the villager's actual hand/arm so they visibly HOLD the torch instead of it floating beside them!
        const handOffX = f === 'left' ? -5 : f === 'right' ? 5 : f === 'up' ? 6 : 6;
        const handOffY = f === 'up' ? -13 : -11;
        const hx = t.entry.sprite.x + handOffX;
        const hy = t.entry.sprite.y + handOffY;
        const leanX = f === 'left' ? -5 : 5;
        const tipX = hx + leanX;
        const tipY = hy - 14;

        // Place torch behind sprite if facing up, in front otherwise
        const depthBase = 100 + Math.round(t.entry.sprite.y / TILE_SIZE) * 10;
        t.gfx.setDepth(f === 'up' ? depthBase + 2 : depthBase + 7);

        // Dark carved timber torch handle extending down slightly past the gripping fist
        t.gfx.lineStyle(2.8, 0x5c3415, 0.98);
        t.gfx.beginPath();
        t.gfx.moveTo(hx - leanX * 0.18, hy + 4);
        t.gfx.lineTo(tipX, tipY);
        t.gfx.strokePath();

        // Visible gripping hand wrapping around the torch handle!
        if (f !== 'up') {
          t.gfx.fillStyle(0x472816, 0.95);
          t.gfx.fillCircle(hx, hy, 2.8);
          t.gfx.fillStyle(0xf1c29b, 1);
          t.gfx.fillCircle(hx, hy, 2.0);
        }

        // Iron torch collar
        t.gfx.fillStyle(0x334155, 1);
        t.gfx.fillRect(tipX - 2.6, tipY - 1, 5.2, 3.2);

        // Organic multi-frequency fire flicker & swaying flame tongues
        const w1 = Math.sin(time * 0.014 + t.phase);
        const w2 = Math.cos(time * 0.023 + t.phase * 1.7);
        const w3 = Math.sin(time * 0.037 + t.phase * 0.6);
        const sway = w1 * 2.1 + w2 * 1.1;
        const flameH = (11.5 + w2 * 2.4 + w3 * 1.2) * (0.75 + 0.25 * torchStrength);
        const flameW = 4.6 + w1 * 0.7;

        // Outer deep crimson-orange flame tongue
        t.gfx.fillStyle(0xea580c, 0.92 * torchStrength);
        t.gfx.beginPath();
        t.gfx.moveTo(tipX - flameW, tipY - 1);
        t.gfx.lineTo(tipX - flameW * 0.55 + sway * 0.4, tipY - flameH * 0.58);
        t.gfx.lineTo(tipX + sway, tipY - flameH);
        t.gfx.lineTo(tipX + flameW * 0.55 + sway * 0.4, tipY - flameH * 0.52);
        t.gfx.lineTo(tipX + flameW, tipY - 1);
        t.gfx.closePath();
        t.gfx.fillPath();

        // Mid bright golden-amber inner flame
        t.gfx.fillStyle(0xfbbf24, 0.96 * torchStrength);
        t.gfx.beginPath();
        t.gfx.moveTo(tipX - flameW * 0.65, tipY - 1.5);
        t.gfx.lineTo(tipX + sway * 0.72, tipY - flameH * 0.74);
        t.gfx.lineTo(tipX + flameW * 0.65, tipY - 1.5);
        t.gfx.closePath();
        t.gfx.fillPath();

        // Incandescent white-yellow fire core
        t.gfx.fillStyle(0xfef9c3, 0.98 * torchStrength);
        t.gfx.fillEllipse(tipX + sway * 0.22, tipY - 3.6, 3.6, 4.4);

        // Soft moving radial firelight pool casting warm flickering glow as they walk
        const flicker = w1 * 0.03 + w3 * 0.02;
        t.halo.setPosition(tipX, tipY + 12);
        t.halo.setScale(0.50 + w2 * 0.03, 0.40 + w2 * 0.02);
        t.halo.setAlpha(Math.max(0, (0.30 + flicker) * torchStrength));

        // Tiny glowing ember sparks rising and fading into the night air!
        if (time >= t.nextSparkAt) {
          t.nextSparkAt = time + 260 + Math.floor(Math.random() * 440);
          const spark = this.add
            .circle(tipX + (Math.random() - 0.5) * 4, tipY - flameH * 0.7, 1.35, Math.random() > 0.4 ? 0xfde047 : 0xf97316, 0.95)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDepth(617);
          this.tweens.add({
            targets: spark,
            x: spark.x + (Math.random() - 0.5) * 14,
            y: spark.y - 16 - Math.random() * 14,
            alpha: 0,
            scale: 0.25,
            duration: 520 + Math.floor(Math.random() * 340),
            ease: 'Quad.easeOut',
            onComplete: () => spark.destroy(),
          });
        }
      }
    }

    const { night, sunset } = this.getTimeOfDayBlend();
    const darkWeight = Math.max(night, sunset * 0.35);

    // 6B. Standing Ground Torches (e.g. flanking Glimmerstone Cavern entrance — unlit wood by day, lit with warm flickering fire at dusk/night!)
    for (const st of this.standingTorches) {
      if (!st.gfx.active) continue;
      st.gfx.clear();
      const tx = st.x;
      const ty = st.y;
      const lit = !this.mapDef.isInterior && darkWeight > 0.14;

      // Ground contact shadow + rustic dark-oak stake planted firmly in the earth
      st.gfx.fillStyle(0x0f172a, 0.34);
      st.gfx.fillEllipse(tx, ty + 2, 12, 5);
      st.gfx.lineStyle(3.2, 0x5c3a21, 1);
      st.gfx.beginPath();
      st.gfx.moveTo(tx, ty + 1);
      st.gfx.lineTo(tx, ty - 18);
      st.gfx.strokePath();
      st.gfx.lineStyle(1.2, 0x855834, 0.8);
      st.gfx.beginPath();
      st.gfx.moveTo(tx - 0.8, ty);
      st.gfx.lineTo(tx - 0.8, ty - 17);
      st.gfx.strokePath();
      // Wrought-iron brazier basket / charred torch head
      st.gfx.fillStyle(0x27272a, 1);
      st.gfx.fillRoundedRect(tx - 3.6, ty - 22, 7.2, 5, 1.5);
      st.gfx.fillStyle(0x1f1917, 1);
      st.gfx.fillRect(tx - 2.6, ty - 24, 5.2, 2.6);

      if (lit) {
        const strength = Math.min(1, (darkWeight - 0.14) / 0.55);
        const flicker =
          1 + Math.sin(time * 0.015 + st.phase) * 0.14 + Math.cos(time * 0.029 + st.phase * 1.9) * 0.09;
        const sway = Math.sin(time * 0.011 + st.phase) * 1.2;
        const fx = tx;
        const fy = ty - 23;

        // 3-layer realistic flickering torch flame
        st.gfx.fillStyle(0xea580c, 0.88 * strength);
        st.gfx.fillTriangle(fx - 4.2, fy + 1, fx + 4.2, fy + 1, fx + sway, fy - 11.5 * flicker);
        st.gfx.fillStyle(0xf97316, 0.94 * strength);
        st.gfx.fillTriangle(fx - 3.0, fy + 0.5, fx + 3.0, fy + 0.5, fx + sway * 0.7, fy - 8.5 * flicker);
        st.gfx.fillStyle(0xfef08a, 0.96 * strength);
        st.gfx.fillEllipse(fx + sway * 0.25, fy - 2.4, 3.2, 4.4 * flicker);

        st.halo.setVisible(true);
        st.halo.setPosition(fx, fy - 2);
        st.halo.setAlpha(0.32 * strength * (0.9 + flicker * 0.1));
        st.halo.setScale(0.95 + (flicker - 1) * 0.2);

        if (time >= st.nextSparkAt) {
          st.nextSparkAt = time + 380 + Math.floor(Math.random() * 520);
          const spark = this.add
            .circle(fx + (Math.random() - 0.5) * 4, fy - 6, 1.2, 0xfdba74, 0.9)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDepth(st.gfx.depth + 1);
          this.tweens.add({
            targets: spark,
            x: spark.x + (Math.random() - 0.5) * 10,
            y: spark.y - 16 - Math.random() * 10,
            alpha: 0,
            duration: 620 + Math.floor(Math.random() * 340),
            ease: 'Quad.easeOut',
            onComplete: () => spark.destroy(),
          });
        }
      } else {
        st.halo.setVisible(false);
      }
    }

    // 7. Fire-Type Follower Wildkin Tail-Diamond Night Glow (very dim, silky-smooth radial ember warmth!)
    const leadId = this.bridgeState.leadSpeciesId;
    const leadSp = leadId ? SPECIES[leadId] : undefined;
    const isFireFollower = Boolean(leadSp && leadSp.elements.includes('Fire'));

    if (isFireFollower && this.followerSprite?.active && darkWeight > 0.14) {
      if (!this.followerTailGlow || !this.followerTailGlow.active) {
        this.ensureSoftLightTexture();
        this.followerTailGlow = this.track(
          this.add
            .image(0, 0, 'fx_soft_light')
            .setTint(0xff7a1a)
            .setDisplaySize(22, 22)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDepth(615),
        );
      }
      this.followerTailGlow.setVisible(true);

      // Anchor subtly right over Blazeling's tail-diamond flame based on facing direction
      const dir = this.followerDir;
      const offX = dir === 'right' ? -12.5 : dir === 'left' ? 12.5 : dir === 'down' ? 9.5 : 0;
      const offY = dir === 'up' ? -9 : dir === 'down' ? -15 : -14;
      const gx = this.followerSprite.x + offX;
      const gy = this.followerSprite.y + offY;

      const pulse = 1 + Math.sin(time * 0.009) * 0.08 + Math.cos(time * 0.017) * 0.05;
      const strength = Math.min(1, (darkWeight - 0.14) / 0.55);
      const sz = 21 * pulse;

      this.followerTailGlow.setPosition(gx, gy);
      this.followerTailGlow.setDisplaySize(sz, sz);
      // Very dimly lit warm ember glow — zero harsh rings or blinding center!
      this.followerTailGlow.setAlpha((0.08 + 0.16 * strength) * pulse);
    } else if (this.followerTailGlow && this.followerTailGlow.active) {
      this.followerTailGlow.setVisible(false);
    }

    // 8. Aether-Touched Follower Starlight Motes (delicate orbiting pearl-gold & violet sparkles!)
    if (this.bridgeState.leadIsRadiant && this.followerSprite?.active) {
      if (!this.followerAetherAura || !this.followerAetherAura.active) {
        this.followerAetherAura = this.track(
          this.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setDepth(614),
        );
      }
      this.followerAetherAura.clear();
      this.followerAetherAura.setVisible(true);
      const fx = this.followerSprite.x;
      const fy = this.followerSprite.y - 16;

      // Soft pearlescent starlight aura
      this.followerAetherAura.fillStyle(0xd8b4fe, 0.14);
      this.followerAetherAura.fillCircle(fx, fy, 18);

      // 4 gently orbiting starlight motes
      const moteColors = [0xfef08a, 0xe9d5ff, 0xbae6fd, 0xffffff];
      for (let i = 0; i < 4; i++) {
        const ang = time * 0.0022 + (i * Math.PI) / 2;
        const mx = fx + Math.cos(ang) * 16;
        const my = fy + Math.sin(ang) * 9 - 2;
        const twinkle = 0.55 + 0.45 * Math.sin(time * 0.009 + i * 1.9);
        this.followerAetherAura.fillStyle(moteColors[i], 0.85 * twinkle);
        this.followerAetherAura.fillCircle(mx, my, 1.55 * twinkle + 0.5);
      }
    } else if (this.followerAetherAura && this.followerAetherAura.active) {
      this.followerAetherAura.clear();
      this.followerAetherAura.setVisible(false);
    }
  }

  /**
   * Computes smooth Day / Golden Sunset / Bright Moonlit Night weights.
   * Default Auto Cycle = 70 minutes (55m Daylight -> 3.5m Golden Sunset -> 10m Bright Moonlit Night -> 1.5m Dawn).
   */
  private getTimeOfDayBlend(): { sunset: number; night: number } {
    const mode = this.bridgeState.timeOfDayOverride ?? 'auto';
    if (mode === 'day') return { sunset: 0, night: 0 };
    if (mode === 'sunset') return { sunset: 0, night: 0.78 };
    if (mode === 'night') return { sunset: 0, night: 1 };

    const CYCLE_MS = 70 * 60_000; // 70 minutes total
    const tMin = (Date.now() % CYCLE_MS) / 60_000;
    if (tMin < 55) return { sunset: 0, night: 0 };
    if (tMin < 58.5) {
      // 3.5m Natural Twilight Dusk darkening (no orange wash)
      const p = (tMin - 55) / 3.5;
      return { sunset: 0, night: p };
    }
    if (tMin < 68.5) {
      // 10m Deep Moonlit Night
      return { sunset: 0, night: 1 };
    }
    // 1.5m Soft Dawn back to Daylight
    const p = (tMin - 68.5) / 1.5;
    return { sunset: 0, night: 1 - p };
  }

  private updateProximityHints() {
    if (!this.mapDef) return;
    const px = this.playerTileX;
    const py = this.playerTileY;

    let key = '';
    let hintText = '';
    let worldX = 0;
    let worldY = 0;
    let accent = '#fef3c7';

    // 1. Check if standing right in front of any enterable building doorway -> show its Nameplate!
    if (!this.mapDef.isInterior) {
      const doorWarp = this.mapDef.warps.find((w) => {
        const target = MAPS[w.targetMap];
        if (!target?.isInterior) return false;
        const dx = Math.abs(w.x - px);
        const dy = py - w.y;
        return dx <= 1 && dy >= 1 && dy <= 2;
      });
      if (doorWarp) {
        const targetMap = MAPS[doorWarp.targetMap];
        key = `door:${doorWarp.targetMap}`;
        hintText = `✦ ${targetMap.name}`;
        // Center nameplate cleanly over 2-tile doorways!
        const sameDoorWarps = this.mapDef.warps.filter((w) => w.targetMap === doorWarp.targetMap);
        const avgX = sameDoorWarps.reduce((s, w) => s + w.x, 0) / sameDoorWarps.length;
        worldX = avgX * TILE_SIZE + TILE_SIZE / 2;
        worldY = (doorWarp.y - 0.6) * TILE_SIZE;
        accent = '#fde68a';
      }
    }

    // 2. Otherwise check 1-tile adjacent interactive objects (Notice Board, Wishing Well, Lore Desks, Ore Veins)
    if (!hintText) {
      const adjSign = this.mapDef.signs.find(
        (s) => Math.abs(s.x - px) + Math.abs(s.y - py) === 1,
      );
      if (adjSign) {
        key = `sign:${adjSign.x},${adjSign.y}`;
        hintText = '✦ Inspect [E]';
        worldX = adjSign.x * TILE_SIZE + TILE_SIZE / 2;
        worldY = adjSign.y * TILE_SIZE - 10;
        accent = '#bae6fd';
      } else {
        const adjOre = this.mapDef.oreNodes?.find(
          (v) => Math.abs(v.x - px) + Math.abs(v.y - py) === 1,
        );
        if (adjOre) {
          const depleted = Date.now() < (this.oreDepletedUntil.get(adjOre.id) ?? 0);
          key = `ore:${adjOre.id}:${depleted ? 'd' : 'r'}`;
          hintText = depleted ? '⏳ Replenishing…' : '⛏ Mine Ore [E]';
          worldX = adjOre.x * TILE_SIZE + TILE_SIZE / 2;
          worldY = adjOre.y * TILE_SIZE - 12;
          accent = depleted ? '#cbd5e1' : '#fcd34d';
        }
      }
    }

    // Only update when the active target actually changes -> zero flashing or jitter!
    if (key === this.lastProximityKey) return;
    this.lastProximityKey = key;

    if (!hintText) {
      if (this.proximityPill) {
        this.tweens.killTweensOf(this.proximityPill);
        this.proximityPill.setVisible(false);
      }
      return;
    }

    if (!this.proximityPill || !this.proximityPill.active) {
      this.proximityPill = this.track(
        this.add
          .text(worldX, worldY, hintText, {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '10px',
            fontStyle: 'bold',
            color: accent,
            backgroundColor: 'rgba(12, 18, 30, 0.88)',
            padding: { x: 8, y: 3 },
            resolution: CRISP_TEXT_RES,
          })
          .setOrigin(0.5, 1)
          .setDepth(660)
          .setAlpha(0),
      );
    } else {
      this.tweens.killTweensOf(this.proximityPill);
      this.proximityPill
        .setText(hintText)
        .setColor(accent)
        .setPosition(worldX, worldY)
        .setAlpha(0)
        .setVisible(true);
    }
    this.tweens.add({
      targets: this.proximityPill,
      alpha: 1,
      duration: 160,
      ease: 'Sine.easeOut',
    });
  }

  private placeSolidLandmarkProp(
    texKey: string,
    tx: number,
    ty: number,
    scale = 0.8,
    blockOffsets: Array<[number, number]> = [[0, 0]],
    tint?: number,
    flipX = false,
  ) {
    if (!this.textures.exists(texKey)) return;
    const img = this.add
      .image(tx * TILE_SIZE, ty * TILE_SIZE, texKey)
      .setOrigin(0.5, 0.9)
      .setScale(scale)
      .setFlipX(flipX)
      .setDepth(100 + Math.floor(ty - 0.15) * 10 + 1);
    if (tint !== undefined) img.setTint(tint);
    this.track(img);

    const baseX = Math.floor(tx);
    const baseY = Math.floor(ty - 0.25);
    for (const [dx, dy] of blockOffsets) {
      const bx = baseX + dx;
      const by = baseY + dy;
      const isWarp = this.mapDef.warps.some((w) => w.x === bx && w.y === by);
      const isNpc = this.mapDef.npcs.some((n) => n.x === bx && n.y === by);
      const tile = this.mapDef.grid[by]?.[bx];
      if (!isWarp && !isNpc && tile !== TILES.DOOR && tile !== TILES.WAYSTONE) {
        this.blockedPropTiles.add(`${bx},${by}`);
      }
    }
  }

  private addAnimatedFountainWater(x: number, y: number, scale: number, depth: number) {
    const gfx = this.track(this.add.graphics().setDepth(depth));
    this.animatedFountains.push({ x, y, scale, gfx });
  }

  private updateAnimatedFountains(time: number) {
    if (this.animatedFountains.length === 0) return;
    const t = time * 0.001;

    for (const f of this.animatedFountains) {
      if (!f.gfx.active) continue;
      const g = f.gfx;
      g.clear();
      const s = f.scale / 0.62; // normalized to 0.62 default courtyard scale

      // 1. Shimmering upper bowl water surface ripples
      const bowlY = f.y - 74 * s;
      const upperWave = (t * 0.9) % 1;
      g.lineStyle(1.1, 0xe0f2fe, (1 - upperWave) * 0.55);
      g.strokeEllipse(f.x, bowlY, (12 + upperWave * 22) * s, (4 + upperWave * 7) * s);
      const upperWave2 = (t * 0.9 + 0.5) % 1;
      g.lineStyle(1.0, 0xbae6fd, (1 - upperWave2) * 0.45);
      g.strokeEllipse(f.x, bowlY, (12 + upperWave2 * 22) * s, (4 + upperWave2 * 7) * s);

      // 2. Gentle crown droplets glistening off the upper finial & rim
      for (let i = 0; i < 4; i++) {
        const phase = (t * 1.45 + i * 0.25) % 1;
        const dir = i % 2 === 0 ? -1 : 1;
        const spread = (i < 2 ? 7 : 13) * s;
        const dx = dir * spread * phase;
        const dy = -12 * s * Math.sin(phase * Math.PI) + 10 * s * phase * phase;
        const alpha = Math.sin(phase * Math.PI) * 0.78;
        g.fillStyle(0xe0f2fe, alpha);
        g.fillCircle(f.x + dx, f.y - 84 * s + dy, 1.45 * s);
      }

      // 3. Four continuous cascading waterfall streams + falling white foam streaks + splash rings!
      const streams: Array<{ sx: number; sy: number; ex: number; ey: number; phaseOff: number }> = [
        { sx: f.x - 27 * s, sy: f.y - 68 * s, ex: f.x - 31 * s, ey: f.y - 31 * s, phaseOff: 0.0 },
        { sx: f.x - 13 * s, sy: f.y - 61 * s, ex: f.x - 15 * s, ey: f.y - 21 * s, phaseOff: 0.27 },
        { sx: f.x + 13 * s, sy: f.y - 61 * s, ex: f.x + 15 * s, ey: f.y - 21 * s, phaseOff: 0.53 },
        { sx: f.x + 27 * s, sy: f.y - 68 * s, ex: f.x + 31 * s, ey: f.y - 31 * s, phaseOff: 0.79 },
      ];

      for (const st of streams) {
        // Subtle shimmering continuous translucent water sheen along the stream
        const sheen = 0.22 + 0.12 * Math.sin(t * 7.5 + st.phaseOff * 6.28);
        g.lineStyle(2.6 * s, 0xbae6fd, sheen);
        g.beginPath();
        g.moveTo(st.sx, st.sy);
        g.lineTo(st.ex, st.ey);
        g.strokePath();

        // 3 scrolling falling water streaks per stream (gives unmistakable downward motion!)
        for (let k = 0; k < 3; k++) {
          const p = (t * 1.9 + st.phaseOff + k / 3) % 1;
          const pEnd = Math.min(1, p + 0.24);
          const x1 = st.sx + (st.ex - st.sx) * p;
          const y1 = st.sy + (st.ey - st.sy) * p;
          const x2 = st.sx + (st.ex - st.sx) * pEnd;
          const y2 = st.sy + (st.ey - st.sy) * pEnd;
          const a = Math.sin(p * Math.PI) * 0.82;
          g.lineStyle(1.7 * s, 0xffffff, a);
          g.beginPath();
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          g.strokePath();
        }

        // Expanding concentric splash ripple rings where each stream hits the lower basin
        for (let r = 0; r < 2; r++) {
          const rp = (t * 1.15 + st.phaseOff + r * 0.5) % 1;
          const ra = (1 - rp) * 0.65;
          g.lineStyle(1.25 * s, 0xe0f2fe, ra);
          g.strokeEllipse(st.ex, st.ey, (6 + rp * 18) * s, (2.6 + rp * 7.5) * s);
        }

        // Tiny bouncing splash foam droplets at the impact point
        for (let d = 0; d < 2; d++) {
          const dp = (t * 2.3 + st.phaseOff + d * 0.48) % 1;
          const dir = d === 0 ? -1 : 1;
          const bx = st.ex + dir * (2 + dp * 6.5) * s;
          const by = st.ey - Math.sin(dp * Math.PI) * 6.5 * s;
          g.fillStyle(0xffffff, Math.sin(dp * Math.PI) * 0.85);
          g.fillCircle(bx, by, 1.35 * s);
        }
      }

      // 4. Gentle sunlit caustic glints dancing across the lower octagonal basin
      const glints: Array<[number, number, number]> = [
        [-22, -26, 0.2],
        [0, -17, 1.4],
        [24, -25, 2.7],
        [-8, -32, 4.0],
        [10, -31, 5.1],
      ];
      for (const [gx, gy, ph] of glints) {
        const ga = Math.max(0, Math.sin(t * 3.1 + ph)) * 0.55;
        if (ga > 0.05) {
          g.fillStyle(0xe0f2fe, ga);
          g.fillEllipse(f.x + gx * s, f.y + gy * s, 5.5 * s, 2.0 * s);
        }
      }
    }
  }

  private addStandingGroundTorch(tileX: number, tileY: number, phase = 0) {
    this.ensureSoftLightTexture();
    const x = tileX * TILE_SIZE;
    const y = tileY * TILE_SIZE;
    const gfx = this.track(
      this.add.graphics().setDepth(100 + Math.floor(tileY) * 10 + 4),
    );
    const halo = this.track(
      this.add
        .image(x, y - 24, 'fx_soft_light')
        .setDisplaySize(108, 92)
        .setTint(0xff8c2b)
        .setAlpha(0)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(614)
        .setVisible(false),
    );
    this.standingTorches.push({
      x,
      y,
      gfx,
      halo,
      phase,
      nextSparkAt: this.time.now + 400 + Math.floor(phase * 300),
    });
  }

  private addCavernCrystalGlow(x: number, y: number, radius: number, phase: number, tintColor: number) {
    this.ensureSoftLightTexture();
    const glow = this.track(
      this.add
        .image(x, y, 'fx_soft_light')
        .setDisplaySize(radius * 2, radius * 2)
        .setTint(tintColor)
        .setAlpha(0.32)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(614),
    );
    this.tweens.add({
      targets: glow,
      alpha: { from: 0.22, to: 0.44 },
      duration: 2100 + Math.floor((phase * 430) % 900),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private loadHarvestCooldowns() {
    try {
      const tRaw = window.localStorage.getItem('wildbound_tree_cd_v1');
      if (tRaw) {
        const parsed = JSON.parse(tRaw) as Record<string, number>;
        const now = Date.now();
        for (const [k, v] of Object.entries(parsed)) {
          if (v > now) this.treeCooldownUntil.set(k, v);
        }
      }
      const mRaw = window.localStorage.getItem('wildbound_mush_cd_v1');
      if (mRaw) {
        const parsed = JSON.parse(mRaw) as Record<string, number>;
        const now = Date.now();
        for (const [k, v] of Object.entries(parsed)) {
          if (v > now) this.mushroomCooldownUntil.set(k, v);
        }
      }
    } catch {
      // ignore
    }
  }

  private saveHarvestCooldowns() {
    try {
      const now = Date.now();
      const tObj: Record<string, number> = {};
      this.treeCooldownUntil.forEach((v, k) => {
        if (v > now) tObj[k] = v;
      });
      window.localStorage.setItem('wildbound_tree_cd_v1', JSON.stringify(tObj));
      const mObj: Record<string, number> = {};
      this.mushroomCooldownUntil.forEach((v, k) => {
        if (v > now) mObj[k] = v;
      });
      window.localStorage.setItem('wildbound_mush_cd_v1', JSON.stringify(mObj));
    } catch {
      // ignore
    }
  }

  private placeSolidBench(
    bx: number,
    by: number,
    scale = 0.76,
    facing: 'south' | 'north' | 'east' | 'west' = 'south',
  ) {
    const worldX = bx * TILE_SIZE;
    const worldY = by * TILE_SIZE;
    const tileX = Math.floor(bx);
    const tileY = Math.floor(by - 0.3);
    const texKey =
      facing === 'north' && this.textures.exists('prop_bench_north')
        ? 'prop_bench_north'
        : (facing === 'east' || facing === 'west') && this.textures.exists('prop_bench_east')
          ? 'prop_bench_east'
          : 'prop_bench';
    const img = this.track(
      this.add
        .image(worldX, worldY, texKey)
        .setOrigin(0.5, 0.85)
        .setScale(scale)
        .setFlipX(facing === 'west')
        .setDepth(100 + tileY * 10 + 1),
    );
    this.blockedPropTiles.add(`${tileX},${tileY}`);
    this.sittableBenches.push({ tileX, tileY, worldX, worldY, facing, img });
  }

  private sitOnBench(bench: {
    tileX: number;
    tileY: number;
    worldX: number;
    worldY: number;
    facing: 'south' | 'north' | 'east' | 'west';
    img: Phaser.GameObjects.Image;
  }) {
    if (!this.playerSprite || !this.playerSprite.active || this.isSittingOnBench) return;
    this.clearWalkPath();
    this.isSittingOnBench = true;
    // Always return/exit cleanly to the FRONT of the bench (matching its facing direction)!
    const frontTileX =
      bench.facing === 'east'
        ? bench.tileX + 1
        : bench.facing === 'west'
          ? bench.tileX - 1
          : bench.tileX;
    const frontTileY =
      bench.facing === 'north'
        ? bench.tileY - 1
        : bench.facing === 'south'
          ? bench.tileY + 1
          : bench.tileY;
    this.playerTileX = frontTileX;
    this.playerTileY = frontTileY;
    this.benchReturnPos = {
      x: frontTileX * TILE_SIZE + TILE_SIZE / 2,
      y: frontTileY * TILE_SIZE + TILE_SIZE - 4,
    };
    const sitFacing: 'up' | 'down' | 'left' | 'right' =
      bench.facing === 'north'
        ? 'up'
        : bench.facing === 'east'
          ? 'right'
          : bench.facing === 'west'
            ? 'left'
            : 'down';
    this.facing = sitFacing;
    this.stopPlayerAnim();
    sfx.blip();

    // Seat the player cleanly onto the bench plank using our dedicated SEATED poses
    // (visually verified side-by-side with the follower Wildkin on all 4 orientations!)
    const seatY =
      bench.facing === 'north'
        ? bench.worldY - 2
        : bench.facing === 'east' || bench.facing === 'west'
          ? bench.worldY - 22
          : bench.worldY + 8;
    const playerSeatX =
      bench.facing === 'east'
        ? bench.worldX + 6
        : bench.facing === 'west'
          ? bench.worldX - 6
          : bench.facing === 'north'
            ? bench.worldX - 13
            : bench.worldX - 11;
    // For a north-facing bench, the wooden backrest sits in front of the player's back!
    const benchDepth = bench.facing === 'north' ? bench.img.depth - 0.5 : bench.img.depth + 3;

    this.playerSprite.setDepth(benchDepth);
    this.playerSprite.setCrop();
    if (bench.facing === 'south' && this.textures.exists('player_sit_down')) {
      this.playerSprite.setTexture('player_sit_down').setFlipX(false).setDisplaySize(26, 50);
    } else if ((bench.facing === 'east' || bench.facing === 'west') && this.textures.exists('player_sit_right')) {
      this.playerSprite
        .setTexture('player_sit_right')
        .setFlipX(bench.facing === 'west')
        .setDisplaySize(30, 50);
    } else {
      this.playerSprite.setFlipX(false).setDisplaySize(38, 56);
    }
    this.tweens.add({
      targets: this.playerSprite,
      x: playerSeatX,
      y: seatY,
      duration: 210,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (!this.isSittingOnBench || !this.playerSprite?.active) return;
        const pBob = this.tweens.add({
          targets: this.playerSprite,
          y: seatY - 1,
          duration: 1100,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
        this.benchBobTweens.push(pBob);
      },
    });
    if (this.playerLabel?.active) {
      this.tweens.add({
        targets: this.playerLabel,
        x: playerSeatX,
        y: seatY - 48,
        duration: 210,
        ease: 'Quad.easeOut',
      });
    }

    // If your Starter Wildkin is following you, launch it in a cute parabolic hop right onto the bench next to you!
    if (this.followerSprite && this.followerSprite.active && this.followerSprite.visible) {
      const fs = this.followerSprite;
      const petSeatX =
        bench.facing === 'east'
          ? bench.worldX + 3
          : bench.facing === 'west'
            ? bench.worldX - 3
            : bench.facing === 'north'
              ? bench.worldX + 14
              : bench.worldX + 12;
      const petSeatY =
        bench.facing === 'east' || bench.facing === 'west'
          ? bench.worldY - 18
          : bench.facing === 'north'
            ? bench.worldY - 8
            : bench.worldY - 3;
      const startX = fs.x;
      const startY = fs.y;
      this.followerShadow?.setVisible(false);
      this.updateFollowerFacing(sitFacing, false, true);
      fs.setDepth(bench.facing === 'north' ? bench.img.depth - 0.4 : benchDepth + 1);

      const hopObj = { t: 0 };
      this.tweens.add({
        targets: hopObj,
        t: 1,
        duration: 340,
        ease: 'Quad.easeOut',
        onUpdate: () => {
          if (!fs.active) return;
          const t = hopObj.t;
          const arc = Math.sin(t * Math.PI) * 26;
          fs.setPosition(startX + (petSeatX - startX) * t, startY + (petSeatY - startY) * t - arc);
        },
        onComplete: () => {
          if (!this.isSittingOnBench || !fs.active) return;
          fs.setPosition(petSeatX, petSeatY);
          // Switch starter Wildkin into its dedicated true SEATED pose on south/east/west benches!
          const leadId = this.bridgeState.leadSpeciesId;
          if (leadId) {
            const sitDownKey = `kin_${leadId}_sit_down`;
            const sitSideKey = `kin_${leadId}_sit_right`;
            if (bench.facing === 'south' && this.textures.exists(sitDownKey)) {
              fs.anims.stop();
              fs.setTexture(sitDownKey).setFlipX(false).setDisplaySize(24, 32);
            } else if ((bench.facing === 'east' || bench.facing === 'west') && this.textures.exists(sitSideKey)) {
              fs.anims.stop();
              fs.setTexture(sitSideKey).setFlipX(bench.facing === 'west').setDisplaySize(26, 27);
            }
          }
          // Tiny joyful heart sparkle above your seated Wildkin!
          const heart = this.add
            .text(petSeatX, petSeatY - 22, '♥', {
              fontFamily: 'system-ui, sans-serif',
              fontSize: '13px',
              color: '#f472b6',
              stroke: '#0f172a',
              strokeThickness: 3,
            })
            .setOrigin(0.5)
            .setDepth(benchDepth + 10);
          this.tweens.add({
            targets: heart,
            y: petSeatY - 40,
            alpha: 0,
            duration: 950,
            ease: 'Quad.easeOut',
            onComplete: () => heart.destroy(),
          });
          const fBob = this.tweens.add({
            targets: fs,
            y: petSeatY - 2,
            duration: 760,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
          this.benchBobTweens.push(fBob);
        },
      });
    }
  }

  /** OSRS-inspired in-world magical firework & golden aura celebration right around the player! */
  public playSkillLevelUpEffect(skillId: 'harvesting' | 'mining' | 'fishing', newLevel: number) {
    if (!this.playerSprite?.active) return;
    const px = this.playerSprite.x;
    const py = this.playerSprite.y - 20;
    const palette =
      skillId === 'harvesting'
        ? [0xfbbf24, 0xfb7185, 0x4ade80, 0xfef08a]
        : skillId === 'fishing'
          ? [0x38bdf8, 0xfbbf24, 0x67e8f9, 0xfef08a]
          : [0xf59e0b, 0xfde047, 0xf97316, 0xffffff];

    // Rising golden aura ring at the player's feet
    const ring = this.add
      .ellipse(px, this.playerSprite.y - 2, 22, 12, 0xfbbf24, 0.25)
      .setStrokeStyle(2.5, 0xfef08a, 0.95)
      .setDepth(640);
    this.tweens.add({
      targets: ring,
      scaleX: 2.6,
      scaleY: 2.6,
      y: py - 24,
      alpha: 0,
      duration: 720,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });

    // Two staggered firework bursts above the player (classic OSRS feel!)
    const launchBurst = (burstX: number, burstY: number, delay: number) => {
      this.time.delayedCall(delay, () => {
        for (let i = 0; i < 16; i++) {
          const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.2;
          const dist = 24 + Math.random() * 28;
          const col = palette[i % palette.length];
          const spark = this.add
            .star(burstX, burstY, 4, 1.8, 4.4, col, 1)
            .setDepth(650);
          this.tweens.add({
            targets: spark,
            x: burstX + Math.cos(ang) * dist,
            y: burstY + Math.sin(ang) * dist + 10,
            alpha: 0,
            scale: 0.25,
            angle: 180,
            duration: 620 + Math.random() * 220,
            ease: 'Quad.easeOut',
            onComplete: () => spark.destroy(),
          });
        }
      });
    };

    launchBurst(px, py - 26, 40);
    launchBurst(px - 16, py - 38, 220);
    launchBurst(px + 16, py - 34, 340);

    // Floating gilded "LEVEL UP!" overhead banner
    const label = this.add
      .text(px, py - 42, `★ LV.${newLevel} ★`, {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fef08a',
        stroke: '#78350f',
        strokeThickness: 4,
        resolution: CRISP_TEXT_RES,
      })
      .setOrigin(0.5)
      .setDepth(660);
    this.tweens.add({
      targets: label,
      y: py - 74,
      alpha: 0,
      duration: 1200,
      ease: 'Quad.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  private standUpFromBench() {
    if (!this.isSittingOnBench) return;
    this.isSittingOnBench = false;
    this.benchBobTweens.forEach((tw) => tw.stop());
    this.benchBobTweens = [];

    const rx = this.benchReturnPos?.x ?? this.playerTileX * TILE_SIZE + TILE_SIZE / 2;
    const ry = this.benchReturnPos?.y ?? this.playerTileY * TILE_SIZE + TILE_SIZE - 4;
    this.benchReturnPos = null;

    if (this.playerSprite?.active) {
      const hasCustom = this.textures.exists('player_custom');
      this.playerSprite.setTexture(hasCustom ? 'player_custom' : 'characters');
      this.playerSprite.setFlipX(false);
      this.playerSprite.setCrop();
      this.playerSprite.setDisplaySize(38, 56);
      this.playerSprite.setPosition(rx, ry);
      this.playerSprite.setDepth(100 + this.playerTileY * 10 + 5);
      this.stopPlayerAnim();
    }
    if (this.playerLabel?.active) {
      this.playerLabel.setPosition(rx, ry - 44);
    }
    if (this.followerSprite?.active && this.followerSprite.visible) {
      this.tweens.killTweensOf(this.followerSprite);
      const fx = this.prevTileX * TILE_SIZE + TILE_SIZE / 2;
      const fy = this.prevTileY * TILE_SIZE + TILE_SIZE - 2;
      const leadId = this.bridgeState.leadSpeciesId;
      if (leadId && this.textures.exists(`kin_${leadId}_walk`)) {
        this.followerSprite
          .setTexture(`kin_${leadId}_walk`, this.getFollowerIdleFrame(this.followerDir))
          .setFlipX(false)
          .setDisplaySize(38, 38);
      }
      this.followerSprite.setPosition(fx, fy).setDepth(100 + this.prevTileY * 10 + 4);
      this.followerShadow?.setPosition(fx, fy - 2).setVisible(true);
    }
  }

  private placeWildMushroomSpot(spotId: string, mx: number, my: number, rarity: 'common' | 'rare') {
    const tileX = Math.floor(mx);
    const tileY = Math.floor(my - 0.1);
    const wx = mx * TILE_SIZE;
    const wy = my * TILE_SIZE;
    const ready = Date.now() >= (this.mushroomCooldownUntil.get(spotId) ?? 0);
    const glow = this.track(
      this.add
        .circle(wx, wy - 6, rarity === 'rare' ? 14 : 11, rarity === 'rare' ? 0xc084fc : 0xfbbf24, ready ? 0.24 : 0)
        .setDepth(100 + tileY * 10),
    );
    const img = this.track(
      this.add
        .image(wx, wy, 'prop_mushroom_cluster')
        .setOrigin(0.5, 0.88)
        .setDisplaySize(rarity === 'rare' ? 30 : 26, rarity === 'rare' ? 35 : 30)
        .setAlpha(ready ? 1 : 0.22)
        .setDepth(100 + tileY * 10 + 1),
    );
    if (rarity === 'rare') img.setTint(0xf3e8ff);
    if (ready) {
      this.tweens.add({
        targets: glow,
        alpha: { from: 0.12, to: 0.34 },
        scale: { from: 0.85, to: 1.15 },
        duration: 1400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
    this.mushroomSpots.push({ id: spotId, rarity, tileX, tileY, worldX: wx, worldY: wy, img, glow });
  }

  private forageMushroomSpot(spot: {
    id: string;
    rarity: 'common' | 'rare';
    tileX: number;
    tileY: number;
    img: Phaser.GameObjects.Image;
    glow: Phaser.GameObjects.Arc;
  }) {
    if (!this.bridgeState.hasHarvestingSkill) {
      gameBus.emit('interact:mushroom_spot', {
        mapId: this.mapDef.id,
        spotId: spot.id,
        rarity: spot.rarity,
        onCooldown: false,
      });
      return;
    }
    const now = Date.now();
    const until = this.mushroomCooldownUntil.get(spot.id) ?? 0;
    if (now < until) {
      const waitSec = Math.max(1, Math.ceil((until - now) / 1000));
      gameBus.emit('interact:mushroom_spot', {
        mapId: this.mapDef.id,
        spotId: spot.id,
        rarity: spot.rarity,
        onCooldown: true,
        waitSec,
      });
      return;
    }
    // Set persistent respawn timer (10 min common, 25 min rare!)
    const cdMs = (spot.rarity === 'rare' ? 1500 : 600) * 1000;
    this.mushroomCooldownUntil.set(spot.id, now + cdMs);
    this.saveHarvestCooldowns();
    spot.img.setAlpha(0.22);
    spot.glow.setAlpha(0);
    gameBus.emit('interact:mushroom_spot', {
      mapId: this.mapDef.id,
      spotId: spot.id,
      rarity: spot.rarity,
      onCooldown: false,
    });
  }

  private placeSolidBlossomTree(bx: number, by: number, scale = 0.8, tint?: number) {
    this.placeSolidFruitTree(bx, by, scale, 'peach', tint);
  }

  private placeSolidFruitTree(
    bx: number,
    by: number,
    scale = 0.8,
    kind: FruitTreeKind = 'peach',
    tint?: number,
  ) {
    const spec = FRUIT_TREE_SPECS[kind];
    const texKey = this.textures.exists(spec.spriteKey) ? spec.spriteKey : 'prop_blossom';
    const img = this.add
      .image(bx * TILE_SIZE, by * TILE_SIZE, texKey)
      .setOrigin(0.5, 0.9)
      .setDepth(100 + Math.floor(by - 0.15) * 10 + 1);
    if (texKey === 'prop_blossom') {
      // Scale pink Blossom Peach trees up to match the full lush 2.5D stature of the other mature fruit trees!
      img.setScale(scale * 1.38);
    } else {
      img.setScale(scale * 0.68);
    }
    if (tint !== undefined) img.setTint(tint);
    this.track(img);

    // Block the tree trunk tile so the player and follower can never walk through fruit trees
    const trunkX = Math.floor(bx);
    const trunkY = Math.floor(by - 0.25);
    const isWarp = this.mapDef.warps.some((w) => w.x === trunkX && w.y === trunkY);
    const isNpc = this.mapDef.npcs.some((n) => n.x === trunkX && n.y === trunkY);
    const tile = this.mapDef.grid[trunkY]?.[trunkX];
    if (!isWarp && !isNpc && tile !== TILES.DOOR) {
      this.blockedPropTiles.add(`${trunkX},${trunkY}`);
    }
    const treeId = `${this.mapDef.id}_tree_${trunkX}_${trunkY}`;
    const treeEntry = {
      id: treeId,
      kind,
      tileX: trunkX,
      tileY: trunkY,
      baseX: bx * TILE_SIZE,
      baseY: by * TILE_SIZE - 4,
      img,
    };
    this.harvestableTrees.push(treeEntry);
  }

  private shakeAndHarvestTree(tree: {
    id: string;
    kind: FruitTreeKind;
    tileX: number;
    tileY: number;
    img: Phaser.GameObjects.Image;
  }) {
    const spec = FRUIT_TREE_SPECS[tree.kind];
    if (!this.bridgeState.hasHarvestingSkill || (this.bridgeState.harvestingLevel ?? 1) < spec.minLevel) {
      gameBus.emit('interact:fruit_tree', {
        mapId: this.mapDef.id,
        treeId: tree.id,
        treeKind: tree.kind,
        onCooldown: false,
      });
      return;
    }
    const now = Date.now();
    const until = this.treeCooldownUntil.get(tree.id) ?? 0;
    if (now < until) {
      const waitSec = Math.max(1, Math.ceil((until - now) / 1000));
      gameBus.emit('interact:fruit_tree', {
        mapId: this.mapDef.id,
        treeId: tree.id,
        treeKind: tree.kind,
        onCooldown: true,
        waitSec,
      });
      return;
    }
    this.treeCooldownUntil.set(tree.id, now + spec.cooldownSec * 1000);
    this.saveHarvestCooldowns();
    sfx.blip();
    const baseX = tree.img.x;
    this.tweens.add({
      targets: tree.img,
      x: { from: baseX - 3, to: baseX + 3 },
      duration: 60,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        if (tree.img.active) tree.img.x = baseX;
      },
    });
    // Burst of fruit-tree petals & green leaves raining down from the canopy!
    for (let i = 0; i < 10; i++) {
      const px = tree.img.x + (Math.random() - 0.5) * 34;
      const py = tree.img.y - 30 - Math.random() * 18;
      const petal = this.add
        .ellipse(px, py, 5, 3, i % 3 === 0 ? 0x4ade80 : spec.petalColor, 0.95)
        .setAngle(Math.random() * 180)
        .setDepth(tree.img.depth + 2);
      this.tweens.add({
        targets: petal,
        x: px + (Math.random() - 0.5) * 28,
        y: tree.img.y - 2 + Math.random() * 8,
        alpha: 0,
        angle: petal.angle + 120,
        duration: 620 + Math.random() * 280,
        ease: 'Quad.easeIn',
        onComplete: () => petal.destroy(),
      });
    }
    gameBus.emit('interact:fruit_tree', {
      mapId: this.mapDef.id,
      treeId: tree.id,
      treeKind: tree.kind,
      onCooldown: false,
    });
  }

  private placeSolidFallenLog(fx: number, fy: number, flip: boolean, scale = 0.58) {
    this.track(
      this.add
        .image(fx * TILE_SIZE, fy * TILE_SIZE, 'prop_fallen_log')
        .setOrigin(0.5, 0.72)
        .setScale(scale)
        .setFlipX(flip)
        .setDepth(100 + Math.floor(fy) * 10),
    );
    // Register the log's 2-tile visual trunk footprint as solid so players must walk around it!
    const tileY = Math.floor(fy - 0.25);
    const leftX = Math.floor(fx - 0.5);
    const rightX = Math.floor(fx + 0.5);
    this.blockedPropTiles.add(`${leftX},${tileY}`);
    this.blockedPropTiles.add(`${rightX},${tileY}`);
  }

  private placeSolidInteriorProp(
    texKey: string,
    centerTileX: number,
    centerTileY: number,
    dispW: number,
    dispH: number,
    blockTiles: Array<[number, number]>,
    depthOverride?: number,
  ) {
    const px = centerTileX * TILE_SIZE;
    const py = centerTileY * TILE_SIZE;
    const depth = depthOverride ?? 100 + Math.floor(centerTileY) * 10 + 2;
    this.track(
      this.add
        .ellipse(px, py + dispH * 0.42, dispW * 0.86, Math.max(10, dispH * 0.22), 0x0f172a, 0.28)
        .setDepth(6),
    );
    if (this.textures.exists(texKey)) {
      this.track(
        this.add
          .image(px, py, texKey)
          .setOrigin(0.5, 0.5)
          .setDisplaySize(dispW, dispH)
          .setDepth(depth),
      );
    }
    for (const [bx, by] of blockTiles) {
      this.blockedPropTiles.add(`${bx},${by}`);
    }
  }

  private decorateInteriorProps(mapId: MapId) {
    const isCottage =
      mapId === 'sunmeadow_home' ||
      mapId === 'kael_home' ||
      mapId === 'orin_cottage' ||
      mapId === 'talia_cottage' ||
      mapId === 'rowan_cottage' ||
      mapId === 'orchard_cottage' ||
      mapId === 'orchard_cider_house' ||
      mapId === 'orchard_grower_cottage' ||
      mapId === 'brook_cabin' ||
      mapId === 'clearing_outpost' ||
      mapId === 'woods_hermit_cabin' ||
      mapId === 'millbrook_cottage';

    const g = this.track(this.add.graphics().setDepth(6));
    const fg = this.track(this.add.graphics().setDepth(45));

    // Regional biome interior palette for shared Outfitter Shops & Sanctuary Lodges!
    const regionId = this.sanctuaryReturnTarget?.mapId ?? 'sunmeadow_village';
    const regionThemes: Record<
      string,
      {
        shopTitle: string;
        sanctuaryTitle: string;
        wallShop: number;
        trimShop: number;
        bannerShop: number;
        wallSanc: number;
        trimSanc: number;
        bannerSanc: number;
        floorTint: number;
        floorAlpha: number;
      }
    > = {
      sunmeadow_village: {
        shopTitle: '✦ SUNMEADOW OUTFITTER ✦',
        sanctuaryTitle: '✚ SUNMEADOW SANCTUARY ✚',
        wallShop: 0x451a03,
        trimShop: 0xb45309,
        bannerShop: 0x78350f,
        wallSanc: 0x7c2d12,
        trimSanc: 0xfca5a5,
        bannerSanc: 0x991b1b,
        floorTint: 0x000000,
        floorAlpha: 0,
      },
      millbrook_town: {
        shopTitle: '✦ MILLBROOK TIMBER MART ✦',
        sanctuaryTitle: '✚ MILLBROOK SANCTUARY ✚',
        wallShop: 0x14532d,
        trimShop: 0x4ade80,
        bannerShop: 0x166534,
        wallSanc: 0x064e3b,
        trimSanc: 0x6ee7b7,
        bannerSanc: 0x047857,
        floorTint: 0x10b981,
        floorAlpha: 0.08,
      },
      rustcanyon_trail: {
        shopTitle: '✦ REDMESA ADOBE GOODS ✦',
        sanctuaryTitle: '✚ REDMESA SANCTUARY ✚',
        wallShop: 0x7c2d12,
        trimShop: 0xfb923c,
        bannerShop: 0x9a3412,
        wallSanc: 0x7f1d1d,
        trimSanc: 0xfdba74,
        bannerSanc: 0xb45309,
        floorTint: 0xd97706,
        floorAlpha: 0.12,
      },
      bogveil_marsh: {
        shopTitle: '✦ MIREHAVEN BAYOU MART ✦',
        sanctuaryTitle: '✚ MIREHAVEN LOTUS LODGE ✚',
        wallShop: 0x134e4a,
        trimShop: 0x2dd4bf,
        bannerShop: 0x115e59,
        wallSanc: 0x1e3a3a,
        trimSanc: 0x5eead4,
        bannerSanc: 0x0f766e,
        floorTint: 0x14b8a6,
        floorAlpha: 0.11,
      },
      sunken_coast: {
        shopTitle: '✦ TIDEPORT HARBOR MART ✦',
        sanctuaryTitle: '✚ TIDEPORT SANCTUARY ✚',
        wallShop: 0x1e3a8a,
        trimShop: 0x38bdf8,
        bannerShop: 0x1d4ed8,
        wallSanc: 0x0c4a6e,
        trimSanc: 0x7dd3fc,
        bannerSanc: 0x0369a1,
        floorTint: 0x0284c7,
        floorAlpha: 0.1,
      },
      frostspire_pass: {
        shopTitle: '✦ FROSTHEARTH OUTFITTER ✦',
        sanctuaryTitle: '✚ FROSTHEARTH SANCTUARY ✚',
        wallShop: 0x1e293b,
        trimShop: 0x93c5fd,
        bannerShop: 0x334155,
        wallSanc: 0x172554,
        trimSanc: 0xbfdbfe,
        bannerSanc: 0x1e40af,
        floorTint: 0x38bdf8,
        floorAlpha: 0.11,
      },
      cinderpeak_wastes: {
        shopTitle: '✦ EMBERFORGE ARMORY ✦',
        sanctuaryTitle: '✚ EMBERFORGE SANCTUARY ✚',
        wallShop: 0x292524,
        trimShop: 0xf97316,
        bannerShop: 0x450a0a,
        wallSanc: 0x450a0a,
        trimSanc: 0xfbbf24,
        bannerSanc: 0x991b1b,
        floorTint: 0xea580c,
        floorAlpha: 0.12,
      },
    };
    const rTheme = regionThemes[regionId] ?? regionThemes.sunmeadow_village;

    // Dedicated Fantasy RPG Merchant Shop interior for Outfitter Supply Shop!
    if (mapId === 'outfitter_shop') {
      const counterG = this.track(this.add.graphics().setDepth(147));
      if (rTheme.floorAlpha > 0) {
        g.fillStyle(rTheme.floorTint, rTheme.floorAlpha);
        g.fillRect(TILE_SIZE, 2 * TILE_SIZE, 12 * TILE_SIZE, 9 * TILE_SIZE);
      }

      // Regional timber/stone wainscoting along the back wall + subtle floor shadow
      fg.fillStyle(rTheme.wallShop, 0.94);
      fg.fillRect(TILE_SIZE, TILE_SIZE * 1.45, 12 * TILE_SIZE, TILE_SIZE * 0.55);
      fg.lineStyle(2, rTheme.trimShop, 0.9);
      fg.lineBetween(TILE_SIZE, TILE_SIZE * 1.45, 13 * TILE_SIZE, TILE_SIZE * 1.45);
      g.fillStyle(0x0f172a, 0.16);
      g.fillRect(TILE_SIZE, 2 * TILE_SIZE, 12 * TILE_SIZE, 8);

      // Regional Wooden Shop Sign Banner above the counter
      const bx = 4.2 * TILE_SIZE;
      const by = 8;
      const bw = 5.6 * TILE_SIZE;
      fg.fillStyle(rTheme.bannerShop, 1);
      fg.fillRoundedRect(bx, by, bw, 28, 5);
      fg.lineStyle(2, 0xfbbf24, 0.95);
      fg.strokeRoundedRect(bx + 2, by + 2, bw - 4, 24, 4);
      this.track(
        this.add
          .text(bx + bw / 2, by + 14, rTheme.shopTitle, {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '9px',
            fontStyle: 'bold',
            color: '#fef3c7',
            resolution: CRISP_TEXT_RES,
          })
          .setOrigin(0.5)
          .setDepth(52),
      );

      // Back-Wall Apothecary & Prism Shelving behind Bram (left & right bays)
      const drawShopShelf = (sx: number, sy: number, sw: number) => {
        fg.fillStyle(0x0f172a, 0.25);
        fg.fillRoundedRect(sx + 2, sy + 3, sw, 46, 4);
        fg.fillStyle(0x5c2d0e, 1);
        fg.fillRoundedRect(sx, sy, sw, 46, 4);
        fg.lineStyle(1.5, 0x92400e, 1);
        fg.strokeRoundedRect(sx, sy, sw, 46, 4);
        // Two inner shelves
        fg.fillStyle(0x3b1c08, 1);
        fg.fillRect(sx + 4, sy + 5, sw - 8, 16);
        fg.fillRect(sx + 4, sy + 25, sw - 8, 16);
        fg.fillStyle(0x92400e, 1);
        fg.fillRect(sx + 3, sy + 20, sw - 6, 3);
        fg.fillRect(sx + 3, sy + 40, sw - 6, 3);
        // Stocked glowing tonic flasks & capture prisms!
        const bottleColors = [0xef4444, 0x22c55e, 0x38bdf8, 0xfbbf24, 0xa855f7, 0x14b8a6];
        const cols = Math.floor((sw - 14) / 14);
        for (let i = 0; i < cols; i++) {
          const px = sx + 10 + i * 14;
          const c1 = bottleColors[i % bottleColors.length];
          const c2 = bottleColors[(i + 3) % bottleColors.length];
          // Top shelf: potion flasks with corks
          fg.fillStyle(c1, 0.95);
          fg.fillCircle(px, sy + 15, 4);
          fg.fillRect(px - 1.5, sy + 9, 3, 4);
          fg.fillStyle(0xfef3c7, 0.85);
          fg.fillCircle(px - 1.2, sy + 13.5, 1.2);
          // Bottom shelf: faceted Capture Prisms
          fg.fillStyle(c2, 0.95);
          fg.fillPoints(
            [
              { x: px, y: sy + 28 },
              { x: px + 4.5, y: sy + 33.5 },
              { x: px, y: sy + 39 },
              { x: px - 4.5, y: sy + 33.5 },
            ],
            true,
          );
          fg.fillStyle(0xffffff, 0.65);
          fg.fillCircle(px - 1, sy + 32, 1.3);
        }
      };
      drawShopShelf(1.3 * TILE_SIZE, 1.25 * TILE_SIZE, 3.0 * TILE_SIZE);
      drawShopShelf(9.7 * TILE_SIZE, 1.25 * TILE_SIZE, 3.0 * TILE_SIZE);
      drawShopShelf(5.1 * TILE_SIZE, 1.55 * TILE_SIZE, 3.8 * TILE_SIZE);

      // Warm Brass Wall Sconces with gentle flickering lantern glow
      for (const lx of [4.65 * TILE_SIZE, 9.35 * TILE_SIZE]) {
        fg.fillStyle(0xb45309, 1);
        fg.fillRect(lx - 2, 1.2 * TILE_SIZE, 4, 14);
        fg.fillStyle(0xfde68a, 1);
        fg.fillCircle(lx, 1.15 * TILE_SIZE, 4.5);
        const halo = this.track(
          this.add.circle(lx, 1.15 * TILE_SIZE, 22, 0xfbbf24, 0.16).setDepth(44),
        );
        this.tweens.add({
          targets: halo,
          alpha: { from: 0.12, to: 0.24 },
          scale: { from: 0.94, to: 1.08 },
          duration: 1100,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }

      // Centered Emerald & Gold Welcome Runner Rug in front of the counter (clear of all displays!)
      const rx = 4.2 * TILE_SIZE;
      const ry = 6.2 * TILE_SIZE;
      const rw = 5.6 * TILE_SIZE;
      const rh = 3.5 * TILE_SIZE;
      g.fillStyle(0x0f172a, 0.22);
      g.fillRoundedRect(rx + 2, ry + 3, rw, rh, 7);
      g.fillStyle(0x065f46, 0.92);
      g.fillRoundedRect(rx, ry, rw, rh, 7);
      g.lineStyle(3, 0xfbbf24, 0.92);
      g.strokeRoundedRect(rx + 5, ry + 5, rw - 10, rh - 10, 5);
      g.lineStyle(1.5, 0x6ee7b7, 0.5);
      g.strokeRoundedRect(rx + 12, ry + 12, rw - 24, rh - 24, 3);
      // Decorative gold fringe
      g.fillStyle(0xfbbf24, 0.85);
      for (let i = 0; i < 8; i++) {
        const ty = ry + 10 + i * ((rh - 20) / 7);
        g.fillRect(rx - 4, ty, 4, 2);
        g.fillRect(rx + rw, ty, 4, 2);
      }

      // Central Mahogany Merchant Counter directly in front of Bram (depth 147: Bram=144 behind, Player at y=5 = 155 in front!)
      const cx = 3.9 * TILE_SIZE;
      const cy = 4.58 * TILE_SIZE;
      const cw = 5.2 * TILE_SIZE;
      const ch = 0.72 * TILE_SIZE;
      // Floor shadow under counter
      g.fillStyle(0x0f172a, 0.28);
      g.fillRoundedRect(cx + 3, cy + 6, cw, ch + 4, 5);
      // Counter front wood fascia
      counterG.fillStyle(0x5c2d0e, 1);
      counterG.fillRoundedRect(cx, cy + 5, cw, ch - 2, 4);
      counterG.lineStyle(1.5, 0x3b1c08, 1);
      counterG.strokeRoundedRect(cx, cy + 5, cw, ch - 2, 4);
      // Decorative brass front panels
      counterG.lineStyle(1.2, 0xd97706, 0.85);
      counterG.strokeRoundedRect(cx + 8, cy + 11, cw / 2 - 14, ch - 12, 2);
      counterG.strokeRoundedRect(cx + cw / 2 + 6, cy + 11, cw / 2 - 14, ch - 12, 2);
      // Polished mahogany tabletop surface
      counterG.fillStyle(0x92400e, 1);
      counterG.fillRoundedRect(cx - 3, cy, cw + 6, 10, 3);
      counterG.fillStyle(0xb45309, 0.85);
      counterG.fillRect(cx, cy + 2, cw, 3);
      counterG.lineStyle(1.5, 0x451a03, 1);
      counterG.strokeRoundedRect(cx - 3, cy, cw + 6, 10, 3);

      // Counter Props: Open Shop Ledger (left), Glowing Sample Prisms (center-left), Brass Merchant Scales & Gold Coins (right)
      // Open ledger book
      counterG.fillStyle(0xfef3c7, 1);
      counterG.fillRoundedRect(cx + 14, cy - 3, 20, 10, 2);
      counterG.lineStyle(1, 0x78350f, 0.9);
      counterG.lineBetween(cx + 24, cy - 3, cx + 24, cy + 7);
      // Sample Aether & Gilded Prisms on velvet pad
      counterG.fillStyle(0x1e293b, 1);
      counterG.fillRoundedRect(cx + cw - 66, cy - 3, 24, 9, 2);
      counterG.fillStyle(0x38bdf8, 1);
      counterG.fillCircle(cx + cw - 59, cy + 1, 3.2);
      counterG.fillStyle(0xfbbf24, 1);
      counterG.fillCircle(cx + cw - 49, cy + 1, 3.2);
      // Brass balance scale + gold coin stack on right end
      counterG.fillStyle(0xf59e0b, 1);
      counterG.fillRect(cx + cw - 24, cy - 10, 3, 12);
      counterG.fillRect(cx + cw - 33, cy - 9, 21, 2);
      counterG.fillStyle(0xfde68a, 1);
      counterG.fillCircle(cx + cw - 31, cy - 3, 3.5);
      counterG.fillCircle(cx + cw - 14, cy - 3, 3.5);

      // Left Wall: Hand-Painted Relic & Prism Display Case (SOLID!)
      this.placeSolidInteriorProp(
        'prop_int_display_case',
        1.9,
        6.4,
        56,
        92,
        [
          [1, 5],
          [2, 5],
          [1, 6],
          [2, 6],
          [1, 7],
          [2, 7],
        ],
      );

      // Right Wall: Hand-Painted Stocked Supply & Potion Cabinet (SOLID!)
      this.placeSolidInteriorProp(
        'prop_int_apothecary',
        12.0,
        6.4,
        60,
        96,
        [
          [11, 5],
          [12, 5],
          [11, 6],
          [12, 6],
          [11, 7],
          [12, 7],
        ],
      );

      // Hand-Painted Potted Entrance Ferns framing the Exit Rug (SOLID!)
      this.placeSolidInteriorProp('prop_int_plant', 4.5, 10.0, 34, 38, [[4, 10]]);
      this.placeSolidInteriorProp('prop_int_plant', 9.5, 10.0, 34, 38, [[9, 10]]);
      return;
    }

    // Dedicated Wildbound Guildhall interior (Guildmaster Aldric's Bonding Hall)
    if (mapId === 'wayfarer_lab') {
      // Slate-navy wainscoting & gold trim along back wall
      fg.fillStyle(0x1e293b, 0.94);
      fg.fillRect(TILE_SIZE, TILE_SIZE * 1.45, 12 * TILE_SIZE, TILE_SIZE * 0.55);
      fg.lineStyle(2, 0xfbbf24, 0.85);
      fg.lineBetween(TILE_SIZE, TILE_SIZE * 1.45, 13 * TILE_SIZE, TILE_SIZE * 1.45);
      g.fillStyle(0x0f172a, 0.16);
      g.fillRect(TILE_SIZE, 2 * TILE_SIZE, 12 * TILE_SIZE, 8);

      // Ornate Guildhall Crest Banner above Aldric
      const bx = 4.3 * TILE_SIZE;
      const by = 8;
      const bw = 5.4 * TILE_SIZE;
      fg.fillStyle(0x1e3a8a, 1);
      fg.fillRoundedRect(bx, by, bw, 28, 5);
      fg.lineStyle(2, 0xfbbf24, 0.95);
      fg.strokeRoundedRect(bx + 2, by + 2, bw - 4, 24, 4);
      this.track(
        this.add
          .text(bx + bw / 2, by + 14, '✦ WILDBOUND GUILDHALL ✦', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '9px',
            fontStyle: 'bold',
            color: '#fef3c7',
            resolution: CRISP_TEXT_RES,
          })
          .setOrigin(0.5)
          .setDepth(52),
      );

      // Hanging Royal-Blue Guild Tapestries & Warm Arcane Brass Sconces
      for (const tx of [3.55 * TILE_SIZE, 10.45 * TILE_SIZE]) {
        fg.fillStyle(0x1d4ed8, 0.95);
        fg.fillRoundedRect(tx - 10, 12, 20, 34, 3);
        fg.lineStyle(1.5, 0xfbbf24, 0.9);
        fg.strokeRoundedRect(tx - 8, 14, 16, 30, 2);
        fg.fillStyle(0x38bdf8, 0.95);
        fg.fillCircle(tx, 29, 4.5);
      }
      for (const lx of [4.85 * TILE_SIZE, 9.15 * TILE_SIZE]) {
        fg.fillStyle(0xb45309, 1);
        fg.fillRect(lx - 2, 1.2 * TILE_SIZE, 4, 14);
        fg.fillStyle(0xbae6fd, 1);
        fg.fillCircle(lx, 1.15 * TILE_SIZE, 4.5);
        const halo = this.track(
          this.add.circle(lx, 1.15 * TILE_SIZE, 24, 0x38bdf8, 0.16).setDepth(44),
        );
        this.tweens.add({
          targets: halo,
          alpha: { from: 0.11, to: 0.24 },
          scale: { from: 0.94, to: 1.08 },
          duration: 1300,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }

      // Ceremonial Royal-Blue & Gold Guildhall Carpet Runner
      const rx = 4.0 * TILE_SIZE;
      const ry = 4.2 * TILE_SIZE;
      const rw = 5.9 * TILE_SIZE;
      const rh = 5.4 * TILE_SIZE;
      g.fillStyle(0x0f172a, 0.2);
      g.fillRoundedRect(rx + 2, ry + 3, rw, rh, 8);
      g.fillStyle(0x1e3a8a, 0.9);
      g.fillRoundedRect(rx, ry, rw, rh, 8);
      g.lineStyle(3, 0xfbbf24, 0.9);
      g.strokeRoundedRect(rx + 5, ry + 5, rw - 10, rh - 10, 5);
      g.lineStyle(1.5, 0x93c5fd, 0.5);
      g.strokeRoundedRect(rx + 12, ry + 12, rw - 24, rh - 24, 3);

      // Hand-Painted Oak & Brass Bonding Table directly over the 3 Starter Pedestals at (5..7, 5)
      this.placeSolidInteriorProp('prop_int_counter', 6.5, 5.42, 118, 46, [], 155);
      // Three glowing elemental Resonance Orbs resting on the Bonding Table
      const orbColors = [0xf97316, 0x38bdf8, 0x22c55e];
      orbColors.forEach((col, i) => {
        const cx = (5.5 + i) * TILE_SIZE;
        const cy = 5.18 * TILE_SIZE;
        const aura = this.track(this.add.circle(cx, cy, 10, col, 0.25).setDepth(156));
        const orb = this.track(
          this.add.circle(cx, cy, 5.5, col, 0.96).setStrokeStyle(1.5, 0xfef3c7, 0.9).setDepth(157),
        );
        const glint = this.track(this.add.circle(cx - 1.8, cy - 1.8, 1.8, 0xffffff, 0.85).setDepth(158));
        this.tweens.add({
          targets: [aura, orb, glint],
          y: '-=2',
          duration: 1300 + i * 180,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      });

      // Left Wall: Hand-Painted Guildmaster's Cartography & Bestiary Research Desk (SOLID!)
      this.placeSolidInteriorProp(
        'prop_int_desk',
        2.0,
        6.5,
        58,
        104,
        [
          [1, 5],
          [2, 5],
          [1, 6],
          [2, 6],
          [1, 7],
          [2, 7],
        ],
      );

      // Right Wall: Hand-Painted Relic Display Case (north of Kael at (10,7), SOLID!)
      this.placeSolidInteriorProp(
        'prop_int_display_case',
        12.0,
        5.0,
        54,
        82,
        [
          [11, 4],
          [12, 4],
          [11, 5],
          [12, 5],
        ],
      );

      // Hand-Painted Potted Entrance Ferns (SOLID!)
      this.placeSolidInteriorProp('prop_int_plant', 4.5, 10.0, 34, 38, [[4, 10]]);
      this.placeSolidInteriorProp('prop_int_plant', 9.5, 10.0, 34, 38, [[9, 10]]);
      this.placeSolidInteriorProp('prop_int_plant', 12.2, 9.5, 34, 38, [[12, 9]]);
      return;
    }

    // Dedicated Apothecary & Healing Sanctuary interior (themed per regional settlement!)
    if (mapId === 'sanctuary_lodge') {
      if (rTheme.floorAlpha > 0) {
        g.fillStyle(rTheme.floorTint, rTheme.floorAlpha);
        g.fillRect(TILE_SIZE, 2 * TILE_SIZE, 12 * TILE_SIZE, 9 * TILE_SIZE);
      }
      // Regional wainscoting along the back wall
      fg.fillStyle(rTheme.wallSanc, 0.9);
      fg.fillRect(TILE_SIZE, TILE_SIZE * 1.45, 12 * TILE_SIZE, TILE_SIZE * 0.55);
      fg.lineStyle(2, rTheme.trimSanc, 0.85);
      fg.lineBetween(TILE_SIZE, TILE_SIZE * 1.45, 13 * TILE_SIZE, TILE_SIZE * 1.45);
      g.fillStyle(0x0f172a, 0.14);
      g.fillRect(TILE_SIZE, 2 * TILE_SIZE, 12 * TILE_SIZE, 8);

      // Regional Sanctuary Banner
      const bx = 4.0 * TILE_SIZE;
      const by = 8;
      const bw = 6.0 * TILE_SIZE;
      fg.fillStyle(rTheme.bannerSanc, 1);
      fg.fillRoundedRect(bx, by, bw, 28, 5);
      fg.lineStyle(2, 0xfef3c7, 0.92);
      fg.strokeRoundedRect(bx + 2, by + 2, bw - 4, 24, 4);
      this.track(
        this.add
          .text(bx + bw / 2, by + 14, rTheme.sanctuaryTitle, {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '9px',
            fontStyle: 'bold',
            color: '#fef2f2',
            resolution: CRISP_TEXT_RES,
          })
          .setOrigin(0.5)
          .setDepth(52),
      );

      // Glowing Restoration Spring aura behind Mira at (6..7, 3)
      const springGlow = this.track(
        this.add.ellipse(7.0 * TILE_SIZE, 3.5 * TILE_SIZE, 74, 34, 0x38bdf8, 0.22).setDepth(7),
      );
      this.tweens.add({
        targets: springGlow,
        alpha: { from: 0.14, to: 0.3 },
        scaleX: { from: 0.96, to: 1.06 },
        duration: 1500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      // Warm Crimson-Rose Welcome Rug in front of the apothecary counter
      const rx = 4.2 * TILE_SIZE;
      const ry = 6.1 * TILE_SIZE;
      const rw = 5.6 * TILE_SIZE;
      const rh = 3.5 * TILE_SIZE;
      g.fillStyle(0x0f172a, 0.2);
      g.fillRoundedRect(rx + 2, ry + 3, rw, rh, 8);
      g.fillStyle(0x991b1b, 0.88);
      g.fillRoundedRect(rx, ry, rw, rh, 8);
      g.lineStyle(3, 0xfca5a5, 0.9);
      g.strokeRoundedRect(rx + 5, ry + 5, rw - 10, rh - 10, 5);
      g.lineStyle(1.5, 0xfef2f2, 0.55);
      g.strokeRoundedRect(rx + 12, ry + 12, rw - 24, rh - 24, 3);

      // Hand-Painted Oak & Brass Apothecary Counter in front of Healer Mira (depth 147!)
      this.placeSolidInteriorProp('prop_int_counter', 6.8, 4.85, 168, 48, [], 147);

      // Left Wall: Two Hand-Painted Medieval Healer's Infirmary Beds (SOLID!)
      this.placeSolidInteriorProp(
        'prop_int_healer_bed',
        2.0,
        5.5,
        62,
        74,
        [
          [1, 4],
          [2, 4],
          [1, 5],
          [2, 5],
          [1, 6],
          [2, 6],
        ],
      );
      this.placeSolidInteriorProp(
        'prop_int_healer_bed',
        2.0,
        8.6,
        62,
        74,
        [
          [1, 8],
          [2, 8],
          [1, 9],
          [2, 9],
        ],
      );

      // Right Wall: Hand-Painted Stocked Apothecary Herb & Potion Cabinet (SOLID!)
      this.placeSolidInteriorProp(
        'prop_int_apothecary',
        12.0,
        6.2,
        60,
        96,
        [
          [11, 5],
          [12, 5],
          [11, 6],
          [12, 6],
          [11, 7],
          [12, 7],
        ],
      );

      // Hand-Painted Potted Entrance Ferns (SOLID!)
      this.placeSolidInteriorProp('prop_int_plant', 4.5, 10.0, 34, 38, [[4, 10]]);
      this.placeSolidInteriorProp('prop_int_plant', 9.5, 10.0, 34, 38, [[9, 10]]);
      return;
    }

    // Dedicated Emergency Clinic interior (Medic Clara's Urgent Care)
    if (mapId === 'healing_clinic') {
      // Clean clinical teal & silver back-wall trim
      fg.fillStyle(0x0f766e, 0.94);
      fg.fillRect(TILE_SIZE, TILE_SIZE * 1.45, 12 * TILE_SIZE, TILE_SIZE * 0.55);
      fg.lineStyle(2, 0x5eead4, 0.9);
      fg.lineBetween(TILE_SIZE, TILE_SIZE * 1.45, 13 * TILE_SIZE, TILE_SIZE * 1.45);

      const bx = 4.0 * TILE_SIZE;
      const by = 8;
      const bw = 6.0 * TILE_SIZE;
      fg.fillStyle(0x0f766e, 1);
      fg.fillRoundedRect(bx, by, bw, 28, 5);
      fg.lineStyle(2, 0x99f6e4, 0.95);
      fg.strokeRoundedRect(bx + 2, by + 2, bw - 4, 24, 4);
      this.track(
        this.add
          .text(bx + bw / 2, by + 14, '✚ WILDKIN URGENT CARE ✚', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '9px',
            fontStyle: 'bold',
            color: '#f0fdfa',
            resolution: CRISP_TEXT_RES,
          })
          .setOrigin(0.5)
          .setDepth(52),
      );

      // Glowing Aqua Recovery Bay aura around the 3 triage pods at (5..7, 3)
      const podGlow = this.track(
        this.add.ellipse(6.5 * TILE_SIZE, 3.5 * TILE_SIZE, 102, 34, 0x2dd4bf, 0.22).setDepth(7),
      );
      this.tweens.add({
        targets: podGlow,
        alpha: { from: 0.14, to: 0.3 },
        duration: 1300,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      // Teal Clinic Floor Mat
      const rx = 4.3 * TILE_SIZE;
      const ry = 6.1 * TILE_SIZE;
      const rw = 5.4 * TILE_SIZE;
      const rh = 3.5 * TILE_SIZE;
      g.fillStyle(0x0f766e, 0.85);
      g.fillRoundedRect(rx, ry, rw, rh, 8);
      g.lineStyle(2.5, 0x5eead4, 0.9);
      g.strokeRoundedRect(rx + 5, ry + 5, rw - 10, rh - 10, 5);

      // Hand-Painted Triage Reception Counter in front of Medic Clara
      this.placeSolidInteriorProp('prop_int_counter', 6.8, 4.85, 168, 48, [], 147);

      // Hand-Painted Healer's Infirmary Recovery Beds on Left & Right (clear of bookshelves at x=1 & x=12, SOLID!)
      this.placeSolidInteriorProp(
        'prop_int_healer_bed',
        2.9,
        7.0,
        58,
        70,
        [
          [2, 6],
          [3, 6],
          [2, 7],
          [3, 7],
        ],
      );
      this.placeSolidInteriorProp(
        'prop_int_healer_bed',
        11.0,
        7.0,
        58,
        70,
        [
          [10, 6],
          [11, 6],
          [10, 7],
          [11, 7],
        ],
      );
      this.placeSolidInteriorProp('prop_int_plant', 4.5, 10.0, 34, 38, [[4, 10]]);
      this.placeSolidInteriorProp('prop_int_plant', 9.5, 10.0, 34, 38, [[9, 10]]);
      return;
    }

    // Dedicated Verdant Trial Sanctum interior (Warden Lyra's Living Arena)
    if (mapId === 'millbrook_sanctum') {
      fg.fillStyle(0x14532d, 0.94);
      fg.fillRect(TILE_SIZE, TILE_SIZE * 1.45, 12 * TILE_SIZE, TILE_SIZE * 0.55);
      fg.lineStyle(2, 0x86efac, 0.85);
      fg.lineBetween(TILE_SIZE, TILE_SIZE * 1.45, 13 * TILE_SIZE, TILE_SIZE * 1.45);

      const bx = 4.0 * TILE_SIZE;
      const by = 8;
      const bw = 6.0 * TILE_SIZE;
      fg.fillStyle(0x166534, 1);
      fg.fillRoundedRect(bx, by, bw, 28, 5);
      fg.lineStyle(2, 0xfbbf24, 0.95);
      fg.strokeRoundedRect(bx + 2, by + 2, bw - 4, 24, 4);
      this.track(
        this.add
          .text(bx + bw / 2, by + 14, '✦ VERDANT TRIAL SANCTUM ✦', {
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: '9px',
            fontStyle: 'bold',
            color: '#dcfce7',
            resolution: CRISP_TEXT_RES,
          })
          .setOrigin(0.5)
          .setDepth(52),
      );

      // Glowing Circular Verdant Sigil Arena Crest in the center floor
      const acx = 7.0 * TILE_SIZE;
      const acy = 7.0 * TILE_SIZE;
      g.fillStyle(0x166534, 0.16);
      g.fillCircle(acx, acy, 68);
      g.lineStyle(3, 0x22c55e, 0.72);
      g.strokeCircle(acx, acy, 66);
      g.lineStyle(1.5, 0xfbbf24, 0.75);
      g.strokeCircle(acx, acy, 54);
      g.fillStyle(0x4ade80, 0.25);
      g.fillCircle(acx, acy, 20);

      // Blooming wildflower clusters along both side moss gardens (x=2..3 & x=10..11)
      const flowerSpots: Array<[number, number, number]> = [
        [2.5, 5.2, 0xfbbf24],
        [3.3, 6.8, 0xf472b6],
        [2.6, 8.5, 0x38bdf8],
        [10.7, 5.4, 0xf472b6],
        [11.4, 7.1, 0xfbbf24],
        [10.6, 8.7, 0x38bdf8],
      ];
      for (const [fx, fy, col] of flowerSpots) {
        g.fillStyle(0x15803d, 0.8);
        g.fillCircle(fx * TILE_SIZE, fy * TILE_SIZE, 9);
        g.fillStyle(col, 0.95);
        g.fillCircle(fx * TILE_SIZE - 3, fy * TILE_SIZE - 2, 3.2);
        g.fillCircle(fx * TILE_SIZE + 3, fy * TILE_SIZE + 2, 3.2);
      }

      // Glowing jade fountain auras at (3, 3) and (10, 3)
      for (const fx of [3.5 * TILE_SIZE, 10.5 * TILE_SIZE]) {
        const aura = this.track(
          this.add.circle(fx, 3.5 * TILE_SIZE, 22, 0x4ade80, 0.22).setDepth(7),
        );
        this.tweens.add({
          targets: aura,
          alpha: { from: 0.12, to: 0.3 },
          scale: { from: 0.92, to: 1.1 },
          duration: 1400,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }
      return;
    }

    const themes: Record<
      string,
      { rugMain: number; rugBorder: number; quilt: number; curtain: number; accent: number; hasBed: boolean }
    > = {
      sunmeadow_home: { rugMain: 0xb45309, rugBorder: 0xfde68a, quilt: 0x0d9488, curtain: 0xf59e0b, accent: 0xfef3c7, hasBed: true },
      kael_home: { rugMain: 0x1d4ed8, rugBorder: 0x93c5fd, quilt: 0x0284c7, curtain: 0x3b82f6, accent: 0xe0f2fe, hasBed: true },
      orin_cottage: { rugMain: 0x7c2d12, rugBorder: 0xfde68a, quilt: 0x92400e, curtain: 0xd97706, accent: 0xfef3c7, hasBed: true },
      talia_cottage: { rugMain: 0xbe185d, rugBorder: 0xfbcfe8, quilt: 0xe11d48, curtain: 0xf472b6, accent: 0xfef08a, hasBed: true },
      rowan_cottage: { rugMain: 0x065f46, rugBorder: 0x6ee7b7, quilt: 0x15803d, curtain: 0x10b981, accent: 0xdcfce7, hasBed: true },
      fern_cottage: { rugMain: 0x15803d, rugBorder: 0x86efac, quilt: 0x22c55e, curtain: 0x4ade80, accent: 0xdcfce7, hasBed: true },
      pip_cottage: { rugMain: 0x92400e, rugBorder: 0xfde68a, quilt: 0xb45309, curtain: 0xd97706, accent: 0xfef3c7, hasBed: true },
      sunmeadow_barn: { rugMain: 0x9a3412, rugBorder: 0xfdba74, quilt: 0xb45309, curtain: 0xea580c, accent: 0xfef3c7, hasBed: false },
      orchard_cottage: { rugMain: 0xbe185d, rugBorder: 0xfbcfe8, quilt: 0x16a34a, curtain: 0xf472b6, accent: 0xfef08a, hasBed: true },
      orchard_cider_house: { rugMain: 0x9a3412, rugBorder: 0xfdba74, quilt: 0xb45309, curtain: 0xea580c, accent: 0xfef3c7, hasBed: false },
      orchard_grower_cottage: { rugMain: 0x15803d, rugBorder: 0x86efac, quilt: 0xd946ef, curtain: 0x4ade80, accent: 0xfbcfe8, hasBed: true },
      brook_cabin: { rugMain: 0x1d4ed8, rugBorder: 0x93c5fd, quilt: 0x0284c7, curtain: 0x38bdf8, accent: 0xe0f2fe, hasBed: true },
      clearing_outpost: { rugMain: 0x065f46, rugBorder: 0x6ee7b7, quilt: 0x334155, curtain: 0x10b981, accent: 0xa7f3d0, hasBed: false },
      woods_hermit_cabin: { rugMain: 0x4d7c0f, rugBorder: 0xd9f99d, quilt: 0x7c2d12, curtain: 0x84cc16, accent: 0xfef08a, hasBed: true },
      millbrook_cottage: { rugMain: 0x6d28d9, rugBorder: 0xddd6fe, quilt: 0xd97706, curtain: 0xa78bfa, accent: 0xfde68a, hasBed: true },
      wayfarer_lab: { rugMain: 0x1e3a8a, rugBorder: 0x60a5fa, quilt: 0x1e40af, curtain: 0x3b82f6, accent: 0xbfdbfe, hasBed: false },
      sanctuary_lodge: { rugMain: 0x991b1b, rugBorder: 0xfca5a5, quilt: 0xb91c1c, curtain: 0xf87171, accent: 0xfef2f2, hasBed: false },
      healing_clinic: { rugMain: 0x0f766e, rugBorder: 0x5eead4, quilt: 0x0d9488, curtain: 0x2dd4bf, accent: 0xccfbf1, hasBed: false },
      outfitter_shop: { rugMain: 0x065f46, rugBorder: 0xfbbf24, quilt: 0x047857, curtain: 0x10b981, accent: 0xfef3c7, hasBed: false },
    };
    const t = themes[mapId] ?? themes.sunmeadow_home;

    // 1. Center Woven Area Rug (neatly proportioned clear of beds, tea tables, and hearth!)
    const rx = (isCottage ? 3.9 : 3.6) * TILE_SIZE;
    const ry = (isCottage ? 4.8 : 4.6) * TILE_SIZE;
    const rw = (isCottage ? 6.2 : 6.8) * TILE_SIZE;
    const rh = (isCottage ? 3.7 : 4.2) * TILE_SIZE;
    g.fillStyle(0x0f172a, 0.22);
    g.fillRoundedRect(rx + 2, ry + 3, rw, rh, 8);
    g.fillStyle(t.rugMain, 0.88);
    g.fillRoundedRect(rx, ry, rw, rh, 8);
    g.lineStyle(3, t.rugBorder, 0.92);
    g.strokeRoundedRect(rx + 5, ry + 5, rw - 10, rh - 10, 5);
    g.lineStyle(1.5, t.accent, 0.5);
    g.strokeRoundedRect(rx + 12, ry + 12, rw - 24, rh - 24, 3);
    g.fillStyle(t.rugBorder, 0.85);
    for (let i = 0; i < 9; i++) {
      const ty = ry + 12 + i * ((rh - 24) / 8);
      g.fillRect(rx - 4, ty, 4, 2);
      g.fillRect(rx + rw, ty, 4, 2);
    }

    // 2. Sunlit Back-Wall Windows + Soft Diagonal Floor Light Shafts
    const drawWindow = (wx: number) => {
      const wy = 10;
      g.fillStyle(0xfef9c3, 0.14);
      g.fillPoints(
        [
          { x: wx + 4, y: 2 * TILE_SIZE },
          { x: wx + 42, y: 2 * TILE_SIZE },
          { x: wx + 56, y: 4.1 * TILE_SIZE },
          { x: wx - 6, y: 4.1 * TILE_SIZE },
        ],
        true,
      );
      fg.fillStyle(0x5c3a21, 1);
      fg.fillRoundedRect(wx, wy, 46, 36, 4);
      fg.fillStyle(0xbae6fd, 1);
      fg.fillRect(wx + 4, wy + 4, 38, 28);
      fg.fillStyle(0xe0f2fe, 0.8);
      fg.fillRect(wx + 6, wy + 6, 15, 11);
      fg.fillStyle(0x78350f, 1);
      fg.fillRect(wx + 21, wy + 4, 4, 28);
      fg.fillRect(wx + 4, wy + 16, 38, 4);
      fg.fillStyle(t.curtain, 0.95);
      fg.fillRoundedRect(wx - 2, wy + 2, 10, 34, 3);
      fg.fillRoundedRect(wx + 38, wy + 2, 10, 34, 3);
    };
    drawWindow(4.2 * TILE_SIZE);
    drawWindow(8.4 * TILE_SIZE);

    // 3. Hand-Painted Cozy Stone Hearth with Animated Flickering Flames & Rising Embers
    if (isCottage) {
      const fx = 7.0 * TILE_SIZE;
      const fy = 33;
      if (this.textures.exists('prop_int_fireplace')) {
        this.track(
          this.add
            .image(fx, fy, 'prop_int_fireplace')
            .setOrigin(0.5, 0.5)
            .setDisplaySize(66, 56)
            .setDepth(46),
        );
      }
      // Soft warm hearth floor glow
      const glow = this.track(
        this.add.ellipse(fx, fy + 26, 86, 36, 0xfb923c, 0.16).setDepth(7),
      );
      this.tweens.add({
        targets: glow,
        alpha: { from: 0.11, to: 0.22 },
        scaleX: { from: 0.95, to: 1.06 },
        duration: 520,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      // Layered dancing flame tongues inside the stone firebox
      const flameSpecs: Array<[number, number, number, number, number, number]> = [
        [-5, 13, 6, 11, 0xea580c, 310],
        [4, 13, 6, 10, 0xf97316, 360],
        [0, 11, 7, 13, 0xf59e0b, 270],
        [0, 14, 4, 7, 0xfef08a, 240],
      ];
      flameSpecs.forEach(([ox, oy, w, h, col, dur], idx) => {
        const tongue = this.track(
          this.add
            .triangle(fx + ox, fy + oy, 0, h, w, h, w / 2, 0, col, 0.92)
            .setOrigin(0.5, 1)
            .setDepth(48 + idx),
        );
        this.tweens.add({
          targets: tongue,
          scaleY: { from: 0.78, to: 1.24 },
          scaleX: { from: 1.12, to: 0.86 },
          angle: { from: idx % 2 === 0 ? -7 : 7, to: idx % 2 === 0 ? 7 : -7 },
          duration: dur,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      });
      // Rising glowing hearth ember sparks
      for (let i = 0; i < 3; i++) {
        const spark = this.track(
          this.add.circle(fx + (i - 1) * 6, fy + 12, 1.4, 0xfde047, 0.95).setDepth(53),
        );
        this.tweens.add({
          targets: spark,
          y: fy - 4,
          x: spark.x + (i % 2 === 0 ? 4 : -4),
          alpha: 0,
          duration: 900 + i * 260,
          delay: i * 320,
          repeat: -1,
          ease: 'Quad.easeOut',
        });
      }

      if (t.hasBed) {
        this.placeSolidInteriorProp(
          'prop_int_bed',
          2.0,
          9.2,
          56,
          72,
          [
            [1, 8],
            [2, 8],
            [1, 9],
            [2, 9],
          ],
        );
      }

      this.placeSolidInteriorProp(
        'prop_int_desk',
        11.6,
        9.0,
        52,
        82,
        [
          [11, 8],
          [12, 8],
          [11, 9],
          [12, 9],
        ],
      );

      this.placeSolidInteriorProp('prop_int_plant', 1.6, 3.8, 32, 36, [[1, 3]]);
      this.placeSolidInteriorProp('prop_int_plant', 12.4, 3.8, 32, 36, [[12, 3]]);
      this.placeSolidInteriorProp('prop_int_plant', 4.6, 10.1, 32, 36, [[4, 10]]);
      this.placeSolidInteriorProp('prop_int_plant', 9.4, 10.1, 32, 36, [[9, 10]]);
    } else {
      this.placeSolidInteriorProp('prop_int_plant', 4.6, 10.1, 32, 36, [[4, 10]]);
      this.placeSolidInteriorProp('prop_int_plant', 9.4, 10.1, 32, 36, [[9, 10]]);
    }
  }

  private refreshWaystones() {
    const unlocked = new Set(this.bridgeState.unlockedWaystones ?? []);
    for (const w of this.waystoneVisuals) {
      const isHub = !!WAYSTONE_HUBS[w.mapId];
      const isAttuned = !isHub || unlocked.has(w.mapId);
      if (isAttuned) {
        w.sprite.clearTint();
        w.aura.setVisible(true);
        w.label.setText('✦ Waystone').setColor('#7dd3fc');
      } else {
        w.sprite.setTint(0x64748b);
        w.aura.setVisible(false);
        w.label.setText('◇ Dormant Waystone').setColor('#cbd5e1');
      }
    }
  }

  private checkWaystoneProximity() {
    if (!this.mapDef || this.mapDef.isInterior) return;
    const hub = WAYSTONE_HUBS[this.mapDef.id];
    if (!hub) return;
    const unlocked = this.bridgeState.unlockedWaystones ?? [];
    if (unlocked.includes(this.mapDef.id)) return;
    const dist = Math.hypot(this.playerTileX - hub.x, this.playerTileY - hub.y);
    if (dist <= 2.35) {
      gameBus.emit('waystone:discover', {
        mapId: this.mapDef.id,
        name: this.mapDef.name,
      });
    }
  }

  private refreshMythics() {
    this.mythicSprites.forEach((m) => m.objs.forEach((o) => o.destroy()));
    this.mythicSprites.clear();
    if (!this.mapDef?.mythics) return;

    for (const boss of this.mapDef.mythics) {
      if (this.bridgeState.defeatedMythics.includes(boss.id)) continue;
      const cx = boss.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = boss.y * TILE_SIZE + TILE_SIZE / 2;
      const objs: Phaser.GameObjects.GameObject[] = [];

      const shrine = this.add
        .image(cx, cy + 8, 'prop_shrine')
        .setOrigin(0.5, 0.72)
        .setScale(0.76)
        .setDepth(100 + boss.y * 10);
      objs.push(shrine);

      const sp = SPECIES[boss.speciesId];
      if (this.textures.exists(`kin_${boss.speciesId}`)) {
        const sprite = this.add
          .image(cx, cy - 10, `kin_${boss.speciesId}`)
          .setDisplaySize(54, 54)
          .setDepth(100 + boss.y * 10 + 4);
        this.tweens.add({
          targets: sprite,
          y: sprite.y - 6,
          duration: 1100,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
        objs.push(sprite);
      }

      const tag = this.add
        .text(cx, cy - 44, `★ ${sp?.name ?? boss.speciesId} (Lv.${boss.level})`, {
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#fde047',
          backgroundColor: 'rgba(15, 10, 35, 0.85)',
          padding: { x: 5, y: 2 },
          resolution: CRISP_TEXT_RES,
        })
        .setOrigin(0.5)
        .setDepth(610);
      objs.push(tag);

      this.mythicSprites.set(boss.id, { boss, objs });
    }
  }

  private refreshPickups() {
    this.pickupSprites.forEach((s) => s.destroy());
    this.pickupSprites.clear();
    this.activeMapPickupIds.clear();
    if (!this.mapDef || this.mapDef.pickups.length === 0) return;

    const available = this.mapDef.pickups.filter(
      (p) => !this.bridgeState.collectedPickups.includes(p.id),
    );
    if (available.length === 0) return;

    // Rare randomized chest spawns: ~18% chance per outdoor zone to find 1 hidden supply chest!
    const mapKey = this.mapDef.id;
    const now = Date.now();
    let roll = this.mapPickupRolls.get(mapKey);
    if (!roll || now - roll.rolledAt > 18 * 60_000) {
      const shouldSpawn = Math.random() < 0.18;
      const chosen = shouldSpawn
        ? available[Math.floor(Math.random() * available.length)].id
        : null;
      roll = { rolledAt: now, chosenId: chosen };
      this.mapPickupRolls.set(mapKey, roll);
    }

    if (!roll.chosenId) return;
    const p = available.find((item) => item.id === roll!.chosenId);
    if (!p) return;

    this.activeMapPickupIds.add(p.id);
    const img = this.add
      .image(p.x * TILE_SIZE + TILE_SIZE / 2, p.y * TILE_SIZE + TILE_SIZE / 2, 'prop_pickup')
      .setDepth(100 + p.y * 10 + 2);
    this.tweens.add({
      targets: img,
      y: img.y - 3,
      duration: 850,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.pickupSprites.set(p.id, img);
  }

  private refreshOreNodes() {
    this.oreSprites.forEach((o) => o.img.destroy());
    this.oreSprites.clear();
    this.activeOreIds.clear();
    if (!this.mapDef?.oreNodes || this.mapDef.oreNodes.length === 0) return;

    const now = Date.now();
    const mapId = this.mapDef.id;
    const isCave = mapId === 'glimmer_cavern';
    const isRockyBiome =
      mapId === 'rustcanyon_trail' ||
      mapId === 'frostspire_pass' ||
      mapId === 'cinderpeak_wastes';

    // Rare natural ore spawning: scarce outdoors (~30%, max 1), richer in rocky regions (~40%, max 2),
    // and noticeably more findable inside caves (~58%, 1-3 veins) — cached per 12-min zone window!
    const ROLL_TTL_MS = 12 * 60_000;
    let roll = this.mapOreRolls.get(mapId);
    if (!roll || now - roll.rolledAt > ROLL_TTL_MS) {
      const chance = isCave ? 0.58 : isRockyBiome ? 0.4 : 0.3;
      const maxActive = isCave ? 3 : isRockyBiome ? 2 : 1;
      const minActive = isCave ? 1 : 0;
      const shuffled = [...this.mapDef.oreNodes].sort(() => Math.random() - 0.5);
      const picked: string[] = [];
      for (const vein of shuffled) {
        if (picked.length >= maxActive) break;
        if (Math.random() < chance) picked.push(vein.id);
      }
      if (picked.length < minActive && shuffled.length > 0) {
        picked.push(shuffled[0].id);
      }
      roll = { rolledAt: now, ids: picked };
      this.mapOreRolls.set(mapId, roll);
    }

    for (const id of roll.ids) this.activeOreIds.add(id);

    for (const vein of this.mapDef.oreNodes) {
      if (!this.activeOreIds.has(vein.id)) continue;
      const depleted = now < (this.oreDepletedUntil.get(vein.id) ?? 0);
      const img = this.add
        .image(
          vein.x * TILE_SIZE + TILE_SIZE / 2,
          vein.y * TILE_SIZE + TILE_SIZE / 2 + 2,
          'prop_ore_vein',
        )
        .setDisplaySize(36, 36)
        .setDepth(100 + vein.y * 10 + 3);
      if (depleted) {
        img.setAlpha(0.28).setTint(0x475569);
      } else if (vein.tier === 'deep' || vein.tier === 'apex') {
        img.setTint(0xe0f2fe);
      }
      this.oreSprites.set(vein.id, { vein, img });
    }
  }

  private refreshClueSpots() {
    this.clueSpotObjs.forEach((c) => c.objs.forEach((o) => o.destroy()));
    this.clueSpotObjs.clear();
    if (!this.mapDef?.clueSpots) return;
    const activeIds = this.bridgeState.activeClueSpotIds ?? [];
    const inspectedIds = this.bridgeState.inspectedClues ?? [];

    for (const spot of this.mapDef.clueSpots) {
      const cx = spot.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = spot.y * TILE_SIZE + TILE_SIZE / 2 + 2;
      const depth = 100 + spot.y * 10 + 3;
      const isActive = activeIds.includes(spot.id);
      const isDone = inspectedIds.includes(spot.id);
      const objs: Phaser.GameObjects.GameObject[] = [];

      // Ground contact shadow
      objs.push(this.add.ellipse(cx, cy + 7, 22, 9, 0x0b1724, 0.38).setDepth(depth - 1));

      if ((spot.style === 'stone' || spot.style === 'cairn') && this.textures.exists('prop_mooring_stone')) {
        objs.push(
          this.add
            .image(cx, cy + 7, 'prop_mooring_stone')
            .setOrigin(0.5, 0.88)
            .setDisplaySize(28, 34)
            .setDepth(depth),
        );
      } else if (spot.style === 'stone') {
        objs.push(
          this.add
            .rectangle(cx, cy, 16, 20, 0x94a3b8, 1)
            .setStrokeStyle(1.6, 0x334155, 1)
            .setDepth(depth),
        );
        objs.push(
          this.add
            .rectangle(cx, cy - 3, 9, 6, 0x475569, 0.7)
            .setDepth(depth + 0.1),
        );
      } else if (spot.style === 'cairn') {
        objs.push(this.add.ellipse(cx, cy + 4, 18, 10, 0x64748b, 1).setStrokeStyle(1.4, 0x334155).setDepth(depth));
        objs.push(this.add.ellipse(cx, cy - 2, 13, 8, 0x94a3b8, 1).setStrokeStyle(1.3, 0x334155).setDepth(depth + 0.1));
        objs.push(this.add.ellipse(cx, cy - 7, 8, 5, 0xcbd5e1, 1).setStrokeStyle(1.1, 0x475569).setDepth(depth + 0.2));
      } else if (spot.style === 'plinth' && this.textures.exists('prop_crystal_plinth')) {
        const img = this.add
          .image(cx, cy + 7, 'prop_crystal_plinth')
          .setOrigin(0.5, 0.88)
          .setDisplaySize(28, 40)
          .setDepth(depth);
        if (isDone) img.setTint(0x94a3b8);
        objs.push(img);
      } else if (spot.style === 'lockbox' && this.textures.exists('prop_pickup')) {
        const img = this.add
          .image(cx, cy + 4, 'prop_pickup')
          .setOrigin(0.5, 0.78)
          .setDisplaySize(30, 28)
          .setDepth(depth);
        if (isDone) img.setTint(0x94a3b8).setAlpha(0.75);
        objs.push(img);
      } else if (this.textures.exists('prop_syndicate_relay')) {
        // Hand-painted wrought-iron & amethyst Aether Syndicate Listening Relay!
        const img = this.add
          .image(cx, cy + 8, 'prop_syndicate_relay')
          .setOrigin(0.5, 0.88)
          .setDisplaySize(26, 42)
          .setDepth(depth);
        if (isDone) img.setTint(0x64748b);
        objs.push(img);
      } else {
        // Fallback HD mooring stone if a texture is still loading
        objs.push(
          this.add
            .image(cx, cy + 7, 'prop_mooring_stone')
            .setOrigin(0.5, 0.88)
            .setDisplaySize(28, 34)
            .setDepth(depth),
        );
      }

      // Subtle golden exploration glint ONLY when the player currently holds the matching clue!
      if (isActive && !isDone) {
        const glow = this.add
          .circle(cx, cy - 3, 13, 0xfbbf24, 0.16)
          .setStrokeStyle(1.6, 0xfef08a, 0.85)
          .setDepth(depth + 0.4);
        this.tweens.add({
          targets: glow,
          scale: { from: 0.82, to: 1.24 },
          alpha: { from: 0.9, to: 0.22 },
          duration: 900,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
        objs.push(glow);
      }

      this.clueSpotObjs.set(spot.id, { spot, objs });
    }
  }

  private trySpawnWorldTreasureMap() {
    if (this.worldMapSpawn) {
      this.worldMapSpawn.objs.forEach((o) => o.destroy());
      this.worldMapSpawn = null;
    }
    if (!this.mapDef || this.mapDef.isInterior || !this.bridgeState.starterChosen) return;
    // Rare ~14% chance per outdoor zone visit for a rolled Treasure Map bottle to wash up / surface!
    if (Math.random() > 0.14) return;

    const candidates: Array<{ x: number; y: number }> = [];
    for (let y = 3; y < this.mapDef.height - 3; y++) {
      for (let x = 3; x < this.mapDef.width - 3; x++) {
        const t = this.mapDef.grid[y]?.[x];
        if (
          t === TILES.GRASS ||
          t === TILES.DIRT ||
          t === TILES.MOSS_FLOOR ||
          t === TILES.BEACH_SAND ||
          t === TILES.SNOW_FLOOR ||
          t === TILES.MARSH_FLOOR ||
          t === TILES.VOLCANO_FLOOR
        ) {
          if (Math.abs(x - this.playerTileX) + Math.abs(y - this.playerTileY) < 4) continue;
          if (this.mapDef.warps.some((w) => w.x === x && w.y === y)) continue;
          if (this.mapDef.npcs.some((n) => n.x === x && n.y === y)) continue;
          if (this.mapDef.pickups.some((p) => p.x === x && p.y === y)) continue;
          if (this.mapDef.oreNodes?.some((o) => o.x === x && o.y === y)) continue;
          if (this.mapDef.clueSpots?.some((c) => c.x === x && c.y === y)) continue;
          if (this.mapDef.mythics?.some((m) => m.x === x && m.y === y)) continue;
          if (this.mapDef.signs.some((s) => s.x === x && s.y === y)) continue;
          const adjOk = [
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0],
          ].some(([dx, dy]) => {
            const nt = this.mapDef.grid[y + dy]?.[x + dx];
            return nt !== undefined && !SOLID_TILES.has(nt);
          });
          if (!adjOk) continue;
          candidates.push({ x, y });
        }
      }
    }
    if (candidates.length === 0) return;
    const spot = candidates[Math.floor(Math.random() * candidates.length)];
    const cx = spot.x * TILE_SIZE + TILE_SIZE / 2;
    const cy = spot.y * TILE_SIZE + TILE_SIZE / 2;
    const depth = 100 + spot.y * 10 + 3;

    const glow = this.add.circle(cx, cy, 11, 0xfbbf24, 0.24).setStrokeStyle(1.4, 0xfef08a, 0.9).setDepth(depth);
    const scroll = this.add
      .rectangle(cx, cy, 14, 9, 0xf5e6c3, 1)
      .setStrokeStyle(1.4, 0x78350f)
      .setAngle(-18)
      .setDepth(depth + 0.2);
    const wax = this.add.circle(cx, cy, 2.6, 0xb91c1c, 1).setDepth(depth + 0.3);

    this.tweens.add({
      targets: [scroll, wax],
      y: cy - 3,
      duration: 850,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.tweens.add({
      targets: glow,
      scale: { from: 0.8, to: 1.25 },
      alpha: { from: 0.85, to: 0.22 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    this.worldMapSpawn = { x: spot.x, y: spot.y, objs: [glow, scroll, wax] };
  }

  private refreshNpcMarkers() {
    const activeQuests = this.bridgeState.activeQuests ?? [];
    const completedQuests = this.bridgeState.completedQuests ?? [];
    const readyNpcIds = this.bridgeState.questReadyNpcIds ?? [];
    const leadNpcIds = this.bridgeState.questLeadNpcIds ?? [];

    for (const entry of this.npcSprites) {
      if (!entry.marker) continue;
      const quest = getQuestForNpc(entry.npc.id);
      const isQuestTurnIn = readyNpcIds.includes(entry.npc.id);
      const isQuestLead = leadNpcIds.includes(entry.npc.id);
      const rankTier = this.bridgeState.rankTier ?? 0;
      const isQuestAvailable =
        !!quest &&
        this.bridgeState.starterChosen &&
        rankTier >= (quest.minRankTier ?? 0) &&
        !activeQuests.includes(quest.id) &&
        !completedQuests.includes(quest.id);
      const isUndefeatedTrainer =
        !!entry.npc.trainerTeam && !this.bridgeState.defeatedTrainers.includes(entry.npc.id);
      const isProfNeedStarter =
        entry.npc.role === 'professor' && !this.bridgeState.starterChosen;
      const isTradeAvailable =
        !!entry.npc.tradeOffer &&
        this.bridgeState.starterChosen &&
        !this.bridgeState.collectedPickups.includes(`trade_${entry.npc.tradeOffer.id}`);
      const isGiftAvailable =
        !!entry.npc.giftItem &&
        !this.bridgeState.collectedPickups.includes(`gift_${entry.npc.giftItem.id}`);

      if (isQuestTurnIn) {
        entry.marker.setText('✓').setColor('#4ade80').setVisible(true);
      } else if (isQuestLead) {
        entry.marker.setText('?').setColor('#fbbf24').setVisible(true);
      } else if (isQuestAvailable) {
        entry.marker.setText('?').setColor('#38bdf8').setVisible(true);
      } else if (isTradeAvailable) {
        entry.marker.setText('⇄').setColor('#22d3ee').setVisible(true);
      } else if (isGiftAvailable) {
        entry.marker.setText('★').setColor('#34d399').setVisible(true);
      } else if (isUndefeatedTrainer || isProfNeedStarter) {
        entry.marker.setText('!').setColor('#facc15').setVisible(true);
      } else {
        entry.marker.setVisible(false);
      }
    }
  }

  private refreshFollower() {
    this.followerSprite?.destroy();
    this.followerSprite = undefined;
    this.followerShadow?.destroy();
    this.followerShadow = undefined;
    const starterFollowerIds = new Set(['blazeling', 'finspark', 'bramblet']);
    const id = this.bridgeState.leadSpeciesId;
    if (!id || !starterFollowerIds.has(id)) {
      return;
    }
    const walkKey = `kin_${id}_walk`;
    const hasWalkSheet = this.textures.exists(walkKey);
    const texKey = hasWalkSheet ? walkKey : `kin_${id}`;
    if (!this.textures.exists(texKey)) return;

    const fx = this.prevTileX * TILE_SIZE + TILE_SIZE / 2;
    const fy = this.prevTileY * TILE_SIZE + TILE_SIZE - 2;
    this.followerShadow = this.add
      .ellipse(fx, fy - 1, 20, 7, 0x0f172a, 0.28)
      .setDepth(100 + this.prevTileY * 10 + 2);
    this.followerSprite = this.add
      .sprite(fx, fy, texKey, 0)
      .setOrigin(0.5, 0.9)
      .setDisplaySize(hasWalkSheet ? 38 : 34, hasWalkSheet ? 38 : 34)
      .setDepth(100 + this.prevTileY * 10 + 3);
    if (this.bridgeState.leadIsRadiant) {
      // Option B Aether-Touched opalescent pearl-lavender sheen on the walking follower!
      this.followerSprite.setTint(0xe9d5ff);
    }
    this.updateFollowerFacing(this.facing, false);
  }

  update(time: number, delta: number) {
    const dt = delta / 1000;
    if (this.waterOverlays.length > 0) {
      // Calm, tranquil pond ripple — gentle back-and-forth breeze shimmer rather than a rushing river
      for (const w of this.waterOverlays) {
        if (!w.sprite.active) continue;
        w.sprite.tilePositionX = w.speedX + Math.sin(time * 0.00085 + w.phase) * 12;
        w.sprite.tilePositionY = Math.cos(time * 0.00065 + w.phase) * 6;
      }
    }
    // Smoothly blend Sunset & Moonlit Night overlays frame-by-frame (zero instant snaps!)
    if (!this.mapDef?.isInterior && this.nightOverlay && this.nightOverlay.active) {
      const { sunset, night } = this.getTimeOfDayBlend();
      if (this.sunsetOverlay && this.sunsetOverlay.active) {
        this.sunsetOverlay.setAlpha(0);
      }
      // Natural Twilight Dusk (~0.56) -> Deeper Moonlit Night (0.72) so lamps & lit windows truly shine!
      this.nightOverlay.setAlpha(night * 0.72);

      const glowIntensity = Math.min(1, Math.max(night, sunset * 0.7));
      for (const item of this.nightLightHalos) {
        if (!item.halo.active) continue;
        const flicker = Math.sin(time * 0.003 + item.phase) * 0.03;
        const a = item.dayAlpha + (item.nightAlpha - item.dayAlpha) * glowIntensity + flicker;
        item.halo.setAlpha(Math.max(0.02, a));
      }
      for (const d of this.dayAtmosphereObjs) {
        if (!d.obj.active) continue;
        d.obj.setAlpha(d.baseAlpha * (1 - night * 0.92));
      }
    }

    this.updateLivingWorldAtmosphere(time, delta);

    // Soft distant meadow birdsong in peaceful outdoor village & meadow zones
    if (
      !this.bridgeState.paused &&
      !this.mapDef?.isInterior &&
      (this.mapDef?.id === 'sunmeadow_village' ||
        this.mapDef?.id === 'route_1' ||
        this.mapDef?.id === 'sunmeadow_orchard') &&
      time >= this.nextAmbientBirdAt
    ) {
      if (this.nextAmbientBirdAt > 0) {
        sfx.villageBird();
      }
      this.nextAmbientBirdAt = time + 16_000 + Math.floor(Math.random() * 10_000);
    }
    const worldW = (this.mapDef?.width ?? 20) * TILE_SIZE;
    const worldH = (this.mapDef?.height ?? 20) * TILE_SIZE;
    for (const p of this.particles) {
      p.dot.x += p.vx * dt + Math.sin(time * 0.002 + p.phase) * 0.16;
      p.dot.y += p.vy * dt;
      p.dot.alpha = 0.35 + 0.45 * Math.abs(Math.sin(time * 0.003 + p.phase));
      if (p.dot.y < 0) {
        p.dot.y = worldH;
        p.dot.x = Math.random() * worldW;
      } else if (p.dot.y > worldH) {
        p.dot.y = 0;
        p.dot.x = Math.random() * worldW;
      }
      if (p.dot.x < 0) p.dot.x = worldW;
      else if (p.dot.x > worldW) p.dot.x = 0;
    }

    // Restore any depleted Ore Veins whose respawn timer has elapsed
    if (this.oreSprites.size > 0) {
      const nowEpoch = Date.now();
      let restoredAny = false;
      this.oreSprites.forEach((rec, id) => {
        const until = this.oreDepletedUntil.get(id);
        if (until && nowEpoch >= until) {
          this.oreDepletedUntil.delete(id);
          restoredAny = true;
          if (rec.img.active) {
            rec.img.setAlpha(1);
            if (rec.vein.tier === 'deep' || rec.vein.tier === 'apex') rec.img.setTint(0xe0f2fe);
            else rec.img.clearTint();
          }
        }
      });
      if (restoredAny) this.saveOreRespawns();
    }

    if (!this.bridgeState.paused && !this.isWarping && !this.isApproachingTrainer && !this.isBusyFieldAction) {
      this.updateWanderingNpcs(time);
    }

    // Subtle, grounded idle tail-wag / shift using real animation frames (zero hopping or spinning!)
    if (
      this.followerSprite &&
      this.followerSprite.active &&
      !this.isMoving &&
      !this.bridgeState.paused &&
      !this.isWarping &&
      time >= this.nextFollowerIdleAt
    ) {
      this.nextFollowerIdleAt = time + 3200 + Math.floor(Math.random() * 2800);
      const id = this.bridgeState.leadSpeciesId;
      if (id && this.textures.exists(`kin_${id}_walk`) && !this.followerSprite.anims.isPlaying) {
        const fs = this.followerSprite;
        const baseFrame = this.getFollowerIdleFrame(this.followerDir);
        const wagFrame = baseFrame + (Math.random() > 0.5 ? 1 : 3);
        fs.setFrame(wagFrame);
        this.time.delayedCall(220, () => {
          if (fs.active && !this.isMoving && !fs.anims.isPlaying) {
            fs.setFrame(baseFrame);
          }
        });
      }
    }

    this.updateStoryGuideArrow(time);
    this.updateAnimatedFountains(time);
    this.chunkStreamer?.updateAroundCamera(this.cameras.main);

    if (
      this.bridgeState.paused ||
      this.isMoving ||
      this.isWarping ||
      this.isApproachingTrainer ||
      this.isBusyFieldAction ||
      !this.cursors
    ) {
      return;
    }

    let manualDir: 'up' | 'down' | 'left' | 'right' | null = this.virtualDir;
    if (!manualDir) {
      if (this.cursors.up.isDown || this.keys.W.isDown) manualDir = 'up';
      else if (this.cursors.down.isDown || this.keys.S.isDown) manualDir = 'down';
      else if (this.cursors.left.isDown || this.keys.A.isDown) manualDir = 'left';
      else if (this.cursors.right.isDown || this.keys.D.isDown) manualDir = 'right';
    }
    if (manualDir && this.isSittingOnBench) {
      this.standUpFromBench();
    }

    if (manualDir) {
      if (this.walkPath.length > 0 || this.pendingInteractTarget) {
        this.clearWalkPath();
      }
      this.facing = manualDir;
      const dx = manualDir === 'left' ? -1 : manualDir === 'right' ? 1 : 0;
      const dy = manualDir === 'up' ? -1 : manualDir === 'down' ? 1 : 0;
      const nextX = this.playerTileX + dx;
      const nextY = this.playerTileY + dy;

      if (this.canWalkTo(nextX, nextY)) {
        this.movePlayer(nextX, nextY, manualDir);
      } else {
        this.updateFollowerFacing(manualDir, false);
        this.stopPlayerAnim();
      }
      return;
    }

    // Hold left-mouse / touch on ground ahead of character to walk continuously
    if (this.isPointerHeld && time - this.pointerHoldStartTime >= 170) {
      const worldPt = this.cameras.main.getWorldPoint(
        this.heldPointerScreenX,
        this.heldPointerScreenY,
      );
      const playerCx = this.playerTileX * TILE_SIZE + TILE_SIZE / 2;
      const playerCy = this.playerTileY * TILE_SIZE + TILE_SIZE / 2;
      const dxPx = worldPt.x - playerCx;
      const dyPx = worldPt.y - playerCy;
      if (Math.hypot(dxPx, dyPx) >= TILE_SIZE * 0.45) {
        if (this.walkPath.length > 0 || this.pendingInteractTarget) {
          this.clearWalkPath();
        }
        const primary: 'up' | 'down' | 'left' | 'right' =
          Math.abs(dxPx) >= Math.abs(dyPx)
            ? dxPx > 0
              ? 'right'
              : 'left'
            : dyPx > 0
              ? 'down'
              : 'up';
        const secondary: ('up' | 'down' | 'left' | 'right') | null =
          Math.abs(dxPx) >= Math.abs(dyPx)
            ? Math.abs(dyPx) >= TILE_SIZE * 0.35
              ? dyPx > 0
                ? 'down'
                : 'up'
              : null
            : Math.abs(dxPx) >= TILE_SIZE * 0.35
              ? dxPx > 0
                ? 'right'
                : 'left'
              : null;

        const tryDir = (d: 'up' | 'down' | 'left' | 'right') => {
          const sx = d === 'left' ? -1 : d === 'right' ? 1 : 0;
          const sy = d === 'up' ? -1 : d === 'down' ? 1 : 0;
          const nx = this.playerTileX + sx;
          const ny = this.playerTileY + sy;
          if (this.canWalkTo(nx, ny)) {
            this.facing = d;
            this.movePlayer(nx, ny, d);
            return true;
          }
          return false;
        };

        if (!tryDir(primary)) {
          if (!secondary || !tryDir(secondary)) {
            this.facing = primary;
            this.updateFollowerFacing(primary);
            this.stopPlayerAnim();
          }
        }
        return;
      }
    }

    // Continue OSRS click/tap-to-move path if active
    if (this.walkPath.length > 0) {
      const nextStep = this.walkPath.shift()!;
      const dx = nextStep.x - this.playerTileX;
      const dy = nextStep.y - this.playerTileY;
      const stepDir: 'up' | 'down' | 'left' | 'right' =
        dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
      this.facing = stepDir;
      if (this.canWalkTo(nextStep.x, nextStep.y)) {
        this.movePlayer(nextStep.x, nextStep.y, stepDir);
      } else {
        this.updateFollowerFacing(stepDir, false);
        this.clearWalkPath();
        this.stopPlayerAnim();
      }
      return;
    }

    // Arrived at click-to-interact target!
    if (this.pendingInteractTarget) {
      const target = this.pendingInteractTarget;
      this.clearWalkPath();
      const dist = Math.abs(target.x - this.playerTileX) + Math.abs(target.y - this.playerTileY);
      if (dist === 1) {
        this.faceToward(target.x, target.y);
        this.handleInteract();
        return;
      }
    }

    if (this.clickMarker) {
      this.clickMarker.destroy();
      this.clickMarker = undefined;
    }

    this.stopPlayerAnim();
  }

  private stopPlayerAnim() {
    if (!this.playerSprite) return;
    this.playerSprite.anims.stop();
    const idleFrame = this.facing === 'down' ? 0 : this.facing === 'up' ? 3 : this.facing === 'left' ? 6 : 9;
    this.playerSprite.setFrame(idleFrame);
    this.stopFollowerAnim();
  }

  private getRankBarrierBlock(
    x: number,
    y: number,
  ): { requiredTier: number; gateName: string; message: string } | null {
    const rankTier = this.bridgeState.rankTier ?? (this.bridgeState.starterChosen ? 1 : 0);
    const visited = this.bridgeState.visitedMaps ?? [];
    if (
      this.mapDef.id === 'sunlit_clearing' &&
      y === 0 &&
      rankTier < 2 &&
      !visited.includes('whispering_woods')
    ) {
      return {
        requiredTier: 2,
        gateName: 'North Waystone Barrier',
        message:
          'An ancient Waystone Barrier hums across the northern trail! Earn Seeker rank by defeating Warden Apprentice Vance at the Sunlit Clearing shrine to pass into Whispering Woods.',
      };
    }
    if (
      this.mapDef.id === 'millbrook_town' &&
      x === this.mapDef.width - 1 &&
      rankTier < 3 &&
      !visited.includes('rustcanyon_trail')
    ) {
      return {
        requiredTier: 3,
        gateName: 'East Canyon Barrier',
        message:
          'The eastern Waystone seal answers only to a Binder of the Wildbound! Challenge Warden Lyra inside Millbrook’s Verdant Sanctum to earn Binder rank and open Rustcanyon Trail.',
      };
    }
    if (
      this.mapDef.id === 'sunken_coast' &&
      y === 0 &&
      rankTier < 4 &&
      !visited.includes('frostspire_pass')
    ) {
      return {
        requiredTier: 4,
        gateName: 'Frostspire Glacier Barrier',
        message:
          'Howling aurora winds seal the northern bridge! Earn Vanguard rank (4 regional Sigils) before ascending into Frostspire Pass.',
      };
    }
    if (
      this.mapDef.id === 'cinderpeak_wastes' &&
      y === 0 &&
      rankTier < 5 &&
      !visited.includes('astral_summit')
    ) {
      return {
        requiredTier: 5,
        gateName: 'Celestial Summit Barrier',
        message:
          'Only a full Warden of the Wildbound (6+ regional Sigils) may ascend the starlit stairs to Celestial Summit and challenge Grand Champion Aurelia!',
      };
    }
    return null;
  }

  private canWalkToSilent(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.mapDef.width || y >= this.mapDef.height) return false;
    if (this.mapDef.id === 'sunmeadow_village' && y === 0 && !this.bridgeState.starterChosen) {
      return false;
    }
    if (this.getRankBarrierBlock(x, y)) {
      return false;
    }
    const tile = this.mapDef.grid[y][x];
    if (SOLID_TILES.has(tile)) return false;
    if (this.blockedPropTiles.has(`${x},${y}`)) return false;
    if (this.npcSprites.length > 0) {
      if (this.npcSprites.some((e) => e.tileX === x && e.tileY === y)) return false;
    } else if (this.mapDef.npcs.some((n) => n.x === x && n.y === y)) {
      return false;
    }
    if (
      this.mapDef.mythics?.some(
        (m) => m.x === x && m.y === y && !this.bridgeState.defeatedMythics.includes(m.id),
      )
    ) {
      return false;
    }
    if (
      this.mapDef.pickups.some(
        (p) =>
          p.x === x &&
          p.y === y &&
          this.activeMapPickupIds.has(p.id) &&
          !this.bridgeState.collectedPickups.includes(p.id),
      )
    ) {
      return false;
    }
    if (this.mapDef.oreNodes?.some((v) => v.x === x && v.y === y && this.activeOreIds.has(v.id))) {
      return false;
    }
    if (this.mapDef.clueSpots?.some((c) => c.x === x && c.y === y)) {
      return false;
    }
    if (this.worldMapSpawn && this.worldMapSpawn.x === x && this.worldMapSpawn.y === y) {
      return false;
    }
    return true;
  }

  private canWalkTo(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.mapDef.width || y >= this.mapDef.height) return false;
    if (this.mapDef.id === 'sunmeadow_village' && y === 0 && !this.bridgeState.starterChosen) {
      gameBus.emit('blocked:no_starter', {});
      return false;
    }
    const barrier = this.getRankBarrierBlock(x, y);
    if (barrier) {
      gameBus.emit('blocked:rank_gate', barrier);
      return false;
    }
    return this.canWalkToSilent(x, y);
  }

  private movePlayer(nextX: number, nextY: number, dir: 'up' | 'down' | 'left' | 'right') {
    this.isMoving = true;
    this.prevTileX = this.playerTileX;
    this.prevTileY = this.playerTileY;
    this.playerTileX = nextX;
    this.playerTileY = nextY;

    const sprinting = this.virtualSprint || (this.keys?.SHIFT?.isDown ?? false);
    const duration = sprinting ? 112 : 165;

    const playKey = this.anims.exists(`player_${dir}`) ? `player_${dir}` : `char_0_${dir}`;
    this.playerSprite.anims.play(playKey, true);
    this.playerSprite.setDepth(100 + nextY * 10 + 5);

    if (this.followerSprite) {
      const fDestX = this.prevTileX * TILE_SIZE + TILE_SIZE / 2;
      const fDestY = this.prevTileY * TILE_SIZE + TILE_SIZE - 2;
      this.updateFollowerFacing(dir, true);
      this.followerSprite.setDepth(100 + this.prevTileY * 10 + 3);
      this.tweens.killTweensOf(this.followerSprite);

      // Smooth, grounded walk glide synced with the true 4-frame leg & tail walk cycle!
      this.tweens.add({
        targets: this.followerSprite,
        x: fDestX,
        y: fDestY,
        duration,
        ease: 'Linear',
      });
      if (this.followerShadow && this.followerShadow.active) {
        this.followerShadow.setDepth(100 + this.prevTileY * 10 + 2);
        this.tweens.killTweensOf(this.followerShadow);
        this.tweens.add({
          targets: this.followerShadow,
          x: fDestX,
          y: fDestY - 1,
          duration,
          ease: 'Linear',
        });
      }
      this.nextFollowerIdleAt = this.time.now + 2400 + Math.floor(Math.random() * 2000);
    }

    const destX = nextX * TILE_SIZE + TILE_SIZE / 2;
    const destY = nextY * TILE_SIZE + TILE_SIZE;

    // Tactile footstep dust puffs on dirt/sand trails (especially when sprinting!)
    const steppedTile = this.mapDef.grid[nextY]?.[nextX];
    if (
      !this.mapDef.isInterior &&
      (steppedTile === TILES.DIRT || steppedTile === TILES.BEACH_SAND || sprinting) &&
      steppedTile !== TILES.TALL_GRASS_A &&
      steppedTile !== TILES.TALL_GRASS_B
    ) {
      const puffCount = sprinting ? 3 : 2;
      const dustCol = steppedTile === TILES.BEACH_SAND ? 0xfef3c7 : 0xd6c29f;
      for (let i = 0; i < puffCount; i++) {
        const puff = this.add
          .circle(
            this.prevTileX * TILE_SIZE + TILE_SIZE / 2 + (Math.random() - 0.5) * 10,
            this.prevTileY * TILE_SIZE + TILE_SIZE - 4,
            2.4 + Math.random() * 1.4,
            dustCol,
            0.55,
          )
          .setDepth(100 + this.prevTileY * 10 + 4);
        this.tweens.add({
          targets: puff,
          x: puff.x + (Math.random() - 0.5) * 10,
          y: puff.y - 6 - Math.random() * 4,
          scale: 1.9,
          alpha: 0,
          duration: 280 + Math.random() * 80,
          ease: 'Quad.easeOut',
          onComplete: () => puff.destroy(),
        });
      }
    }

    // Rustle tall grass visibly on the specific tile the player steps into!
    if (steppedTile === TILES.TALL_GRASS_A || steppedTile === TILES.TALL_GRASS_B) {
      const swayDir = dir === 'left' ? -1 : dir === 'right' ? 1 : (nextX + nextY) % 2 === 0 ? 1 : -1;
      const grassTile = this.grassTileMap.get(`${nextX},${nextY}`);
      if (grassTile && grassTile.active) {
        grassTile.setFrame(TILES.TALL_GRASS_B);
        this.tweens.add({
          targets: grassTile,
          scaleX: 1.24,
          scaleY: 0.78,
          angle: swayDir * 11,
          duration: 130,
          yoyo: true,
          ease: 'Sine.easeOut',
          onComplete: () => {
            if (grassTile.active) grassTile.setAngle(0);
          },
        });
        this.time.delayedCall(280, () => {
          if (grassTile.active) grassTile.setFrame(TILES.TALL_GRASS_A);
        });
      } else if (this.textures.exists('prop_tall_grass')) {
        // Drastic, natural two-sided weed parting around the player's boots & ankles as you wade through!
        const leftTuft = this.add
          .image(destX - 5, destY - 2, 'prop_tall_grass')
          .setOrigin(0.5, 0.88)
          .setDisplaySize(TILE_SIZE * 0.96, TILE_SIZE * 0.96)
          .setDepth(100 + nextY * 10 + 6);
        const rightTuft = this.add
          .image(destX + 5, destY - 2, 'prop_tall_grass')
          .setOrigin(0.5, 0.88)
          .setFlipX(true)
          .setDisplaySize(TILE_SIZE * 0.96, TILE_SIZE * 0.96)
          .setDepth(100 + nextY * 10 + 6);

        this.tweens.add({
          targets: leftTuft,
          x: destX - 15,
          angle: -30,
          scaleX: leftTuft.scaleX * 1.18,
          scaleY: leftTuft.scaleY * 0.72,
          duration: 155,
          yoyo: true,
          ease: 'Back.easeOut',
          onComplete: () => {
            this.tweens.add({
              targets: leftTuft,
              alpha: 0,
              duration: 180,
              onComplete: () => leftTuft.destroy(),
            });
          },
        });
        this.tweens.add({
          targets: rightTuft,
          x: destX + 15,
          angle: 30,
          scaleX: rightTuft.scaleX * 1.18,
          scaleY: rightTuft.scaleY * 0.72,
          duration: 155,
          yoyo: true,
          ease: 'Back.easeOut',
          onComplete: () => {
            this.tweens.add({
              targets: rightTuft,
              alpha: 0,
              duration: 180,
              onComplete: () => rightTuft.destroy(),
            });
          },
        });
      }
      // Lively swaying grass-blade & leaf rustle burst scattering left & right around boots
      const colors = [0x4ade80, 0x86efac, 0x22c55e, 0xbef264, 0xd9f99d];
      for (let i = 0; i < 7; i++) {
        const spread = i - 3;
        const leaf = this.add
          .ellipse(destX + spread * 4.5, destY - 6, 5.5, 2.5, colors[i % colors.length], 0.96)
          .setAngle(spread * 24)
          .setDepth(100 + nextY * 10 + 7);
        this.tweens.add({
          targets: leaf,
          x: leaf.x + spread * 8.5 + (Math.random() - 0.5) * 6,
          y: leaf.y - 12 - Math.random() * 9,
          angle: leaf.angle + (i % 2 === 0 ? 65 : -65),
          alpha: 0,
          duration: 360 + Math.random() * 90,
          ease: 'Quad.easeOut',
          onComplete: () => leaf.destroy(),
        });
      }
    }

    if (this.playerLabel) {
      this.tweens.add({
        targets: this.playerLabel,
        x: destX,
        y: destY - 49,
        duration,
        ease: 'Linear',
      });
    }

    this.tweens.add({
      targets: this.playerSprite,
      x: destX,
      y: destY,
      duration,
      ease: 'Linear',
      onComplete: () => {
        this.isMoving = false;
        this.stepCount += 1;
        this.onStepComplete(nextX, nextY);
      },
    });
  }

  private onStepComplete(x: number, y: number) {
    const warp = this.mapDef.warps.find((w) => w.x === x && w.y === y);
    if (warp && !this.isWarping && this.time.now >= this.warpCooldownUntil) {
      if (
        (warp.targetMap === 'sanctuary_lodge' ||
          warp.targetMap === 'healing_clinic' ||
          warp.targetMap === 'outfitter_shop') &&
        !this.mapDef.isInterior
      ) {
        this.sanctuaryReturnTarget = { mapId: this.mapDef.id, tileX: x, tileY: y + 1 };
        try {
          window.localStorage.setItem('wildbound_return_target', JSON.stringify(this.sanctuaryReturnTarget));
        } catch {
          // ignore
        }
      }
      if (
        this.mapDef.id === 'sanctuary_lodge' ||
        this.mapDef.id === 'healing_clinic' ||
        this.mapDef.id === 'outfitter_shop'
      ) {
        this.loadMap(
          this.sanctuaryReturnTarget.mapId,
          this.sanctuaryReturnTarget.tileX,
          this.sanctuaryReturnTarget.tileY,
          'down',
          true,
        );
        return;
      }
      this.loadMap(warp.targetMap, warp.targetX, warp.targetY, warp.targetFacing ?? this.facing, true);
      return;
    }

    gameBus.emit('player:moved', {
      mapId: this.mapDef.id,
      tileX: x,
      tileY: y,
      facing: this.facing,
    });
    this.updateActiveRegionZone(x, y, true);
    this.checkWaystoneProximity();
    this.updateProximityHints();

    // Check whether a field trainer spots the player for a first-time or random-timer rematch challenge!
    if (this.checkTrainerSight(x, y)) {
      return;
    }

    const tile = this.mapDef.grid[y][x];
    if (
      (tile === TILES.TALL_GRASS_A || tile === TILES.TALL_GRASS_B) &&
      this.bridgeState.starterChosen &&
      this.mapDef.encounters.length > 0 &&
      this.stepCount >= 4
    ) {
      if (Math.random() < 0.115) {
        this.stepCount = 0;
        this.clearWalkPath();
        this.stopPlayerAnim();
        const roll = this.rollWildEncounter();
        if (roll) {
          this.isMoving = true;
          // Classic Pokemon-style "!" alert pop over the player before Battle Transition!
          const alertTxt = this.add
            .text(this.playerSprite.x, this.playerSprite.y - 54, '!', {
              fontFamily: '"Press Start 2P", monospace',
              fontSize: '15px',
              color: '#fef08a',
              backgroundColor: '#dc2626',
              padding: { x: 6, y: 3 },
              resolution: CRISP_TEXT_RES,
            })
            .setOrigin(0.5)
            .setDepth(650);
          this.cameras.main.flash(260, 255, 255, 255);
          this.time.delayedCall(300, () => {
            alertTxt.destroy();
            this.isMoving = false;
            gameBus.emit('encounter:wild', {
              speciesId: roll.speciesId,
              level: roll.level,
              battleBg: this.mapDef.battleBg,
              zoneName: this.mapDef.name,
            });
          });
        }
      }
    }
  }

  private rollWildEncounter(): { speciesId: string; level: number } | null {
    const totalWeight = this.mapDef.encounters.reduce((acc, e) => acc + e.weight, 0);
    let r = Math.random() * totalWeight;
    for (const entry of this.mapDef.encounters) {
      r -= entry.weight;
      if (r <= 0) {
        const level =
          entry.minLevel + Math.floor(Math.random() * (entry.maxLevel - entry.minLevel + 1));
        return { speciesId: entry.speciesId, level };
      }
    }
    return null;
  }

  private canNpcStepTo(x: number, y: number, selfId: string): boolean {
    if (x < 2 || y < 2 || x >= this.mapDef.width - 2 || y >= this.mapDef.height - 2) return false;
    const tile = this.mapDef.grid[y]?.[x];
    if (tile === undefined || SOLID_TILES.has(tile)) return false;
    if (tile === TILES.DOOR || tile === TILES.EXIT_RUG) return false;
    if (this.mapDef.warps.some((w) => w.x === x && w.y === y)) return false;
    if (x === this.playerTileX && y === this.playerTileY) return false;
    if (this.followerSprite && x === this.prevTileX && y === this.prevTileY) return false;
    if (this.npcSprites.some((e) => e.npc.id !== selfId && e.tileX === x && e.tileY === y)) return false;
    if (
      this.mapDef.pickups.some(
        (p) =>
          p.x === x &&
          p.y === y &&
          this.activeMapPickupIds.has(p.id) &&
          !this.bridgeState.collectedPickups.includes(p.id),
      )
    ) {
      return false;
    }
    if (
      this.mapDef.mythics?.some(
        (m) => m.x === x && m.y === y && !this.bridgeState.defeatedMythics.includes(m.id),
      )
    ) {
      return false;
    }
    if (this.mapDef.oreNodes?.some((o) => o.x === x && o.y === y && this.activeOreIds.has(o.id))) return false;
    if (this.mapDef.clueSpots?.some((c) => c.x === x && c.y === y)) return false;
    if (this.worldMapSpawn && this.worldMapSpawn.x === x && this.worldMapSpawn.y === y) return false;
    return true;
  }

  private moveNpcOneTile(
    entry: OverworldScene['npcSprites'][number],
    nextX: number,
    nextY: number,
    dir: 'up' | 'down' | 'left' | 'right',
    duration: number,
    onDone?: () => void,
  ) {
    entry.isMoving = true;
    entry.facing = dir;
    entry.tileX = nextX;
    entry.tileY = nextY;

    const animKey = `npc_${entry.spriteId}_${dir}`;
    if (entry.npc.petSpeciesId) {
      entry.sprite.setFlipX(dir === 'left');
    } else if (this.anims.exists(animKey)) {
      entry.sprite.setFlipX(false);
      entry.sprite.anims.play(animKey, true);
      entry.sprite.setDisplaySize(38, 56);
    } else {
      entry.sprite.setFlipX(dir === 'left');
    }

    const destX = nextX * TILE_SIZE + TILE_SIZE / 2;
    const destY = nextY * TILE_SIZE + TILE_SIZE;
    entry.sprite.setDepth(100 + nextY * 10 + 4);
    entry.shadow?.setDepth(100 + nextY * 10 + 1);

    if (entry.shadow) {
      this.tweens.add({ targets: entry.shadow, x: destX + 2, y: destY - 2, duration, ease: 'Linear' });
    }
    if (entry.label) {
      this.tweens.add({ targets: entry.label, x: destX, y: destY - 49, duration, ease: 'Linear' });
    }
    if (entry.marker) {
      this.tweens.add({ targets: entry.marker, x: destX, y: destY - 66, duration, ease: 'Linear' });
    }
    this.tweens.add({
      targets: entry.sprite,
      x: destX,
      y: destY + 2,
      duration,
      ease: 'Linear',
      onComplete: () => {
        entry.isMoving = false;
        if (entry.sprite.active) {
          this.setNpcFacing(entry, dir);
        }
        onDone?.();
      },
    });
  }

  private updateWanderingNpcs(time: number) {
    if (this.bridgeState.paused || this.bridgeState.dialogueOpen || this.isApproachingTrainer) {
      return;
    }
    const dirs: Array<{ dir: 'up' | 'down' | 'left' | 'right'; dx: number; dy: number }> = [
      { dir: 'up', dx: 0, dy: -1 },
      { dir: 'down', dx: 0, dy: 1 },
      { dir: 'left', dx: -1, dy: 0 },
      { dir: 'right', dx: 1, dy: 0 },
    ];
    const activeFishermanIds = new Set(this.activeFishermen.map((f) => f.entry.npc.id));
    for (const entry of this.npcSprites) {
      // Dedicated living fishermen are controlled exclusively by the shoreline fishing loop so lookAround never spins them away from the water!
      if (activeFishermanIds.has(entry.npc.id)) continue;
      if (entry.isMoving || time < entry.nextMoveAt) continue;
      // If a trainer is standing right next to the player, stay put facing them instead of walking away!
      const manhattan =
        Math.abs(entry.tileX - this.playerTileX) + Math.abs(entry.tileY - this.playerTileY);
      if (entry.npc.trainerTeam && manhattan <= 1) {
        const facePlayer: 'up' | 'down' | 'left' | 'right' =
          this.playerTileX > entry.tileX
            ? 'right'
            : this.playerTileX < entry.tileX
              ? 'left'
              : this.playerTileY > entry.tileY
                ? 'down'
                : 'up';
        this.setNpcFacing(entry, facePlayer);
        entry.nextMoveAt = time + 1200;
        continue;
      }
      if (
        this.pendingInteractTarget &&
        this.pendingInteractTarget.x === entry.tileX &&
        this.pendingInteractTarget.y === entry.tileY
      ) {
        continue;
      }

      // 1. Dedicated Patrol Path behavior (walk smoothly along assigned waypoints!)
      const path = entry.npc.patrolPath;
      if (path && path.length >= 2) {
        let wp = path[entry.patrolIdx % path.length];
        if (entry.tileX === wp.x && entry.tileY === wp.y) {
          entry.patrolIdx = (entry.patrolIdx + 1) % path.length;
          wp = path[entry.patrolIdx];
          // Brief natural pause at each waypoint turn
          entry.nextMoveAt = time + 1100 + Math.floor(Math.random() * 1400);
          continue;
        }
        const ddx = wp.x - entry.tileX;
        const ddy = wp.y - entry.tileY;
        let stepX = entry.tileX;
        let stepY = entry.tileY;
        let dir: 'up' | 'down' | 'left' | 'right' = entry.facing;
        if (Math.abs(ddx) >= Math.abs(ddy)) {
          stepX += ddx > 0 ? 1 : -1;
          dir = ddx > 0 ? 'right' : 'left';
        } else {
          stepY += ddy > 0 ? 1 : -1;
          dir = ddy > 0 ? 'down' : 'up';
        }
        if (this.canNpcStepTo(stepX, stepY, entry.npc.id)) {
          entry.nextMoveAt = time + 420;
          this.moveNpcOneTile(entry, stepX, stepY, dir, 270);
        } else {
          // Blocked momentarily by player/NPC — turn toward direction & retry shortly
          this.setNpcFacing(entry, dir);
          entry.nextMoveAt = time + 900;
        }
        continue;
      }

      // 2. Stationary Look-Around behavior (turn smoothly to glance up/down/left/right!)
      if (entry.npc.lookAround && !(entry.npc.wanderRadius && entry.npc.wanderRadius > 0)) {
        entry.nextMoveAt = time + 2400 + Math.floor(Math.random() * 2800);
        const choice = dirs[Math.floor(Math.random() * dirs.length)];
        this.setNpcFacing(entry, choice.dir);
        continue;
      }

      // 3. Free Wander within wanderRadius
      const radius = entry.npc.wanderRadius ?? 0;
      if (radius <= 0) continue;
      entry.nextMoveAt = time + 2200 + Math.floor(Math.random() * 3200);

      const choice = dirs[Math.floor(Math.random() * dirs.length)];
      if (Math.random() < 0.32) {
        this.setNpcFacing(entry, choice.dir);
        continue;
      }
      const nx = entry.tileX + choice.dx;
      const ny = entry.tileY + choice.dy;
      const distFromHome = Math.max(Math.abs(nx - entry.homeX), Math.abs(ny - entry.homeY));
      if (distFromHome > radius) continue;
      if (!this.canNpcStepTo(nx, ny, entry.npc.id)) continue;
      this.moveNpcOneTile(entry, nx, ny, choice.dir, 260);
    }
  }

  private checkTrainerSight(playerX: number, playerY: number): boolean {
    if (!this.bridgeState.starterChosen || this.isApproachingTrainer || this.bridgeState.paused) {
      return false;
    }
    const now = Date.now();
    for (const entry of this.npcSprites) {
      const npc = entry.npc;
      if (!npc.trainerTeam || npc.role !== 'trainer') continue;
      if (entry.isMoving) continue;
      if (now < (this.trainerSightCooldownUntil.get(npc.id) ?? 0)) continue;

      const range = npc.sightRange ?? 4;
      let dx = 0;
      let dy = 0;
      let dist = 0;
      if (entry.facing === 'up' && playerX === entry.tileX && playerY < entry.tileY) {
        dy = -1;
        dist = entry.tileY - playerY;
      } else if (entry.facing === 'down' && playerX === entry.tileX && playerY > entry.tileY) {
        dy = 1;
        dist = playerY - entry.tileY;
      } else if (entry.facing === 'left' && playerY === entry.tileY && playerX < entry.tileX) {
        dx = -1;
        dist = entry.tileX - playerX;
      } else if (entry.facing === 'right' && playerY === entry.tileY && playerX > entry.tileX) {
        dx = 1;
        dist = playerX - entry.tileX;
      } else {
        continue;
      }

      if (dist < 1 || dist > range) continue;

      // Verify line-of-sight tiles strictly between trainer and player are unobstructed
      let clear = true;
      for (let step = 1; step < dist; step++) {
        const cx = entry.tileX + dx * step;
        const cy = entry.tileY + dy * step;
        const tile = this.mapDef.grid[cy]?.[cx];
        if (tile === undefined || SOLID_TILES.has(tile)) {
          clear = false;
          break;
        }
        if (this.npcSprites.some((o) => o.npc.id !== npc.id && o.tileX === cx && o.tileY === cy)) {
          clear = false;
          break;
        }
        if (
          this.mapDef.oreNodes?.some((o) => o.x === cx && o.y === cy) ||
          this.mapDef.clueSpots?.some((c) => c.x === cx && c.y === cy) ||
          this.mapDef.pickups.some(
            (p) => p.x === cx && p.y === cy && !this.bridgeState.collectedPickups.includes(p.id),
          ) ||
          (this.worldMapSpawn && this.worldMapSpawn.x === cx && this.worldMapSpawn.y === cy)
        ) {
          clear = false;
          break;
        }
      }
      if (!clear) continue;

      // Once a trainer has been defeated, they will NEVER ambush/re-challenge you automatically
      if (this.bridgeState.defeatedTrainers.includes(npc.id)) continue;

      const triggerProb = npc.challengeChance ?? 0.72;
      if (triggerProb <= 0) continue;

      // Brief glance cooldown regardless of roll so walking past doesn't spam-roll every step
      this.trainerSightCooldownUntil.set(npc.id, now + 15_000);
      if (Math.random() >= triggerProb) continue;

      this.beginTrainerApproach(entry, dx, dy, dist, false);
      return true;
    }
    return false;
  }

  private beginTrainerApproach(
    entry: OverworldScene['npcSprites'][number],
    dx: number,
    dy: number,
    dist: number,
    isRematch: boolean,
  ) {
    this.isApproachingTrainer = true;
    this.clearWalkPath();
    this.stopPlayerAnim();
    sfx.encounter();

    const dir: 'up' | 'down' | 'left' | 'right' =
      dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
    this.setNpcFacing(entry, dir);

    // Hide the standing marker so it NEVER doubles or glitches behind the alert bubble!
    entry.marker?.setVisible(false);

    // Single crisp RPG alert "!" bubble above the trainer who spotted you
    const alertTxt = this.add
      .text(entry.sprite.x, entry.sprite.y - 68, '!', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '14px',
        color: '#fef08a',
        backgroundColor: '#dc2626',
        padding: { x: 6, y: 3 },
        resolution: CRISP_TEXT_RES,
      })
      .setOrigin(0.5)
      .setDepth(660);

    this.tweens.add({
      targets: alertTxt,
      y: alertTxt.y - 8,
      duration: 180,
      yoyo: true,
      ease: 'Sine.easeOut',
    });

    const walkSteps = Math.max(0, dist - 1);
    const walkNext = (remaining: number) => {
      if (remaining <= 0) {
        this.faceToward(entry.tileX, entry.tileY);
        this.setNpcFacing(entry, dir);
        entry.nextMoveAt = this.time.now + 8000;
        this.time.delayedCall(100, () => {
          if (alertTxt.active) alertTxt.destroy();
          this.isApproachingTrainer = false;
          entry.nextMoveAt = this.time.now + 8000;
          this.refreshNpcMarkers();
          gameBus.emit('interact:npc', { npc: entry.npc, isRematch });
        });
        return;
      }
      const nx = entry.tileX + dx;
      const ny = entry.tileY + dy;
      this.moveNpcOneTile(entry, nx, ny, dir, 165, () => {
        walkNext(remaining - 1);
      });
    };

    // Cleanly dismiss the alert bubble right before the trainer walks over (zero laggy double-marker!)
    this.time.delayedCall(340, () => {
      if (alertTxt.active) alertTxt.destroy();
      walkNext(walkSteps);
    });
  }

  private handleInteract() {
    const dx = this.facing === 'left' ? -1 : this.facing === 'right' ? 1 : 0;
    const dy = this.facing === 'up' ? -1 : this.facing === 'down' ? 1 : 0;
    const tx = this.playerTileX + dx;
    const ty = this.playerTileY + dy;

    const npcEntry = this.npcSprites.find((n) => n.tileX === tx && n.tileY === ty);
    if (npcEntry) {
      const faceBack: 'up' | 'down' | 'left' | 'right' =
        this.facing === 'left'
          ? 'right'
          : this.facing === 'right'
            ? 'left'
            : this.facing === 'up'
              ? 'down'
              : 'up';
      this.setNpcFacing(npcEntry, faceBack);
      gameBus.emit('interact:npc', { npc: npcEntry.npc });
      return;
    }

    // Check Mythic Guardian Boss Shrines
    const mythicBoss = this.mapDef.mythics?.find(
      (m) => m.x === tx && m.y === ty && !this.bridgeState.defeatedMythics.includes(m.id),
    );
    if (mythicBoss) {
      gameBus.emit('interact:mythic', { boss: mythicBoss });
      return;
    }

    const pickup = this.mapDef.pickups.find(
      (p) =>
        p.x === tx &&
        p.y === ty &&
        this.activeMapPickupIds.has(p.id) &&
        !this.bridgeState.collectedPickups.includes(p.id),
    );
    if (pickup) {
      gameBus.emit('interact:pickup', { pickup });
      return;
    }

    const oreVein = this.mapDef.oreNodes?.find(
      (v) => v.x === tx && v.y === ty && this.activeOreIds.has(v.id),
    );
    if (oreVein) {
      const now = Date.now();
      const until = this.oreDepletedUntil.get(oreVein.id) ?? 0;
      if (now < until) {
        gameBus.emit('interact:sign', {
          text: `This Ore Vein has been mined clean—fresh minerals will surface in ${this.formatRemainingOreTime(until - now)}.`,
        });
      } else {
        gameBus.emit('interact:ore_vein', { vein: oreVein });
      }
      return;
    }

    const clueSpot = this.mapDef.clueSpots?.find((c) => c.x === tx && c.y === ty);
    if (clueSpot) {
      gameBus.emit('interact:clue_spot', { spot: clueSpot });
      return;
    }

    const bench = this.sittableBenches.find((b) => b.tileX === tx && b.tileY === ty);
    if (bench) {
      this.sitOnBench(bench);
      return;
    }

    if (this.bridgeState.hasHarvestingSkill) {
      const mushSpot = this.mushroomSpots.find((m) => m.tileX === tx && m.tileY === ty);
      if (mushSpot) {
        this.forageMushroomSpot(mushSpot);
        return;
      }

      const fruitTree = this.harvestableTrees.find((tr) => tr.tileX === tx && tr.tileY === ty);
      if (fruitTree) {
        this.shakeAndHarvestTree(fruitTree);
        return;
      }
    }

    if (this.worldMapSpawn && this.worldMapSpawn.x === tx && this.worldMapSpawn.y === ty) {
      this.worldMapSpawn.objs.forEach((o) => o.destroy());
      this.worldMapSpawn = null;
      gameBus.emit('interact:world_treasure_map', {
        mapId: this.mapDef.id,
        zoneName: this.mapDef.name,
      });
      return;
    }

    const sign = this.mapDef.signs.find((s) => s.x === tx && s.y === ty);
    if (sign) {
      gameBus.emit('interact:sign', { text: sign.text });
      return;
    }

    const tile = this.mapDef.grid[ty]?.[tx];
    if (tile === TILES.STARTER_TABLE) gameBus.emit('interact:starter_table', {});
    else if (tile === TILES.FOUNTAIN) gameBus.emit('interact:fountain', {});
    else if (tile === TILES.VAULT_PC) gameBus.emit('interact:vault', {});
    else if (tile === TILES.WAYSTONE) gameBus.emit('interact:waystone', { mapId: this.mapDef.id });
    else if (tile === TILES.WATER_A || tile === TILES.WATER_B) {
      if (this.bridgeState.hasFishingRod) {
        this.startFishingCast(tx, ty);
      } else {
        gameBus.emit('interact:sign', {
          text: 'Ripples shimmer across the water—fish dart just beneath the surface. You’ll need a Fishing Rod to cast a line here.',
        });
      }
    }
  }
}
