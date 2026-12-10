import React, { useEffect, useState } from 'react';
import { Backpack, Footprints, Hexagon, RefreshCw, Sparkles, Swords } from 'lucide-react';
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
import { getPlayerBattleSprite, getWildkinSpriteUrl, shouldFlipSprite } from '../shared/spriteFacing';
import { ITEMS } from '../shared/items';
import { MOVES } from '../shared/moves';
import { SPECIES } from '../shared/species';
import type { BattleBgType, InventorySlot, WildkinInstance } from '../shared/types';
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

type MenuTab = 'root' | 'fight' | 'bag' | 'party';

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

  const [menuTab, setMenuTab] = useState<MenuTab>('root');
  const [dragMoveIdx, setDragMoveIdx] = useState<number | null>(null);
  const [dragOverMoveIdx, setDragOverMoveIdx] = useState<number | null>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const [logText, setLogText] = useState<string>(
    config.mode === 'wild'
      ? `A wild ${SPECIES[config.enemyTeam[0].speciesId].name}${config.enemyTeam[0].isRadiant ? ' ★ RADIANT' : ''} sprang from the tall grass!`
      : `${config.trainerName} challenged you to a Wayfarer battle!`,
  );

  const [playerStages, setPlayerStages] = useState({ atk: 0, def: 0, spi: 0, res: 0, spd: 0 });
  const [enemyStages, setEnemyStages] = useState({ atk: 0, def: 0, spi: 0, res: 0, spd: 0 });

  // Animation states
  const [playerAnim, setPlayerAnim] = useState<string>('anim-bob');
  const [enemyAnim, setEnemyAnim] = useState<string>('anim-bob');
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
  }, []);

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
    setActiveMoveVfx({ id: Date.now() + Math.random(), vfx, element, from, target });
    if (heavy) {
      setArenaShake(true);
      setTimeout(() => setArenaShake(false), 380);
    }
    await sleep(540);
    setActiveMoveVfx(null);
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

    setLogText(`${atkName} used ${move.name}!`);
    if (side === 'player') setPlayerAnim('anim-lunge-right');
    else setEnemyAnim('anim-lunge-left');

    const vfxTarget: 'player' | 'enemy' =
      move.category === 'Support' && (move.healFraction || move.statChange?.target === 'self')
        ? side
        : side === 'player'
          ? 'enemy'
          : 'player';
    await playMoveVfx(move.vfx, move.element, side, vfxTarget, move.power >= 75);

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
    const res = computeDamage(attacker, defender, move, atkStageVal, defStageVal);

    if (res.missed) {
      setLogText(`${atkName}’s attack missed!`);
      await sleep(750);
      return { nextParty, nextEnemies, pStages, eStages };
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

    sfx.hit(res.effectiveness > 1);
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
    setLogText(`${config.mode === 'wild' ? 'Wild ' : ''}${defeatedSp.name} fainted!`);
    await sleep(800);

    // Grant XP (Active 100% + Party EXP Share 50%!) & check level up / moves / evolution!
    const expGain = Math.round(
      ((defeatedSp.baseExpYield * defeated.level) / 4.0) * (config.mode === 'trainer' ? 1.45 : 1.0),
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

    setLogText(
      expShareEnabled && nextParty.length > 1
        ? `${getDisplayName(active)} gained ${expGain} EXP! (Party EXP Share active)`
        : `${getDisplayName(active)} gained ${expGain} EXP!`,
    );
    await sleep(800);

    if (summary.leveledUp) {
      sfx.levelUp();
      setLogText(`${getDisplayName(summary.updated)} grew to Level ${summary.newLevel}!`);
      await sleep(900);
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
      setEnemyIdx(nextEnemyIdx);
      setEnemyStages({ atk: 0, def: 0, spi: 0, res: 0, spd: 0 });
      setLogText(`${config.trainerName} sent out ${SPECIES[currEnemies[nextEnemyIdx].speciesId].name}!`);
      await sleep(900);
      setBusy(false);
      setMenuTab('root');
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
    setLogText(`${getDisplayName(currParty[activeIdx])} fainted!`);
    await sleep(900);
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
    setActiveIdx(nextAlive);
    setPlayerStages({ atk: 0, def: 0, spi: 0, res: 0, spd: 0 });
    setLogText(`Go, ${getDisplayName(currParty[nextAlive])}!`);
    await sleep(800);
    setBusy(false);
    setMenuTab('root');
  };

  const pickEnemyMove = (enemy: WildkinInstance): string => {
    const usable = enemy.moves.filter((m) => m.uses > 0);
    if (usable.length === 0) return 'tackle';
    return usable[Math.floor(Math.random() * usable.length)].moveId;
  };

  const handleUseMove = async (moveId: string) => {
    if (busy) return;
    setBusy(true);
    setMenuTab('root');

    let currParty = party;
    let currEnemies = enemyTeam;
    let pStages = playerStages;
    let eStages = enemyStages;

    const pMove = MOVES[moveId];
    const eMoveId = pickEnemyMove(currEnemies[enemyIdx]);
    const eMove = MOVES[eMoveId];

    const pPrio = pMove.priority ?? 0;
    const ePrio = eMove.priority ?? 0;
    const pSpd = currParty[activeIdx].stats.spd * (currParty[activeIdx].status === 'Jolted' ? 0.6 : 1);
    const eSpd = currEnemies[enemyIdx].stats.spd * (currEnemies[enemyIdx].status === 'Jolted' ? 0.6 : 1);
    const playerFirst = pPrio !== ePrio ? pPrio > ePrio : pSpd >= eSpd;

    const order: Array<'player' | 'enemy'> = playerFirst ? ['player', 'enemy'] : ['enemy', 'player'];

    for (const side of order) {
      const mId = side === 'player' ? moveId : eMoveId;
      const stepRes = await executeSingleAttack(side, mId, currParty, activeIdx, currEnemies, enemyIdx, pStages, eStages);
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

    if (item.category === 'core' && config.mode === 'trainer') {
      setLogText('You can’t throw a Bind Core at another Tamer’s Wildkin!');
      return;
    }

    setBusy(true);
    setMenuTab('root');

    const nextInv = inventory
      .map((s) => (s.itemId === itemId ? { ...s, quantity: s.quantity - 1 } : s))
      .filter((s) => s.quantity > 0);
    setInventory(nextInv);

    let currParty = [...party];
    let currEnemies = [...enemyTeam];

    if (item.category === 'core') {
      setUsedCoreId(itemId);
      setLogText(`You threw a ${item.name} at ${enemySp.name}!`);
      setCoreState('throwing');
      sfx.blip();
      await sleep(550);

      setCoreState('shaking');
      const result = computeCatchOutcome(
        currEnemies[enemyIdx],
        item.catchMultiplier ?? 1,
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
    setMenuTab('root');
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
      setLogText('You can’t run from a Wayfarer Tamer battle!');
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

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-[#0c131d]">
      {/* Battle Arena Canvas */}
      <div className={`relative flex-1 overflow-hidden ${arenaShake ? 'anim-arena-shake' : ''}`}>
        <img
          src={`/sprites/battle-bg-${config.battleBg}.jpg?v=hd2`}
          alt="Battle Arena"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-transparent to-slate-950/30 pointer-events-none" />
        <MoveVfxLayer active={activeMoveVfx} />

        {/* Sleek Top VS Banner */}
        <div className="absolute top-0 inset-x-0 h-10 bg-gradient-to-r from-sky-900/90 via-slate-950/90 to-rose-900/90 border-b border-slate-600/70 backdrop-blur-sm flex items-center justify-center gap-4 px-4 z-10">
          <span className="font-bold text-xs sm:text-sm text-sky-200 tracking-wide">Wayfarer</span>
          <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-pixel text-[10px] shadow">VS</span>
          <span className="font-bold text-xs sm:text-sm text-rose-200 tracking-wide">
            {config.mode === 'wild' ? `Wild ${enemySp.name}` : config.trainerName}
          </span>
        </div>

        {/* Enemy HP Bar — Top-Left (classic layout so top-right stays clear for Enemy Wildkin!) */}
        <div className="absolute top-12 left-3 sm:left-5 w-[min(48%,310px)] bg-slate-950/85 backdrop-blur-md border border-slate-600/70 rounded-xl px-3.5 py-2 shadow-xl z-10">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              {caughtSpecies.includes(enemySp.id) && (
                <span title="Already Bound in Field Codex">
                  <Hexagon className="w-3.5 h-3.5 text-sky-400 fill-sky-400/30 shrink-0" />
                </span>
              )}
              <span className="font-bold text-xs sm:text-sm text-white truncate">{enemySp.name}</span>
              {enemySp.isMythic && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 shrink-0">
                  MYTHIC
                </span>
              )}
              {enemyKin.isRadiant && <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
            </div>
            <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">Lv {enemyKin.level}</span>
          </div>
          <div className="mt-1.5 relative h-3 rounded-full bg-slate-900 border border-slate-700 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${hpBarColor(enemyHpRatio)}`}
              style={{ width: `${Math.max(0, enemyHpRatio * 100)}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono-num font-bold text-white drop-shadow">
              {Math.round(enemyHpRatio * 100)}%
            </span>
          </div>
          <div className="flex items-center justify-between mt-1.5 gap-2">
            <div className="flex items-center gap-1">
              {enemySp.elements.map((el) => (
                <span
                  key={el}
                  className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: ELEMENT_META[el].bg, color: ELEMENT_META[el].text }}
                >
                  {el}
                </span>
              ))}
              {enemyKin.status !== 'None' && STATUS_BADGE[enemyKin.status] && (
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${STATUS_BADGE[enemyKin.status].color}`}>
                  {STATUS_BADGE[enemyKin.status].label}
                </span>
              )}
            </div>
            {config.mode === 'trainer' && (
              <div className="flex gap-1">
                {enemyTeam.map((e, i) => (
                  <span
                    key={e.uid}
                    className={`w-2.5 h-2.5 rounded-full border border-slate-900 ${
                      e.currentHp > 0 ? (i === enemyIdx ? 'bg-amber-400' : 'bg-sky-400') : 'bg-slate-600'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Player HP Bar — Bottom-Right (classic layout so bottom-left stays clear for Player Wildkin!) */}
        <div className="absolute bottom-3 right-3 sm:right-5 w-[min(50%,320px)] bg-slate-950/85 backdrop-blur-md border border-slate-600/70 rounded-xl px-3.5 py-2 shadow-xl z-10">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-bold text-xs sm:text-sm text-white truncate">{getDisplayName(playerKin)}</span>
              {playerKin.isRadiant && <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
            </div>
            <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">Lv {playerKin.level}</span>
          </div>
          <div className="mt-1.5 relative h-3 rounded-full bg-slate-900 border border-slate-700 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${hpBarColor(playerHpRatio)}`}
              style={{ width: `${Math.max(0, playerHpRatio * 100)}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono-num font-bold text-white drop-shadow">
              {playerKin.currentHp}/{playerKin.maxHp} HP
            </span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-slate-900 overflow-hidden">
            <div className="h-full bg-sky-400 transition-all duration-500" style={{ width: `${expRatio * 100}%` }} />
          </div>
          <div className="flex items-center justify-between mt-1.5 gap-2">
            <div className="flex items-center gap-1">
              {party.map((k, idx) => (
                <img
                  key={k.uid}
                  src={`/sprites/${SPECIES[k.speciesId].spriteKey}.png`}
                  alt={getDisplayName(k)}
                  className={`w-5 h-5 object-contain rounded-full bg-slate-800/90 border ${
                    idx === activeIdx ? 'border-amber-400 scale-110' : 'border-slate-600'
                  } ${k.currentHp <= 0 ? 'grayscale opacity-40' : ''}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              {playerSp.elements.map((el) => (
                <span
                  key={el}
                  className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: ELEMENT_META[el].bg, color: ELEMENT_META[el].text }}
                >
                  {el}
                </span>
              ))}
              {playerKin.status !== 'None' && STATUS_BADGE[playerKin.status] && (
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${STATUS_BADGE[playerKin.status].color}`}>
                  {STATUS_BADGE[playerKin.status].label}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Enemy Wildkin Sprite (Upper-Right Ground Platform — locked cleanly inside its own Aether arena ring!) */}
        <div className="absolute right-[10%] top-[28%] sm:right-[15%] sm:top-[27%] lg:right-[18%] lg:top-[29%] w-32 h-32 sm:w-44 sm:h-44 lg:w-52 lg:h-52 flex items-end justify-center">
          {/* Dynamic Ground Battle Pad & Contact Shadow (always centered under the Wildkin at every aspect ratio!) */}
          <div className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 w-[118%] h-10 sm:h-12 flex items-center justify-center">
            <div className="w-full h-full rounded-[100%] bg-slate-950/25 border-2 border-white/40 shadow-[0_0_24px_rgba(255,255,255,0.18)] flex items-center justify-center">
              <div className="w-[74%] h-[68%] rounded-[100%] border border-sky-200/45" />
            </div>
            <div className="absolute w-[58%] h-3.5 sm:h-4 rounded-full bg-slate-950/50 blur-[3px]" />
          </div>
          {coreState === 'none' ? (
            <div className={`relative z-10 w-full h-full flex items-end justify-center ${enemyAnim}`}>
              {(() => {
                const eScale = getSpeciesBattleScale(enemySp);
                const eFlip = shouldFlipSprite(enemySp.id, 'left') ? -1 : 1;
                return (
                  <img
                    src={getWildkinSpriteUrl(enemySp.spriteKey)}
                    alt={enemySp.name}
                    style={{
                      transform: `scale(${eFlip * eScale}, ${eScale})`,
                      transformOrigin: 'center bottom',
                    }}
                    className={`w-full h-full object-contain drop-shadow-[0_10px_12px_rgba(0,0,0,0.45)] ${
                      enemyKin.isRadiant ? 'hue-rotate-45 saturate-150' : ''
                    }`}
                  />
                );
              })()}
            </div>
          ) : (
            <div className="relative z-10 flex items-center justify-center">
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

        {/* Player Wildkin Sprite (Lower-Left Ground Platform — 3/4 back view locked cleanly inside its own Aether arena ring!) */}
        <div className="absolute left-[8%] bottom-[7%] sm:left-[14%] sm:bottom-[8%] lg:left-[17%] lg:bottom-[9%] w-36 h-36 sm:w-52 sm:h-52 lg:w-60 lg:h-60 flex items-end justify-center">
          {/* Dynamic Ground Battle Pad & Contact Shadow */}
          <div className="pointer-events-none absolute -bottom-3.5 left-1/2 -translate-x-1/2 w-[122%] h-12 sm:h-14 flex items-center justify-center">
            <div className="w-full h-full rounded-[100%] bg-slate-950/28 border-2 border-white/45 shadow-[0_0_26px_rgba(56,189,248,0.2)] flex items-center justify-center">
              <div className="w-[74%] h-[68%] rounded-[100%] border border-sky-200/50" />
            </div>
            <div className="absolute w-[60%] h-4 sm:h-5 rounded-full bg-slate-950/55 blur-[4px]" />
          </div>
          {(() => {
            const pSprite = getPlayerBattleSprite(playerSp.id, playerSp.spriteKey);
            const pScale = getSpeciesBattleScale(playerSp);
            const pFlip = pSprite.flip ? -1 : 1;
            return (
              <div className={`relative z-10 w-full h-full flex items-end justify-center ${playerAnim}`}>
                <img
                  src={pSprite.src}
                  alt={playerSp.name}
                  style={{
                    transform: `scale(${pFlip * pScale}, ${pScale})`,
                    transformOrigin: 'center bottom',
                  }}
                  className={`w-full h-full object-contain drop-shadow-[0_12px_14px_rgba(0,0,0,0.5)] ${
                    playerKin.isRadiant ? 'hue-rotate-45 saturate-150' : ''
                  }`}
                />
              </div>
            );
          })()}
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

        {/* Evolution Celebration Overlay */}
        {evolvingBanner && (
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center pointer-events-none">
            <div className="px-6 py-3 rounded-xl bg-amber-500/95 text-slate-950 font-pixel text-xs sm:text-sm shadow-2xl border-2 border-white">
              ★ EVOLVED: {evolvingBanner.from} → {evolvingBanner.to}! ★
            </div>
          </div>
        )}
      </div>

      {/* Bottom Command Deck (Phone & Desktop Friendly!) */}
      <div className="h-[230px] sm:h-[188px] bg-[#0e1621] border-t-2 border-slate-700 p-2.5 sm:p-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3 pb-[calc(0.6rem+env(safe-area-inset-bottom))]">
        {/* Narrative Dialogue Box */}
        <div className="sm:col-span-5 rpg-dialogue-box rounded-xl p-3.5 flex flex-col justify-between">
          <p className="font-semibold text-sm sm:text-base leading-snug">{logText}</p>
          <div className="flex items-center justify-between text-[11px] text-slate-600 font-medium mt-2">
            <span>Trait: {playerSp.trait.name}</span>
            {busy && <span className="animate-pulse text-amber-700 font-bold">Battle in progress...</span>}
          </div>
        </div>

        {/* Action Controls */}
        <div className="sm:col-span-7 rpg-panel rounded-xl p-2.5 flex flex-col justify-center overflow-y-auto">
          {menuTab === 'root' && (
            <div className="flex flex-col gap-2 h-full">
              <div className="grid grid-cols-2 gap-2 flex-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => { sfx.blip(); setMenuTab('fight'); }}
                  className="flex items-center justify-center gap-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-45 text-white font-pixel text-xs py-2.5 border-2 border-rose-400/70 transition cursor-pointer"
                >
                  <Swords className="w-4 h-4" /> FIGHT
                </button>
                {config.mode === 'wild' && quickCoreSlot ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleUseItem(quickCoreSlot.itemId)}
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-45 text-white font-pixel text-[9px] sm:text-xs py-2.5 px-2 border-2 border-sky-300/75 transition cursor-pointer"
                  >
                    <Hexagon className="w-4 h-4 shrink-0" /> CAST {ITEMS[quickCoreSlot.itemId]?.name.toUpperCase()} ({quickCoreSlot.quantity})
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => { sfx.blip(); setMenuTab('bag'); }}
                    className="flex items-center justify-center gap-2 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-45 text-white font-pixel text-xs py-2.5 border-2 border-amber-400/70 transition cursor-pointer"
                  >
                    <Backpack className="w-4 h-4" /> BAG / CORES
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => { sfx.blip(); setMenuTab('party'); }}
                  className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white font-pixel text-xs py-2.5 border-2 border-emerald-400/70 transition cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" /> SWITCH
                </button>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => { sfx.blip(); setMenuTab('bag'); }}
                    className="flex items-center justify-center gap-1 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-45 text-white font-pixel text-[10px] py-2 border-2 border-amber-400/70 transition cursor-pointer"
                  >
                    <Backpack className="w-3.5 h-3.5" /> BAG
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleRun}
                    className="flex items-center justify-center gap-1 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-45 text-white font-pixel text-[10px] py-2 border-2 border-slate-500/70 transition cursor-pointer"
                  >
                    <Footprints className="w-3.5 h-3.5" /> RUN
                  </button>
                </div>
              </div>
            </div>
          )}

          {menuTab === 'fight' && (
            <div className="flex flex-col gap-1.5 h-full">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Choose Move <span className="text-slate-500 font-normal normal-case">(drag to reorder)</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMenuTab('root')}
                  className="text-[11px] font-bold text-amber-300 hover:text-amber-200 px-2 py-0.5 rounded bg-slate-800 border border-slate-600 cursor-pointer"
                >
                  ← Back
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5 flex-1">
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
                      className={`flex flex-col justify-between text-left px-2.5 py-1.5 rounded-lg border-2 transition hover:brightness-115 disabled:opacity-40 cursor-pointer ${
                        dragOverMoveIdx === mIdx && dragMoveIdx !== mIdx ? 'ring-2 ring-amber-300 scale-[1.02]' : ''
                      } ${dragMoveIdx === mIdx ? 'opacity-55' : ''}`}
                      style={{ backgroundColor: meta.bg, borderColor: meta.border, color: meta.text }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs truncate">{m.name}</span>
                        <span className="text-[10px] font-mono-num opacity-90">
                          {slot.uses}/{slot.maxUses}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] opacity-90">
                        <span>{m.element} · {m.category}{m.power > 0 ? ` · ${m.power}` : ''}</span>
                        {eff > 1 && <span className="px-1 rounded bg-emerald-500/90 text-slate-950 font-bold">2× SUPER</span>}
                        {eff < 1 && <span className="px-1 rounded bg-slate-900/70 text-slate-300">0.5×</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {menuTab === 'bag' && (
            <div className="flex flex-col gap-2 h-full">
              <div className="grid grid-cols-2 gap-2 overflow-y-auto flex-1">
                {inventory.length === 0 ? (
                  <p className="text-xs text-slate-400 col-span-2 text-center my-auto">Your bag is empty!</p>
                ) : (
                  inventory.map((slot) => {
                    const item = ITEMS[slot.itemId];
                    if (!item || item.revive) return null;
                    return (
                      <button
                        key={slot.itemId}
                        type="button"
                        disabled={busy}
                        onClick={() => handleUseItem(slot.itemId)}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-left cursor-pointer"
                      >
                        <div>
                          <div className="text-xs font-bold text-white flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: item.iconColor }} />
                            {item.name}
                          </div>
                          <div className="text-[10px] text-slate-400">{item.category === 'core' ? 'Capture Core' : 'Healing'}</div>
                        </div>
                        <span className="font-mono-num text-xs font-bold text-amber-300">×{slot.quantity}</span>
                      </button>
                    );
                  })
                )}
              </div>
              <button
                type="button"
                onClick={() => setMenuTab('root')}
                className="text-xs text-slate-300 hover:text-white self-end px-2 py-0.5 cursor-pointer"
              >
                ← Back
              </button>
            </div>
          )}

          {menuTab === 'party' && (
            <div className="flex flex-col gap-2 h-full">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto flex-1">
                {party.map((kin, idx) => {
                  const sp = SPECIES[kin.speciesId];
                  const isCurrent = idx === activeIdx;
                  return (
                    <button
                      key={kin.uid}
                      type="button"
                      disabled={busy || isCurrent || kin.currentHp <= 0}
                      onClick={() => handleSwitch(idx)}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left cursor-pointer ${
                        isCurrent
                          ? 'bg-sky-900/60 border-sky-400'
                          : 'bg-slate-800 hover:bg-slate-700 border-slate-600 disabled:opacity-45'
                      }`}
                    >
                      <img src={`/sprites/${sp.spriteKey}.png`} alt={sp.name} className="w-9 h-9 pixelated object-contain" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{getDisplayName(kin)}</div>
                        <div className="text-[10px] font-mono-num text-slate-300">
                          Lv.{kin.level} · {kin.currentHp}/{kin.maxHp}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setMenuTab('root')}
                className="text-xs text-slate-300 hover:text-white self-end px-2 py-0.5 cursor-pointer"
              >
                ← Back
              </button>
            </div>
          )}
        </div>
      </div>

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
