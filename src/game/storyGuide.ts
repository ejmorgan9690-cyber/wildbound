import { MAPS } from './maps';
import type { MapId, PlayerProgress } from '../shared/types';

export interface StoryGuideObjective {
  chapter: string;
  title: string;
  objective: string;
  targetMap: MapId;
  /** Optional exact tile on targetMap; if omitted, resolves by NPC/spot/pickup or map center */
  targetTileX?: number;
  targetTileY?: number;
  targetNpcId?: string;
  targetClueSpotId?: string;
  targetPickupId?: string;
}

/**
 * Resolves the player's current active Main Story objective (NEVER side quests or mysteries).
 * Players discover side quests on their own; this only guides the main story arc!
 */
export function getActiveStoryObjective(progress: PlayerProgress): StoryGuideObjective | null {
  const active = progress.activeQuests ?? [];
  const completed = progress.completedQuests ?? [];
  const defeated = progress.defeatedTrainers ?? [];
  const inspected = progress.inspectedClues ?? [];
  const collected = progress.collectedPickups ?? [];
  const sigils = progress.sigils ?? [];

  // Chapter 1: Bonding Rite (before choosing first Wildkin starter)
  if (progress.party.length === 0) {
    return {
      chapter: 'CHAPTER 1',
      title: 'The Bonding Rite',
      objective: 'Visit Elder Rowan inside the Wildbound Guildhall in Sunmeadow Village',
      targetMap: 'wayfarer_lab',
      targetNpcId: 'prof_rowan',
    };
  }

  // Chapter 2A: Shadows in the Orchard
  if (!completed.includes('story_orchard_lens')) {
    if (!active.includes('story_orchard_lens')) {
      return {
        chapter: 'CHAPTER 2',
        title: 'Shadows in the Orchard',
        objective: 'Speak with Elder Maeve in Blossom Orchard (west of Sunmeadow Village)',
        targetMap: 'orchard_cottage',
        targetNpcId: 'orchard_elder_maeve',
      };
    }
    if (!defeated.includes('syndicate_ronan')) {
      return {
        chapter: 'CHAPTER 2',
        title: 'Shadows in the Orchard',
        objective: 'Confront Syndicate Scout Ronan in Blossom Orchard',
        targetMap: 'sunmeadow_orchard',
        targetNpcId: 'syndicate_ronan',
      };
    }
    return {
      chapter: 'CHAPTER 2',
      title: 'Shadows in the Orchard',
      objective: 'Return the Sunpetal Lens to Elder Maeve in Blossom Orchard',
      targetMap: 'orchard_cottage',
      targetNpcId: 'orchard_elder_maeve',
    };
  }

  // Chapter 2B: Echoes of the Waystones
  if (!completed.includes('story_clearing_cipher')) {
    if (!active.includes('story_clearing_cipher')) {
      return {
        chapter: 'CHAPTER 2',
        title: 'Echoes of the Waystones',
        objective: 'Bring the Sunpetal Lens to Archivist Soren at Sunlit Clearing’s Outpost',
        targetMap: 'clearing_outpost',
        targetNpcId: 'outpost_soren',
      };
    }
    if (!inspected.includes('clue_elder_relay')) {
      return {
        chapter: 'CHAPTER 2',
        title: 'Echoes of the Waystones',
        objective: 'Investigate the Syndicate Listening Relay in Elder Moss Hollow',
        targetMap: 'elder_grove',
        targetClueSpotId: 'clue_elder_relay',
      };
    }
    if (!collected.includes('grove_harmonic_stone')) {
      return {
        chapter: 'CHAPTER 2',
        title: 'Echoes of the Waystones',
        objective: 'Recover the Harmonic Stone capsule in Elder Moss Hollow',
        targetMap: 'elder_grove',
        targetPickupId: 'grove_harmonic_stone',
      };
    }
    return {
      chapter: 'CHAPTER 2',
      title: 'Echoes of the Waystones',
      objective: 'Return the Harmonic Stone to Archivist Soren in Sunlit Clearing',
      targetMap: 'clearing_outpost',
      targetNpcId: 'outpost_soren',
    };
  }

  // Chapter 3: The Fallen Warden
  if (!completed.includes('story_hermit_truth')) {
    if (!active.includes('story_hermit_truth')) {
      return {
        chapter: 'CHAPTER 3',
        title: 'The Fallen Warden',
        objective: 'Seek retired Warden Master Wren in Whispering Woods’ Hermit Cabin',
        targetMap: 'woods_hermit_cabin',
        targetNpcId: 'hermit_wren',
      };
    }
    if (!sigils.includes('Millbrook Verdant Sigil')) {
      return {
        chapter: 'CHAPTER 3',
        title: 'The Fallen Warden',
        objective: 'Earn the Millbrook Verdant Sigil from Warden Lyra in Millbrook Sanctum',
        targetMap: 'millbrook_sanctum',
        targetNpcId: 'warden_lyra',
      };
    }
    return {
      chapter: 'CHAPTER 3',
      title: 'The Fallen Warden',
      objective: 'Return to Master Wren in Whispering Woods with the Verdant Sigil',
      targetMap: 'woods_hermit_cabin',
      targetNpcId: 'hermit_wren',
    };
  }

  // Chapter 4+: Journey to Astral Summit
  if (!defeated.includes('commander_vex')) {
    return {
      chapter: 'CHAPTER 4',
      title: 'The Astral Reckoning',
      objective: 'Journey north and east across Solara toward Astral Summit',
      targetMap: 'astral_summit',
    };
  }

  return null;
}

