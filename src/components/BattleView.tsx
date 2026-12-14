import React, { useEffect, useRef, useState } from 'react';
import {
  Backpack,
  Droplets,
  Flame,
  Footprints,
  Hexagon,
  Leaf,
  Moon,
  Mountain,
  Shield,
  Snowflake,
  Sparkles,
  Swords,
  Users,
  Wind,
  Zap,
} from 'lucide-react';
import { ELEMENT_META, getTypeEffectiveness } from '../shared/elements';
import {
  computeCatchOutcome,
  computeDamage,
  getDisplayName,
  grantExp,
  learnMoveOnWildkin,
} from '../shared/engine';
import { MoveLearnModal } from './MoveLearnModal';
import { MoveVfxLayer, type ActiveMoveVfx } from './MoveVfxLayer';
import { getWildkinSpriteUrl, shouldFlipSprite } from '../shared/spriteFacing';
import { ITEMS } from '../shared/items';
import { MOVES } from '../shared/moves';
import { SPECIES } from '../shared/species';
import type { BattleBgType, ElementType, InventorySlot, WildkinInstance } from '../shared/types';
import { sfx } from '../game/sound';

export interface BattleConfig {
  mode: 'wild' | 'trainer';
  battleBg: BattleBgType;
  zoneName: string;
  trainerId?: string;
  trainerName?: string;
  mythicId?: string;
  rewardGold?: number;
  sigilReward?: string;
  enemyTeam: WildkinInstance[];
}

export interface PendingEvolutionItem {
  wildkinUid: string;
  fromSpeciesId: string;
  toSpeciesId: string;
}

interface BattleViewProps {
  config: BattleConfig;
  playerName?: string;
  party: WildkinInstance[];
  inventory: InventorySlot[];
  caughtSpecies: string[];
  expShareEnabled: boolean;
  lastCoreId: string;
  onFinish: (result: {
    outcome: 'victory' | 'caught' | 'fled' | 'defeat';
    updatedParty: WildkinInstance[];
    updatedInventory: InventorySlot[];
    caughtWildkin?: WildkinInstance;
    earnedGold: number;
    newlySeenIds: string[];
    newlyCaughtIds: string[];
    defeatedTrainerId?: string;
    defeatedMythicId?: string;
    earnedSigil?: string;
    usedCoreId?: string;
    pendingEvolutions?: PendingEvolutionItem[];
  }) => void;
}

type MenuTab = 'skills' | 'bag' | 'party';

function ElementIcon({ element, className = 'w-4 h-4' }: { element: ElementType; className?: string }) {
  switch (element) {
    case 'Fire':
      return <Flame className={className} />;
    case 'Water':
      return <Droplets className={className} />;
    case 'Grass':
      return <Leaf className={className} />;
    case 'Electric':
      return <Zap className={className} />;
    case 'Wind':
      return <Wind className={className} />;
    case 'Earth':
    case 'Metal':
      return <Mountain className={className} />;
    case 'Ice':
      return <Snowflake className={className} />;
    case 'Shadow':
    case 'Poison':
      return <Moon className={className} />;
    case 'Aether':
      return <Sparkles className={className} />;
    default:
      return <Swords className={className} />;
  }
}

function RunicGroundCircle({
  variant,
  surging = false,
}: {
  variant: 'player' | 'enemy';
  surging?: boolean;
}) {
  const strokeMain = variant === 'player' ? (surging ? '#fde047' : '#67e8f9') : '#fbbf24';
  const strokeSoft = variant === 'player' ? (surging ? '#38bdf8' : '#38bdf8') : '#f59e0b';
  const glow =
    variant === 'player'
      ? surging
        ? 'rgba(250,204,21,0.55)'
        : 'rgba(56,189,248,0.42)'
      : 'rgba(251,191,36,0.38)';

  return (
    <div className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 w-[132%] h-14 sm:h-16 flex items-center justify-center">
      <div
        className="absolute inset-x-3 bottom-1 h-10 sm:h-12 rounded-[100%] blur-md transition-all duration-300"
        style={{ backgroundColor: glow }}
      />
      <svg viewBox="0 0 260 90" className="w-full h-full overflow-visible drop-shadow">
        <ellipse
          cx="130"
          cy="48"
          rx="116"
          ry="31"
          fill="rgba(7,13,24,0.34)"
          stroke={strokeMain}
          strokeWidth="2.4"
          strokeOpacity="0.9"
        />
        <ellipse
          cx="130"
          cy="48"
          rx="102"
          ry="26"
          fill="none"
          stroke={strokeSoft}
          strokeWidth="1.5"
          strokeDasharray="10 7"
          strokeOpacity="0.8"
        />
        <ellipse
          cx="130"
          cy="48"
          rx="74"
          ry="18"
          fill="none"
          stroke={strokeMain}
          strokeWidth="1.6"
          strokeOpacity="0.7"
        />
        <polygon
          points="130,30 198,48 130,66 62,48"
          fill="none"
          stroke={strokeSoft}
          strokeWidth="1.2"
          strokeOpacity="0.55"
        />
        <ellipse cx="130" cy="48" rx="54" ry="12" fill="rgba(2,6,23,0.48)" />
      </svg>
    </div>
  );
}

/**
 * Option B: Aether-Touched Starlight celestial shimmer — opalescent pearl-violet & pale gold
 * orbiting starlight motes & delicate prism-light halo around ultra-rare Aether-Touched Wildkins.
 */
function AetherTouchedAura() {
  const stars: Array<{ left: string; top: string; size: number; delay: string; color: string }> = [
    { left: '14%', top: '22%', size: 11, delay: '0s', color: '#fef08a' },
    { left: '82%', top: '18%', size: 13, delay: '0.55s', color: '#e9d5ff' },
    { left: '78%', top: '66%', size: 10, delay: '1.1s', color: '#bae6fd' },
    { left: '18%', top: '70%', size: 9, delay: '1.5s', color: '#fde68a' },
    { left: '50%', top: '8%', size: 12, delay: '0.85s', color: '#ffffff' },
    { left: '88%', top: '44%', size: 8, delay: '1.8s', color: '#f5d0fe' },
  ];
  return (
    <div className="absolute inset-0 pointer-events-none z-[12] overflow-visible">
      {/* Subtle opalescent pearl-lavender & aqua prism sheen halo */}
      <div
        className="absolute inset-3 rounded-full opacity-45 blur-xl"
        style={{
          background:
            'radial-gradient(circle at 48% 46%, rgba(233,213,255,0.65) 0%, rgba(186,230,253,0.38) 45%, rgba(254,240,138,0.18) 72%, transparent 100%)',
        }}
      />
      {/* Delicate tilted starlight orbit rings */}
      <svg
        viewBox="0 0 180 180"
        className="absolute inset-0 w-full h-full opacity-55 aether-orbit-ring"
        aria-hidden="true"
      >
        <ellipse
          cx="90"
          cy="95"
          rx="74"
          ry="28"
          transform="rotate(-18 90 95)"
          fill="none"
          stroke="url(#aetherOrbitGrad)"
          strokeWidth="1.2"
          strokeDasharray="6 8"
        />
        <ellipse
          cx="90"
          cy="95"
          rx="66"
          ry="22"
          transform="rotate(22 90 95)"
          fill="none"
          stroke="#fef08a"
          strokeOpacity="0.45"
          strokeWidth="0.9"
          strokeDasharray="3 10"
        />
        <defs>
          <linearGradient id="aetherOrbitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e9d5ff" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#bae6fd" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0.85" />
          </linearGradient>
        </defs>
      </svg>
      {/* Twinkling 4-point starlight motes */}
      {stars.map((s, idx) => (
        <svg
          key={idx}
          viewBox="0 0 24 24"
          className="absolute aether-star-twinkle"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDelay: s.delay,
            filter: `drop-shadow(0 0 4px ${s.color})`,
          }}
        >
          <path
            d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z"
            fill={s.color}
          />
        </svg>
      ))}
    </div>
  );
}

const TINY_SPECIES_IDS = new Set([
  'peepchick', 'pipmouse', 'cloverbug', 'dewgrub', 'dewsnail', 'fluffseed',
  'loamworm', 'pebblite', 'puddletad', 'twigsprout', 'cottontuft', 'zephyret',
  'dustmoth', 'acornip', 'burrowrat', 'tinklet', 'silkpod',
]);

