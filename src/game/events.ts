import type { BattleBgType, MapId } from '../shared/types';
import type { FruitTreeKind } from '../shared/items';
import type { MapClueSpot, MapMythicBoss, MapNpc, MapOreNode, MapPickup } from './maps';

export type GameEventMap = {
  'map:changed': { mapId: MapId; name: string; subtitle: string };
  'player:moved': { mapId: MapId; tileX: number; tileY: number; facing: 'up' | 'down' | 'left' | 'right' };
  'interact:npc': { npc: MapNpc; isRematch?: boolean };
  'interact:mythic': { boss: MapMythicBoss };
  'interact:sign': { text: string };
  'interact:starter_table': {};
  'interact:fountain': {};
  'interact:vault': {};
  'interact:waystone': { mapId: MapId };
  'waystone:discover': { mapId: MapId; name: string };
  'interact:pickup': { pickup: MapPickup };
  'interact:ore_vein': { vein: MapOreNode };
  'interact:clue_spot': { spot: MapClueSpot };
  'interact:world_treasure_map': { mapId: MapId; zoneName: string };
  'interact:water': { mapId: MapId; tileX: number; tileY: number };
  'interact:fruit_tree': { mapId: MapId; treeId: string; treeKind: FruitTreeKind; onCooldown: boolean; waitSec?: number };
  'interact:mushroom_spot': { mapId: MapId; spotId: string; rarity: 'common' | 'rare'; onCooldown: boolean; waitSec?: number };
  'action:dig': { mapId: MapId; tileX: number; tileY: number };
  'encounter:wild': { speciesId: string; level: number; battleBg: BattleBgType; zoneName: string; fromFishing?: boolean };
  'dialogue:dismiss': {};
  'blocked:no_starter': {};
  'blocked:rank_gate': { requiredTier: number; gateName: string; message: string };
};

type Listener<T> = (payload: T) => void;

class TypedEventBus {
  private listeners = new Map<keyof GameEventMap, Set<Listener<unknown>>>();

  on<K extends keyof GameEventMap>(event: K, fn: Listener<GameEventMap[K]>): () => void {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(fn as Listener<unknown>);
    return () => this.listeners.get(event)?.delete(fn as Listener<unknown>);
  }

  emit<K extends keyof GameEventMap>(event: K, payload: GameEventMap[K]): void {
    this.listeners.get(event)?.forEach((fn) => fn(payload));
  }
}

export const gameBus = new TypedEventBus();