/**
 * Given the player's current map and a StoryGuideObjective, resolves the exact tile (x, y)
 * on the CURRENT map that leads toward the objective — either the objective itself (if on the
 * same map) or the nearest warp/door/road exit along the shortest path through Solara's map graph.
 */
export function resolveStoryArrowTile(
  currentMapId: MapId,
  playerTileX: number,
  playerTileY: number,
  obj: StoryGuideObjective | null,
): { x: number; y: number } | null {
  if (!obj) return null;
  const currentMap = MAPS[currentMapId];
  if (!currentMap) return null;

  // Same map! Point directly to the NPC, clue spot, pickup, or tile
  if (currentMapId === obj.targetMap) {
    if (obj.targetNpcId) {
      const npc = currentMap.npcs.find((n) => n.id === obj.targetNpcId);
      if (npc) return { x: npc.x, y: npc.y };
    }
    if (obj.targetClueSpotId && currentMap.clueSpots) {
      const spot = currentMap.clueSpots.find((s) => s.id === obj.targetClueSpotId);
      if (spot) return { x: spot.x, y: spot.y };
    }
    if (obj.targetPickupId) {
      const p = currentMap.pickups.find((pk) => pk.id === obj.targetPickupId);
      if (p) return { x: p.x, y: p.y };
    }
    if (typeof obj.targetTileX === 'number' && typeof obj.targetTileY === 'number') {
      return { x: obj.targetTileX, y: obj.targetTileY };
    }
    return { x: Math.floor(currentMap.width / 2), y: Math.floor(currentMap.height / 2) };
  }

  // BFS across MAPS[*].warps to find the immediate next map hop toward obj.targetMap
  const visited = new Set<MapId>([currentMapId]);
  const queue: Array<{ mapId: MapId; firstHop: MapId | null }> = [
    { mapId: currentMapId, firstHop: null },
  ];

  let nextHopMap: MapId | null = null;
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const def = MAPS[cur.mapId];
    if (!def) continue;
    const neighbors = new Set<MapId>();
    for (const w of def.warps) {
      if (w.targetMap !== cur.mapId) neighbors.add(w.targetMap);
    }
    for (const nb of neighbors) {
      if (visited.has(nb)) continue;
      const hop = cur.firstHop ?? nb;
      if (nb === obj.targetMap) {
        nextHopMap = hop;
        break;
      }
      visited.add(nb);
      queue.push({ mapId: nb, firstHop: hop });
    }
    if (nextHopMap) break;
  }

  if (!nextHopMap) return null;

  // Find the closest warp tile on currentMap leading to nextHopMap
  const matchingWarps = currentMap.warps.filter((w) => w.targetMap === nextHopMap);
  if (matchingWarps.length === 0) return null;

  let best = matchingWarps[0];
  let bestDist = Infinity;
  for (const w of matchingWarps) {
    const d = Math.hypot(w.x - playerTileX, w.y - playerTileY);
    if (d < bestDist) {
      bestDist = d;
      best = w;
    }
  }
  return { x: best.x, y: best.y };
}