function getSpeciesBattleScale(sp: { id: string; isMythic?: boolean; baseStats: { hp: number; atk: number; def: number; spi: number; res: number; spd: number } }): number {
  if (TINY_SPECIES_IDS.has(sp.id)) return 0.68;
  const bst = sp.baseStats.hp + sp.baseStats.atk + sp.baseStats.def + sp.baseStats.spi + sp.baseStats.res + sp.baseStats.spd;
  if (sp.isMythic || bst >= 580) return 1.18;
  if (bst >= 480) return 1.08;
  if (bst >= 370) return 0.98;
  return 0.88;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const STATUS_BADGE: Record<string, { label: string; color: string }> = {
  Scorched: { label: 'BRN', color: 'bg-orange-600 text-orange-50' },
  Chilled:  { label: 'FRZ', color: 'bg-cyan-600 text-cyan-50' },
  Jolted:   { label: 'PAR', color: 'bg-yellow-500 text-slate-950' },
  Toxified: { label: 'PSN', color: 'bg-purple-600 text-purple-50' },
  Drowsy:   { label: 'SLP', color: 'bg-indigo-500 text-indigo-50' },
};

function hpBarColor(ratio: number) {
  if (ratio > 0.5) return 'bg-emerald-400';
  if (ratio > 0.22) return 'bg-amber-400';
  return 'bg-rose-500';
}

export const BattleView: React.FC<BattleViewProps> = ({
  config,
  playerName,
  party: initialParty,
  inventory: initialInventory,
  caughtSpecies,
  expShareEnabled,
  lastCoreId,
  onFinish,
}) => {
  const firstAlive = Math.max(0, initialParty.findIndex((p) => p.currentHp > 0));
  const [party, setParty] = useState<WildkinInstance[]>(() => initialParty.map((p) => ({ ...p, moves: p.moves.map((m) => ({ ...m })) })));
  const [activeIdx, setActiveIdx] = useState<number>(firstAlive);
  const [enemyTeam, setEnemyTeam] = useState<WildkinInstance[]>(() => config.enemyTeam.map((e) => ({ ...e })));
  const [enemyIdx, setEnemyIdx] = useState<number>(0);
  const [inventory, setInventory] = useState<InventorySlot[]>(() => initialInventory.map((s) => ({ ...s })));

  const [menuTab, setMenuTab] = useState<MenuTab>('skills');
  const [aetherCharge, setAetherCharge] = useState<number>(25);
  const [surgeArmed, setSurgeArmed] = useState<boolean>(false);
  const [dragMoveIdx, setDragMoveIdx] = useState<number | null>(null);
  const [dragOverMoveIdx, setDragOverMoveIdx] = useState<number | null>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const [logText, setLogText] = useState<string>(
    config.mode === 'wild'
      ? config.enemyTeam[0].isRadiant
        ? `✦ An Aether-Touched ${SPECIES[config.enemyTeam[0].speciesId].name} emerged, shimmering with prism starlight!`
        : `A wild ${SPECIES[config.enemyTeam[0].speciesId].name} sprang from the tall grass!`
      : `${config.trainerName} challenged you to a Wayfarer battle!`,
  );

  const [playerStages, setPlayerStages] = useState({ atk: 0, def: 0, spi: 0, res: 0, spd: 0 });
  const [enemyStages, setEnemyStages] = useState({ atk: 0, def: 0, spi: 0, res: 0, spd: 0 });
  const [mushroomBuffs, setMushroomBuffs] = useState<
    Record<string, { stat: 'atk' | 'def' | 'spd' | 'crit'; bonus: number; itemName: string; color: string }>
  >({});
  const mushroomBuffsRef = useRef(mushroomBuffs);
  mushroomBuffsRef.current = mushroomBuffs;

  // Animation states
  const [playerAnim, setPlayerAnim] = useState<string>('anim-bob');
  const [enemyAnim, setEnemyAnim] = useState<string>('anim-bob');
  const [playerFainted, setPlayerFainted] = useState<boolean>(false);
  const [enemyFainted, setEnemyFainted] = useState<boolean>(false);
  const [vfxFlash, setVfxFlash] = useState<{ target: 'player' | 'enemy'; color: string; label?: string } | null>(null);
  const [activeMoveVfx, setActiveMoveVfx] = useState<ActiveMoveVfx | null>(null);
  const [arenaShake, setArenaShake] = useState<boolean>(false);
  const [coreState, setCoreState] = useState<'none' | 'throwing' | 'shaking' | 'caught'>('none');
  const [evolvingBanner, setEvolvingBanner] = useState<{ from: string; to: string } | null>(null);
  const [usedCoreId, setUsedCoreId] = useState<string>(lastCoreId);
  const [seenIds] = useState<Set<string>>(() => new Set([config.enemyTeam[0].speciesId]));
  const [pendingEvos] = useState<PendingEvolutionItem[]>(() => []);
  const [movePrompt, setMovePrompt] = useState<{
    wildkin: WildkinInstance;
    moveId: string;
    resolve: (slotIdx: number | null) => void;
  } | null>(null);
  const [levelUpPopup, setLevelUpPopup] = useState<{
    name: string;
    spriteKey: string;
    oldLevel: number;
    newLevel: number;
    gains: Array<{ label: string; prev: number; next: number; delta: number }>;
    readyToDismiss: boolean;
    resolve: () => void;
  } | null>(null);

  const showLevelUpCelebration = (before: WildkinInstance, after: WildkinInstance): Promise<void> =>
    new Promise((resolve) => {
      const sp = SPECIES[after.speciesId];
      const gains = [
        { label: 'HP', prev: before.maxHp, next: after.maxHp, delta: after.maxHp - before.maxHp },
        { label: 'ATK', prev: before.stats.atk, next: after.stats.atk, delta: after.stats.atk - before.stats.atk },
        { label: 'DEF', prev: before.stats.def, next: after.stats.def, delta: after.stats.def - before.stats.def },
        { label: 'SPI', prev: before.stats.spi, next: after.stats.spi, delta: after.stats.spi - before.stats.spi },
        { label: 'RES', prev: before.stats.res, next: after.stats.res, delta: after.stats.res - before.stats.res },
        { label: 'SPD', prev: before.stats.spd, next: after.stats.spd, delta: after.stats.spd - before.stats.spd },
      ];
      setLevelUpPopup({
        name: getDisplayName(after),
        spriteKey: sp.spriteKey,
        oldLevel: before.level,
        newLevel: after.level,
        gains,
        readyToDismiss: false,
        resolve,
      });
      // Brief 650ms lock so habitual fast-clicking never accidentally skips seeing the Level-Up!
      window.setTimeout(() => {
        setLevelUpPopup((curr) => (curr ? { ...curr, readyToDismiss: true } : null));
      }, 650);
    });

  const askToLearnMove = (wildkin: WildkinInstance, moveId: string): Promise<number | null> =>
    new Promise((resolve) => {
      setMovePrompt({ wildkin, moveId, resolve });
    });

  const quickCoreSlot =
    inventory.find((s) => s.itemId === usedCoreId && s.quantity > 0) ??
    inventory.find((s) => ITEMS[s.itemId]?.category === 'core' && s.quantity > 0);

  const playerKin = party[activeIdx];
  const enemyKin = enemyTeam[enemyIdx];
  const playerSp = SPECIES[playerKin.speciesId];
  const enemySp = SPECIES[enemyKin.speciesId];

  useEffect(() => {
    sfx.encounter();
    if (config.enemyTeam[0]?.isRadiant) {
      const t = window.setTimeout(() => sfx.aetherTouched(), 260);
      return () => window.clearTimeout(t);
    }
  }, [config.enemyTeam]);

  // Auto-consume any Held Battle Mushroom on the active Wildkin for a whole-battle stat boost!
  useEffect(() => {
    const kin = party[activeIdx];
    if (!kin || kin.currentHp <= 0 || !kin.heldItemId) return;
    const item = ITEMS[kin.heldItemId];
    if (!item || item.category !== 'mushroom' || !item.battleBuffStat || !item.battleBuffBonus) return;
    if (mushroomBuffsRef.current[kin.uid]) return;

    const statLabel =
      item.battleBuffStat === 'atk'
        ? 'Attack'
        : item.battleBuffStat === 'def'
          ? 'Defense'
          : item.battleBuffStat === 'spd'
            ? 'Speed'
            : 'Crit Chance';
    const pct = Math.round(item.battleBuffBonus * 100);
    const buffObj = {
      stat: item.battleBuffStat,
      bonus: item.battleBuffBonus,
      itemName: item.name,
      color: item.iconColor,
    };
    setMushroomBuffs((prev) => ({ ...prev, [kin.uid]: buffObj }));
    setParty((prev) =>
      prev.map((k, idx) => (idx === activeIdx ? { ...k, heldItemId: undefined } : k)),
    );
    sfx.confirm();
    setLogText(`🍄 ${getDisplayName(kin)} ate its ${item.name}! +${pct}% ${statLabel} for the entire battle!`);
    setVfxFlash({ target: 'player', color: item.iconColor, label: `🍄 +${pct}% ${item.battleBuffStat.toUpperCase()}` });
    const t = window.setTimeout(() => setVfxFlash(null), 900);
    return () => window.clearTimeout(t);
  }, [activeIdx, party]);

  const showVfx = async (target: 'player' | 'enemy', color: string, label?: string) => {
    setVfxFlash({ target, color, label });
    await sleep(460);
    setVfxFlash(null);
  };

  const playMoveVfx = async (
    vfx: typeof MOVES[string]['vfx'],
    element: typeof MOVES[string]['element'],
    from: 'player' | 'enemy',
    target: 'player' | 'enemy',
    heavy = false,
  ) => {
    sfx.moveCast(vfx);
    setActiveMoveVfx({ id: Date.now() + Math.random(), vfx, element, from, target });
    if (heavy) {
      setArenaShake(true);
      setTimeout(() => setArenaShake(false), 380);
    }
    await sleep(540);
    setActiveMoveVfx(null);
  };

  const triggerHeldFruitIfNeeded = async (
    partyArr: WildkinInstance[],
    pIdx: number,
  ): Promise<WildkinInstance[]> => {
    const kin = partyArr[pIdx];
    if (!kin || kin.currentHp <= 0 || !kin.heldItemId) return partyArr;
    const fruit = ITEMS[kin.heldItemId];
    if (!fruit || fruit.category !== 'fruit' || !fruit.healAmount) return partyArr;
    const threshold = Math.max(1, Math.floor(kin.maxHp * (fruit.autoHealThreshold ?? 0.5)));
    if (kin.currentHp > threshold) return partyArr;

    const updated = [...partyArr];
    const healedKin = { ...kin };
    const beforeHp = healedKin.currentHp;
    healedKin.currentHp = Math.min(healedKin.maxHp, healedKin.currentHp + fruit.healAmount);
    const actualHeal = healedKin.currentHp - beforeHp;
    healedKin.heldItemId = undefined;
    updated[pIdx] = healedKin;

    sfx.heal();
    setParty(updated);
    setLogText(`✦ ${getDisplayName(healedKin)} automatically ate its ${fruit.name} and restored +${actualHeal} HP!`);
    await showVfx('player', fruit.iconColor, `+${actualHeal} HP`);
    await sleep(650);
    return updated;
  };

  const applyEndOfTurnStatus = async (
    currentParty: WildkinInstance[],
    pIdx: number,
    currentEnemies: WildkinInstance[],
    eIdx: number,
  ) => {
    const nextParty = [...currentParty];
    const nextEnemies = [...currentEnemies];
    let p = { ...nextParty[pIdx] };
    let e = { ...nextEnemies[eIdx] };

    if (p.currentHp > 0 && (p.status === 'Scorched' || p.status === 'Toxified')) {
      const dmg = Math.max(1, Math.floor(p.maxHp / 10));
      p.currentHp = Math.max(0, p.currentHp - dmg);
      nextParty[pIdx] = p;
      setParty(nextParty);
      setLogText(`${getDisplayName(p)} took ${dmg} damage from being ${p.status}!`);
      await sleep(750);
      const healedStatusParty = await triggerHeldFruitIfNeeded(nextParty, pIdx);
      nextParty.splice(0, nextParty.length, ...healedStatusParty);
    }

    if (e.currentHp > 0 && (e.status === 'Scorched' || e.status === 'Toxified')) {
      const dmg = Math.max(1, Math.floor(e.maxHp / 10));
      e.currentHp = Math.max(0, e.currentHp - dmg);
      nextEnemies[eIdx] = e;
      setEnemyTeam(nextEnemies);
      setLogText(`${SPECIES[e.speciesId].name} took ${dmg} damage from being ${e.status}!`);
      await sleep(750);
    }

    return { nextParty, nextEnemies };
  };

  const executeSingleAttack = async (
    side: 'player' | 'enemy',
    moveId: string,
    currParty: WildkinInstance[],
    pIdx: number,
    currEnemies: WildkinInstance[],
    eIdx: number,
    pStages: typeof playerStages,
    eStages: typeof enemyStages,
    useAetherSurge = false,
  ) => {
    const move = MOVES[moveId];
    const nextParty = [...currParty];
    const nextEnemies = [...currEnemies];
    const attacker = side === 'player' ? { ...nextParty[pIdx] } : { ...nextEnemies[eIdx] };
    const defender = side === 'player' ? { ...nextEnemies[eIdx] } : { ...nextParty[pIdx] };
    const atkName = side === 'player' ? getDisplayName(attacker) : `${config.mode === 'wild' ? 'Wild ' : ''}${SPECIES[attacker.speciesId].name}`;
    const defName = side === 'player' ? SPECIES[defender.speciesId].name : getDisplayName(defender);

    // Status turn skips
    if (attacker.status === 'Drowsy') {
      if (Math.random() < 0.45) {
        attacker.status = 'None';
        if (side === 'player') nextParty[pIdx] = attacker;
        else nextEnemies[eIdx] = attacker;
        setParty(nextParty);
        setEnemyTeam(nextEnemies);
        setLogText(`${atkName} shook off its drowsiness!`);
        await sleep(700);
      } else {
        setLogText(`${atkName} is fast asleep!`);
        await sleep(800);
        return { nextParty, nextEnemies, pStages, eStages };
      }
    }
    if (attacker.status === 'Jolted' && Math.random() < 0.25) {
      setLogText(`${atkName} is jolted and couldn’t move!`);
      await sleep(800);
      return { nextParty, nextEnemies, pStages, eStages };
    }

    // Deduct move uses
    if (side === 'player') {
      attacker.moves = attacker.moves.map((m) =>
        m.moveId === moveId ? { ...m, uses: Math.max(0, m.uses - 1) } : m,
      );
      nextParty[pIdx] = attacker;
      setParty(nextParty);
    }

    setLogText(
      side === 'player' && useAetherSurge
        ? `★ AETHER SURGE! ${atkName} unleashed supercharged ${move.name}!`
        : `${atkName} used ${move.name}!`,
    );
    if (side === 'player') setPlayerAnim('anim-lunge-right');
    else setEnemyAnim('anim-lunge-left');

    const vfxTarget: 'player' | 'enemy' =
      move.category === 'Support' && (move.healFraction || move.statChange?.target === 'self')
        ? side
        : side === 'player'
          ? 'enemy'
          : 'player';
    await playMoveVfx(move.vfx, move.element, side, vfxTarget, move.power >= 75 || (side === 'player' && useAetherSurge));

    if (side === 'player') setPlayerAnim('anim-bob');
    else setEnemyAnim('anim-bob');

    const atkSt = side === 'player' ? pStages : eStages;
    const defSt = side === 'player' ? eStages : pStages;

    if (move.category === 'Support') {
      if (move.healFraction) {
        const heal = Math.max(1, Math.round(attacker.maxHp * move.healFraction));
        attacker.currentHp = Math.min(attacker.maxHp, attacker.currentHp + heal);
        if (side === 'player') nextParty[pIdx] = attacker;
        else nextEnemies[eIdx] = attacker;
        setParty(nextParty);
        setEnemyTeam(nextEnemies);
        sfx.heal();
        await showVfx(side, '#4ade80', `+${heal} HP`);
        setLogText(`${atkName} restored ${heal} HP!`);
        await sleep(750);
      }
      if (move.statChange && Math.random() <= move.statChange.chance) {
        const sc = move.statChange;
        const targetIsPlayer =
          (side === 'player' && sc.target === 'self') ||
          (side === 'enemy' && sc.target === 'enemy');
        const nextSt = targetIsPlayer ? { ...pStages } : { ...eStages };
        nextSt[sc.stat] = Math.max(-4, Math.min(4, nextSt[sc.stat] + sc.stages));
        if (targetIsPlayer) {
          pStages = nextSt;
          setPlayerStages(nextSt);
        } else {
          eStages = nextSt;
          setEnemyStages(nextSt);
        }
        sfx.confirm();
        await showVfx(targetIsPlayer ? 'player' : 'enemy', '#facc15', `${sc.stat.toUpperCase()} ${sc.stages > 0 ? '+' : ''}${sc.stages}`);
        setLogText(`${targetIsPlayer ? getDisplayName(nextParty[pIdx]) : SPECIES[nextEnemies[eIdx].speciesId].name}’s ${sc.stat.toUpperCase()} ${sc.stages > 0 ? 'rose' : 'fell'}!`);
        await sleep(750);
      }
      if (move.statusEffect && defender.status === 'None' && Math.random() * 100 <= move.accuracy) {
        defender.status = move.statusEffect.type;
        if (side === 'player') nextEnemies[eIdx] = defender;
        else nextParty[pIdx] = defender;
        setParty(nextParty);
        setEnemyTeam(nextEnemies);
        await showVfx(side === 'player' ? 'enemy' : 'player', '#a855f7', move.statusEffect.type);
        setLogText(`${defName} became ${move.statusEffect.type}!`);
        await sleep(750);
      }
      return { nextParty, nextEnemies, pStages, eStages };
    }

    const atkStageVal = move.category === 'Physical' ? atkSt.atk : atkSt.spi;
    const defStageVal = move.category === 'Physical' ? defSt.def : defSt.res;
    const rawRes = computeDamage(attacker, defender, move, atkStageVal, defStageVal);
    let finalDmg = rawRes.damage;
    let finalCrit = rawRes.isCrit;
    if (!rawRes.missed) {
      if (side === 'player') {
        const atkBuff = mushroomBuffsRef.current[attacker.uid];
        if (atkBuff?.stat === 'atk') {
          finalDmg = Math.max(1, Math.round(finalDmg * (1 + atkBuff.bonus)));
        }
        if (atkBuff?.stat === 'crit' && !finalCrit && Math.random() < atkBuff.bonus) {
          finalCrit = true;
          finalDmg = Math.max(1, Math.round(finalDmg * 1.5));
        }
        if (useAetherSurge) {
          finalDmg = Math.max(1, Math.round(finalDmg * 1.5));
        }
      } else {
        const defBuff = mushroomBuffsRef.current[defender.uid];
        if (defBuff?.stat === 'def') {
          finalDmg = Math.max(1, Math.round(finalDmg / (1 + defBuff.bonus)));
        }
      }
    }
    const res = { ...rawRes, damage: finalDmg, isCrit: finalCrit };

    if (res.missed) {
      setLogText(`${atkName}’s attack missed!`);
      await sleep(750);
      return { nextParty, nextEnemies, pStages, eStages };
    }

    // Build Aether Prism Resonance charge during combat
    if (side === 'player') {
      if (!useAetherSurge) {
        setAetherCharge((prev) => Math.min(100, prev + 25));
      }
    } else if (res.damage > 0) {
      setAetherCharge((prev) => Math.min(100, prev + 15));
    }

    defender.currentHp = Math.max(0, defender.currentHp - res.damage);
    // Drain move healing (e.g., Vital Sap)
    if (move.drainFraction && res.damage > 0) {
      const drained = Math.max(1, Math.round(res.damage * move.drainFraction));
      attacker.currentHp = Math.min(attacker.maxHp, attacker.currentHp + drained);
      if (side === 'player') nextParty[pIdx] = attacker;
      else nextEnemies[eIdx] = attacker;
    }
    if (side === 'player') {
      nextEnemies[eIdx] = defender;
      setEnemyTeam(nextEnemies);
      setEnemyAnim('anim-hit');
    } else {
      nextParty[pIdx] = defender;
      setParty(nextParty);
      setPlayerAnim('anim-hit');
    }

    sfx.hit(res.effectiveness > 1, move.vfx);
    const vfxLabel =
      res.effectiveness > 1
        ? `-${res.damage} SUPER!`
        : res.isCrit
          ? `-${res.damage} CRIT!`
          : `-${res.damage}`;
    await showVfx(side === 'player' ? 'enemy' : 'player', ELEMENT_META[move.element].color, vfxLabel);

    if (side === 'player') setEnemyAnim('anim-bob');
    else setPlayerAnim('anim-bob');

    if (res.effectiveness > 1) {
      setLogText(`It’s super effective! (${res.damage} damage)`);
      await sleep(700);
    } else if (res.effectiveness < 1) {
      setLogText(`It’s not very effective... (${res.damage} damage)`);
      await sleep(700);
    } else if (res.isCrit) {
      setLogText(`A critical strike! (${res.damage} damage)`);
      await sleep(700);
    }

    // Auto-eat equipped Orchard Held Fruit when HP drops to threshold (zero turn cost!)
    if (side === 'enemy' && defender.currentHp > 0) {
      const healedParty = await triggerHeldFruitIfNeeded(nextParty, pIdx);
      nextParty.splice(0, nextParty.length, ...healedParty);
      Object.assign(defender, nextParty[pIdx]);
    }

    if (defender.currentHp > 0 && move.statusEffect && defender.status === 'None' && Math.random() < move.statusEffect.chance) {
      defender.status = move.statusEffect.type;
      if (side === 'player') nextEnemies[eIdx] = defender;
      else nextParty[pIdx] = defender;
      setParty(nextParty);
      setEnemyTeam(nextEnemies);
      setLogText(`${defName} was afflicted with ${move.statusEffect.type}!`);
      await sleep(750);
    }

    return { nextParty, nextEnemies, pStages, eStages };
  };

  const handleEnemyDefeated = async (
    currParty: WildkinInstance[],
    pIdx: number,
    currEnemies: WildkinInstance[],
    eIdx: number,
    currInv: InventorySlot[],
  ) => {
    const defeated = currEnemies[eIdx];
    const defeatedSp = SPECIES[defeated.speciesId];
    sfx.faint();
    setEnemyFainted(true);
    setVfxFlash({ target: 'enemy', color: '#ef4444', label: 'FAINTED!' });
    setLogText(`${config.mode === 'wild' ? 'Wild ' : ''}${defeatedSp.name} fainted!`);
    await sleep(650);
    setVfxFlash(null);
    await sleep(300);

    // Grant XP (Active 100% + Party EXP Share 50%!) — Tamer battles award 1.55x faster EXP!
    const expGain = Math.round(
      ((defeatedSp.baseExpYield * defeated.level) / 4.0) * (config.mode === 'trainer' ? 1.55 : 1.0),
    );
    const nextParty = [...currParty];
    const active = nextParty[pIdx];
    const summary = grantExp(active, expGain);
    nextParty[pIdx] = summary.updated;
    if (
      summary.pendingEvolutionTo &&
      !pendingEvos.some((e) => e.wildkinUid === summary.updated.uid)
    ) {
      pendingEvos.push({
        wildkinUid: summary.updated.uid,
        fromSpeciesId: summary.updated.speciesId,
        toSpeciesId: summary.pendingEvolutionTo,
      });
    }

    // Party EXP Share for other conscious party members
    const sharedMessages: string[] = [];
    const sharedPendingMoves: Array<{ idx: number; moveId: string }> = [];
    if (expShareEnabled && nextParty.length > 1) {
      const sharedAmt = Math.max(8, Math.round(expGain * 0.5));
      for (let i = 0; i < nextParty.length; i++) {
        if (i === pIdx || nextParty[i].currentHp <= 0) continue;
        const sh = grantExp(nextParty[i], sharedAmt);
        nextParty[i] = sh.updated;
        if (sh.leveledUp) {
          sharedMessages.push(`${getDisplayName(sh.updated)} reached Lv.${sh.newLevel}!`);
        }
        for (const mName of sh.learnedMoveNames) {
          sharedMessages.push(`${getDisplayName(sh.updated)} learned ${mName}!`);
        }
        for (const mId of sh.pendingMoveIds) {
          sharedPendingMoves.push({ idx: i, moveId: mId });
        }
        if (
          sh.pendingEvolutionTo &&
          !pendingEvos.some((e) => e.wildkinUid === sh.updated.uid)
        ) {
          pendingEvos.push({
            wildkinUid: sh.updated.uid,
            fromSpeciesId: sh.updated.speciesId,
            toSpeciesId: sh.pendingEvolutionTo,
          });
        }
      }
    }
    setParty([...nextParty]);

    const bonusTag = config.mode === 'trainer' ? ' (+55% Tamer Bonus!)' : '';
    setLogText(
      expShareEnabled && nextParty.length > 1
        ? `${getDisplayName(active)} gained ${expGain} EXP!${bonusTag} (Party EXP Share active)`
        : `${getDisplayName(active)} gained ${expGain} EXP!${bonusTag}`,
    );
    await sleep(800);

    if (summary.leveledUp) {
      sfx.levelUp();
      setVfxFlash({ target: 'player', color: '#f59e0b', label: `LV. ${summary.newLevel}!` });
      setLogText(`★ ${getDisplayName(summary.updated)} grew to Level ${summary.newLevel}! HP & Move Uses restored!`);
      await showLevelUpCelebration(active, summary.updated);
      setVfxFlash(null);
      for (const moveName of summary.learnedMoveNames) {
        sfx.confirm();
        setLogText(`${getDisplayName(summary.updated)} learned ${moveName}!`);
        await sleep(850);
      }
      for (const moveId of summary.pendingMoveIds) {
        const mDef = MOVES[moveId];
        if (!mDef) continue;
        setLogText(`${getDisplayName(nextParty[pIdx])} wants to learn ${mDef.name}!`);
        const slotIdx = await askToLearnMove(nextParty[pIdx], moveId);
        if (slotIdx !== null) {
          const oldMoveName = MOVES[nextParty[pIdx].moves[slotIdx]?.moveId]?.name ?? 'an old move';
          nextParty[pIdx] = learnMoveOnWildkin(nextParty[pIdx], moveId, slotIdx);
          setParty([...nextParty]);
          sfx.confirm();
          setLogText(`1, 2, and... Poof! ${getDisplayName(nextParty[pIdx])} forgot ${oldMoveName} and learned ${mDef.name}!`);
          await sleep(1050);
        } else {
          setLogText(`${getDisplayName(nextParty[pIdx])} did not learn ${mDef.name}.`);
          await sleep(750);
        }
      }
    }

    if (sharedMessages.length > 0) {
      sfx.levelUp();
      setLogText(`EXP Share: ${sharedMessages.join(' · ')}`);
      await sleep(1050);
    }

    for (const offer of sharedPendingMoves) {
      const mDef = MOVES[offer.moveId];
      if (!mDef) continue;
      const mate = nextParty[offer.idx];
      setLogText(`${getDisplayName(mate)} wants to learn ${mDef.name}!`);
      const slotIdx = await askToLearnMove(mate, offer.moveId);
      if (slotIdx !== null) {
        const oldMoveName = MOVES[mate.moves[slotIdx]?.moveId]?.name ?? 'an old move';
        nextParty[offer.idx] = learnMoveOnWildkin(mate, offer.moveId, slotIdx);
        setParty([...nextParty]);
        sfx.confirm();
        setLogText(`${getDisplayName(nextParty[offer.idx])} forgot ${oldMoveName} and learned ${mDef.name}!`);
        await sleep(950);
      } else {
        setLogText(`${getDisplayName(mate)} did not learn ${mDef.name}.`);
        await sleep(700);
      }
    }

    // Check if Trainer has another Wildkin!
    const nextEnemyIdx = currEnemies.findIndex((e, idx) => idx > eIdx && e.currentHp > 0);
    if (nextEnemyIdx !== -1) {
      seenIds.add(currEnemies[nextEnemyIdx].speciesId);
      setEnemyFainted(false);
      setEnemyIdx(nextEnemyIdx);
      setEnemyStages({ atk: 0, def: 0, spi: 0, res: 0, spd: 0 });
      setLogText(`${config.trainerName} sent out ${SPECIES[currEnemies[nextEnemyIdx].speciesId].name}!`);
      await sleep(900);
      setBusy(false);
      setMenuTab('skills');
      return;
    }

    // Victory!
    const earnedGold =
      config.mode === 'trainer'
        ? config.rewardGold ?? 250
        : Math.round(18 + defeated.level * 12);
    sfx.captureSuccess();
    setLogText(
      config.mode === 'trainer'
        ? `Victory! Defeated ${config.trainerName} and earned ${earnedGold} Gold!`
        : `Victory! Found ${earnedGold} Gold along the trail!`,
    );
    await sleep(1100);

    onFinish({
      outcome: 'victory',
      updatedParty: nextParty,
      updatedInventory: currInv,
      earnedGold,
      newlySeenIds: Array.from(seenIds),
      newlyCaughtIds: [],
      defeatedTrainerId: config.trainerId,
      defeatedMythicId: config.mythicId,
      earnedSigil: config.sigilReward,
      usedCoreId,
      pendingEvolutions: pendingEvos.length > 0 ? [...pendingEvos] : undefined,
    });
  };

  const handlePlayerFainted = async (
    currParty: WildkinInstance[],
    currInv: InventorySlot[],
  ) => {
    sfx.faint();
    setPlayerFainted(true);
    setVfxFlash({ target: 'player', color: '#ef4444', label: 'FAINTED!' });
    setLogText(`${getDisplayName(currParty[activeIdx])} fainted!`);
    await sleep(650);
    setVfxFlash(null);
    await sleep(320);
    const nextAlive = currParty.findIndex((p) => p.currentHp > 0);
    if (nextAlive === -1) {
      setLogText('All your Wildkins are exhausted! Scurrying back to Sunmeadow Sanctuary...');
      await sleep(1300);
      onFinish({
        outcome: 'defeat',
        updatedParty: currParty,
        updatedInventory: currInv,
        earnedGold: 0,
        newlySeenIds: Array.from(seenIds),
        newlyCaughtIds: [],
      });
      return;
    }
    setPlayerFainted(false);
    setActiveIdx(nextAlive);
    setPlayerStages({ atk: 0, def: 0, spi: 0, res: 0, spd: 0 });
    setLogText(`Go, ${getDisplayName(currParty[nextAlive])}!`);
    await sleep(800);
    setBusy(false);
    setMenuTab('skills');
  };

  const pickEnemyMove = (enemy: WildkinInstance): string => {
    const usable = enemy.moves.filter((m) => m.uses > 0);
    if (usable.length === 0) return 'tackle';
    if (usable.length === 1) return usable[0].moveId;

    // Weighted random selection: signature elemental attack (~55%), secondary attack (~25%), tactical buff/debuff (~20% tapering off when already stacked)
    const elementalAttacks = usable.filter((m) => {
      const def = MOVES[m.moveId];
      return def && def.category !== 'Support' && def.element !== 'Normal';
    });
    const otherAttacks = usable.filter((m) => {
      const def = MOVES[m.moveId];
      return def && def.category !== 'Support' && def.element === 'Normal';
    });
    const supportMoves = usable.filter((m) => MOVES[m.moveId]?.category === 'Support');

    const totalStageShift =
      Math.abs(enemyStages.atk) +
      Math.abs(enemyStages.def) +
      Math.abs(enemyStages.spd) +
      Math.abs(playerStages.atk) +
      Math.abs(playerStages.def);

    const roll = Math.random();
    const supportChance = supportMoves.length > 0 ? (totalStageShift >= 2 ? 0.07 : 0.22) : 0;

    if (roll < supportChance && supportMoves.length > 0) {
      return supportMoves[Math.floor(Math.random() * supportMoves.length)].moveId;
    }
    if (elementalAttacks.length > 0 && (otherAttacks.length === 0 || Math.random() < 0.7)) {
      return elementalAttacks[Math.floor(Math.random() * elementalAttacks.length)].moveId;
    }
    if (otherAttacks.length > 0) {
      return otherAttacks[Math.floor(Math.random() * otherAttacks.length)].moveId;
    }
    return usable[Math.floor(Math.random() * usable.length)].moveId;
  };

  const handleUseMove = async (moveId: string) => {
    if (busy) return;
    setBusy(true);
    setMenuTab('skills');

    const triggerSurge = surgeArmed && aetherCharge >= 100;
    if (triggerSurge) {
      setSurgeArmed(false);
      setAetherCharge(0);
      sfx.evolve();
    }

    let currParty = party;
    let currEnemies = enemyTeam;
    let pStages = playerStages;
    let eStages = enemyStages;

    const pMove = MOVES[moveId];
    const eMoveId = pickEnemyMove(currEnemies[enemyIdx]);
    const eMove = MOVES[eMoveId];

    const pPrio = pMove.priority ?? 0;
    const ePrio = eMove.priority ?? 0;
    const spdStageMult = (st: number) => (st >= 0 ? (2 + st) / 2 : 2 / (2 - st));
    const pSpdBuff = mushroomBuffsRef.current[currParty[activeIdx].uid];
    const pSpd =
      currParty[activeIdx].stats.spd *
      spdStageMult(pStages.spd) *
      (pSpdBuff?.stat === 'spd' ? 1 + pSpdBuff.bonus : 1) *
      (currParty[activeIdx].status === 'Jolted' ? 0.6 : 1);
    const eSpd =
      currEnemies[enemyIdx].stats.spd *
      spdStageMult(eStages.spd) *
      (currEnemies[enemyIdx].status === 'Jolted' ? 0.6 : 1);
    const playerFirst = pPrio !== ePrio ? pPrio > ePrio : pSpd >= eSpd;

    const order: Array<'player' | 'enemy'> = playerFirst ? ['player', 'enemy'] : ['enemy', 'player'];

    for (const side of order) {
      const mId = side === 'player' ? moveId : eMoveId;
      const stepRes = await executeSingleAttack(
        side,
        mId,
        currParty,
        activeIdx,
        currEnemies,
        enemyIdx,
        pStages,
        eStages,
        side === 'player' && triggerSurge,
      );
      currParty = stepRes.nextParty;
      currEnemies = stepRes.nextEnemies;
      pStages = stepRes.pStages;
      eStages = stepRes.eStages;

      if (currEnemies[enemyIdx].currentHp <= 0) {
        await handleEnemyDefeated(currParty, activeIdx, currEnemies, enemyIdx, inventory);
        return;
      }
      if (currParty[activeIdx].currentHp <= 0) {
        await handlePlayerFainted(currParty, inventory);
        return;
      }
    }

    const statusRes = await applyEndOfTurnStatus(currParty, activeIdx, currEnemies, enemyIdx);
    currParty = statusRes.nextParty;
    currEnemies = statusRes.nextEnemies;

    if (currEnemies[enemyIdx].currentHp <= 0) {
      await handleEnemyDefeated(currParty, activeIdx, currEnemies, enemyIdx, inventory);
      return;
    }
    if (currParty[activeIdx].currentHp <= 0) {
      await handlePlayerFainted(currParty, inventory);
      return;
    }

    setLogText(`What will ${getDisplayName(currParty[activeIdx])} do?`);
    setBusy(false);
  };

  const handleUseItem = async (itemId: string) => {
    if (busy) return;
    const item = ITEMS[itemId];
    if (!item) return;
    // Safety guard: never allow tools, mined ores, or evolution shards to be consumed in battle!
    if (item.category !== 'core' && (item.category !== 'medicine' || item.revive)) {
      return;
    }

    if (item.category === 'core' && config.mode === 'trainer') {
      setLogText('You can’t cast an Aether Prism at another Wayfarer’s Wildkin!');
      return;
    }

    setBusy(true);
    setMenuTab('skills');

    const triggerSurgeCatch = item.category === 'core' && surgeArmed && aetherCharge >= 100;
    if (triggerSurgeCatch) {
      setSurgeArmed(false);
      setAetherCharge(0);
    }

    const nextInv = inventory
      .map((s) => (s.itemId === itemId ? { ...s, quantity: s.quantity - 1 } : s))
      .filter((s) => s.quantity > 0);
    setInventory(nextInv);

    let currParty = [...party];
    let currEnemies = [...enemyTeam];

    if (item.category === 'core') {
      setUsedCoreId(itemId);
      setLogText(
        triggerSurgeCatch
          ? `★ AETHER SURGE! You cast a supercharged ${item.name} at ${enemySp.name}!`
          : `You cast a ${item.name} at ${enemySp.name}!`,
      );
      setCoreState('throwing');
      sfx.blip();
      await sleep(550);

      setCoreState('shaking');
      const result = computeCatchOutcome(
        currEnemies[enemyIdx],
        (item.catchMultiplier ?? 1) * (triggerSurgeCatch ? 1.45 : 1),
        item.bonusElement,
        item.guaranteedCatch ?? false,
      );

      for (let i = 0; i < Math.max(1, result.shakes); i++) {
        sfx.coreShake();
        setLogText(`The ${item.name} pulses... (${i + 1})`);
        await sleep(620);
      }

      if (result.caught) {
        setCoreState('caught');
        sfx.captureSuccess();
        setLogText(`Gotcha! ${enemySp.name} was bound to your ${item.name}!`);
        await sleep(1250);

        const caughtKin: WildkinInstance = {
          ...currEnemies[enemyIdx],
          caughtZone: config.zoneName,
        };
        onFinish({
          outcome: 'caught',
          updatedParty: currParty,
          updatedInventory: nextInv,
          caughtWildkin: caughtKin,
          earnedGold: config.mythicId ? 1500 : 35,
          newlySeenIds: Array.from(seenIds),
          newlyCaughtIds: [caughtKin.speciesId],
          defeatedMythicId: config.mythicId,
          usedCoreId: itemId,
        });
        return;
      }

      setCoreState('none');
      setLogText(`Oh no! ${enemySp.name} broke free from the ${item.name}!`);
      await sleep(850);
    } else if (item.category === 'medicine') {
      const target = { ...currParty[activeIdx] };
      if (item.healAmount) {
        const before = target.currentHp;
        target.currentHp = Math.min(target.maxHp, target.currentHp + item.healAmount);
        if (item.curesStatus) target.status = 'None';
        currParty[activeIdx] = target;
        setParty(currParty);
        sfx.heal();
        await showVfx('player', '#4ade80', `+${target.currentHp - before} HP`);
        setLogText(`${getDisplayName(target)} recovered ${target.currentHp - before} HP!`);
        await sleep(800);
      } else if (item.curesStatus) {
        target.status = 'None';
        currParty[activeIdx] = target;
        setParty(currParty);
        sfx.heal();
        setLogText(`${getDisplayName(target)}’s status ailment was cured!`);
        await sleep(800);
      }
    }

    // Enemy gets its turn
    const eMoveId = pickEnemyMove(currEnemies[enemyIdx]);
    const stepRes = await executeSingleAttack('enemy', eMoveId, currParty, activeIdx, currEnemies, enemyIdx, playerStages, enemyStages);
    currParty = stepRes.nextParty;
    currEnemies = stepRes.nextEnemies;

    if (currParty[activeIdx].currentHp <= 0) {
      await handlePlayerFainted(currParty, nextInv);
      return;
    }

    setLogText(`What will ${getDisplayName(currParty[activeIdx])} do?`);
    setBusy(false);
  };

  const handleSwitch = async (newIdx: number) => {
    if (busy || newIdx === activeIdx || party[newIdx].currentHp <= 0) return;
    setBusy(true);
    setMenuTab('skills');
    setActiveIdx(newIdx);
    setPlayerStages({ atk: 0, def: 0, spi: 0, res: 0, spd: 0 });
    sfx.confirm();
    setLogText(`Come back, ${getDisplayName(party[activeIdx])}! Go, ${getDisplayName(party[newIdx])}!`);
    await sleep(850);

    const eMoveId = pickEnemyMove(enemyTeam[enemyIdx]);
    const stepRes = await executeSingleAttack('enemy', eMoveId, party, newIdx, enemyTeam, enemyIdx, { atk: 0, def: 0, spi: 0, res: 0, spd: 0 }, enemyStages);

    if (stepRes.nextParty[newIdx].currentHp <= 0) {
      await handlePlayerFainted(stepRes.nextParty, inventory);
      return;
    }
    setLogText(`What will ${getDisplayName(stepRes.nextParty[newIdx])} do?`);
    setBusy(false);
  };

  const handleRun = async () => {
    if (busy) return;
    if (config.mode === 'trainer') {
      sfx.blip();
      setLogText('There’s no running from a duel!');
      return;
    }
    setBusy(true);
    sfx.blip();
    setLogText('Got away safely!');
    await sleep(650);
    onFinish({
      outcome: 'fled',
      updatedParty: party,
      updatedInventory: inventory,
      earnedGold: 0,
      newlySeenIds: Array.from(seenIds),
      newlyCaughtIds: [],
    });
  };

  const playerHpRatio = playerKin.currentHp / playerKin.maxHp;
  const enemyHpRatio = enemyKin.currentHp / enemyKin.maxHp;
  const expRatio = Math.min(1, playerKin.exp / Math.max(1, playerKin.nextLevelExp));
  const surgeReady = aetherCharge >= 100;
  const playerFlip = shouldFlipSprite(playerSp.id, 'right') ? -1 : 1;
  const enemyFlip = shouldFlipSprite(enemySp.id, 'left') ? -1 : 1;
  const playerScale = getSpeciesBattleScale(playerSp);
  const enemyScale = getSpeciesBattleScale(enemySp);

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-[#080e18] select-none">
      {/* Battle Arena Stage */}
      <div className={`relative flex-1 overflow-hidden ${arenaShake ? 'anim-arena-shake' : ''}`}>
        <img
          src={`/sprites/battle-bg-${config.battleBg}.jpg?v=hd2`}
          alt="Battle Arena"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-transparent to-slate-950/60 pointer-events-none" />
        <MoveVfxLayer active={activeMoveVfx} />

        {/* TOP ORNATE SOLARA CREST HUD BAR */}
        <div className="absolute top-2 sm:top-3.5 inset-x-2 sm:inset-x-5 z-20 flex items-start justify-between gap-2 pointer-events-none">
          {/* Player Solara Crest Plate (Top-Left) */}
          <div className="pointer-events-auto flex items-center gap-0 max-w-[44%] sm:max-w-[330px] w-full">
            {/* Circular Gold Portrait Medallion */}
            <div className="relative z-10 w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-b from-slate-800 to-slate-950 border-2 border-[#d4af63] shadow-[0_0_16px_rgba(212,175,99,0.4)] flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src={getWildkinSpriteUrl(playerSp.spriteKey)}
                alt={getDisplayName(playerKin)}
                style={{ transform: `scaleX(${playerFlip})` }}
                className="w-10 h-10 sm:w-14 sm:h-14 object-contain drop-shadow"
              />
            </div>
            {/* Beveled Obsidian & Gold Crest Bar */}
            <div className="-ml-4 pl-5 pr-3 py-1.5 sm:py-2 flex-1 min-w-0 rounded-r-xl bg-gradient-to-r from-[#0e1928]/95 via-[#132236]/92 to-[#0e1928]/88 border-y-2 border-r-2 border-[#c8a258]/80 shadow-[0_8px_24px_rgba(0,0,0,0.65)] backdrop-blur-md">
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="font-display font-extrabold text-[11px] sm:text-sm tracking-wide text-amber-50 uppercase truncate">
                    {getDisplayName(playerKin)}
                  </span>
                  {playerKin.isRadiant && (
                    <span
                      title="Aether-Touched Starlight Variant"
                      className="inline-flex items-center gap-0.5 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full bg-gradient-to-r from-violet-400/30 via-sky-300/30 to-amber-300/30 border border-violet-200/70 text-violet-100 shrink-0"
                    >
                      <Sparkles className="w-2.5 h-2.5 text-amber-200" />
                      AETHER
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono-num text-[10px] sm:text-xs font-bold text-[#f3d186]">
                    Lv.{playerKin.level}
                  </span>
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center border border-white/25 shadow-inner"
                    style={{ backgroundColor: ELEMENT_META[playerSp.elements[0]].bg, color: ELEMENT_META[playerSp.elements[0]].text }}
                    title={playerSp.elements.join(' / ')}
                  >
                    <ElementIcon element={playerSp.elements[0]} className="w-3 h-3" />
                  </span>
                </div>
              </div>

              {/* Emerald HP Bar */}
              <div className="mt-1 relative h-3 sm:h-3.5 rounded-full bg-slate-950/90 border border-[#c8a258]/50 overflow-hidden shadow-inner">
                <div
                  className={`h-full transition-all duration-300 ${hpBarColor(playerHpRatio)}`}
                  style={{ width: `${Math.max(0, playerHpRatio * 100)}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-end pr-2 text-[9px] sm:text-[10px] font-mono-num font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                  {playerKin.currentHp}/{playerKin.maxHp} HP
                </span>
              </div>

              {/* Thin Cyan EXP Bar */}
              <div className="mt-1 h-1 rounded-full bg-slate-950/80 overflow-hidden">
                <div className="h-full bg-sky-400 transition-all duration-500" style={{ width: `${expRatio * 100}%` }} />
              </div>

              {/* Bond Team Gold Orbs + Status */}
              <div className="mt-1 flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  {party.map((k, idx) => (
                    <span
                      key={k.uid}
                      title={`${getDisplayName(k)} (${k.currentHp}/${k.maxHp} HP)`}
                      className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border transition ${
                        k.currentHp <= 0
                          ? 'bg-slate-700 border-slate-500 opacity-50'
                          : idx === activeIdx
                            ? 'bg-amber-300 border-white shadow-[0_0_8px_rgba(251,191,36,0.9)] scale-110'
                            : 'bg-amber-500/80 border-[#f3d186]'
                      }`}
                    />
                  ))}
                </div>
                {playerKin.status !== 'None' && STATUS_BADGE[playerKin.status] && (
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${STATUS_BADGE[playerKin.status].color}`}>
                    {STATUS_BADGE[playerKin.status].label}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Center Heraldic VS Ribbon Banner */}
          <div className="hidden md:flex items-center gap-3 px-5 py-1.5 rounded-lg bg-gradient-to-b from-[#172538]/95 to-[#0b1320]/95 border-2 border-[#c8a258]/80 shadow-[0_8px_24px_rgba(0,0,0,0.65)] backdrop-blur-md">
            <span className="font-display font-bold text-xs tracking-[0.14em] text-[#f3d186] uppercase">
              {playerName?.trim() || 'Wayfarer'}
            </span>
            <span className="font-display font-black text-xs text-amber-300/90 tracking-widest">VS</span>
            <span className="font-display font-bold text-xs tracking-[0.14em] text-rose-200 uppercase">
              {config.mode === 'wild' ? `Wild ${enemySp.name}` : config.trainerName}
            </span>
          </div>

          {/* Enemy Solara Crest Plate (Top-Right, Mirrored) */}
          <div className="pointer-events-auto flex items-center flex-row-reverse gap-0 max-w-[44%] sm:max-w-[330px] w-full">
            {/* Circular Gold Portrait Medallion */}
            <div className="relative z-10 w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-b from-slate-800 to-slate-950 border-2 border-[#d4af63] shadow-[0_0_16px_rgba(212,175,99,0.4)] flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src={getWildkinSpriteUrl(enemySp.spriteKey)}
                alt={enemySp.name}
                style={{ transform: `scaleX(${enemyFlip})` }}
                className="w-10 h-10 sm:w-14 sm:h-14 object-contain drop-shadow"
              />
            </div>
            {/* Beveled Obsidian & Gold Crest Bar */}
            <div className="-mr-4 pr-5 pl-3 py-1.5 sm:py-2 flex-1 min-w-0 rounded-l-xl bg-gradient-to-l from-[#1a1522]/95 via-[#1c1a2a]/92 to-[#121624]/88 border-y-2 border-l-2 border-[#c8a258]/80 shadow-[0_8px_24px_rgba(0,0,0,0.65)] backdrop-blur-md">
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center border border-white/25 shadow-inner"
                    style={{ backgroundColor: ELEMENT_META[enemySp.elements[0]].bg, color: ELEMENT_META[enemySp.elements[0]].text }}
                    title={enemySp.elements.join(' / ')}
                  >
                    <ElementIcon element={enemySp.elements[0]} className="w-3 h-3" />
                  </span>
                  {caughtSpecies.includes(enemySp.id) && (
                    <span title="Already Bound in Field Codex">
                      <Hexagon className="w-3.5 h-3.5 text-sky-400 fill-sky-400/30 shrink-0" />
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 min-w-0">
                  {enemySp.isMythic && (
                    <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 shrink-0">
                      MYTHIC
                    </span>
                  )}
                  {enemyKin.isRadiant && (
                    <span
                      title="Aether-Touched Starlight Variant"
                      className="inline-flex items-center gap-0.5 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full bg-gradient-to-r from-violet-400/30 via-sky-300/30 to-amber-300/30 border border-violet-200/70 text-violet-100 shrink-0"
                    >
                      <Sparkles className="w-2.5 h-2.5 text-amber-200" />
                      AETHER
                    </span>
                  )}
                  <span className="font-display font-extrabold text-[11px] sm:text-sm tracking-wide text-amber-50 uppercase truncate">
                    {enemySp.name}
                  </span>
                  <span className="font-mono-num text-[10px] sm:text-xs font-bold text-[#f3d186] shrink-0">
                    Lv.{enemyKin.level}
                  </span>
                </div>
              </div>

              {/* Enemy HP Bar */}
              <div className="mt-1 relative h-3 sm:h-3.5 rounded-full bg-slate-950/90 border border-[#c8a258]/50 overflow-hidden shadow-inner">
                <div
                  className={`h-full ml-auto transition-all duration-300 ${
                    enemyHpRatio > 0.5
                      ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                      : enemyHpRatio > 0.22
                        ? 'bg-amber-400'
                        : 'bg-rose-600'
                  }`}
                  style={{ width: `${Math.max(0, enemyHpRatio * 100)}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-start pl-2 text-[9px] sm:text-[10px] font-mono-num font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                  {Math.round(enemyHpRatio * 100)}%
                </span>
              </div>

              {/* Enemy Trainer Orbs + Elements/Status */}
              <div className="mt-1 flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  {enemyKin.status !== 'None' && STATUS_BADGE[enemyKin.status] && (
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${STATUS_BADGE[enemyKin.status].color}`}>
                      {STATUS_BADGE[enemyKin.status].label}
                    </span>
                  )}
                  <span className="text-[9px] text-slate-300/90 font-semibold hidden sm:inline">
                    {enemySp.elements.join(' · ')}
                  </span>
                </div>
                {config.mode === 'trainer' && (
                  <div className="flex gap-1">
                    {enemyTeam.map((e, i) => (
                      <span
                        key={e.uid}
                        className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border ${
                          e.currentHp <= 0
                            ? 'bg-slate-700 border-slate-500 opacity-50'
                            : i === enemyIdx
                              ? 'bg-rose-400 border-white shadow-[0_0_8px_rgba(251,113,133,0.9)] scale-110'
                              : 'bg-amber-500/80 border-[#f3d186]'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SIDE-BY-SIDE JRPG DUEL STAGE (Guaranteed Facing Each Other on Glowing Runic Circles!) */}
        {/* Player Wildkin (Left — ALWAYS faces RIGHT toward opponent!) */}
        <div className="absolute left-[10%] bottom-[13%] sm:left-[16%] sm:bottom-[15%] lg:left-[21%] lg:bottom-[16%] w-36 h-36 sm:w-48 sm:h-48 lg:w-60 lg:h-60 flex items-end justify-center">
          <RunicGroundCircle variant="player" surging={surgeArmed} />
          {playerKin.isRadiant && !playerFainted && <AetherTouchedAura />}
          <div
            className={`relative z-10 w-full h-full flex items-end justify-center transition-all duration-500 ${
              playerFainted ? 'translate-y-12 opacity-0 grayscale scale-90' : playerAnim
            }`}
          >
            <img
              src={getWildkinSpriteUrl(playerSp.spriteKey)}
              alt={playerSp.name}
              style={{
                transform: `scale(${playerFlip * playerScale}, ${playerScale})`,
                transformOrigin: 'center bottom',
              }}
              className={`w-full h-full object-contain transition-all duration-300 drop-shadow-[0_14px_16px_rgba(0,0,0,0.55)] ${
                playerKin.isRadiant ? 'aether-touched-sprite' : ''
              } ${surgeArmed ? 'drop-shadow-[0_0_24px_rgba(250,204,21,0.85)] brightness-110' : ''}`}
            />
          </div>
          {vfxFlash?.target === 'player' && (
            <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
              <div
                className="px-2.5 py-1 rounded-lg font-pixel text-xs text-white shadow-lg border-2 border-white/80 animate-bounce"
                style={{ backgroundColor: vfxFlash.color }}
              >
                {vfxFlash.label}
              </div>
            </div>
          )}
        </div>

        {/* Enemy Wildkin (Right — ALWAYS faces LEFT toward player!) */}
        <div className="absolute right-[10%] bottom-[13%] sm:right-[16%] sm:bottom-[15%] lg:right-[21%] lg:bottom-[16%] w-36 h-36 sm:w-48 sm:h-48 lg:w-60 lg:h-60 flex items-end justify-center">
          <RunicGroundCircle variant="enemy" />
          {coreState === 'none' ? (
            <>
              {enemyKin.isRadiant && !enemyFainted && <AetherTouchedAura />}
              <div
                className={`relative z-10 w-full h-full flex items-end justify-center transition-all duration-500 ${
                  enemyFainted ? 'translate-y-12 opacity-0 grayscale scale-90' : enemyAnim
                }`}
              >
                <img
                  src={getWildkinSpriteUrl(enemySp.spriteKey)}
                  alt={enemySp.name}
                  style={{
                    transform: `scale(${enemyFlip * enemyScale}, ${enemyScale})`,
                    transformOrigin: 'center bottom',
                  }}
                  className={`w-full h-full object-contain drop-shadow-[0_14px_16px_rgba(0,0,0,0.55)] ${
                    enemyKin.isRadiant ? 'aether-touched-sprite' : ''
                  }`}
                />
              </div>
            </>
          ) : (
            <div className="relative z-10 mb-6 flex items-center justify-center">
              <div
                className={`absolute w-24 h-24 rounded-full border-2 border-dashed ${
                  coreState === 'caught'
                    ? 'border-emerald-300 bg-emerald-400/25 scale-110'
                    : 'border-sky-300 bg-sky-400/15 animate-spin'
                }`}
              />
              <img
                src="/sprites/aether-prism.png"
                alt="Aether Prism"
                className={`w-16 h-16 object-contain drop-shadow-[0_0_16px_rgba(56,189,248,0.85)] ${
                  coreState === 'shaking' ? 'anim-core-wobble' : ''
                } ${coreState === 'caught' ? 'scale-115 brightness-125' : ''}`}
              />
            </div>
          )}
          {vfxFlash?.target === 'enemy' && (
            <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
              <div
                className="px-2.5 py-1 rounded-lg font-pixel text-xs text-white shadow-lg border-2 border-white/80 animate-bounce"
                style={{ backgroundColor: vfxFlash.color }}
              >
                {vfxFlash.label}
              </div>
            </div>
          )}
        </div>

        {/* Evolution Celebration Overlay */}
        {evolvingBanner && (
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center pointer-events-none z-30">
            <div className="px-6 py-3 rounded-xl bg-amber-500/95 text-slate-950 font-pixel text-xs sm:text-sm shadow-2xl border-2 border-white">
              ★ EVOLVED: {evolvingBanner.from} → {evolvingBanner.to}! ★
            </div>
          </div>
        )}

        {/* Translucent Beveled Narrative Strip (Docked Right Above the Fantasy Action Bar!) */}
        <div className="absolute bottom-2 inset-x-3 z-20 flex justify-center pointer-events-none">
          <div className="max-w-3xl w-full px-4 py-1.5 rounded-lg bg-[#0a1322]/90 border border-[#c8a258]/70 shadow-[0_6px_20px_rgba(0,0,0,0.75)] backdrop-blur-md flex items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-medium text-amber-50/95 truncate">{logText}</p>
            <div className="flex items-center gap-2 shrink-0 text-[10px] sm:text-[11px]">
              <span className="hidden sm:inline text-[#d9bc7a]/90 font-semibold">
                Trait: {playerSp.trait.name}
              </span>
              {busy && <span className="animate-pulse text-sky-300 font-bold">Resolving...</span>}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM MODERN FANTASY JRPG COMMAND DOCK */}
      <div className="shrink-0 bg-gradient-to-b from-[#0f1a2b] via-[#0a1220] to-[#070d17] border-t-2 border-[#c8a258]/80 shadow-[0_-10px_30px_rgba(0,0,0,0.8)] px-2.5 sm:px-3.5 py-2 sm:py-2.5 pb-[calc(0.55rem+env(safe-area-inset-bottom))]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-2.5 items-stretch">
          {/* LEFT: Aether Prism Resonance Gauge & Aether Surge */}
          <div className="sm:col-span-3 flex flex-col items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#0c1626]/95 border border-[#c8a258]/55 shadow-inner">
            {/* Top row: Compact Charge Ring + Crisp Percentage & Label */}
            <div className="flex items-center justify-center gap-2.5 w-full">
              <div className="relative w-11 h-11 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 60 60" className="w-full h-full -rotate-90">
                  <circle cx="30" cy="30" r="25" fill="rgba(7,15,30,0.9)" stroke="#1e314b" strokeWidth="4.5" />
                  <circle
                    cx="30"
                    cy="30"
                    r="25"
                    fill="none"
                    stroke={surgeReady ? '#fbbf24' : '#38bdf8'}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 25}
                    strokeDashoffset={2 * Math.PI * 25 * (1 - aetherCharge / 100)}
                    className="transition-all duration-500"
                  />
                </svg>
                <img
                  src="/sprites/aether-prism.png"
                  alt="Aether Prism"
                  className={`absolute w-6 h-6 object-contain transition-all ${
                    surgeReady
                      ? 'drop-shadow-[0_0_12px_rgba(250,204,21,0.95)] scale-110'
                      : 'drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]'
                  }`}
                />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-mono-num font-extrabold text-sm text-sky-200 leading-none">
                  {aetherCharge}%
                </span>
                <span className="font-display text-[10px] tracking-[0.08em] text-[#d9bc7a] font-bold uppercase mt-0.5">
                  Aether
                </span>
              </div>
            </div>

            {/* Full-width Aether Surge Button — never clips or truncates! */}
            <button
              type="button"
              disabled={busy || !surgeReady}
              onClick={() => {
                sfx.confirm();
                setSurgeArmed((v) => !v);
                setLogText(
                  !surgeArmed
                    ? '★ Aether Surge armed! Pick a skill (1.5× DMG) or Cast Prism (+45% catch)!'
                    : `Aether Surge standing by. Choose ${getDisplayName(playerKin)}’s skill.`,
                );
              }}
              className={`w-full py-1.5 px-2 rounded-lg font-display font-extrabold text-[10px] tracking-wide uppercase border transition cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                surgeArmed
                  ? 'bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 text-slate-950 border-white shadow-[0_0_18px_rgba(250,204,21,0.75)] animate-pulse'
                  : surgeReady
                    ? 'bg-gradient-to-r from-[#d4a64a] to-[#b5822b] hover:from-[#ecc269] hover:to-[#d4a64a] text-slate-950 border-amber-200 shadow-[0_0_14px_rgba(212,166,74,0.45)]'
                    : 'bg-slate-900/80 text-slate-400 border-slate-700/70 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>{surgeArmed ? 'Surge Armed!' : 'Aether Surge'}</span>
            </button>
          </div>

          {/* CENTER: Directly Clickable 4 Elemental Skill Cards (or Satchel / Bond Team drawer) */}
          <div className="sm:col-span-6 rounded-xl bg-[#0c1626]/95 border border-[#c8a258]/55 p-2 shadow-inner flex flex-col justify-center min-h-[104px]">
            {menuTab === 'skills' && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 sm:gap-2 h-full">
                {playerKin.moves.map((slot, mIdx) => {
                  const m = MOVES[slot.moveId];
                  const meta = ELEMENT_META[m.element];
                  const eff = m.category === 'Support' ? 1 : getTypeEffectiveness(m.element, enemySp.elements);
                  return (
                    <button
                      key={slot.moveId}
                      type="button"
                      draggable={!busy}
                      onDragStart={(e) => {
                        setDragMoveIdx(mIdx);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverMoveIdx !== mIdx) setDragOverMoveIdx(mIdx);
                      }}
                      onDragLeave={() => {
                        if (dragOverMoveIdx === mIdx) setDragOverMoveIdx(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragMoveIdx !== null && dragMoveIdx !== mIdx) {
                          sfx.blip();
                          setParty((prev) =>
                            prev.map((kin, idx) => {
                              if (idx !== activeIdx) return kin;
                              const nextMoves = [...kin.moves];
                              const [moved] = nextMoves.splice(dragMoveIdx, 1);
                              nextMoves.splice(mIdx, 0, moved);
                              return { ...kin, moves: nextMoves };
                            }),
                          );
                        }
                        setDragMoveIdx(null);
                        setDragOverMoveIdx(null);
                      }}
                      onDragEnd={() => {
                        setDragMoveIdx(null);
                        setDragOverMoveIdx(null);
                      }}
                      disabled={busy || slot.uses <= 0}
                      onClick={() => handleUseMove(slot.moveId)}
                      className={`group relative flex flex-col items-center justify-between text-center px-2 py-2 rounded-xl border-2 transition-all hover:-translate-y-0.5 hover:brightness-115 disabled:opacity-40 disabled:hover:translate-y-0 cursor-pointer overflow-hidden ${
                        dragOverMoveIdx === mIdx && dragMoveIdx !== mIdx ? 'ring-2 ring-amber-300 scale-[1.03]' : ''
                      } ${dragMoveIdx === mIdx ? 'opacity-50' : ''} ${
                        surgeArmed && m.category !== 'Support' ? 'ring-2 ring-amber-300/90' : ''
                      }`}
                      style={{
                        background: `linear-gradient(180deg, ${meta.bg}e6 0%, #0d1626f2 100%)`,
                        borderColor: meta.border,
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.2), 0 4px 12px rgba(0,0,0,0.45)`,
                      }}
                    >
                      {/* Top-right uses pip + effectiveness tag */}
                      <div className="w-full flex items-center justify-between text-[9px] font-mono-num text-white/80">
                        <span>{slot.uses}/{slot.maxUses}</span>
                        {eff > 1 && (
                          <span className="px-1 py-0.2 rounded bg-emerald-400 text-slate-950 font-extrabold text-[8px]">
                            2×
                          </span>
                        )}
                        {eff < 1 && eff > 0 && (
                          <span className="px-1 rounded bg-slate-950/75 text-slate-300 font-bold text-[8px]">
                            ½×
                          </span>
                        )}
                        {eff === 0 && (
                          <span className="px-1 rounded bg-rose-950 text-rose-200 font-bold text-[8px]">
                            0×
                          </span>
                        )}
                      </div>

                      {/* Elemental Emblem */}
                      <div
                        className="my-0.5 w-8 h-8 rounded-full flex items-center justify-center border border-white/30 bg-slate-950/40 shadow-inner"
                        style={{ color: meta.text }}
                      >
                        {m.category === 'Support' ? (
                          <Shield className="w-4 h-4" />
                        ) : (
                          <ElementIcon element={m.element} className="w-4 h-4" />
                        )}
                      </div>

                      {/* Move Title & Meta */}
                      <div className="w-full min-w-0">
                        <div className="font-bold text-[11px] sm:text-xs text-white truncate leading-tight">
                          {m.name}
                        </div>
                        <div className="text-[9px] sm:text-[10px] text-slate-200/85 truncate mt-0.5">
                          {m.element} · {m.power > 0 ? `${m.power} PWR` : 'Support'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {menuTab === 'bag' && (
              <div className="flex flex-col gap-1.5 h-full max-h-[120px]">
                <div className="flex items-center justify-between px-1">
                  <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#f3d186]">
                    Wayfarer Satchel
                  </span>
                  <button
                    type="button"
                    onClick={() => { sfx.blip(); setMenuTab('skills'); }}
                    className="text-[11px] font-bold text-amber-300 hover:text-amber-200 px-2 py-0.5 rounded bg-slate-900 border border-[#c8a258]/50 cursor-pointer"
                  >
                    ← Skills
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5 overflow-y-auto flex-1">
                  {inventory.filter((s) => {
                    const it = ITEMS[s.itemId];
                    return it && (it.category === 'core' || (it.category === 'medicine' && !it.revive));
                  }).length === 0 ? (
                    <p className="text-xs text-slate-400 col-span-2 text-center my-auto">No Prisms or Tonics in your satchel!</p>
                  ) : (
                    inventory.map((slot) => {
                      const item = ITEMS[slot.itemId];
                      if (!item || (item.category !== 'core' && (item.category !== 'medicine' || item.revive))) {
                        return null;
                      }
                      return (
                        <button
                          key={slot.itemId}
                          type="button"
                          disabled={busy}
                          onClick={() => handleUseItem(slot.itemId)}
                          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#121f34] hover:bg-[#1a2c48] border border-[#c8a258]/40 text-left cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-amber-50 flex items-center gap-1.5 truncate">
                              <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ backgroundColor: item.iconColor }} />
                              <span className="truncate">{item.name}</span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {item.category === 'core' ? 'Aether Prism' : 'Tonic'}
                            </div>
                          </div>
                          <span className="font-mono-num text-xs font-bold text-amber-300 ml-2">×{slot.quantity}</span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {menuTab === 'party' && (
              <div className="flex flex-col gap-1.5 h-full max-h-[120px]">
                <div className="flex items-center justify-between px-1">
                  <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#f3d186]">
                    Bond Team — Swap Active Wildkin
                  </span>
                  <button
                    type="button"
                    onClick={() => { sfx.blip(); setMenuTab('skills'); }}
                    className="text-[11px] font-bold text-amber-300 hover:text-amber-200 px-2 py-0.5 rounded bg-slate-900 border border-[#c8a258]/50 cursor-pointer"
                  >
                    ← Skills
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 overflow-y-auto flex-1">
                  {party.map((kin, idx) => {
                    const sp = SPECIES[kin.speciesId];
                    const isCurrent = idx === activeIdx;
                    return (
                      <button
                        key={kin.uid}
                        type="button"
                        disabled={busy || isCurrent || kin.currentHp <= 0}
                        onClick={() => handleSwitch(idx)}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-lg border text-left cursor-pointer ${
                          isCurrent
                            ? 'bg-sky-900/50 border-sky-400'
                            : 'bg-[#121f34] hover:bg-[#1a2c48] border-[#c8a258]/40 disabled:opacity-45'
                        }`}
                      >
                        <img src={getWildkinSpriteUrl(sp.spriteKey)} alt={sp.name} className="w-8 h-8 object-contain shrink-0" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-white truncate">{getDisplayName(kin)}</div>
                          <div className="text-[10px] font-mono-num text-slate-300">
                            Lv.{kin.level} · {kin.currentHp}/{kin.maxHp}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Compact 2x2 Ornate Dark-Gold Utility Grid */}
          <div className="sm:col-span-3 grid grid-cols-2 gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={busy || config.mode === 'trainer' || !quickCoreSlot}
              onClick={() => quickCoreSlot && handleUseItem(quickCoreSlot.itemId)}
              title={
                config.mode === 'trainer'
                  ? 'Only usable against wild Wildkins'
                  : quickCoreSlot
                    ? `Cast ${ITEMS[quickCoreSlot.itemId]?.name} (${quickCoreSlot.quantity} left)`
                    : 'No Aether Prisms in satchel'
              }
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                config.mode === 'wild' && quickCoreSlot
                  ? 'bg-gradient-to-b from-[#16314c] to-[#0e2034] hover:brightness-120 border-sky-400/75 text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.2)]'
                  : 'bg-[#111b2c]/70 border-slate-700/70 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Hexagon className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span className="truncate">
                Cast Prism{config.mode === 'wild' && quickCoreSlot ? ` (${quickCoreSlot.quantity})` : ''}
              </span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => { sfx.blip(); setMenuTab((t) => (t === 'bag' ? 'skills' : 'bag')); }}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                menuTab === 'bag'
                  ? 'bg-amber-500/25 border-amber-300 text-amber-100'
                  : 'bg-gradient-to-b from-[#182336] to-[#101828] hover:border-[#e0bd72] border-[#c8a258]/60 text-amber-50'
              }`}
            >
              <Backpack className="w-3.5 h-3.5 text-[#f3d186] shrink-0" />
              <span>Satchel</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => { sfx.blip(); setMenuTab((t) => (t === 'party' ? 'skills' : 'party')); }}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                menuTab === 'party'
                  ? 'bg-emerald-500/25 border-emerald-300 text-emerald-100'
                  : 'bg-gradient-to-b from-[#182336] to-[#101828] hover:border-[#e0bd72] border-[#c8a258]/60 text-amber-50'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>Bond Team</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={handleRun}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-gradient-to-b from-[#182336] to-[#101828] hover:border-slate-400 border border-[#c8a258]/45 text-slate-200 text-xs font-bold transition cursor-pointer disabled:opacity-45"
            >
              <Footprints className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <span>Retreat</span>
            </button>
          </div>
        </div>
      </div>

      {levelUpPopup && (
        <div
          onClick={() => {
            if (!levelUpPopup.readyToDismiss) return;
            sfx.blip();
            const done = levelUpPopup.resolve;
            setLevelUpPopup(null);
            done();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4 cursor-pointer"
        >
          <div
            className="w-full max-w-sm rounded-2xl border-2 border-amber-300/85 bg-gradient-to-b from-[#17233b] via-[#10182b] to-[#0a101d] p-4 shadow-[0_0_40px_rgba(251,191,36,0.38)] text-center space-y-3"
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-amber-200 text-[10px] font-extrabold uppercase tracking-[0.2em]">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Level Up!
            </div>
            <div className="flex items-center justify-center gap-3">
              <img
                src={getWildkinSpriteUrl(levelUpPopup.spriteKey)}
                alt={levelUpPopup.name}
                className="w-16 h-16 object-contain drop-shadow-[0_0_16px_rgba(251,191,36,0.65)]"
              />
              <div className="text-left">
                <div className="font-display font-extrabold text-lg text-white leading-tight">
                  {levelUpPopup.name}
                </div>
                <div className="font-mono-num text-sm font-bold text-amber-300">
                  Lv.{levelUpPopup.oldLevel} → <span className="text-emerald-300">Lv.{levelUpPopup.newLevel}</span>
                </div>
                <div className="text-[11px] text-sky-300 mt-0.5">HP &amp; Move Uses Fully Restored!</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-950/75 rounded-xl p-2.5 border border-amber-400/25">
              {levelUpPopup.gains.map((g) => (
                <div key={g.label} className="rounded-lg bg-slate-900/90 px-2 py-1.5">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">{g.label}</div>
                  <div className="font-mono-num text-xs font-extrabold text-white">
                    {g.next}
                    {g.delta > 0 && (
                      <span className="text-emerald-300 ml-1">+{g.delta}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="text-[11px] font-bold text-amber-200/90">
              {levelUpPopup.readyToDismiss ? 'Tap anywhere to continue ▼' : 'Celebrating...'}
            </div>
          </div>
        </div>
      )}

      {movePrompt && (
        <MoveLearnModal
          wildkin={movePrompt.wildkin}
          newMoveId={movePrompt.moveId}
          onReplace={(slotIdx) => {
            const fn = movePrompt.resolve;
            setMovePrompt(null);
            fn(slotIdx);
          }}
          onSkip={() => {
            const fn = movePrompt.resolve;
            setMovePrompt(null);
            fn(null);
          }}
        />
      )}
    </div>
  );
};
