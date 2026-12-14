import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Phaser from 'phaser';
import {
  Award,
  Backpack,
  BookOpen,
  Coins,
  Compass,
  Gamepad2,
  Map as MapIcon,
  Maximize2,
  Menu,
  Minimize2,
  Save,
  ScrollText,
  Shovel,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { initNativeMobileUi, registerAndroidBackHandler } from './mobile/nativeBridge';
import { OverworldScene } from './game/OverworldScene';
import { gameBus } from './game/events';
import { MAPS, WAYSTONE_HUBS, type MapClueSpot, type MapNpc, type MapOreNode } from './game/maps';
import { getActiveStoryObjective } from './game/storyGuide';
import { music, type MusicTrackId } from './game/music';
import { sfx } from './game/sound';
import { voice } from './game/voice';
import { BattleView, type BattleConfig, type PendingEvolutionItem } from './components/BattleView';
import { ClueParchmentModal } from './components/ClueParchmentModal';
import { EvolutionOverlay } from './components/EvolutionOverlay';
import { FishingMinigameModal } from './components/FishingMinigameModal';
import { TreasureChestModal } from './components/TreasureChestModal';
import { TreasureMapModal } from './components/TreasureMapModal';
import { GameMenuModal } from './components/GameMenuModal';
import { MobileControls } from './components/MobileControls';
import { MoveLearnModal } from './components/MoveLearnModal';
import { QuestLogModal } from './components/QuestLogModal';
import {
  SkillLevelUpModal,
  SkillUnlockAchievementModal,
  SkillsPanelModal,
  type SkillLevelUpEvent,
  type UnlockableSkillId,
} from './components/SkillsPanelModal';
import { RankUpBanner } from './components/RankUpBanner';
import { StoryCutsceneOverlay } from './components/StoryCutsceneOverlay';
import { TitleScreen } from './components/TitleScreen';
import { CharacterCreatorModal } from './components/CharacterCreatorModal';
import { WildkinPlanner } from './components/WildkinPlanner';
import { MiniMapWidget, WorldMapModal } from './components/WorldMapModal';
import {
  CodexModal,
  PartyModal,
  ShopBagModal,
  StarterModal,
  WaystoneModal,
} from './components/GameModals';
import {
  applyEvolution,
  createInitialProgress,
  createWildkin,
  deleteSaveSlot,
  getDisplayName,
  healWildkin,
  learnMoveOnWildkin,
  loadAllSaveSlots,
  loadSaveSlot,
  saveProgressToSlot,
  type SaveSlotId,
} from './shared/engine';
import {
  FISHING_BAIT_DEFS,
  FISH_SPECIES,
  formatFishWeight,
  getBestFishingRod,
  getFishSellPrice,
  hasAnyFishingRod,
  rollCaughtFish,
  type FishingBaitStats,
} from './shared/fish';
import {
  BAG_TIERS,
  ITEMS,
  FRUIT_TREE_SPECS,
  getFruitTreeDropChance,
  type FruitTreeKind,
  canAddToBag,
  getBagCapacity,
  getItemSellPrice,
  grantSkillXp,
} from './shared/items';
import { MOVES } from './shared/moves';
import { SHARD_EVOLUTIONS, SPECIES, SPECIES_LIST, STARTER_IDS } from './shared/species';
import {
  KEY_ITEMS,
  QUEST_LIST,
  getActiveClueSpotIds,
  getActiveClueSpotMatch,
  getActiveLeadNpcIds,
  getActiveNpcLead,
  getCurrentQuestStage,
  getQuestForNpc,
  isQuestObjectiveMet,
} from './shared/quests';
import {
  formatRankDialogue,
  getPlayerRank,
  resolveNpcDialogueForRank,
  type PlayerRankInfo,
} from './shared/ranks';
import { STORY_CUTSCENES, type StoryCutscene } from './shared/story';
import {
  DIG_SPOT_BY_ID,
  TREASURE_TIER_META,
  createRandomTreasureMap,
  getCompassDirection,
  rollTreasureChestLoot,
  type TreasureChestReward,
} from './shared/treasureMaps';
import type { MapId, OwnedTreasureMap, PlayerAppearance, PlayerProgress } from './shared/types';

type ActiveModal = 'none' | 'menu' | 'starter' | 'party' | 'vault' | 'codex' | 'bag' | 'shop' | 'bait_shop' | 'orchard_shop' | 'mushroom_shop' | 'waystone' | 'worldmap' | 'quests' | 'skills';

interface DialogueState {
  speaker: string;
  lines: string[];
  index: number;
  onComplete?: () => void;
}

export function App() {
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('planner') === '1') {
    return <WildkinPlanner />;
  }

  const [saveSlots, setSaveSlots] = useState<Record<SaveSlotId, PlayerProgress | null>>(() =>
    loadAllSaveSlots(),
  );
  const [activeSlot, setActiveSlot] = useState<SaveSlotId>(1);
  const [pendingNewGameSlot, setPendingNewGameSlot] = useState<SaveSlotId | null>(null);
  const [started, setStarted] = useState<boolean>(false);
  const [progress, setProgress] = useState<PlayerProgress>(
    () => loadSaveSlot(1) ?? createInitialProgress(),
  );
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const [zoneBanner, setZoneBanner] = useState<{ name: string; subtitle: string }>({
    name: MAPS[progress.mapId].name,
    subtitle: MAPS[progress.mapId].subtitle,
  });
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [activeFishingMapId, setActiveFishingMapId] = useState<MapId | null>(null);
  const [activeClueId, setActiveClueId] = useState<string | null>(null);
  const [timeOfDayMode, setTimeOfDayMode] = useState<'auto' | 'day' | 'sunset' | 'night'>('auto');
  const [storyGuideOn, setStoryGuideOn] = useState(false);
  const activeStoryObjective = useMemo(() => getActiveStoryObjective(progress), [progress]);
  const [activeTreasureMap, setActiveTreasureMap] = useState<OwnedTreasureMap | null>(null);
  const [activeTrade, setActiveTrade] = useState<{
    npcName: string;
    offer: NonNullable<MapNpc['tradeOffer']>;
  } | null>(null);
  const [chestReward, setChestReward] = useState<
    (TreasureChestReward & { newDiggingLevel: number; leveledUp: boolean }) | null
  >(null);
  const [rankUpBanner, setRankUpBanner] = useState<PlayerRankInfo | null>(null);
  const [itemRewardPopup, setItemRewardPopup] = useState<{
    name: string;
    subtitle: string;
    quantity?: number;
  } | null>(null);
  const itemPopupTimerRef = useRef<number | null>(null);
  const showItemReward = (
    name: string,
    subtitle: string,
    quantity = 1,
    soundMode: 'item' | 'chest' | 'none' = 'item',
  ) => {
    if (soundMode === 'chest') sfx.chestOpen();
    else if (soundMode === 'item') sfx.itemReceived();
    setItemRewardPopup({ name, subtitle, quantity });
    if (itemPopupTimerRef.current) window.clearTimeout(itemPopupTimerRef.current);
    itemPopupTimerRef.current = window.setTimeout(() => setItemRewardPopup(null), 3400);
  };
  const prevRankTierRef = useRef<number>(getPlayerRank(progress).tier);

  // One-time test reset for Syndicate Scout Ronan so the player can immediately replay the battle,
  // see the Item Obtained popup + fanfare, watch Ronan flee off-screen, and hear the Orchard reactions!
  useEffect(() => {
    try {
      if (window.localStorage.getItem('wildbound_reset_ronan_once_v1')) return;
      window.localStorage.setItem('wildbound_reset_ronan_once_v1', '1');
      if (progressRef.current.defeatedTrainers.includes('syndicate_ronan')) {
        setProgress((prev) => ({
          ...prev,
          defeatedTrainers: prev.defeatedTrainers.filter((id) => id !== 'syndicate_ronan'),
          keyItems: prev.completedQuests.includes('story_orchard_lens')
            ? prev.keyItems
            : prev.keyItems.filter((k) => k !== 'sunpetal_lens'),
        }));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // One-time test reset (v2) for Kael in Sunlit Clearing: updates ALL save slots + live scene immediately!
  useEffect(() => {
    try {
      if (window.localStorage.getItem('wildbound_reset_kael_clearing_once_v2')) return;
      window.localStorage.setItem('wildbound_reset_kael_clearing_once_v2', '1');
      // Strip from every persisted save slot so Continue ALWAYS sees Kael ready to battle!
      for (const slot of [1, 2, 3] as SaveSlotId[]) {
        const saved = loadSaveSlot(slot);
        if (
          saved &&
          (saved.defeatedTrainers.includes('rival_kael_clearing') ||
            saved.completedCutscenes.includes('chapter2_kael_clearing'))
        ) {
          saveProgressToSlot(slot, {
            ...saved,
            defeatedTrainers: saved.defeatedTrainers.filter((id) => id !== 'rival_kael_clearing'),
            completedCutscenes: saved.completedCutscenes.filter((id) => id !== 'chapter2_kael_clearing'),
          });
        }
      }
      setSaveSlots(loadAllSaveSlots());
      if (
        progressRef.current.defeatedTrainers.includes('rival_kael_clearing') ||
        progressRef.current.completedCutscenes.includes('chapter2_kael_clearing')
      ) {
        const nextP: PlayerProgress = {
          ...progressRef.current,
          defeatedTrainers: progressRef.current.defeatedTrainers.filter((id) => id !== 'rival_kael_clearing'),
          completedCutscenes: progressRef.current.completedCutscenes.filter((id) => id !== 'chapter2_kael_clearing'),
        };
        progressRef.current = nextP;
        setProgress(nextP);
        if (started && nextP.mapId === 'sunlit_clearing') {
          window.setTimeout(() => {
            sceneRef.current?.teleportTo('sunlit_clearing', nextP.tileX, nextP.tileY, nextP.facing);
          }, 80);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [started]);

  // One-time test reset for Harvesting unlock so user can test the new Skill Unlocked Achievement live!
  useEffect(() => {
    try {
      if (window.localStorage.getItem('wildbound_reset_harvest_test_v2')) return;
      window.localStorage.setItem('wildbound_reset_harvest_test_v2', 'done');
      for (const slot of [1, 2, 3] as SaveSlotId[]) {
        const saved = loadSaveSlot(slot);
        if (!saved) continue;
        saveProgressToSlot(slot, {
          ...saved,
          hasHarvestingSkill: false,
          harvestingLevel: 1,
          harvestingXp: 0,
          harvestedFruitsCount: 0,
          activeQuests: (saved.activeQuests ?? []).filter((id) => id !== 'side_orchard_harvest'),
          completedQuests: (saved.completedQuests ?? []).filter((id) => id !== 'side_orchard_harvest'),
        });
      }
      setSaveSlots(loadAllSaveSlots());
      const resetCurr: PlayerProgress = {
        ...progressRef.current,
        hasHarvestingSkill: false,
        harvestingLevel: 1,
        harvestingXp: 0,
        harvestedFruitsCount: 0,
        activeQuests: progressRef.current.activeQuests.filter((id) => id !== 'side_orchard_harvest'),
        completedQuests: progressRef.current.completedQuests.filter((id) => id !== 'side_orchard_harvest'),
      };
      progressRef.current = resetCurr;
      setProgress(resetCurr);
    } catch {
      // Ignore storage errors
    }
  }, [started]);
  const [dialogue, setDialogue] = useState<DialogueState | null>(null);
  const [unlockedSkillBanner, setUnlockedSkillBanner] = useState<UnlockableSkillId | null>(null);
  const [skillLevelUpEvent, setSkillLevelUpEvent] = useState<SkillLevelUpEvent | null>(null);
  const triggerSkillLevelUp = useCallback(
    (skillId: UnlockableSkillId, prevLevel: number, newLevel: number) => {
      sfx.skillLevelUp();
      sceneRef.current?.playSkillLevelUpEffect(skillId, newLevel);
      window.setTimeout(() => {
        setSkillLevelUpEvent({ skillId, prevLevel, newLevel });
      }, 650);
    },
    [],
  );
  const [battle, setBattle] = useState<BattleConfig | null>(null);
  const [activeCutscene, setActiveCutscene] = useState<{ scene: StoryCutscene; onDone?: () => void } | null>(null);
  const [evolutionQueue, setEvolutionQueue] = useState<
    Array<PendingEvolutionItem & { allowCancel: boolean; shardItemId?: string }>
  >([]);
  const [postEvoMoveQueue, setPostEvoMoveQueue] = useState<
    Array<{ wildkinUid: string; moveId: string }>
  >([]);
  // Virtual on-screen controller is OFF by default — players toggle it manually with the gamepad icon!
  const [showTouchPad, setShowTouchPad] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const userExitedFullscreenRef = useRef<boolean>(false);
  const [touchSprint, setTouchSprint] = useState<boolean>(false);

  const isPcDesktop = useCallback(() => {
    if (typeof window === 'undefined') return false;
    const isNative = Boolean(
      (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.(),
    );
    return !isNative && window.innerWidth >= 1024 && !window.matchMedia('(pointer: coarse)').matches;
  }, []);

  const enterPcFullscreen = useCallback(() => {
    if (!isPcDesktop() || userExitedFullscreenRef.current) return;
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {
        /* Browser may decline fullscreen if outside a direct user gesture */
      });
    }
  }, [isPcDesktop]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      userExitedFullscreenRef.current = false;
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      userExitedFullscreenRef.current = true;
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (!active) {
        userExitedFullscreenRef.current = true;
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);
  const [toast, setToast] = useState<string | null>(null);
  const [autoSaveBadge, setAutoSaveBadge] = useState<boolean>(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [dragHudIdx, setDragHudIdx] = useState<number | null>(null);
  const [dragOverHudIdx, setDragOverHudIdx] = useState<number | null>(null);

  const playStoryCutscene = useCallback((cutsceneId: string, onDone?: () => void) => {
    const scene = STORY_CUTSCENES[cutsceneId];
    if (!scene) {
      onDone?.();
      return;
    }
    setActiveCutscene({
      scene,
      onDone: () => {
        setProgress((prev) => ({
          ...prev,
          completedCutscenes: prev.completedCutscenes.includes(cutsceneId)
            ? prev.completedCutscenes
            : [...prev.completedCutscenes, cutsceneId],
        }));
        onDone?.();
      },
    });
  }, []);

  const phaserHostRef = useRef<HTMLDivElement>(null);
  const phaserGameRef = useRef<Phaser.Game | null>(null);
  const sceneRef = useRef<OverworldScene | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  }, []);

  // Sync audio, separate overworld / battle music volumes, and character voice volume/mute
  useEffect(() => {
    sfx.enabled = progress.soundEnabled;
    music.setOverworldSettings(progress.overworldMusicVolume, progress.overworldMusicMuted);
    music.setBattleSettings(progress.battleMusicVolume, progress.battleMusicMuted);
    voice.setSettings(progress.voiceVolume, progress.voiceMuted);
  }, [
    progress.soundEnabled,
    progress.overworldMusicVolume,
    progress.overworldMusicMuted,
    progress.battleMusicVolume,
    progress.battleMusicMuted,
    progress.voiceVolume,
    progress.voiceMuted,
  ]);

  // Play studio character voice acting whenever an overworld NPC or trainer dialogue line appears
  useEffect(() => {
    if (!dialogue) {
      if (!activeCutscene) voice.stop();
      return;
    }
    const line = dialogue.lines[dialogue.index];
    if (line) {
      voice.playNpcLine(dialogue.speaker, line, progress.playerName);
    }
  }, [dialogue, activeCutscene, progress.playerName]);

  useEffect(() => {
    if (!started) {
      music.play('none');
      return;
    }
    if (battle) {
      music.play(battle.mode === 'trainer' ? 'battle_trainer' : 'battle_wild');
      return;
    }
    if (activeCutscene) {
      music.play(activeCutscene.scene.beats[0]?.musicCue ?? 'mystic');
      return;
    }
    const villageMaps = new Set<MapId>([
      'sunmeadow_village',
      'sunmeadow_home',
      'wayfarer_lab',
      'sanctuary_lodge',
      'outfitter_shop',
      'orchard_cottage',
      'orchard_cider_house',
      'orchard_grower_cottage',
      'brook_cabin',
      'millbrook_town',
      'healing_clinic',
    ]);
    const mysticMaps = new Set<MapId>([
      'sunlit_clearing',
      'clearing_outpost',
      'glimmer_cavern',
      'elder_grove',
      'whispering_woods',
      'woods_hermit_cabin',
      'millbrook_sanctum',
      'astral_summit',
    ]);
    const track: MusicTrackId = mysticMaps.has(progress.mapId)
      ? 'mystic'
      : villageMaps.has(progress.mapId)
        ? 'village'
        : 'route';
    music.play(track);
  }, [started, battle, activeCutscene, progress.mapId]);

  // Native Android Play Store shell polish (status bar + hardware back button)
  useEffect(() => {
    void initNativeMobileUi();
    return registerAndroidBackHandler(() => {
      if (chestReward) {
        setChestReward(null);
        return true;
      }
      if (activeTrade) {
        setActiveTrade(null);
        return true;
      }
      if (activeTreasureMap) {
        setActiveTreasureMap(null);
        return true;
      }
      if (activeClueId) {
        setActiveClueId(null);
        return true;
      }
      if (activeModal !== 'none') {
        setActiveModal('none');
        return true;
      }
      if (dialogue) {
        setDialogue(null);
        return true;
      }
      return false;
    });
  }, [chestReward, activeTreasureMap, activeClueId, activeModal, dialogue]);

  // Auto-save whenever key progress changes (after game starts)
  useEffect(() => {
    if (!started) return;
    saveProgressToSlot(activeSlot, progress);
    setLastSavedAt(
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    );
  }, [progress, started, activeSlot]);

  // Periodic background autosave every 45s + beforeunload safety save with subtle indicator
  useEffect(() => {
    if (!started) return;
    const triggerAutosave = () => {
      saveProgressToSlot(activeSlot, progressRef.current);
      setLastSavedAt(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      );
      setAutoSaveBadge(true);
      setTimeout(() => setAutoSaveBadge(false), 1800);
    };
    const interval = setInterval(triggerAutosave, 45000);
    const onBeforeUnload = () => saveProgressToSlot(activeSlot, progressRef.current);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [started, activeSlot]);

  // Escape key opens/closes the Game Menu on PC
  useEffect(() => {
    if (!started) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (chestReward) {
        setChestReward(null);
        return;
      }
      if (activeTreasureMap) {
        setActiveTreasureMap(null);
        return;
      }
      if (activeClueId) {
        setActiveClueId(null);
        return;
      }
      if (activeCutscene || evolutionQueue.length > 0 || postEvoMoveQueue.length > 0) return;
      if (dialogue) return;
      if (activeModal === 'menu') {
        setActiveModal('none');
      } else if (activeModal === 'none') {
        sfx.blip();
        setActiveModal('menu');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [started, chestReward, activeTreasureMap, activeClueId, activeModal, activeCutscene, dialogue, evolutionQueue.length, postEvoMoveQueue.length]);

  // Track playtime while actively playing
  useEffect(() => {
    if (!started) return;
    const timer = setInterval(() => {
      setProgress((prev) => ({ ...prev, playTimeSeconds: prev.playTimeSeconds + 10 }));
    }, 10000);
    return () => clearInterval(timer);
  }, [started]);

  // Detect Wildbound Order Rank-Up during active gameplay & celebrate with Crest Banner!
  useEffect(() => {
    if (!started) return;
    const rank = getPlayerRank(progress);
    if (rank.tier > prevRankTierRef.current) {
      prevRankTierRef.current = rank.tier;
      sfx.levelUp();
      setRankUpBanner(rank);
      const t = setTimeout(() => {
        setRankUpBanner((curr) => (curr?.id === rank.id ? null : curr));
      }, 6500);
      return () => clearTimeout(t);
    }
    prevRankTierRef.current = rank.tier;
  }, [started, progress.starterChosen, progress.sigils.length, progress.defeatedTrainers.length]);

  // Sync React state -> Phaser OverworldScene
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const lead = progress.party[0];
    const activeLead = lead && lead.currentHp > 0 ? lead : undefined;
    const questReadyNpcIds = QUEST_LIST.filter(
      (q) =>
        progress.activeQuests.includes(q.id) &&
        !progress.completedQuests.includes(q.id) &&
        isQuestObjectiveMet(q, progress),
    ).map((q) => q.giverNpcId);
    scene.syncExternalState({
      starterChosen: progress.starterChosen,
      leadSpeciesId: activeLead?.speciesId,
      leadIsRadiant: activeLead?.isRadiant,
      collectedPickups: progress.collectedPickups,
      visitedMaps: progress.visitedMaps,
      unlockedWaystones: progress.unlockedWaystones ?? [],
      rankTier: getPlayerRank(progress).tier,
      defeatedTrainers: progress.defeatedTrainers,
      defeatedMythics: progress.defeatedMythics,
      activeQuests: progress.activeQuests,
      completedQuests: progress.completedQuests,
      questReadyNpcIds,
      questLeadNpcIds: getActiveLeadNpcIds(progress),
      activeClueSpotIds: getActiveClueSpotIds(progress),
      inspectedClues: progress.inspectedClues,
      hasFishingRod: hasAnyFishingRod(progress.inventory),
      hasPickaxe: progress.inventory.some((s) => s.itemId === 'iron_pickaxe' && s.quantity > 0),
      hasShovel: progress.inventory.some((s) => s.itemId === 'iron_shovel' && s.quantity > 0),
      hasHarvestingSkill: Boolean(progress.hasHarvestingSkill),
      harvestingLevel: progress.harvestingLevel ?? 1,
      timeOfDayOverride: timeOfDayMode,
      storyGuideActive: storyGuideOn,
      storyGuideObjective: activeStoryObjective,
      paused:
        activeModal !== 'none' ||
        unlockedSkillBanner !== null ||
        skillLevelUpEvent !== null ||
        activeFishingMapId !== null ||
        activeClueId !== null ||
        activeTreasureMap !== null ||
        activeTrade !== null ||
        chestReward !== null ||
        dialogue !== null ||
        battle !== null ||
        activeCutscene !== null ||
        evolutionQueue.length > 0 ||
        postEvoMoveQueue.length > 0,
      dialogueOpen:
        dialogue !== null &&
        activeModal === 'none' &&
        activeFishingMapId === null &&
        activeClueId === null &&
        activeTreasureMap === null &&
        activeTrade === null &&
        chestReward === null &&
        battle === null &&
        activeCutscene === null &&
        evolutionQueue.length === 0 &&
        postEvoMoveQueue.length === 0,
    });
  }, [progress, timeOfDayMode, storyGuideOn, activeStoryObjective, activeModal, unlockedSkillBanner, skillLevelUpEvent, activeFishingMapId, activeClueId, activeTreasureMap, activeTrade, chestReward, dialogue, battle, activeCutscene, evolutionQueue.length, postEvoMoveQueue.length]);

  // Mount Phaser 3 Overworld when started
  useEffect(() => {
    if (!started || !phaserHostRef.current) return;

    const p = progressRef.current;
    const lead = p.party[0];
    const activeLead = lead && lead.currentHp > 0 ? lead : undefined;
    const scene = new OverworldScene({
      mapId: p.mapId,
      tileX: p.tileX,
      tileY: p.tileY,
      facing: p.facing,
      playerName: p.playerName,
      appearance: p.appearance,
      starterChosen: p.starterChosen,
      leadSpeciesId: activeLead?.speciesId,
      leadIsRadiant: activeLead?.isRadiant,
      collectedPickups: p.collectedPickups,
      visitedMaps: p.visitedMaps,
      unlockedWaystones: p.unlockedWaystones ?? [],
      rankTier: getPlayerRank(p).tier,
      defeatedTrainers: p.defeatedTrainers,
      defeatedMythics: p.defeatedMythics,
      activeQuests: p.activeQuests,
      completedQuests: p.completedQuests,
      questReadyNpcIds: QUEST_LIST.filter(
        (q) =>
          p.activeQuests.includes(q.id) &&
          !p.completedQuests.includes(q.id) &&
          isQuestObjectiveMet(q, p),
      ).map((q) => q.giverNpcId),
      questLeadNpcIds: getActiveLeadNpcIds(p),
      activeClueSpotIds: getActiveClueSpotIds(p),
      inspectedClues: p.inspectedClues,
      hasFishingRod: hasAnyFishingRod(p.inventory),
      hasPickaxe: p.inventory.some((s) => s.itemId === 'iron_pickaxe' && s.quantity > 0),
      hasShovel: p.inventory.some((s) => s.itemId === 'iron_shovel' && s.quantity > 0),
      hasHarvestingSkill: Boolean(p.hasHarvestingSkill),
      harvestingLevel: p.harvestingLevel ?? 1,
      paused: false,
    });
    sceneRef.current = scene;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: phaserHostRef.current,
      width: 960,
      height: 580,
      pixelArt: false,
      antialias: true,
      roundPixels: true,
      backgroundColor: '#18422b',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [scene],
    });
    phaserGameRef.current = game;

    return () => {
      game.destroy(true);
      phaserGameRef.current = null;
      sceneRef.current = null;
    };
  }, [started]);

  // Subscribe to Phaser Overworld events
  useEffect(() => {
    if (!started) return;

    const unsubs = [
      gameBus.on('map:changed', ({ mapId, name, subtitle }) => {
        setZoneBanner({ name, subtitle });
        setProgress((prev) => ({
          ...prev,
          mapId,
          visitedMaps: prev.visitedMaps.includes(mapId) ? prev.visitedMaps : [...prev.visitedMaps, mapId],
        }));
      }),
      gameBus.on('player:moved', ({ mapId, tileX, tileY, facing }) => {
        setProgress((prev) => ({ ...prev, mapId, tileX, tileY, facing }));
      }),
      gameBus.on('dialogue:dismiss', () => {
        setDialogue((prev) => {
          // Only trigger onComplete (such as opening a clue map or granting a quest) if the player
          // reached the final line; clicking away mid-conversation simply closes the box cleanly.
          if (prev?.onComplete && prev.index + 1 >= prev.lines.length) {
            const cb = prev.onComplete;
            setTimeout(cb, 0);
          }
          return null;
        });
      }),
      gameBus.on('blocked:no_starter', () => {
        sfx.blip();
        const name = progressRef.current.playerName || 'there';
        setDialogue({
          speaker: 'Scout Lena',
          lines: [
            `Hold on, ${name}! The wilds north of Sunmeadow aren’t safe for an Unbound.`,
            'Step inside the blue-roofed Wildbound Guildhall first and speak with Guildmaster Aldric for your Bonding Rite.',
          ],
          index: 0,
        });
      }),
      gameBus.on('blocked:rank_gate', ({ gateName, message }) => {
        sfx.blip();
        setDialogue({
          speaker: gateName,
          lines: [message],
          index: 0,
        });
      }),
      gameBus.on('interact:sign', ({ text }) => {
        sfx.blip();
        setDialogue({ speaker: 'Wooden Signpost', lines: [text], index: 0 });
      }),
      gameBus.on('interact:starter_table', () => {
        sfx.confirm();
        const p = progressRef.current;
        if (p.starterChosen) {
          setDialogue({
            speaker: 'Aether Prism Pedestal',
            lines: ['The remaining hexagonal Aether Prisms shimmer softly on Guildmaster Aldric’s bonding pedestal.'],
            index: 0,
          });
        } else if (!p.completedCutscenes.includes('chapter1_lab_bonding')) {
          playStoryCutscene('chapter1_lab_bonding', () => setActiveModal('starter'));
        } else {
          setActiveModal('starter');
        }
      }),
      gameBus.on('interact:fountain', () => {
        if (progressRef.current.party.length === 0) {
          setDialogue({
            speaker: 'Restoration Fountain',
            lines: ['Cool crystalline water glows softly. Bring your Wildkins here whenever they need healing!'],
            index: 0,
          });
          return;
        }
        sfx.heal();
        setProgress((prev) => ({ ...prev, party: prev.party.map(healWildkin) }));
        setDialogue({
          speaker: 'Restoration Fountain',
          lines: ['A wave of warm Aether light washed over your party! All HP, status ailments, and Move Uses were fully restored!'],
          index: 0,
        });
      }),
      gameBus.on('interact:vault', () => {
        sfx.confirm();
        setActiveModal('vault');
      }),
      gameBus.on('waystone:discover', ({ mapId, name }) => {
        const currUnlocked = progressRef.current.unlockedWaystones ?? [];
        if (currUnlocked.includes(mapId)) return;
        sfx.levelUp();
        setProgress((prev) => {
          const existing = prev.unlockedWaystones ?? [];
          if (existing.includes(mapId)) return prev;
          return { ...prev, unlockedWaystones: [...existing, mapId] };
        });
        showToast(`✦ Waystone Obelisk Attuned! Fast Travel to ${name} unlocked!`);
      }),
      gameBus.on('interact:waystone', ({ mapId }) => {
        const currUnlocked = progressRef.current.unlockedWaystones ?? [];
        if (WAYSTONE_HUBS[mapId] && !currUnlocked.includes(mapId)) {
          sfx.levelUp();
          setProgress((prev) => {
            const existing = prev.unlockedWaystones ?? [];
            if (existing.includes(mapId)) return prev;
            return { ...prev, unlockedWaystones: [...existing, mapId] };
          });
          showToast(`✦ Waystone Obelisk Attuned! Fast Travel to ${MAPS[mapId].name} unlocked!`);
        } else {
          sfx.confirm();
        }
        if (!progressRef.current.starterChosen) {
          setDialogue({
            speaker: 'Ancient Waystone Obelisk',
            lines: [
              'The carved obelisk hums with azure light! Complete your Bonding Rite at the Wayfarer Guildhall to travel between attuned Waystones.',
            ],
            index: 0,
          });
          return;
        }
        setActiveModal('worldmap');
      }),
      gameBus.on('interact:pickup', ({ pickup }) => {
        const p = progressRef.current;
        const item = ITEMS[pickup.itemId];
        // Rare world chests can hold 5–100 Gold (either pure gold pouch or gold + supplies!)
        const goldFound = 5 + Math.floor(Math.random() * 96); // 5..100 Gold
        const isPureGoldChest = Math.random() < 0.45;
        if (!isPureGoldChest && !canAddToBag(p.inventory, pickup.itemId, p.bagTier)) {
          sfx.blip();
          setDialogue({
            speaker: 'Pack Full!',
            lines: [
              `Your ${BAG_TIERS[p.bagTier].name} is full (${getBagCapacity(p.bagTier)}/${getBagCapacity(p.bagTier)} slots)! Sell ores or buy an upgraded Pack at any Outfitter Supply Shop.`,
            ],
            index: 0,
          });
          return;
        }
        setProgress((prev) => {
          const nextInv = isPureGoldChest
            ? prev.inventory
            : (() => {
                const existing = prev.inventory.find((s) => s.itemId === pickup.itemId);
                return existing
                  ? prev.inventory.map((s) =>
                      s.itemId === pickup.itemId ? { ...s, quantity: s.quantity + pickup.quantity } : s,
                    )
                  : [...prev.inventory, { itemId: pickup.itemId, quantity: pickup.quantity }];
              })();
          return {
            ...prev,
            gold: prev.gold + goldFound,
            collectedPickups: [...prev.collectedPickups, pickup.id],
            inventory: nextInv,
          };
        });
        if (isPureGoldChest) {
          showItemReward(`${goldFound} Gold`, 'Opened Treasure Chest', 1, 'chest');
          setDialogue({
            speaker: 'Treasure Chest Opened!',
            lines: [`You opened the weathered chest and found a pouch of ${goldFound} Gold!`],
            index: 0,
          });
        } else {
          showItemReward(
            `${item?.name ?? pickup.itemId} + ${goldFound}G`,
            'Opened Treasure Chest',
            pickup.quantity,
            'chest',
          );
          setDialogue({
            speaker: 'Treasure Chest Opened!',
            lines: [
              `You opened the chest and found ${pickup.quantity}× ${item?.name ?? pickup.itemId} along with ${goldFound} Gold!`,
            ],
            index: 0,
          });
        }
      }),
      gameBus.on('interact:ore_vein', ({ vein }) => {
        handleMineOreVein(vein);
      }),
      gameBus.on('interact:clue_spot', ({ spot }) => {
        handleClueSpotInteract(spot);
      }),
      gameBus.on('interact:world_treasure_map', ({ mapId, zoneName }) => {
        handleFoundWorldTreasureMap(mapId, zoneName);
      }),
      gameBus.on('action:dig', ({ mapId, tileX, tileY }) => {
        handleShovelDig(mapId, tileX, tileY);
      }),
      gameBus.on('interact:water', ({ mapId }) => {
        setActiveFishingMapId(mapId);
      }),
      gameBus.on('interact:fruit_tree', ({ treeKind, onCooldown, waitSec }) => {
        handleHarvestTree(treeKind, onCooldown, waitSec);
      }),
      gameBus.on('interact:mushroom_spot', ({ rarity, onCooldown, waitSec }) => {
        handleHarvestMushroom(rarity, onCooldown, waitSec);
      }),
      gameBus.on('interact:npc', ({ npc, isRematch }) => {
        handleNpcInteract(npc, isRematch);
      }),
      gameBus.on('interact:mythic', ({ boss }) => {
        sfx.encounter();
        const p = progressRef.current;
        if (!p.starterChosen) {
          setDialogue({
            speaker: 'Mythic Shrine',
            lines: ['An overwhelming ancient aura radiates from this shrine. Choose your starter Wildkin first!'],
            index: 0,
          });
          return;
        }
        const sp = SPECIES[boss.speciesId];
        setDialogue({
          speaker: `★ MYTHIC GUARDIAN: ${sp.name.toUpperCase()}`,
          lines: [boss.introLine],
          index: 0,
          onComplete: () => {
            const mythicKin = createWildkin(boss.speciesId, boss.level, MAPS[p.mapId].name, false);
            setBattle({
              mode: 'wild',
              battleBg: MAPS[p.mapId].battleBg,
              zoneName: MAPS[p.mapId].name,
              mythicId: boss.id,
              enemyTeam: [mythicKin],
            });
          },
        });
      }),
      gameBus.on('encounter:wild', ({ speciesId, level, battleBg, zoneName }) => {
        const wildKin = createWildkin(speciesId, level, zoneName);
        setBattle({
          mode: 'wild',
          battleBg,
          zoneName,
          enemyTeam: [wildKin],
        });
      }),
    ];

    return () => unsubs.forEach((u) => u());
  }, [started]);

  const handleFoundWorldTreasureMap = (mapId: MapId, zoneName: string) => {
    const p = progressRef.current;
    const mapDef = MAPS[mapId];
    const avgLv =
      mapDef && mapDef.encounters.length > 0
        ? Math.round(
            mapDef.encounters.reduce((acc, e) => acc + (e.minLevel + e.maxLevel) / 2, 0) /
              mapDef.encounters.length,
          )
        : 6;
    const newMap = createRandomTreasureMap({
      contextLevel: avgLv,
      diggingLevel: p.diggingLevel,
      foundIn: zoneName,
      visitedMaps: p.visitedMaps,
      existingSpotIds: p.treasureMaps.map((m) => m.spotId),
    });
    const meta = TREASURE_TIER_META[newMap.tier];
    sfx.captureSuccess();
    setProgress((prev) => ({
      ...prev,
      treasureMaps: [...prev.treasureMaps, newMap],
    }));
    setDialogue({
      speaker: 'Found a Treasure Map!',
      lines: [
        `You picked up a sealed parchment scroll tucked along ${zoneName} — it’s a ${meta.name} (${meta.shortLabel})!`,
        'Check your Bag → Treasure Maps anytime to study the crimson ✕, then dig on that exact spot with a Relic-Hunter’s Shovel!',
      ],
      index: 0,
      onComplete: () => setActiveTreasureMap(newMap),
    });
  };

  const handleShovelDig = (mapId: MapId, tileX: number, tileY: number) => {
    const p = progressRef.current;
    // 1. Check for an EXACT tile hit on any owned Treasure Map!
    const exactMatch = p.treasureMaps.find((tm) => {
      const spot = DIG_SPOT_BY_ID[tm.spotId];
      return spot && spot.mapId === mapId && spot.x === tileX && spot.y === tileY;
    });

    if (exactMatch) {
      const spot = DIG_SPOT_BY_ID[exactMatch.spotId];
      const meta = TREASURE_TIER_META[exactMatch.tier];
      const loot = rollTreasureChestLoot(
        exactMatch.tier,
        p.diggingLevel,
        MAPS[spot.mapId]?.name ?? spot.mapId,
      );
      const nextDig = grantSkillXp(p.diggingLevel, p.diggingXp, loot.digXp);

      sceneRef.current?.playTreasureChestReveal(tileX, tileY, meta.accentHex);

      setProgress((prev) => {
        let nextInv = [...prev.inventory];
        for (const it of loot.items) {
          const ex = nextInv.find((s) => s.itemId === it.itemId);
          nextInv = ex
            ? nextInv.map((s) =>
                s.itemId === it.itemId ? { ...s, quantity: s.quantity + it.quantity } : s,
              )
            : [...nextInv, { ...it }];
        }
        return {
          ...prev,
          gold: prev.gold + loot.gold,
          inventory: nextInv,
          treasureMaps: prev.treasureMaps.filter((m) => m.uid !== exactMatch.uid),
          diggingLevel: nextDig.level,
          diggingXp: nextDig.xp,
          treasuresDug: prev.treasuresDug + 1,
        };
      });

      setTimeout(() => {
        sfx.itemReceived();
        setChestReward({
          ...loot,
          newDiggingLevel: nextDig.level,
          leveledUp: nextDig.leveledUp,
        });
      }, 420);
      return;
    }

    // 2. If in the same zone as an owned Treasure Map, give OSRS-style hot/cold proximity feedback!
    let nearestDist = Infinity;
    let nearestSpot: (typeof DIG_SPOT_BY_ID)[string] | null = null;
    for (const tm of p.treasureMaps) {
      const spot = DIG_SPOT_BY_ID[tm.spotId];
      if (!spot || spot.mapId !== mapId) continue;
      const dist = Math.abs(spot.x - tileX) + Math.abs(spot.y - tileY);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestSpot = spot;
      }
    }

    if (nearestSpot && nearestDist <= 3) {
      const dir = getCompassDirection(tileX, tileY, nearestSpot.x, nearestSpot.y);
      showToast(
        nearestDist === 1
          ? `Soft disturbed earth! You’re 1 step away — try digging directly ${dir}!`
          : `Warm lead! Something is buried just ${nearestDist} steps ${dir} of here!`,
      );
    } else if (nearestSpot && nearestDist <= 7) {
      showToast('Nothing right under your boots — re-check the landmarks on your Treasure Map, you’re in the right area!');
    } else {
      showToast('You dug up a clump of earth... nothing buried on this exact spot.');
    }
  };

  const handleClueSpotInteract = (spot: MapClueSpot) => {
    const p = progressRef.current;
    const match = getActiveClueSpotMatch(spot.id, p);
    if (match) {
      sfx.captureSuccess();
      setDialogue({
        speaker: match.stage.discoverySpeaker,
        lines: match.stage.discoveryDialogue,
        index: 0,
        onComplete: () => {
          setProgress((prev) => ({
            ...prev,
            inspectedClues: prev.inspectedClues.includes(spot.id)
              ? prev.inspectedClues
              : [...prev.inspectedClues, spot.id],
            questStages: {
              ...prev.questStages,
              [match.quest.id]: match.stageIndex + 1,
            },
          }));
          showToast(match.stage.advanceToast);
          if (match.nextClueId) {
            setActiveClueId(match.nextClueId);
          }
        },
      });
      return;
    }

    sfx.blip();
    if (p.inspectedClues.includes(spot.id)) {
      setDialogue({
        speaker: spot.name,
        lines: [spot.completedText],
        index: 0,
      });
      return;
    }
    setDialogue({
      speaker: spot.name,
      lines: [spot.dormantText],
      index: 0,
    });
  };

  const handleMineOreVein = (vein: MapOreNode) => {
    const p = progressRef.current;
    const hasPick = p.inventory.some((s) => s.itemId === 'iron_pickaxe' && s.quantity > 0);
    if (!hasPick) {
      sfx.blip();
      const desc =
        vein.tier === 'surface'
          ? 'A jagged seam of raw copper and iron glints inside this stone ridge. You’ll need a sturdy mining pickaxe to break it free.'
          : vein.tier === 'cavern'
            ? 'Crystalline veins of silver and raw quartz shimmer inside this rock wall. A mining pickaxe could pry these minerals loose.'
            : 'Dense veins of rare metallic ore run deep through this dark bedrock. Only a proper mining pickaxe could fracture it.';
      setDialogue({
        speaker: 'Mineral Ore Vein',
        lines: [desc],
        index: 0,
      });
      return;
    }

    // Roll ore type based on BOTH zone vein tier AND the player's Mining Level!
    const mLv = p.miningLevel;
    const r = Math.random();
    let oreId = 'copper_ore';
    if (vein.tier === 'surface') {
      if (mLv >= 4 && r < 0.14) oreId = 'silver_ore';
      else if (mLv >= 2 && r < 0.36) oreId = 'iron_ore';
      else oreId = 'copper_ore';
    } else if (vein.tier === 'cavern') {
      if (mLv >= 6 && r < 0.08) oreId = 'aetherite_ore';
      else if (mLv >= 5 && r < 0.24) oreId = 'quartz_crystal';
      else if (mLv >= 3 && r < 0.48) oreId = 'silver_ore';
      else if (mLv >= 2 && r < 0.72) oreId = 'iron_ore';
      else if (r < 0.25) oreId = 'iron_ore';
      else oreId = 'copper_ore';
    } else {
      // deep / apex veins (Rustcanyon & endgame)
      if (mLv >= 7 && r < 0.22) oreId = 'aetherite_ore';
      else if (mLv >= 5 && r < 0.5) oreId = 'quartz_crystal';
      else if (mLv >= 3 && r < 0.78) oreId = 'silver_ore';
      else oreId = 'iron_ore';
    }

    if (!canAddToBag(p.inventory, oreId, p.bagTier)) {
      sfx.blip();
      showToast(`Bag full (${getBagCapacity(p.bagTier)}/${getBagCapacity(p.bagTier)} slots)! Sell ores or upgrade your Bag.`);
      return;
    }

    const qty = mLv >= 6 && Math.random() < 0.45 ? 2 : mLv >= 3 && Math.random() < 0.25 ? 2 : 1;
    const xpGain = vein.tier === 'surface' ? 24 : vein.tier === 'cavern' ? 36 : vein.tier === 'deep' ? 52 : 70;
    const nextSkill = grantSkillXp(p.miningLevel, p.miningXp, xpGain);
    // Rare ~4% chance to chip a sealed Treasure Map cylinder out of an Ore Vein!
    const foundMap =
      Math.random() < 0.04
        ? createRandomTreasureMap({
            contextLevel: vein.tier === 'apex' ? 38 : vein.tier === 'deep' ? 22 : vein.tier === 'cavern' ? 12 : 5,
            diggingLevel: p.diggingLevel,
            foundIn: `${MAPS[p.mapId]?.name ?? 'Ore Vein'} (Mining)`,
            visitedMaps: p.visitedMaps,
            existingSpotIds: p.treasureMaps.map((m) => m.spotId),
          })
        : null;

    sfx.mineStrike();
    sceneRef.current?.depleteOreVein(vein.id);

    setProgress((prev) => {
      const existing = prev.inventory.find((s) => s.itemId === oreId);
      const nextInv = existing
        ? prev.inventory.map((s) => (s.itemId === oreId ? { ...s, quantity: s.quantity + qty } : s))
        : [...prev.inventory, { itemId: oreId, quantity: qty }];
      return {
        ...prev,
        inventory: nextInv,
        miningLevel: nextSkill.level,
        miningXp: nextSkill.xp,
        treasureMaps: foundMap ? [...prev.treasureMaps, foundMap] : prev.treasureMaps,
      };
    });

    const oreName = ITEMS[oreId]?.name ?? oreId;
    if (foundMap) {
      sfx.pickup();
      showToast(`Mined ${qty}× ${oreName} + ★ Found a ${TREASURE_TIER_META[foundMap.tier].name}!`);
    } else if (nextSkill.leveledUp) {
      triggerSkillLevelUp('mining', p.miningLevel, nextSkill.level);
      showToast(`Mined ${qty}× ${oreName}!`);
    } else {
      showToast(`Mined ${qty}× ${oreName}! (+${xpGain} Mining XP)`);
    }
  };

  const handleHarvestTree = (treeKind: FruitTreeKind, onCooldown: boolean, waitSec?: number) => {
    const p = progressRef.current;
    const spec = FRUIT_TREE_SPECS[treeKind];
    if (!p.hasHarvestingSkill) {
      showToast('Harvesting is locked! Visit Cidermaker Bramwell inside the Orchard Cider House to learn Harvesting.');
      return;
    }
    if (onCooldown) {
      showToast(`This ${spec.treeName} was recently shaken.`);
      return;
    }
    const hLv = p.harvestingLevel ?? 1;
    if (hLv < spec.minLevel) {
      showToast(`This ${spec.treeName} requires Harvesting Lv.${spec.minLevel} (you are Lv.${hLv}).`);
      return;
    }

    const onIntroQuest =
      p.activeQuests.includes('side_orchard_harvest') &&
      !p.completedQuests.includes('side_orchard_harvest') &&
      (p.harvestedFruitsCount ?? 0) < 1;
    const chance = onIntroQuest && treeKind === 'sunapple'
      ? Math.max(0.5, getFruitTreeDropChance(treeKind, hLv))
      : getFruitTreeDropChance(treeKind, hLv);
    const dropped = Math.random() < chance;
    const totalXp = spec.baseXp + (dropped ? spec.bonusXp : 0);
    const nextHarv = grantSkillXp(hLv, p.harvestingXp ?? 0, totalXp);

    if (dropped) {
      const item = ITEMS[spec.itemId];
      if (!canAddToBag(p.inventory, spec.itemId, p.bagTier)) {
        showToast(`A ${item.name} fell, but your Pack is full! (+${totalXp} Harvesting XP)`);
        setProgress((prev) => ({
          ...prev,
          harvestingLevel: nextHarv.level,
          harvestingXp: nextHarv.xp,
        }));
        return;
      }
      sfx.pickup();
      setProgress((prev) => {
        const exists = prev.inventory.some((s) => s.itemId === spec.itemId);
        const nextInv = exists
          ? prev.inventory.map((s) => (s.itemId === spec.itemId ? { ...s, quantity: s.quantity + 1 } : s))
          : [...prev.inventory, { itemId: spec.itemId, quantity: 1 }];
        return {
          ...prev,
          inventory: nextInv,
          harvestingLevel: nextHarv.level,
          harvestingXp: nextHarv.xp,
          harvestedFruitsCount: (prev.harvestedFruitsCount ?? 0) + 1,
        };
      });
      showItemReward(item.name, `Harvested from ${spec.treeName} (+${totalXp} Harvesting XP)`, 1, 'none');
      if (nextHarv.leveledUp) {
        triggerSkillLevelUp('harvesting', hLv, nextHarv.level);
        showToast(`🍎 Shook loose a ${item.name}!`);
      } else {
        showToast(`🍎 Shook loose a ${item.name}! (+${totalXp} Harvesting XP)`);
      }
    } else {
      setProgress((prev) => ({
        ...prev,
        harvestingLevel: nextHarv.level,
        harvestingXp: nextHarv.xp,
      }));
      if (nextHarv.leveledUp) {
        triggerSkillLevelUp('harvesting', hLv, nextHarv.level);
      } else {
        showToast(`Shook the ${spec.treeName} — nothing fell this time. (+${totalXp} Harvesting XP)`);
      }
    }
  };

  const handleHarvestMushroom = (rarity: 'common' | 'rare', onCooldown: boolean, waitSec?: number) => {
    const p = progressRef.current;
    if (!p.hasHarvestingSkill) {
      showToast('Harvesting is locked! Visit Cidermaker Bramwell inside the Orchard Cider House to learn how to forage mushrooms.');
      return;
    }
    if (onCooldown) {
      showToast('These wild mushrooms were recently foraged.');
      return;
    }
    const hLv = p.harvestingLevel ?? 1;
    const roll = Math.random();
    let mushId = 'swiftcap_mushroom';
    if (rarity === 'rare') {
      if (hLv >= 20 && roll < 0.25) mushId = 'focuscap_shroom';
      else if (hLv >= 10 && roll < 0.62) mushId = 'embercap_truffle';
      else mushId = 'ironbark_morel';
    } else {
      if (hLv >= 15 && roll < 0.14) mushId = 'focuscap_shroom';
      else if (hLv >= 8 && roll < 0.36) mushId = 'embercap_truffle';
      else if (roll < 0.66) mushId = 'ironbark_morel';
      else mushId = 'swiftcap_mushroom';
    }
    const item = ITEMS[mushId];
    const xpGain = rarity === 'rare' ? 56 : 36;
    const nextHarv = grantSkillXp(hLv, p.harvestingXp ?? 0, xpGain);
    if (!canAddToBag(p.inventory, mushId, p.bagTier)) {
      showToast(`Found ${item.name}, but your Pack is full!`);
      return;
    }
    sfx.pickup();
    setProgress((prev) => {
      const exists = prev.inventory.some((s) => s.itemId === mushId);
      const nextInv = exists
        ? prev.inventory.map((s) => (s.itemId === mushId ? { ...s, quantity: s.quantity + 1 } : s))
        : [...prev.inventory, { itemId: mushId, quantity: 1 }];
      return {
        ...prev,
        inventory: nextInv,
        harvestingLevel: nextHarv.level,
        harvestingXp: nextHarv.xp,
      };
    });
    showItemReward(item.name, `Foraged Wild Battle Mushroom (+${xpGain} Harvesting XP)`, 1, 'none');
    if (nextHarv.leveledUp) {
      triggerSkillLevelUp('harvesting', hLv, nextHarv.level);
      showToast(`🍄 Foraged ${item.name}!`);
    } else {
      showToast(`🍄 Foraged ${item.name}! Equip it in your Pack before battle! (+${xpGain} XP)`);
    }
  };

  const handleFishingBite = (mapId: MapId, usedBaitId: FishingBaitStats['id'] = 'none') => {
    const p = progressRef.current;
    const map = MAPS[mapId];
    const pool = (map?.waterEncounters ?? []).filter((e) => (e.minFishingLevel ?? 1) <= p.fishingLevel);
    if (!map) {
      showToast('Nothing nibbled on the line...');
      return;
    }

    const rod = getBestFishingRod(p.inventory);
    const hasBait =
      usedBaitId !== 'none' && p.inventory.some((s) => s.itemId === usedBaitId && s.quantity > 0);
    const effectiveBaitId: FishingBaitStats['id'] = hasBait ? usedBaitId : 'none';
    const bait = FISHING_BAIT_DEFS[effectiveBaitId];
    const totalRarityBoost = rod.rarityBoost + bait.rarityBoost;

    const consumeBait = (inv: PlayerProgress['inventory']) => {
      if (effectiveBaitId === 'none') return inv;
      return inv
        .map((s) => (s.itemId === effectiveBaitId ? { ...s, quantity: s.quantity - 1 } : s))
        .filter((s) => s.quantity > 0);
    };

    const hasWaterWildkins = pool.length > 0 && p.starterChosen;
    const catchRealFish = !hasWaterWildkins || Math.random() < bait.fishChance;

    if (catchRealFish) {
      const fish = rollCaughtFish(mapId, p.fishingLevel, map.name, totalRarityBoost);
      const fishDef = FISH_SPECIES[fish.speciesId];
      const fXpGain = 22 + Math.min(24, p.fishingLevel * 2) + (fish.isTrophy ? 18 : 0);
      const nextFishSkill = grantSkillXp(p.fishingLevel, p.fishingXp, fXpGain);
      const fishedMap =
        Math.random() < 0.045 + totalRarityBoost * 0.04
          ? createRandomTreasureMap({
              contextLevel: Math.max(4, p.fishingLevel * 4),
              diggingLevel: p.diggingLevel,
              foundIn: `${map.name} (Bottled Map)`,
              visitedMaps: p.visitedMaps,
              existingSpotIds: p.treasureMaps.map((m) => m.spotId),
            })
          : null;

      sfx.fishCatch(fish.isTrophy);
      setProgress((prev) => ({
        ...prev,
        inventory: consumeBait(prev.inventory),
        fishingLevel: nextFishSkill.level,
        fishingXp: nextFishSkill.xp,
        caughtFish: [fish, ...(prev.caughtFish ?? [])],
        treasureMaps: fishedMap ? [...prev.treasureMaps, fishedMap] : prev.treasureMaps,
      }));

      const weightText = formatFishWeight(fish.weightLb);
      const valueText = `~${getFishSellPrice(fish)}G`;
      const trophyTag = fish.isTrophy ? ' ★ TROPHY!' : '';
      showItemReward(
        `${fishDef.name} (${weightText})`,
        `${fish.lengthIn}" long · ${valueText}${trophyTag}`,
        1,
        'none',
      );

      if (fishedMap) {
        showToast(
          `Caught a ${weightText} ${fishDef.name}${trophyTag} + ★ Bottled ${TREASURE_TIER_META[fishedMap.tier].name}!`,
        );
      } else if (nextFishSkill.leveledUp) {
        triggerSkillLevelUp('fishing', p.fishingLevel, nextFishSkill.level);
        showToast(`Caught a ${weightText} ${fishDef.name}${trophyTag}!`);
      } else {
        showToast(
          `Reeled in a ${weightText} (${fish.lengthIn}") ${fishDef.name}${trophyTag}! (+${fXpGain} Fishing XP)`,
        );
      }
      return;
    }

    // Grant Fishing Skill XP on every Wildkin reel-in (unlocks rarer aquatic Wildkins & fish!)
    const fXpGain = 28 + Math.min(24, p.fishingLevel * 3);
    const nextFish = grantSkillXp(p.fishingLevel, p.fishingXp, fXpGain);

    // Bonus chance to hook sunken Gold scaled with Fishing Level + rare 5% bottled Treasure Map!
    const treasureChance = Math.min(0.26, 0.08 + p.fishingLevel * 0.025);
    const bonusGold = Math.random() < treasureChance ? 35 + p.fishingLevel * 18 : 0;
    const fishedMap =
      Math.random() < 0.05
        ? createRandomTreasureMap({
            contextLevel: Math.max(4, p.fishingLevel * 4),
            diggingLevel: p.diggingLevel,
            foundIn: `${map.name} (Bottled Map)`,
            visitedMaps: p.visitedMaps,
            existingSpotIds: p.treasureMaps.map((m) => m.spotId),
          })
        : null;

    setProgress((prev) => ({
      ...prev,
      inventory: consumeBait(prev.inventory),
      gold: prev.gold + bonusGold,
      fishingLevel: nextFish.level,
      fishingXp: nextFish.xp,
      treasureMaps: fishedMap ? [...prev.treasureMaps, fishedMap] : prev.treasureMaps,
    }));

    if (fishedMap) {
      sfx.pickup();
      showToast(`★ Reeled up a bottled ${TREASURE_TIER_META[fishedMap.tier].name} & a wild bite!`);
    } else if (nextFish.leveledUp) {
      triggerSkillLevelUp('fishing', p.fishingLevel, nextFish.level);
      showToast(`Reeled up a wild bite!${bonusGold ? ` (+${bonusGold}G found!)` : ''}`);
    } else if (bonusGold > 0) {
      showToast(`Reeled up a sunken coin pouch (+${bonusGold}G) & a wild bite!`);
    }

    const totalWeight = pool.reduce((acc, e) => acc + e.weight, 0);
    let r = Math.random() * totalWeight;
    let picked = pool[0];
    for (const e of pool) {
      r -= e.weight;
      if (r <= 0) {
        picked = e;
        break;
      }
    }
    const level =
      picked.minLevel + Math.floor(Math.random() * (picked.maxLevel - picked.minLevel + 1));
    const wildKin = createWildkin(picked.speciesId, level, `${map.name} (Fishing)`);
    setBattle({
      mode: 'wild',
      battleBg: map.battleBg === 'cave' ? 'cave' : 'coast',
      zoneName: `${map.name} Waters`,
      enemyTeam: [wildKin],
    });
  };

  const handleNpcInteract = (npc: MapNpc, isRematch = false) => {
    sfx.blip();
    const p = progressRef.current;

    const runQuestOrRegular = (justPlayedCutscene = false) => {
      const curr = progressRef.current;

      // Grant any one-time story key item tied directly to this NPC
      if (npc.grantKeyItemId && !curr.keyItems.includes(npc.grantKeyItemId)) {
        const ki = KEY_ITEMS[npc.grantKeyItemId];
        setProgress((prev) => ({
          ...prev,
          keyItems: prev.keyItems.includes(npc.grantKeyItemId!)
            ? prev.keyItems
            : [...prev.keyItems, npc.grantKeyItemId!],
        }));
        if (ki) showToast(`Received Story Relic: ${ki.name}!`);
      }

      // Check if questioning this NPC advances an active OSRS-style multi-stage Mystery Quest!
      const npcLead = getActiveNpcLead(npc.id, curr);
      if (npcLead) {
        setDialogue({
          speaker: npcLead.stage.discoverySpeaker,
          lines: npcLead.stage.discoveryDialogue,
          index: 0,
          onComplete: () => {
            sfx.captureSuccess();
            setProgress((prev) => ({
              ...prev,
              questStages: {
                ...prev.questStages,
                [npcLead.quest.id]: npcLead.stageIndex + 1,
              },
            }));
            showToast(npcLead.stage.advanceToast);
            if (npcLead.nextClueId) {
              setActiveClueId(npcLead.nextClueId);
            }
          },
        });
        return;
      }

      // Check if this NPC offers, tracks, or completes a Quest!
      const quest = getQuestForNpc(npc.id);
      if (quest && curr.starterChosen && !curr.completedQuests.includes(quest.id)) {
        const isActive = curr.activeQuests.includes(quest.id);
        const currentRank = getPlayerRank(curr);
        if (!isActive) {
          if (quest.minRankTier !== undefined && currentRank.tier < quest.minRankTier) {
            const lockedLines = quest.rankLockedDialogue
              ? formatRankDialogue(quest.rankLockedDialogue, curr)
              : resolveNpcDialogueForRank(npc.dialogue, npc.dialogueByRank, curr);
            setDialogue({
              speaker: npc.name,
              lines: lockedLines,
              index: 0,
            });
            return;
          }
          const initialClueId = quest.stages?.[0]?.clueId;
          setDialogue({
            speaker: `${npc.name} · ${
              quest.category === 'mystery'
                ? 'Mystery Trail'
                : quest.category === 'story'
                  ? 'Story Quest'
                  : 'Side Quest'
            }`,
            lines: formatRankDialogue(quest.offerDialogue, curr),
            index: 0,
            onComplete: () => {
              const unlockingHarvest =
                quest.id === 'side_orchard_harvest' && !progressRef.current.hasHarvestingSkill;
              if (unlockingHarvest) {
                sfx.levelUp();
              } else {
                sfx.confirm();
              }
              setProgress((prev) => ({
                ...prev,
                activeQuests: prev.activeQuests.includes(quest.id)
                  ? prev.activeQuests
                  : [...prev.activeQuests, quest.id],
                questStages: quest.stages
                  ? { ...prev.questStages, [quest.id]: 0 }
                  : prev.questStages,
                hasHarvestingSkill:
                  quest.id === 'side_orchard_harvest' ? true : prev.hasHarvestingSkill,
              }));
              if (unlockingHarvest) {
                setUnlockedSkillBanner('harvesting');
              } else {
                showToast(`Quest Accepted: ${quest.title}!`);
              }
              if (initialClueId) {
                setActiveClueId(initialClueId);
              }
            },
          });
          return;
        }
        if (isQuestObjectiveMet(quest, curr)) {
          setDialogue({
            speaker: `${npc.name} · Quest Complete!`,
            lines: quest.completeDialogue,
            index: 0,
            onComplete: () => {
              const hadRodBefore = hasAnyFishingRod(progressRef.current.inventory);
              const hadPickBefore = progressRef.current.inventory.some(
                (s) => s.itemId === 'iron_pickaxe' && s.quantity > 0,
              );
              const grantsRod = Boolean(quest.rewardItems?.some((r) => r.itemId === 'reed_rod'));
              const grantsPick = Boolean(quest.rewardItems?.some((r) => r.itemId === 'iron_pickaxe'));
              if ((grantsRod && !hadRodBefore) || (grantsPick && !hadPickBefore)) {
                sfx.levelUp();
                setUnlockedSkillBanner(grantsRod && !hadRodBefore ? 'fishing' : 'mining');
              } else {
                sfx.captureSuccess();
              }
              setProgress((prev) => {
                if (prev.completedQuests.includes(quest.id)) return prev;
                let nextInv = [...prev.inventory];
                // Consume delivered items (e.g. Copper/Iron Ore orders) on turn-in!
                if (quest.objective.type === 'deliver_item') {
                  const delId = quest.objective.itemId;
                  const delQty = quest.objective.quantity;
                  nextInv = nextInv
                    .map((s) => (s.itemId === delId ? { ...s, quantity: s.quantity - delQty } : s))
                    .filter((s) => s.quantity > 0);
                }
                // Consume a single qualifying caught fish (smallest matching so player keeps biggest trophies!)
                let nextFishList = prev.caughtFish ?? [];
                if (quest.objective.type === 'deliver_fish') {
                  const fishObj = quest.objective;
                  const matching = nextFishList
                    .filter((f) => {
                      const spOk = !fishObj.fishSpeciesIds || fishObj.fishSpeciesIds.includes(f.speciesId);
                      const wtOk = !fishObj.minWeightLb || f.weightLb >= fishObj.minWeightLb;
                      return spOk && wtOk;
                    })
                    .sort((a, b) => a.weightLb - b.weightLb);
                  if (matching.length > 0) {
                    const chosenUid = matching[0].uid;
                    nextFishList = nextFishList.filter((f) => f.uid !== chosenUid);
                  }
                }
                for (const rewardIt of quest.rewardItems ?? []) {
                  const ex = nextInv.find((s) => s.itemId === rewardIt.itemId);
                  nextInv = ex
                    ? nextInv.map((s) =>
                        s.itemId === rewardIt.itemId
                          ? { ...s, quantity: s.quantity + rewardIt.quantity }
                          : s,
                      )
                    : [...nextInv, { ...rewardIt }];
                }
                const nextKeyItems =
                  quest.rewardKeyItemId && !prev.keyItems.includes(quest.rewardKeyItemId)
                    ? [...prev.keyItems, quest.rewardKeyItemId]
                    : prev.keyItems;
                const bonusQuestMap = quest.rewardTreasureMapTier
                  ? createRandomTreasureMap({
                      contextLevel: 26,
                      diggingLevel: prev.diggingLevel,
                      foundIn: quest.title,
                      visitedMaps: prev.visitedMaps,
                      existingSpotIds: prev.treasureMaps.map((m) => m.spotId),
                      forcedTier: quest.rewardTreasureMapTier,
                    })
                  : null;
                return {
                  ...prev,
                  gold: prev.gold + quest.rewardGold,
                  inventory: nextInv,
                  caughtFish: nextFishList,
                  keyItems: nextKeyItems,
                  treasureMaps: bonusQuestMap
                    ? [...prev.treasureMaps, bonusQuestMap]
                    : prev.treasureMaps,
                  activeQuests: prev.activeQuests.filter((id) => id !== quest.id),
                  completedQuests: [...prev.completedQuests, quest.id],
                };
              });
              const relicTxt = quest.rewardKeyItemId && KEY_ITEMS[quest.rewardKeyItemId]
                ? ` + ${KEY_ITEMS[quest.rewardKeyItemId].name}`
                : '';
              const mapTxt = quest.rewardTreasureMapTier
                ? ` + ${TREASURE_TIER_META[quest.rewardTreasureMapTier].name}`
                : '';
              showToast(`Quest Complete: ${quest.title}! (+${quest.rewardGold}G${relicTxt}${mapTxt})`);
            },
          });
          return;
        }
        const currStage = getCurrentQuestStage(quest, curr);
        setDialogue({
          speaker: `${npc.name} · ${quest.title}`,
          lines: currStage?.giverReminderDialogue ?? quest.inProgressDialogue,
          index: 0,
          onComplete: currStage?.clueId ? () => setActiveClueId(currStage.clueId!) : undefined,
        });
        return;
      }

      if (npc.role === 'professor') {
        if (!curr.starterChosen) {
          if (!curr.completedCutscenes.includes('chapter1_lab_bonding')) {
            playStoryCutscene('chapter1_lab_bonding', () => setActiveModal('starter'));
          } else {
            setActiveModal('starter');
          }
        } else {
          const rank = getPlayerRank(curr);
          const dynamicLines = [
            `Good to see you back in the Guildhall, ${rank.title} ${curr.playerName}. Your ${SPECIES[curr.starterSpeciesId ?? 'blazeling'].name} looks full of spirit!`,
          ];
          if (rank.tier >= 6) {
            dynamicLines.push(
              'Grand Warden of the Wildbound Order! You overcame Grand Champion Aurelia and stood before Solara’s highest peaks—the Guildhall will honor your name for ages.',
            );
          } else if (rank.tier >= 5) {
            dynamicLines.push(
              'You stand as a full Regional Warden now—an equal to Lyra and myself. The Celestial Summit Barrier will answer your crest when you’re ready to face Grand Champion Aurelia.',
            );
          } else if (rank.tier >= 4) {
            dynamicLines.push(
              'Vanguard rank already! Word of your victories across Bogveil and Sunken Coast has reached every Guildhall in Solara. Head north into Frostspire Pass next!',
            );
          } else if (curr.sigils.includes('Millbrook Verdant Sigil')) {
            dynamicLines.push(
              'A Binder of the Wildbound! Warden Lyra sent word—Kael and the Syndicate are already pushing east into Rustcanyon. The canyon Waystone Barrier will part for your crest now.',
            );
          } else if (curr.sigils.includes('Sunmeadow Gale Sigil')) {
            dynamicLines.push(
              'Congratulations on reaching Seeker rank and earning Vance’s Sunmeadow Gale Sigil! Archivist Soren’s readings from Sunlit Clearing are troubling—cross north into Whispering Woods and keep an eye out for Kael.',
            );
          } else if (curr.keyItems.includes('sunpetal_lens')) {
            dynamicLines.push(
              'So Syndicate scouts really were raiding Blossom Orchard for Waystone lenses... Bring that Sunpetal Lens north to Sunlit Clearing—Vance needs to see it!',
            );
          } else {
            dynamicLines.push(
              `You’ve bound ${curr.caughtSpecies.length}/${SPECIES_LIST.length} species in your Field Codex so far. Explore Route 1’s side glades and challenge Vance in Sunlit Clearing to earn Seeker rank!`,
            );
          }
          setDialogue({
            speaker: npc.name,
            lines: dynamicLines,
            index: 0,
          });
        }
        return;
      }

      if (npc.role === 'healer') {
        if (curr.party.length > 0) {
          sfx.heal();
          setProgress((prev) => ({ ...prev, party: prev.party.map(healWildkin) }));
        }
        const healerLines = resolveNpcDialogueForRank(npc.dialogue, npc.dialogueByRank, curr);
        setDialogue({
          speaker: npc.name,
          lines:
            curr.party.length > 0
              ? [...healerLines, 'All done! Your Wildkins are back at full strength!']
              : healerLines,
          index: 0,
        });
        return;
      }

      if (npc.role === 'merchant' || (npc.id === 'cabin_angler_finn' && hasAnyFishingRod(curr.inventory))) {
        const isMushroomShop = npc.id.startsWith('orchard_mushroom_');
        const isOrchardShop = npc.id.startsWith('orchard_merchant_');
        const isBaitShop = npc.id.startsWith('bait_shop_') || npc.id === 'cabin_angler_finn';
        setDialogue({
          speaker: npc.name,
          lines: isBaitShop
            ? [
                npc.id === 'cabin_angler_finn'
                  ? 'Good to see that Reed Rod getting some water time! Browse my specialized baits and upgradeable rods whenever you need an edge!'
                  : resolveNpcDialogueForRank(npc.dialogue, npc.dialogueByRank, curr)[0],
              ]
            : resolveNpcDialogueForRank(npc.dialogue, npc.dialogueByRank, curr),
          index: 0,
          onComplete: () =>
            setActiveModal(
              isMushroomShop
                ? 'mushroom_shop'
                : isOrchardShop
                  ? 'orchard_shop'
                  : isBaitShop
                    ? 'bait_shop'
                    : 'shop',
            ),
        });
        return;
      }

      if (npc.tradeOffer) {
        const offer = npc.tradeOffer;
        const tradeKey = `trade_${offer.id}`;
        if (curr.collectedPickups.includes(tradeKey)) {
          setDialogue({
            speaker: npc.name,
            lines: offer.completedLines,
            index: 0,
          });
          return;
        }
        if (!curr.starterChosen) {
          setDialogue({
            speaker: npc.name,
            lines: ['Complete your Bonding Rite with Guildmaster Aldric first—then come back and we can talk trades!'],
            index: 0,
          });
          return;
        }
        setDialogue({
          speaker: `${npc.name} · Wildkin Trade`,
          lines: offer.introLines,
          index: 0,
          onComplete: () => setActiveTrade({ npcName: npc.name, offer }),
        });
        return;
      }

      if (npc.giftItem) {
        const gift = npc.giftItem;
        const giftKey = `gift_${gift.id}`;
        if (curr.collectedPickups.includes(giftKey)) {
          setDialogue({
            speaker: npc.name,
            lines: gift.afterLines,
            index: 0,
          });
          return;
        }
        const itemDef = ITEMS[gift.itemId];
        setDialogue({
          speaker: npc.name,
          lines: gift.introLines,
          index: 0,
          onComplete: () => {
            sfx.confirm();
            setProgress((prev) => {
              if (prev.collectedPickups.includes(giftKey)) return prev;
              const existing = prev.inventory.find((s) => s.itemId === gift.itemId);
              const nextInv = existing
                ? prev.inventory.map((s) =>
                    s.itemId === gift.itemId ? { ...s, quantity: s.quantity + gift.quantity } : s,
                  )
                : [...prev.inventory, { itemId: gift.itemId, quantity: gift.quantity }];
              return {
                ...prev,
                inventory: nextInv,
                collectedPickups: [...prev.collectedPickups, giftKey],
              };
            });
            showItemReward(
              itemDef?.name ?? gift.itemId,
              itemDef?.description ?? 'Stored safely in your Satchel.',
              gift.quantity,
            );
          },
        });
        return;
      }

      if (npc.petSpeciesId) {
        sfx.confirm();
        setDialogue({ speaker: npc.name, lines: npc.dialogue, index: 0 });
        return;
      }

      if (npc.trainerTeam) {
        if (!curr.starterChosen) {
          setDialogue({
            speaker: npc.name,
            lines:
              npc.id === 'rival_kael'
                ? [
                    'Go show Guildmaster Aldric that glowing crystal shard of yours! He’s definitely going to want to see what it’s doing.',
                  ]
                : ['Hey! Complete your Bonding Rite with Guildmaster Aldric first, then come challenge me!'],
            index: 0,
          });
          return;
        }
        const alreadyDefeated = curr.defeatedTrainers.includes(npc.id);
        if (alreadyDefeated && !isRematch) {
          const reactive =
            npc.afterDefeatedTrainerDialogue &&
            curr.defeatedTrainers.includes(npc.afterDefeatedTrainerDialogue.trainerId)
              ? formatRankDialogue(npc.afterDefeatedTrainerDialogue.lines, curr)
              : null;
          setDialogue({
            speaker: npc.name,
            lines: reactive ?? (npc.afterDefeatDialogue ?? ['Great battle earlier! Keep training hard!']),
            index: 0,
          });
          return;
        }
        const startTrainerBattle = () => {
          let teamSpec = npc.trainerTeam!;
          if (npc.id === 'rival_kael' || npc.id === 'rival_kael_clearing') {
            const playerStarter = curr.starterSpeciesId ?? curr.party[0]?.speciesId;
            const others = STARTER_IDS.filter((id) => id !== playerStarter);
            const kaelPick =
              curr.kaelStarterId && curr.kaelStarterId !== playerStarter
                ? curr.kaelStarterId
                : others[Math.floor(Math.random() * others.length)] ?? 'finspark';
            if (kaelPick !== curr.kaelStarterId) {
              setProgress((prev) => ({ ...prev, kaelStarterId: kaelPick }));
            }
            teamSpec =
              npc.id === 'rival_kael_clearing'
                ? [
                    { speciesId: 'zephyret', level: 4 },
                    { speciesId: kaelPick, level: 5 },
                  ]
                : [{ speciesId: kaelPick, level: 1 }];
          }
          const team = teamSpec.map((t) =>
            createWildkin(t.speciesId, t.level, npc.name, false),
          );
          setBattle({
            mode: 'trainer',
            battleBg: MAPS[curr.mapId].battleBg,
            zoneName: MAPS[curr.mapId].name,
            trainerId: npc.id,
            trainerName: npc.name,
            rewardGold: npc.rewardGold ?? 250,
            sigilReward: alreadyDefeated ? undefined : npc.sigilReward,
            enemyTeam: team,
          });
        };

        if (!isRematch && npc.id === 'warden_vance' && !curr.completedCutscenes.includes('chapter2_vance_clearing')) {
          playStoryCutscene('chapter2_vance_clearing', startTrainerBattle);
          return;
        }
        if (!isRematch && npc.id === 'warden_lyra' && !curr.completedCutscenes.includes('chapter3_lyra_sanctum')) {
          playStoryCutscene('chapter3_lyra_sanctum', startTrainerBattle);
          return;
        }

        // If a pre-battle story cutscene JUST played (e.g. Kael in Sunlit Clearing), launch straight into battle
        // with zero redundant overworld dialogue box!
        if (justPlayedCutscene) {
          startTrainerBattle();
          return;
        }

        const introLines =
          isRematch
            ? npc.rematchDialogue ?? [
                'Hey, our paths crossed again! My Wildkins are itching for a rematch—let’s battle!',
              ]
            : npc.dialogue;

        setDialogue({
          speaker: isRematch ? `${npc.name} (Rematch!)` : npc.name,
          lines: introLines,
          index: 0,
          onComplete: startTrainerBattle,
        });
        return;
      }

      const villagerLines =
        npc.afterDefeatedTrainerDialogue &&
        curr.defeatedTrainers.includes(npc.afterDefeatedTrainerDialogue.trainerId)
          ? formatRankDialogue(npc.afterDefeatedTrainerDialogue.lines, curr)
          : resolveNpcDialogueForRank(npc.dialogue, npc.dialogueByRank, curr);
      setDialogue({
        speaker: npc.name,
        lines: villagerLines,
        index: 0,
      });
    };

    // If this story character has an unplayed cottage/outpost/rival cutscene (and starter is chosen), play it first!
    if (
      !isRematch &&
      npc.cutsceneId &&
      p.starterChosen &&
      !p.completedCutscenes.includes(npc.cutsceneId) &&
      STORY_CUTSCENES[npc.cutsceneId]
    ) {
      playStoryCutscene(npc.cutsceneId, () => runQuestOrRegular(true));
      return;
    }

    runQuestOrRegular(false);
  };

  // Advance dialogue with Space / Enter / E
  useEffect(() => {
    if (!dialogue || evolutionQueue.length > 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') {
        e.preventDefault();
        advanceDialogue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialogue, evolutionQueue.length]);

  const advanceDialogue = () => {
    if (!dialogue) return;
    sfx.blip();
    if (dialogue.index + 1 < dialogue.lines.length) {
      setDialogue({ ...dialogue, index: dialogue.index + 1 });
    } else {
      const cb = dialogue.onComplete;
      setDialogue(null);
      cb?.();
    }
  };

  const handleChooseStarter = (speciesId: string) => {
    sfx.captureSuccess();
    const starter = createWildkin(speciesId, 1, 'Wayfarer Guildhall', false);
    const otherStarters = STARTER_IDS.filter((id) => id !== speciesId);
    const kaelStarter = otherStarters[Math.floor(Math.random() * otherStarters.length)] ?? 'finspark';
    setProgress((prev) => ({
      ...prev,
      starterChosen: true,
      starterSpeciesId: speciesId,
      kaelStarterId: kaelStarter,
      party: [starter],
      seenSpecies: Array.from(new Set([...prev.seenSpecies, speciesId])),
      caughtSpecies: Array.from(new Set([...prev.caughtSpecies, speciesId])),
    }));
    setActiveModal('none');
    playStoryCutscene('chapter1_after_starter');
  };

  const handleBattleFinish: React.ComponentProps<typeof BattleView>['onFinish'] = (res) => {
    const finishedBattle = battle;
    setBattle(null);

    if (res.outcome === 'defeat') {
      // First Guildhall spar with Kael: Aldric patches you up right here, Kael reacts to his win & heads out either way!
      if (finishedBattle?.trainerId === 'rival_kael' && progressRef.current.mapId === 'wayfarer_lab') {
        sfx.heal();
        setProgress((prev) => ({
          ...prev,
          party: res.updatedParty.map(healWildkin),
          inventory: res.updatedInventory,
          seenSpecies: Array.from(new Set([...prev.seenSpecies, ...res.newlySeenIds])),
          defeatedTrainers: prev.defeatedTrainers.includes('rival_kael')
            ? prev.defeatedTrainers
            : [...prev.defeatedTrainers, 'rival_kael'],
        }));
        sceneRef.current?.markTrainerBattled('rival_kael');
        setDialogue({
          speaker: 'Kael',
          lines: [
            'Hah, looks like I took round one! Don’t worry—Guildmaster Aldric already patched your partner right back up to full strength.',
            'I’m heading north up Dewdrop Trail toward Sunlit Clearing right now. Train up and get your rematch next time we cross paths!',
          ],
          index: 0,
          onComplete: () => {
            sceneRef.current?.walkNpcOutAndRemove('rival_kael', 6, 11);
          },
        });
        return;
      }

      // Heal & return to Sunmeadow Sanctuary Lodge
      setProgress((prev) => ({
        ...prev,
        party: res.updatedParty.map(healWildkin),
        inventory: res.updatedInventory,
        seenSpecies: Array.from(new Set([...prev.seenSpecies, ...res.newlySeenIds])),
        mapId: 'sanctuary_lodge',
        tileX: 6,
        tileY: 6,
        facing: 'up',
      }));
      sceneRef.current?.teleportTo('sanctuary_lodge', 6, 6, 'up');
      showToast('Restored at Sunmeadow Sanctuary Lodge!');
      return;
    }

    // 5% rare Treasure Map drop when defeating a wild Wildkin in battle!
    const wildVictory =
      finishedBattle?.mode === 'wild' && res.outcome === 'victory' && !res.caughtWildkin;
    const droppedBattleMap =
      wildVictory && Math.random() < 0.05
        ? createRandomTreasureMap({
            contextLevel: finishedBattle.enemyTeam[0]?.level ?? 5,
            diggingLevel: progressRef.current.diggingLevel,
            foundIn: `${finishedBattle.zoneName} (Wild Drop)`,
            visitedMaps: progressRef.current.visitedMaps,
            existingSpotIds: progressRef.current.treasureMaps.map((m) => m.spotId),
          })
        : null;

    // Trainer victory post-duel remark + occasional (~22%) bonus item gift!
    const trainerVictory =
      finishedBattle?.mode === 'trainer' && res.outcome === 'victory' && !!res.defeatedTrainerId;
    const defeatedNpc = trainerVictory
      ? MAPS[progressRef.current.mapId]?.npcs.find((n) => n.id === res.defeatedTrainerId)
      : undefined;
    const wasAlreadyDefeated =
      !!res.defeatedTrainerId && progressRef.current.defeatedTrainers.includes(res.defeatedTrainerId);
    const isKaelGuildhallIntro =
      res.defeatedTrainerId === 'rival_kael' && progressRef.current.mapId === 'wayfarer_lab';

    let trainerGiftItemId: string | null = null;
    if (trainerVictory && !isKaelGuildhallIntro && Math.random() < 0.22) {
      const enemyMaxLv = Math.max(1, ...(finishedBattle?.enemyTeam.map((t) => t.level) ?? [1]));
      const giftPool =
        enemyMaxLv < 10
          ? ['herb_tonic', 'bind_core', 'purity_salve']
          : enemyMaxLv <= 20
            ? ['super_tonic', 'prime_core', 'purity_salve', 'herb_tonic']
            : ['super_tonic', 'prime_core', 'revival_dew', 'hyper_tonic'];
      const picked = giftPool[Math.floor(Math.random() * giftPool.length)];
      if (ITEMS[picked]) trainerGiftItemId = picked;
    }

    const updatedInventoryWithGift = trainerGiftItemId
      ? res.updatedInventory.some((s) => s.itemId === trainerGiftItemId)
        ? res.updatedInventory.map((s) =>
            s.itemId === trainerGiftItemId ? { ...s, quantity: s.quantity + 1 } : s,
          )
        : [...res.updatedInventory, { itemId: trainerGiftItemId, quantity: 1 }]
      : res.updatedInventory;

    setProgress((prev) => {
      const nextParty = [...res.updatedParty];
      const nextVault = [...prev.vault];

      if (res.caughtWildkin) {
        if (nextParty.length < 6) nextParty.push(res.caughtWildkin);
        else nextVault.push(res.caughtWildkin);
      }
      const nextDefeated =
        res.defeatedTrainerId && !prev.defeatedTrainers.includes(res.defeatedTrainerId)
          ? [...prev.defeatedTrainers, res.defeatedTrainerId]
          : prev.defeatedTrainers;
      const nextMythics =
        res.defeatedMythicId && !prev.defeatedMythics.includes(res.defeatedMythicId)
          ? [...prev.defeatedMythics, res.defeatedMythicId]
          : prev.defeatedMythics;
      const nextSigils =
        res.earnedSigil && !prev.sigils.includes(res.earnedSigil)
          ? [...prev.sigils, res.earnedSigil]
          : prev.sigils;

      const recoveredRonanLens =
        res.defeatedTrainerId === 'syndicate_ronan' && !prev.keyItems.includes('sunpetal_lens');
      const nextKeyItems = recoveredRonanLens ? [...prev.keyItems, 'sunpetal_lens'] : prev.keyItems;

      return {
        ...prev,
        party: nextParty,
        vault: nextVault,
        inventory: updatedInventoryWithGift,
        keyItems: nextKeyItems,
        gold: prev.gold + res.earnedGold,
        seenSpecies: Array.from(new Set([...prev.seenSpecies, ...res.newlySeenIds])),
        caughtSpecies: Array.from(new Set([...prev.caughtSpecies, ...res.newlyCaughtIds])),
        defeatedTrainers: nextDefeated,
        defeatedMythics: nextMythics,
        sigils: nextSigils,
        lastCoreId: res.usedCoreId ?? prev.lastCoreId,
        treasureMaps: droppedBattleMap
          ? [...prev.treasureMaps, droppedBattleMap]
          : prev.treasureMaps,
      };
    });

    if (droppedBattleMap) {
      sfx.pickup();
      const tMeta = TREASURE_TIER_META[droppedBattleMap.tier];
      showToast(`★ Wildkin dropped a ${tMeta.name} (${tMeta.shortLabel})! Check your Bag!`);
    }

    if (res.pendingEvolutions && res.pendingEvolutions.length > 0) {
      setEvolutionQueue((prev) => [
        ...prev,
        ...res.pendingEvolutions!.map((e) => ({ ...e, allowCancel: true })),
      ]);
    }

    if (res.defeatedTrainerId) {
      sceneRef.current?.markTrainerBattled(res.defeatedTrainerId);
      if (isKaelGuildhallIntro) {
        setDialogue({
          speaker: 'Kael',
          lines: [
            'Whoa, nice battle! You and your new partner already move like pros!',
            'I’m heading north up Dewdrop Trail toward Sunlit Clearing right now—catch up if you can!',
          ],
          index: 0,
          onComplete: () => {
            sceneRef.current?.walkNpcOutAndRemove('rival_kael', 6, 11);
          },
        });
      } else if (trainerVictory) {
        const speakerName = defeatedNpc?.name ?? finishedBattle?.trainerName ?? 'Challenger';
        const isSyndicate = /syndicate|cinder|agent|admin|commander|grunt|scout/i.test(speakerName);
        const friendlyRemarks = [
          'Whoa, what a duel! Your Wildkins really trust your calls—I learned a lot from that!',
          'You got me fair and square! Keep training like that and you’ll climb the Order ranks fast.',
          'Whew, my partner gave it everything, and you still came out on top! Great match!',
          'Not bad at all! Next time we cross paths on the trail, I’ll have a new strategy ready.',
          'That teamwork was awesome! Solara could use more Tamers with instincts like yours.',
        ];
        const syndicateRemarks = [
          'Tch… how did a rookie push my team back like that?! The Syndicate won’t forget this!',
          'Gah! Fall back—my Wildkins can’t take another hit. Don’t think this changes our plans!',
          'Unbelievable… our superiors warned us someone was meddling near the Waystones.',
        ];
        const pool = isSyndicate ? syndicateRemarks : friendlyRemarks;
        const lines: string[] =
          !wasAlreadyDefeated && defeatedNpc?.afterDefeatDialogue?.length
            ? [...defeatedNpc.afterDefeatDialogue]
            : [pool[Math.floor(Math.random() * pool.length)]];

        const isRonanFirstWin = res.defeatedTrainerId === 'syndicate_ronan' && !wasAlreadyDefeated;
        const giftDef = trainerGiftItemId ? ITEMS[trainerGiftItemId] : undefined;
        if (giftDef) {
          const giftName = giftDef.name;
          lines.push(
            isSyndicate
              ? `Wait—I dropped a spare ${giftName} in the rush! Tch, keep it—I’m outta here!`
              : `Here—for a duel that good, take this spare ${giftName} from my pack. Good luck out there!`,
          );
        }

        if (res.earnedSigil) {
          lines.push(
            `★ You earned the ${res.earnedSigil}! The northern Waystone Barrier now answers your Order crest.`,
          );
        }

        const isKaelClearingFirstWin =
          res.defeatedTrainerId === 'rival_kael_clearing' && !wasAlreadyDefeated;
        const shouldFlee =
          (!wasAlreadyDefeated && isSyndicate && !!res.defeatedTrainerId?.startsWith('syndicate_')) ||
          isKaelClearingFirstWin;
        const fleeId = res.defeatedTrainerId;
        const fleeDir: 'up' | 'down' = isKaelClearingFirstWin ? 'up' : 'down';

        setDialogue({
          speaker: speakerName,
          lines,
          index: 0,
          onComplete: () => {
            if (isRonanFirstWin) {
              const lens = KEY_ITEMS.sunpetal_lens;
              showItemReward(
                lens?.name ?? 'Sunpetal Resonance Lens',
                'Recovered from Syndicate Scout Ronan — stored in your Satchel!',
                1,
              );
            } else if (giftDef) {
              showItemReward(
                giftDef.name,
                `Received from ${speakerName} — stored in your Satchel!`,
                1,
              );
            }
            if (shouldFlee && fleeId) {
              sceneRef.current?.fleeNpcOffscreen(fleeId, fleeDir);
            }
          },
        });
      }
    }

    if (res.caughtWildkin) {
      const spName = SPECIES[res.caughtWildkin.speciesId].name;
      showToast(
        progressRef.current.party.length < 6
          ? `${spName} joined your party!`
          : `${spName} was sent to your Aether Vault!`,
      );
    } else if (res.earnedSigil && !trainerVictory) {
      setDialogue({
        speaker: 'Trial Complete!',
        lines: [
          `★ You earned the ${res.earnedSigil}! The northern Waystone Barrier now answers your Order crest—press deeper into Solara before the Syndicate’s Siphon Array locks onto the shrines.`,
        ],
        index: 0,
      });
    }
  };

  const handleMakeLead = (idx: number) => {
    sfx.confirm();
    setProgress((prev) => {
      const next = [...prev.party];
      const [chosen] = next.splice(idx, 1);
      next.unshift(chosen);
      return { ...prev, party: next };
    });
  };

  const handleReorderParty = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) return;
    sfx.blip();
    setProgress((prev) => {
      if (fromIdx < 0 || toIdx < 0 || fromIdx >= prev.party.length || toIdx >= prev.party.length) {
        return prev;
      }
      const next = [...prev.party];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return { ...prev, party: next };
    });
  };

  const handleReorderMove = (partyIdx: number, fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) return;
    sfx.blip();
    setProgress((prev) => {
      const nextParty = prev.party.map((kin, idx) => {
        if (idx !== partyIdx) return kin;
        if (fromIdx < 0 || toIdx < 0 || fromIdx >= kin.moves.length || toIdx >= kin.moves.length) {
          return kin;
        }
        const nextMoves = [...kin.moves];
        const [moved] = nextMoves.splice(fromIdx, 1);
        nextMoves.splice(toIdx, 0, moved);
        return { ...kin, moves: nextMoves };
      });
      return { ...prev, party: nextParty };
    });
  };

  const handleEquipFruit = (partyIdx: number, fruitItemId: string) => {
    const item = ITEMS[fruitItemId];
    if (!item || (item.category !== 'fruit' && item.category !== 'mushroom')) return;
    const kin = progress.party[partyIdx];
    if (!kin) return;
    const reqLv = item.minEquipLevel ?? 1;
    if (kin.level < reqLv) {
      showToast(`${getDisplayName(kin)} must be Lv.${reqLv}+ to equip ${item.name}!`);
      return;
    }
    sfx.confirm();
    setProgress((prev) => {
      const target = prev.party[partyIdx];
      if (!target) return prev;
      const slot = prev.inventory.find((s) => s.itemId === fruitItemId && s.quantity > 0);
      if (!slot) return prev;
      // Deduct 1 of the newly equipped fruit & return any previously held fruit to inventory
      let nextInv = prev.inventory
        .map((s) => (s.itemId === fruitItemId ? { ...s, quantity: s.quantity - 1 } : s))
        .filter((s) => s.quantity > 0);
      if (target.heldItemId) {
        const existing = nextInv.find((s) => s.itemId === target.heldItemId);
        if (existing) {
          nextInv = nextInv.map((s) =>
            s.itemId === target.heldItemId ? { ...s, quantity: s.quantity + 1 } : s,
          );
        } else {
          nextInv = [...nextInv, { itemId: target.heldItemId, quantity: 1 }];
        }
      }
      const nextParty = [...prev.party];
      nextParty[partyIdx] = { ...target, heldItemId: fruitItemId };
      return { ...prev, party: nextParty, inventory: nextInv };
    });
    showToast(`Equipped ${item.name} on ${getDisplayName(kin)}!`);
  };

  const handleUnequipFruit = (partyIdx: number) => {
    const kin = progress.party[partyIdx];
    if (!kin?.heldItemId) return;
    const oldId = kin.heldItemId;
    sfx.blip();
    setProgress((prev) => {
      const target = prev.party[partyIdx];
      if (!target?.heldItemId) return prev;
      const existing = prev.inventory.find((s) => s.itemId === oldId);
      const nextInv = existing
        ? prev.inventory.map((s) => (s.itemId === oldId ? { ...s, quantity: s.quantity + 1 } : s))
        : [...prev.inventory, { itemId: oldId, quantity: 1 }];
      const nextParty = [...prev.party];
      nextParty[partyIdx] = { ...target, heldItemId: undefined };
      return { ...prev, party: nextParty, inventory: nextInv };
    });
    showToast(`Returned ${ITEMS[oldId]?.name ?? 'fruit'} to your Pack.`);
  };

  const handleUseMedicine = (partyIdx: number, itemId: string) => {
    const item = ITEMS[itemId];
    if (!item) return;
    const targetKin = progressRef.current.party[partyIdx];
    if (!targetKin) return;
    const needsHeal = Boolean(item.healAmount && targetKin.currentHp > 0 && targetKin.currentHp < targetKin.maxHp);
    const needsCure = Boolean(item.curesStatus && targetKin.currentHp > 0 && targetKin.status !== 'None');
    const needsRevive = Boolean(item.revive && targetKin.currentHp <= 0);
    if (!needsHeal && !needsCure && !needsRevive) return;

    let toastMsg = '';
    setProgress((prev) => {
      const kin = prev.party[partyIdx];
      if (!kin) return prev;
      const updated = { ...kin };
      if (item.revive && kin.currentHp <= 0) {
        updated.currentHp = Math.max(1, Math.floor(kin.maxHp / 2));
        updated.status = 'None';
        toastMsg = `${getDisplayName(kin)} was revived with ${updated.currentHp} HP!`;
      } else {
        if (item.healAmount) {
          const healed = Math.min(kin.maxHp, kin.currentHp + item.healAmount) - kin.currentHp;
          updated.currentHp = Math.min(kin.maxHp, kin.currentHp + item.healAmount);
          if (healed > 0) toastMsg = `${getDisplayName(kin)} restored ${healed} HP!`;
        }
        if (item.curesStatus && kin.status !== 'None') {
          updated.status = 'None';
          toastMsg = toastMsg
            ? `${toastMsg} Status cured!`
            : `${getDisplayName(kin)}’s status ailment was cured!`;
        }
      }

      const nextParty = prev.party.map((p, i) => (i === partyIdx ? updated : p));
      const nextInv = prev.inventory
        .map((s) => (s.itemId === itemId ? { ...s, quantity: s.quantity - 1 } : s))
        .filter((s) => s.quantity > 0);
      sfx.heal();
      return { ...prev, party: nextParty, inventory: nextInv };
    });
    if (toastMsg) showToast(toastMsg);
  };

  const handleUseShard = (partyIdx: number, shardItemId: string) => {
    const kin = progress.party[partyIdx];
    if (!kin) return;
    const targetId = SHARD_EVOLUTIONS[kin.speciesId]?.[shardItemId];
    if (!targetId || !SPECIES[targetId]) return;
    setActiveModal('none');
    setEvolutionQueue((prev) => [
      ...prev,
      {
        wildkinUid: kin.uid,
        fromSpeciesId: kin.speciesId,
        toSpeciesId: targetId,
        allowCancel: false,
        shardItemId,
      },
    ]);
  };

  const handleRelearnMove = (partyIdx: number, moveId: string) => {
    const kin = progress.party[partyIdx];
    const mDef = MOVES[moveId];
    if (!kin || !mDef) return;
    if (kin.moves.length < 4) {
      sfx.confirm();
      setProgress((prev) => ({
        ...prev,
        party: prev.party.map((p, i) => (i === partyIdx ? learnMoveOnWildkin(p, moveId) : p)),
      }));
      showToast(`${getDisplayName(kin)} relearned ${mDef.name}!`);
    } else {
      setActiveModal('none');
      setPostEvoMoveQueue((prev) => [...prev, { wildkinUid: kin.uid, moveId }]);
    }
  };

  const handleRenameWildkin = (partyIdx: number, nickname: string) => {
    setProgress((prev) => ({
      ...prev,
      party: prev.party.map((k, i) => (i === partyIdx ? { ...k, nickname: nickname || undefined } : k)),
    }));
  };

  const handleBuyItem = (itemId: string) => {
    const item = ITEMS[itemId];
    if (!item || progress.gold < item.price) return;
    if (!canAddToBag(progress.inventory, itemId, progress.bagTier)) {
      sfx.blip();
      showToast('Your pack is full! Sell ores or upgrade your Bag first.');
      return;
    }
    sfx.confirm();
    setProgress((prev) => {
      const existing = prev.inventory.find((s) => s.itemId === itemId);
      const nextInv = existing
        ? prev.inventory.map((s) => (s.itemId === itemId ? { ...s, quantity: s.quantity + 1 } : s))
        : [...prev.inventory, { itemId, quantity: 1 }];
      return { ...prev, gold: prev.gold - item.price, inventory: nextInv };
    });
  };

  const handleSellItem = (itemId: string, qty: number) => {
    const unit = getItemSellPrice(itemId);
    if (unit <= 0 || qty <= 0) return;
    const owned = progress.inventory.find((s) => s.itemId === itemId)?.quantity ?? 0;
    const sellQty = Math.min(owned, qty);
    if (sellQty <= 0) return;
    const earned = unit * sellQty;
    sfx.confirm();
    setProgress((prev) => ({
      ...prev,
      gold: prev.gold + earned,
      inventory: prev.inventory
        .map((s) => (s.itemId === itemId ? { ...s, quantity: s.quantity - sellQty } : s))
        .filter((s) => s.quantity > 0),
    }));
    showToast(`Sold ${sellQty}× ${ITEMS[itemId]?.name ?? itemId} for +${earned}G!`);
  };

  const handleSellFish = (fishUid: string) => {
    const fish = (progress.caughtFish ?? []).find((f) => f.uid === fishUid);
    if (!fish) return;
    const price = getFishSellPrice(fish);
    const def = FISH_SPECIES[fish.speciesId];
    sfx.confirm();
    setProgress((prev) => ({
      ...prev,
      gold: prev.gold + price,
      caughtFish: (prev.caughtFish ?? []).filter((f) => f.uid !== fishUid),
    }));
    showToast(`Sold ${formatFishWeight(fish.weightLb)} ${def?.name ?? 'Fish'} for +${price}G!`);
  };

  const handleSellAllFish = () => {
    const list = progress.caughtFish ?? [];
    if (list.length === 0) return;
    const totalGold = list.reduce((sum, f) => sum + getFishSellPrice(f), 0);
    sfx.confirm();
    setProgress((prev) => ({
      ...prev,
      gold: prev.gold + totalGold,
      caughtFish: [],
    }));
    showToast(`Sold ${list.length} fresh fish for +${totalGold}G!`);
  };

  const handleUpgradeBag = (nextTier: 2 | 3 | 4) => {
    const tier = BAG_TIERS[nextTier];
    if (!tier || progress.bagTier !== nextTier - 1 || progress.gold < tier.price) return;
    sfx.captureSuccess();
    setProgress((prev) => ({
      ...prev,
      gold: prev.gold - tier.price,
      bagTier: nextTier,
    }));
    showToast(`Upgraded to ${tier.name} (${tier.slots} inventory slots)!`);
  };

  const handleUseTool = (toolId: 'reed_rod' | 'iron_pickaxe' | 'iron_shovel') => {
    setActiveModal('none');
    setTimeout(() => {
      const res = sceneRef.current?.useToolFromBag(toolId);
      if (res && !res.ok && res.message) {
        sfx.blip();
        showToast(res.message);
      }
    }, 60);
  };

  const handleMoveToVault = (partyIdx: number) => {
    if (progress.party.length <= 1) return;
    sfx.blip();
    setProgress((prev) => {
      const nextParty = [...prev.party];
      const [removed] = nextParty.splice(partyIdx, 1);
      return { ...prev, party: nextParty, vault: [...prev.vault, removed] };
    });
  };

  const handleWithdrawFromVault = (vaultIdx: number) => {
    if (progress.party.length >= 6) return;
    sfx.confirm();
    setProgress((prev) => {
      const nextVault = [...prev.vault];
      const [added] = nextVault.splice(vaultIdx, 1);
      return { ...prev, party: [...prev.party, added], vault: nextVault };
    });
  };

  const handleWaystoneTravel = (mapId: MapId, x: number, y: number) => {
    sfx.confirm();
    setActiveModal('none');
    sceneRef.current?.teleportTo(mapId, x, y, 'down');
  };

  const handleWorldMapTravel = (mapId: MapId) => {
    const hub = WAYSTONE_HUBS[mapId];
    if (hub) {
      handleWaystoneTravel(mapId, hub.spawnX, hub.spawnY);
      return;
    }
    // Playtest Quick-Warp fallback for non-Waystone wilderness & side zones!
    const fallbackSpawns: Partial<Record<MapId, { x: number; y: number }>> = {
      route_1: { x: 26, y: 21 },
      sunmeadow_orchard: { x: 13, y: 12 },
      dewdrop_brook: { x: 12, y: 11 },
      glimmer_cavern: { x: 23, y: 18 },
      elder_grove: { x: 20, y: 15 },
      whispering_woods: { x: 27, y: 20 },
    };
    const m = MAPS[mapId];
    const sp = fallbackSpawns[mapId] ?? {
      x: Math.floor((m?.width ?? 24) / 2),
      y: Math.floor((m?.height ?? 20) / 2),
    };
    handleWaystoneTravel(mapId, sp.x, sp.y);
  };

  const handleReturnToTitle = () => {
    saveProgressToSlot(activeSlot, progressRef.current);
    setSaveSlots(loadAllSaveSlots());
    setBattle(null);
    setDialogue(null);
    setActiveCutscene(null);
    setActiveModal('none');
    setActiveClueId(null);
    setActiveTreasureMap(null);
    setActiveTrade(null);
    setChestReward(null);
    setRankUpBanner(null);
    setEvolutionQueue([]);
    setPostEvoMoveQueue([]);
    setStarted(false);
  };

  const handleContinueSlot = (slot: SaveSlotId) => {
    enterPcFullscreen();
    let loaded = loadSaveSlot(slot);
    if (!loaded) return;
    try {
      if (!window.localStorage.getItem('wildbound_reset_kael_clearing_once_v2')) {
        window.localStorage.setItem('wildbound_reset_kael_clearing_once_v2', '1');
        loaded = {
          ...loaded,
          defeatedTrainers: loaded.defeatedTrainers.filter((id) => id !== 'rival_kael_clearing'),
          completedCutscenes: loaded.completedCutscenes.filter((id) => id !== 'chapter2_kael_clearing'),
        };
        saveProgressToSlot(slot, loaded);
      }
    } catch {
      // Ignore storage errors
    }
    progressRef.current = loaded;
    prevRankTierRef.current = getPlayerRank(loaded).tier;
    setRankUpBanner(null);
    setActiveSlot(slot);
    setProgress(loaded);
    setZoneBanner({
      name: MAPS[loaded.mapId].name,
      subtitle: MAPS[loaded.mapId].subtitle,
    });
    setStarted(true);
    // If player exited before finishing the opening prologue cutscene, restart it cleanly from the beginning
    if (!loaded.completedCutscenes.includes('prologue_fracture') && !loaded.starterChosen) {
      playStoryCutscene('prologue_fracture');
    }
  };

  const handleNewGameSlot = (slot: SaveSlotId) => {
    enterPcFullscreen();
    setPendingNewGameSlot(slot);
  };

  const handleConfirmCharacterCreator = (playerName: string, appearance: PlayerAppearance) => {
    enterPcFullscreen();
    const slot = pendingNewGameSlot ?? 1;
    const fresh = createInitialProgress();
    fresh.soundEnabled = progress.soundEnabled;
    fresh.playerName = playerName;
    fresh.appearance = appearance;
    progressRef.current = fresh;
    prevRankTierRef.current = getPlayerRank(fresh).tier;
    setRankUpBanner(null);
    saveProgressToSlot(slot, fresh);
    setSaveSlots(loadAllSaveSlots());
    setActiveSlot(slot);
    setProgress(fresh);
    setPendingNewGameSlot(null);
    setZoneBanner({
      name: MAPS[fresh.mapId].name,
      subtitle: MAPS[fresh.mapId].subtitle,
    });
    setStarted(true);
    playStoryCutscene('prologue_fracture');
  };

  const handleDeleteSlot = (slot: SaveSlotId) => {
    deleteSaveSlot(slot);
    setSaveSlots(loadAllSaveSlots());
  };

  // Current goal hint for top bar
  const currentObjective = !progress.starterChosen
    ? 'Visit the Wayfarer Guildhall to begin your Bonding Rite'
    : progress.sigils.length < 8
      ? `Sigils: ${progress.sigils.length}/8 — Explore all 8 Solara Biomes & challenge Trial Wardens!`
      : !progress.sigils.includes('Celestial Summit Crown')
        ? 'All 8 Sigils earned! Ascend Astral Summit to battle Grand Champion Aurelia!'
        : `Solara Grand Champion! Catch all 6 Mythics & complete the ${SPECIES_LIST.length}-Wildkin Codex (${progress.caughtSpecies.length}/${SPECIES_LIST.length})!`;

  // ---------------------------------------------------------------------------
  // Title Screen
  // ---------------------------------------------------------------------------
  if (!started) {
    if (pendingNewGameSlot !== null) {
      return (
        <CharacterCreatorModal
          slot={pendingNewGameSlot}
          onCancel={() => setPendingNewGameSlot(null)}
          onConfirm={handleConfirmCharacterCreator}
        />
      );
    }
    return (
      <TitleScreen
        slots={saveSlots}
        soundEnabled={progress.soundEnabled}
        onToggleSound={() => setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
        onRequestPcFullscreen={enterPcFullscreen}
        onContinueSlot={handleContinueSlot}
        onNewGameSlot={handleNewGameSlot}
        onDeleteSlot={handleDeleteSlot}
      />
    );
  }

  // ---------------------------------------------------------------------------
  // Active Game Viewport
  // ---------------------------------------------------------------------------
  return (
    <div className="h-[100dvh] w-screen flex flex-col overflow-hidden bg-[#0b1118]">
      {/* Top RPG Bar */}
      <header className="shrink-0 px-3 sm:px-4 py-2 bg-[#101a26] border-b border-slate-700/80 flex items-center justify-between gap-3 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <div className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/40 max-w-[200px] sm:max-w-[260px] min-w-0 shrink">
            <div className="font-pixel text-[10px] text-emerald-300 leading-tight truncate">{zoneBanner.name}</div>
            <div className="text-[10px] text-slate-400 truncate">{zoneBanner.subtitle}</div>
          </div>
          {activeStoryObjective ? (
            <button
              type="button"
              onClick={() => {
                sfx.blip();
                setStoryGuideOn((prev) => {
                  const next = !prev;
                  showToast(
                    next
                      ? `Story Guide ON — Follow the golden arrow (${activeStoryObjective.title})`
                      : 'Story Guide OFF',
                  );
                  return next;
                });
              }}
              title="Click to toggle the golden directional arrow at your feet for the Main Story"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition cursor-pointer min-w-0 max-w-[240px] sm:max-w-[380px] ${
                storyGuideOn
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                  : 'bg-slate-800/80 hover:bg-slate-700/80 border-amber-500/35 text-amber-200/90'
              }`}
            >
              <Compass className={`w-3.5 h-3.5 shrink-0 ${storyGuideOn ? 'text-amber-300 animate-pulse' : 'text-amber-400'}`} />
              <span className="truncate font-medium">
                {activeStoryObjective.objective}
              </span>
              <span
                className={`hidden sm:inline-block shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                  storyGuideOn ? 'bg-amber-400 text-slate-950' : 'bg-slate-700 text-slate-300'
                }`}
              >
                {storyGuideOn ? 'Guide ON' : 'Guide'}
              </span>
            </button>
          ) : (
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-amber-200/90 truncate">
              <Compass className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">{currentObjective}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-amber-500/35 text-xs font-mono-num font-bold text-amber-300">
            <Coins className="w-3.5 h-3.5" /> {progress.gold}G
          </span>
          <button
            type="button"
            disabled={battle !== null}
            onClick={() => { sfx.blip(); setActiveModal('waystone'); }}
            title="Solara World Map & Sigil Case"
            aria-label="Solara World Map & Sigil Case"
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-sky-500/50 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <MapIcon className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden md:inline">Map</span>
            <span className="font-mono-num text-[11px] text-amber-300">{progress.sigils.length}/9</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.blip();
              const order: Array<'auto' | 'day' | 'sunset' | 'night'> = ['auto', 'day', 'sunset', 'night'];
              const next = order[(order.indexOf(timeOfDayMode) + 1) % order.length];
              setTimeOfDayMode(next);
              showToast(
                next === 'auto'
                  ? 'Time Cycle: Auto (55m Day · 10m Moonlit Night)'
                  : next === 'day'
                    ? 'Time Preview: Bright Daylight'
                    : next === 'sunset'
                      ? 'Time Preview: Golden Sunset'
                      : 'Time Preview: Bright Moonlit Night',
              );
            }}
            title="Cycle Time of Day (Auto 70m cycle / Day / Sunset / Moonlit Night)"
            aria-label="Time of Day"
            className={`hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
              timeOfDayMode === 'night'
                ? 'bg-indigo-950/80 border-indigo-400/60 text-indigo-200'
                : timeOfDayMode === 'sunset'
                  ? 'bg-amber-950/80 border-amber-400/60 text-amber-200'
                  : 'bg-slate-800 border-slate-600 text-amber-100'
            }`}
          >
            {timeOfDayMode === 'night'
              ? '🌙 Night'
              : timeOfDayMode === 'sunset'
                ? '🌇 Sunset'
                : timeOfDayMode === 'day'
                  ? '☀ Day'
                  : '☀ Auto'}
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.blip();
              setProgress((prev) => ({ ...prev, expShareEnabled: !prev.expShareEnabled }));
              showToast(`Party EXP Share ${!progress.expShareEnabled ? 'ENABLED' : 'OFF'}`);
            }}
            title={`Party EXP Share: ${progress.expShareEnabled ? 'ON (all party members gain EXP)' : 'OFF (only Wildkins that battle gain EXP)'}`}
            aria-label="Toggle Party EXP Share"
            className={`hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
              progress.expShareEnabled
                ? 'bg-emerald-900/60 border-emerald-400/60 text-emerald-200'
                : 'bg-slate-800 border-slate-600 text-slate-400'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> {progress.expShareEnabled ? 'EXP ON' : 'EXP OFF'}
          </button>
          <button
            type="button"
            disabled={battle !== null}
            onClick={() => { sfx.blip(); setActiveModal('party'); }}
            title="Wildkin Party"
            aria-label="Wildkin Party"
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-600 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">Party</span>
            <span className="font-mono-num text-[11px] text-emerald-300">{progress.party.length}/6</span>
          </button>
          <button
            type="button"
            disabled={battle !== null}
            onClick={() => { sfx.blip(); setActiveModal('bag'); }}
            title="Pack & Treasure Maps"
            aria-label="Pack"
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-600 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Backpack className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Pack</span>
            {progress.treasureMaps.length > 0 && (
              <span className="px-1.5 rounded-full bg-amber-500/25 border border-amber-400/50 font-mono-num text-[10px] text-amber-200">
                {progress.treasureMaps.length}
              </span>
            )}
          </button>
          {progress.inventory.some((s) => s.itemId === 'iron_shovel' && s.quantity > 0) && (
            <button
              type="button"
              disabled={battle !== null || MAPS[progress.mapId]?.isInterior}
              onClick={() => handleUseTool('iron_shovel')}
              title="Dig with Relic-Hunter’s Shovel (G)"
              aria-label="Dig with Shovel"
              className="px-2.5 py-1.5 rounded-lg bg-amber-600/25 hover:bg-amber-500/35 disabled:opacity-40 border border-amber-400/60 text-xs font-bold text-amber-200 flex items-center gap-1 cursor-pointer"
            >
              <Shovel className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden lg:inline">Dig</span>
            </button>
          )}
          <button
            type="button"
            disabled={battle !== null}
            onClick={() => { sfx.blip(); setActiveModal('skills'); }}
            title="Solara Skills Board"
            aria-label="Solara Skills Board"
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-emerald-500/45 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span className="hidden md:inline">Skills</span>
            <span className="font-mono-num text-[11px] text-emerald-300">
              {(progress.hasHarvestingSkill ? progress.harvestingLevel ?? 1 : 0) +
                (progress.inventory.some((s) => s.itemId === 'iron_pickaxe' && s.quantity > 0)
                  ? progress.miningLevel ?? 1
                  : 0) +
                (hasAnyFishingRod(progress.inventory) ? progress.fishingLevel ?? 1 : 0)}
            </span>
          </button>
          <button
            type="button"
            disabled={battle !== null}
            onClick={() => { sfx.blip(); setActiveModal('quests'); }}
            title="Wildbound Chronicle & Quests"
            aria-label="Wildbound Chronicle & Quests"
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-amber-500/45 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <ScrollText className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden md:inline">Quests</span>
            <span className="font-mono-num text-[11px] text-amber-300">
              {progress.activeQuests.filter((id) => !progress.completedQuests.includes(id)).length}
            </span>
          </button>
          <button
            type="button"
            disabled={battle !== null}
            onClick={() => { sfx.blip(); setActiveModal('codex'); }}
            title="Solara Field Codex"
            aria-label="Solara Field Codex"
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-600 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden md:inline">Codex</span>
            <span className="font-mono-num text-[11px] text-sky-300">{progress.caughtSpecies.length}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.blip();
              toggleFullscreen();
            }}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            className="hidden sm:inline-flex p-1.5 rounded-lg border bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-300 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4 text-amber-300" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.blip();
              setShowTouchPad((v) => !v);
            }}
            title={showTouchPad ? 'Hide On-Screen Phone Controls' : 'Show On-Screen Phone Controls'}
            aria-label="Toggle Touch Controls"
            className={`p-1.5 rounded-lg border cursor-pointer ${
              showTouchPad
                ? 'bg-sky-600/80 border-sky-300 text-white'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-300'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.blip();
              setActiveModal((curr) => (curr === 'menu' ? 'none' : 'menu'));
            }}
            title="Game Menu (Esc)"
            aria-label="Open Game Menu"
            className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/60 text-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Menu className="w-4 h-4" />
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>
      </header>

      {/* Main Viewport Container */}
      <main className="relative flex-1 overflow-hidden">
        {/* Phaser 3 Overworld Canvas */}
        <div ref={phaserHostRef} className="w-full h-full" />

        {/* Ultra-Compact Draggable Corner Party Strip (fits all 6 cleanly!) */}
        {!battle && !activeCutscene && progress.party.length > 0 && (
          <div className={`absolute ${showTouchPad ? 'top-2.5 left-2.5' : 'bottom-2.5 left-2.5'} z-10 flex items-center gap-1 pointer-events-auto`}>
            {progress.party.map((kin, idx) => {
              const sp = SPECIES[kin.speciesId];
              const pct = (kin.currentHp / kin.maxHp) * 100;
              return (
                <button
                  key={kin.uid}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    setDragHudIdx(idx);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverHudIdx !== idx) setDragOverHudIdx(idx);
                  }}
                  onDragLeave={() => {
                    if (dragOverHudIdx === idx) setDragOverHudIdx(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragHudIdx !== null && dragHudIdx !== idx) {
                      handleReorderParty(dragHudIdx, idx);
                    }
                    setDragHudIdx(null);
                    setDragOverHudIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragHudIdx(null);
                    setDragOverHudIdx(null);
                  }}
                  onClick={() => setActiveModal('party')}
                  title={`${getDisplayName(kin)} Lv.${kin.level} (${kin.currentHp}/${kin.maxHp} HP) · Drag to reorder`}
                  className={`rpg-panel rounded-md px-1 py-0.5 w-[42px] flex flex-col items-center hover:border-amber-400 transition cursor-grab active:cursor-grabbing ${
                    dragOverHudIdx === idx && dragHudIdx !== idx
                      ? 'border-amber-300 ring-2 ring-amber-300/70 scale-105'
                      : idx === 0
                        ? 'border-amber-400/85'
                        : ''
                  } ${dragHudIdx === idx ? 'opacity-50' : ''}`}
                >
                  <div className="relative flex items-center justify-center">
                    <img
                      src={`/sprites/${sp.spriteKey}.png`}
                      alt={sp.name}
                      className={`w-6 h-6 object-contain ${kin.currentHp <= 0 ? 'grayscale opacity-45' : ''}`}
                    />
                    <span className="absolute -top-0.5 -right-2 text-[8px] font-mono-num text-amber-200 font-extrabold drop-shadow">
                      {kin.level}
                    </span>
                  </div>
                  <div className="w-full mt-0.5 h-1 rounded-full bg-slate-950 overflow-hidden">
                    <div
                      className={`h-full ${pct > 50 ? 'bg-emerald-400' : pct > 22 ? 'bg-amber-400' : 'bg-rose-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}



        {/* Animated RPG Item Obtained Pop-Up Banner */}
        {itemRewardPopup && (
          <button
            type="button"
            onClick={() => setItemRewardPopup(null)}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[115] w-[92%] max-w-md rounded-2xl border-2 border-amber-400/80 bg-gradient-to-r from-slate-950/95 via-amber-950/90 to-slate-950/95 px-4 py-3 shadow-[0_16px_48px_rgba(245,158,11,0.38)] flex items-center gap-3.5 text-left animate-bounce cursor-pointer"
            style={{ animationIterationCount: 1, animationDuration: '0.45s' }}
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 border-2 border-amber-200/80 shadow-lg flex items-center justify-center shrink-0">
              <Backpack className="w-6 h-6 text-slate-950" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-amber-300">
                ✦ Item Obtained! ✦
              </div>
              <div className="font-display font-extrabold text-base text-white leading-tight truncate">
                {itemRewardPopup.quantity && itemRewardPopup.quantity > 1
                  ? `${itemRewardPopup.quantity}× `
                  : ''}
                {itemRewardPopup.name}
              </div>
              <div className="text-[11px] text-amber-100/85 leading-snug line-clamp-2">
                {itemRewardPopup.subtitle}
              </div>
            </div>
          </button>
        )}

        {/* Upper-Right Interactive Mini-Map (Click to expand full-screen Solara Map) */}
        {!battle && !activeCutscene && (
          <MiniMapWidget
            currentMap={progress.mapId}
            tileX={progress.tileX}
            tileY={progress.tileY}
            visitedMaps={progress.visitedMaps}
            unlockedWaystones={progress.unlockedWaystones ?? []}
            onExpand={() => setActiveModal('worldmap')}
          />
        )}

        {/* Mobile / Phone Virtual Touch D-Pad & Action Buttons */}
        <MobileControls
          visible={!battle && !dialogue && !activeCutscene && activeModal === 'none' && showTouchPad}
          sprinting={touchSprint}
          onDirectionChange={(dir) => sceneRef.current?.setVirtualDirection(dir)}
          onInteract={() => sceneRef.current?.triggerInteract()}
          onToggleSprint={() => {
            setTouchSprint((prev) => {
              const next = !prev;
              sceneRef.current?.setVirtualSprint(next);
              return next;
            });
          }}
        />

        {/* Cinematic Story Cutscene Mode */}
        {activeCutscene && (
          <StoryCutsceneOverlay
            cutscene={activeCutscene.scene}
            appearance={progress.appearance}
            onComplete={() => {
              const done = activeCutscene.onDone;
              setActiveCutscene(null);
              done?.();
            }}
          />
        )}

        {/* RPG Dialogue Box */}
        {dialogue && !battle && evolutionQueue.length === 0 && (
          <div
            onClick={advanceDialogue}
            className="absolute inset-x-4 bottom-5 max-w-2xl mx-auto z-20 rpg-dialogue-box rounded-xl p-4 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-pixel text-[11px] text-amber-800">{dialogue.speaker}</span>
              <span className="text-[10px] font-bold text-slate-500">
                {dialogue.index + 1} / {dialogue.lines.length}
              </span>
            </div>
            <p className="text-sm sm:text-base font-semibold leading-relaxed text-slate-900">
              {dialogue.lines[dialogue.index]}
            </p>
            <div className="text-right text-[11px] font-bold text-amber-800 mt-2 animate-pulse">
              Press SPACE or Click to continue ▼
            </div>
          </div>
        )}

        {/* Ornate Medieval Parchment Scroll Notification Banner */}
        {toast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 max-w-[90%] pointer-events-none flex items-center drop-shadow-[0_10px_22px_rgba(15,10,4,0.65)]">
            {/* Left wooden-and-brass scroll roller */}
            <div className="w-3.5 self-stretch -mr-1.5 z-10 rounded-full bg-gradient-to-r from-[#5c3a1e] via-[#9a6a3a] to-[#4a2d15] border border-[#d6b06b]/70 shadow-md flex flex-col justify-between py-1">
              <span className="w-full h-1 bg-[#e8c67c]/75 rounded-full" />
              <span className="w-full h-1 bg-[#e8c67c]/75 rounded-full" />
            </div>
            {/* Unrolled warm parchment body */}
            <div className="relative px-6 py-3 rounded-lg bg-gradient-to-b from-[#fbf2da] via-[#f2e1b6] to-[#e5ca8c] border-y-2 border-[#a87c3e] shadow-inner">
              <div className="pointer-events-none absolute inset-x-3 inset-y-1 border-y border-[#b88946]/45" />
              <div className="relative flex items-center gap-2.5 text-[#2d1b0c] font-bold text-xs sm:text-sm tracking-wide leading-snug text-center">
                <span className="text-[#9e6b24] text-sm shrink-0">✦</span>
                <span>{toast}</span>
                <span className="text-[#9e6b24] text-sm shrink-0">✦</span>
              </div>
            </div>
            {/* Right wooden-and-brass scroll roller */}
            <div className="w-3.5 self-stretch -ml-1.5 z-10 rounded-full bg-gradient-to-r from-[#4a2d15] via-[#9a6a3a] to-[#5c3a1e] border border-[#d6b06b]/70 shadow-md flex flex-col justify-between py-1">
              <span className="w-full h-1 bg-[#e8c67c]/75 rounded-full" />
              <span className="w-full h-1 bg-[#e8c67c]/75 rounded-full" />
            </div>
          </div>
        )}

        {/* Subtle Periodic Auto-Save Indicator */}
        {autoSaveBadge && (
          <div className="absolute bottom-3 right-3 z-40 px-3 py-1.5 rounded-full bg-slate-950/85 border border-emerald-400/50 text-emerald-300 text-[11px] font-semibold flex items-center gap-1.5 shadow-lg backdrop-blur-md pointer-events-none">
            <Save className="w-3.5 h-3.5 animate-pulse" /> Auto-saved
          </div>
        )}

        {/* Turn-Based Battle View */}
        {battle && (
          <BattleView
            config={battle}
            playerName={progress.playerName}
            party={progress.party}
            inventory={progress.inventory}
            caughtSpecies={progress.caughtSpecies}
            expShareEnabled={progress.expShareEnabled}
            lastCoreId={progress.lastCoreId}
            onFinish={handleBattleFinish}
          />
        )}
      </main>

      {/* Modals */}
      <GameMenuModal
        open={activeModal === 'menu'}
        onClose={() => setActiveModal('none')}
        activeSlot={activeSlot}
        progress={progress}
        lastSavedAt={lastSavedAt}
        showTouchPad={showTouchPad}
        inBattle={battle !== null}
        onSaveNow={() => {
          saveProgressToSlot(activeSlot, progress);
          setLastSavedAt(
            new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          );
          sfx.confirm();
          showToast(`Saved to Slot ${activeSlot}!`);
        }}
        onOpenSection={(section) => setActiveModal(section)}
        onToggleSound={() => setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
        onChangeOverworldMusicVolume={(vol) =>
          setProgress((prev) => ({
            ...prev,
            overworldMusicVolume: vol,
            overworldMusicMuted: vol <= 0.001,
          }))
        }
        onToggleOverworldMusicMute={() =>
          setProgress((prev) => ({
            ...prev,
            overworldMusicMuted: !prev.overworldMusicMuted,
            overworldMusicVolume:
              prev.overworldMusicMuted && prev.overworldMusicVolume <= 0.01
                ? 0.45
                : prev.overworldMusicVolume,
          }))
        }
        onChangeBattleMusicVolume={(vol) =>
          setProgress((prev) => ({
            ...prev,
            battleMusicVolume: vol,
            battleMusicMuted: vol <= 0.001,
          }))
        }
        onToggleBattleMusicMute={() =>
          setProgress((prev) => ({
            ...prev,
            battleMusicMuted: !prev.battleMusicMuted,
            battleMusicVolume:
              prev.battleMusicMuted && prev.battleMusicVolume <= 0.01
                ? 0.5
                : prev.battleMusicVolume,
          }))
        }
        onChangeVoiceVolume={(vol) =>
          setProgress((prev) => ({
            ...prev,
            voiceVolume: vol,
            voiceMuted: vol <= 0.001,
          }))
        }
        onToggleVoiceMute={() =>
          setProgress((prev) => ({
            ...prev,
            voiceMuted: !prev.voiceMuted,
            voiceVolume:
              prev.voiceMuted && prev.voiceVolume <= 0.01
                ? 0.35
                : prev.voiceVolume,
          }))
        }
        onToggleExpShare={() => {
          sfx.blip();
          setProgress((prev) => ({ ...prev, expShareEnabled: !prev.expShareEnabled }));
        }}
        onToggleTouchPad={() => {
          sfx.blip();
          setShowTouchPad((v) => !v);
        }}
        onExitToTitle={handleReturnToTitle}
      />
      <StarterModal
        open={activeModal === 'starter'}
        onClose={() => setActiveModal('none')}
        onSelect={handleChooseStarter}
      />
      <PartyModal
        open={activeModal === 'party' || activeModal === 'vault'}
        onClose={() => setActiveModal('none')}
        party={progress.party}
        vault={progress.vault}
        inventory={progress.inventory}
        showVault={activeModal === 'vault'}
        onMakeLead={handleMakeLead}
        onReorderParty={handleReorderParty}
        onReorderMove={handleReorderMove}
        onUseMedicine={handleUseMedicine}
        onUseShard={handleUseShard}
        onEquipFruit={handleEquipFruit}
        onUnequipFruit={handleUnequipFruit}
        onRelearnMove={handleRelearnMove}
        onRenameWildkin={handleRenameWildkin}
        onMoveToVault={handleMoveToVault}
        onWithdrawFromVault={handleWithdrawFromVault}
      />
      <CodexModal
        open={activeModal === 'codex'}
        onClose={() => setActiveModal('none')}
        seenSpecies={progress.seenSpecies}
        caughtSpecies={progress.caughtSpecies}
      />
      <ShopBagModal
        open={activeModal === 'bag' || activeModal === 'shop' || activeModal === 'bait_shop' || activeModal === 'orchard_shop' || activeModal === 'mushroom_shop'}
        onClose={() => setActiveModal('none')}
        mode={
          activeModal === 'mushroom_shop'
            ? 'mushroom_shop'
            : activeModal === 'orchard_shop'
              ? 'orchard_shop'
              : activeModal === 'bait_shop'
                ? 'bait_shop'
                : activeModal === 'shop'
                  ? 'shop'
                  : 'bag'
        }
        gold={progress.gold}
        inventory={progress.inventory}
        bagTier={progress.bagTier}
        miningLevel={progress.miningLevel}
        miningXp={progress.miningXp}
        fishingLevel={progress.fishingLevel}
        fishingXp={progress.fishingXp}
        diggingLevel={progress.diggingLevel}
        diggingXp={progress.diggingXp}
        harvestingLevel={progress.harvestingLevel ?? 1}
        harvestingXp={progress.harvestingXp ?? 0}
        treasureMaps={progress.treasureMaps}
        caughtFish={progress.caughtFish ?? []}
        party={progress.party}
        onBuy={handleBuyItem}
        onSell={handleSellItem}
        onSellFish={handleSellFish}
        onSellAllFish={handleSellAllFish}
        onUpgradeBag={handleUpgradeBag}
        onUseTool={handleUseTool}
        onOpenTreasureMap={(tm) => {
          setActiveModal('none');
          setActiveTreasureMap(tm);
        }}
        onUseMedicine={handleUseMedicine}
        onUseShard={handleUseShard}
        onEquipFruit={handleEquipFruit}
      />
      <FishingMinigameModal
        open={activeFishingMapId !== null}
        mapId={activeFishingMapId ?? progress.mapId}
        zoneName={MAPS[activeFishingMapId ?? progress.mapId]?.name ?? 'Solara Waters'}
        fishingLevel={progress.fishingLevel}
        inventory={progress.inventory}
        activeBaitId={(progress.activeBaitId as FishingBaitStats['id']) ?? 'none'}
        onChangeBait={(baitId) => setProgress((prev) => ({ ...prev, activeBaitId: baitId }))}
        onCatch={(usedBaitId) => {
          const targetMap = activeFishingMapId ?? progress.mapId;
          setActiveFishingMapId(null);
          handleFishingBite(targetMap, usedBaitId);
        }}
        onCancel={() => {
          sfx.blip();
          setActiveFishingMapId(null);
        }}
      />
      <WaystoneModal
        open={activeModal === 'waystone'}
        onClose={() => setActiveModal('none')}
        currentMap={progress.mapId}
        starterChosen={progress.starterChosen}
        sigils={progress.sigils}
        caughtCount={progress.caughtSpecies.length}
        onTravel={handleWaystoneTravel}
      />
      <WorldMapModal
        open={activeModal === 'worldmap'}
        onClose={() => setActiveModal('none')}
        currentMap={progress.mapId}
        tileX={progress.tileX}
        tileY={progress.tileY}
        visitedMaps={progress.visitedMaps}
        unlockedWaystones={progress.unlockedWaystones ?? []}
        starterChosen={progress.starterChosen}
        onTravel={handleWorldMapTravel}
      />
      <SkillsPanelModal
        open={activeModal === 'skills'}
        onClose={() => setActiveModal('none')}
        progress={progress}
      />
      <SkillUnlockAchievementModal
        skillId={unlockedSkillBanner}
        progress={progress}
        onClose={() => setUnlockedSkillBanner(null)}
      />

      <SkillLevelUpModal
        event={skillLevelUpEvent}
        onClose={() => setSkillLevelUpEvent(null)}
      />
      <QuestLogModal
        open={activeModal === 'quests'}
        onClose={() => setActiveModal('none')}
        progress={progress}
        onOpenClue={(clueId) => {
          setActiveModal('none');
          setActiveClueId(clueId);
        }}
      />
      <ClueParchmentModal
        clueId={activeClueId}
        onClose={() => setActiveClueId(null)}
      />
      <TreasureMapModal
        mapItem={activeTreasureMap}
        hasShovel={progress.inventory.some((s) => s.itemId === 'iron_shovel' && s.quantity > 0)}
        currentMapId={progress.mapId}
        onClose={() => setActiveTreasureMap(null)}
        onDigNow={() => handleUseTool('iron_shovel')}
      />
      <TreasureChestModal
        reward={chestReward}
        onClose={() => setChestReward(null)}
      />
      <RankUpBanner
        rank={rankUpBanner}
        playerName={progress.playerName || 'Initiate'}
        onDismiss={() => setRankUpBanner(null)}
      />

      {/* Cinematic Evolution Sequence */}
      {(() => {
        const currentEvo = evolutionQueue[0];
        if (!currentEvo) return null;
        const kin = progress.party.find((p) => p.uid === currentEvo.wildkinUid);
        if (!kin) return null;
        const preview = applyEvolution(kin, currentEvo.toSpeciesId);
        if (!preview) return null;
        return (
          <EvolutionOverlay
            key={`${currentEvo.wildkinUid}-${currentEvo.toSpeciesId}`}
            displayName={getDisplayName(kin)}
            fromSpeciesId={currentEvo.fromSpeciesId}
            toSpeciesId={currentEvo.toSpeciesId}
            oldStats={preview.oldStats}
            newStats={preview.newStats}
            learnedMoveNames={preview.learnedMoveNames}
            allowCancel={currentEvo.allowCancel}
            onComplete={(accepted) => {
              setEvolutionQueue((prev) => prev.slice(1));
              if (!accepted) {
                showToast(`${getDisplayName(kin)} remained a ${SPECIES[currentEvo.fromSpeciesId]?.name}.`);
                return;
              }
              setProgress((prev) => {
                const nextParty = prev.party.map((p) =>
                  p.uid === currentEvo.wildkinUid ? preview.updated : p,
                );
                const nextInv = currentEvo.shardItemId
                  ? prev.inventory
                      .map((s) =>
                        s.itemId === currentEvo.shardItemId ? { ...s, quantity: s.quantity - 1 } : s,
                      )
                      .filter((s) => s.quantity > 0)
                  : prev.inventory;
                return {
                  ...prev,
                  party: nextParty,
                  inventory: nextInv,
                  seenSpecies: Array.from(new Set([...prev.seenSpecies, preview.toSpeciesId])),
                  caughtSpecies: Array.from(new Set([...prev.caughtSpecies, preview.toSpeciesId])),
                };
              });
              showToast(`★ ${preview.evolvedFrom} evolved into ${preview.evolvedTo}!`);
              if (preview.pendingMoveIds.length > 0) {
                setPostEvoMoveQueue((prev) => [
                  ...prev,
                  ...preview.pendingMoveIds.map((moveId) => ({
                    wildkinUid: currentEvo.wildkinUid,
                    moveId,
                  })),
                ]);
              }
            }}
          />
        );
      })()}

      {/* Wildkin Trade Confirmation Modal */}
      {activeTrade && (() => {
        const { npcName, offer } = activeTrade;
        const wantSp = SPECIES[offer.wantSpeciesId];
        const giveSp = SPECIES[offer.giveSpeciesId];
        if (!wantSp || !giveSp) return null;

        // Find a tradable matching Wildkin in Vault first, or Party (only if party.length > 1)
        const vaultMatch = progress.vault.find((k) => k.speciesId === offer.wantSpeciesId);
        const partyMatch =
          !vaultMatch && progress.party.length > 1
            ? progress.party.find((k) => k.speciesId === offer.wantSpeciesId)
            : undefined;
        const matchSource: 'vault' | 'party' | null = vaultMatch ? 'vault' : partyMatch ? 'party' : null;
        const matchKin = vaultMatch ?? partyMatch ?? null;

        const handleConfirmTrade = () => {
          if (!matchKin || !matchSource) return;
          const tradeKey = `trade_${offer.id}`;
          const newKin = createWildkin(offer.giveSpeciesId, offer.giveLevel, `Traded with ${npcName}`, false);
          if (offer.giveNickname) newKin.nickname = offer.giveNickname;
          sfx.captureSuccess();
          setProgress((prev) => {
            if (prev.collectedPickups.includes(tradeKey)) return prev;
            const nextParty =
              matchSource === 'party'
                ? prev.party.map((k) => (k.uid === matchKin.uid ? newKin : k))
                : prev.party.length < 6
                  ? [...prev.party, newKin]
                  : prev.party;
            const nextVault =
              matchSource === 'vault'
                ? prev.party.length < 6
                  ? prev.vault.filter((k) => k.uid !== matchKin.uid)
                  : prev.vault.map((k) => (k.uid === matchKin.uid ? newKin : k))
                : prev.vault;
            return {
              ...prev,
              party: nextParty,
              vault: nextVault,
              collectedPickups: [...prev.collectedPickups, tradeKey],
              seenSpecies: Array.from(new Set([...prev.seenSpecies, offer.giveSpeciesId])),
              caughtSpecies: Array.from(new Set([...prev.caughtSpecies, offer.giveSpeciesId])),
            };
          });
          setActiveTrade(null);
          showToast(
            `⇄ Traded ${getDisplayName(matchKin)} for ${offer.giveNickname ?? giveSp.name} (Lv. ${offer.giveLevel})!`,
          );
          setDialogue({
            speaker: npcName,
            lines: offer.completedLines,
            index: 0,
          });
        };

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-cyan-400/40 bg-slate-900/95 p-5 text-slate-100 shadow-2xl">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                    Wildkin Trade Offer
                  </div>
                  <h3 className="text-lg font-extrabold text-white">{npcName}</h3>
                </div>
                <button
                  onClick={() => setActiveTrade(null)}
                  className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-300 hover:bg-slate-700"
                >
                  ✕
                </button>
              </div>

              <div className="my-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl border border-slate-700/70 bg-slate-950/70 p-4">
                <div className="flex flex-col items-center text-center">
                  <span className="mb-1 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                    YOU GIVE
                  </span>
                  <img
                    src={`/sprites/${wantSp.spriteKey}.png`}
                    alt={wantSp.name}
                    className="h-20 w-20 object-contain drop-shadow"
                  />
                  <div className="mt-1 text-sm font-bold text-white">{wantSp.name}</div>
                  <div className="text-[11px] text-slate-400">{wantSp.elements.join(' / ')}</div>
                  <div className={`mt-1 text-[10px] font-semibold ${matchKin ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {matchKin
                      ? `Found Lv.${matchKin.level} in ${matchSource === 'party' ? 'Party' : 'Vault'}`
                      : 'Need spare in Party/Vault'}
                  </div>
                </div>

                <div className="text-2xl font-black text-cyan-300">⇄</div>

                <div className="flex flex-col items-center text-center">
                  <span className="mb-1 rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                    YOU RECEIVE
                  </span>
                  <img
                    src={`/sprites/${giveSp.spriteKey}.png`}
                    alt={giveSp.name}
                    className="h-20 w-20 object-contain drop-shadow"
                  />
                  <div className="mt-1 text-sm font-bold text-amber-300">
                    {offer.giveNickname ? `${offer.giveNickname} (${giveSp.name})` : giveSp.name}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Lv. {offer.giveLevel} · {giveSp.elements.join(' / ')}
                  </div>
                </div>
              </div>

              {!matchKin && (
                <p className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                  {offer.missingLines[0]}
                </p>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTrade(null)}
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-700"
                >
                  Maybe Later
                </button>
                <button
                  disabled={!matchKin}
                  onClick={handleConfirmTrade}
                  className="flex-1 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ⇄ Confirm Trade
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Post-Evolution / Relearner 4-Move Replace Modal */}
      {evolutionQueue.length === 0 && postEvoMoveQueue[0] && (() => {
        const offer = postEvoMoveQueue[0];
        const kin = progress.party.find((p) => p.uid === offer.wildkinUid);
        const mDef = MOVES[offer.moveId];
        if (!kin || !mDef) return null;
        return (
          <MoveLearnModal
            wildkin={kin}
            newMoveId={offer.moveId}
            onReplace={(slotIdx) => {
              const oldName = MOVES[kin.moves[slotIdx]?.moveId]?.name ?? 'an old move';
              sfx.confirm();
              setProgress((prev) => ({
                ...prev,
                party: prev.party.map((p) =>
                  p.uid === offer.wildkinUid ? learnMoveOnWildkin(p, offer.moveId, slotIdx) : p,
                ),
              }));
              setPostEvoMoveQueue((prev) => prev.slice(1));
              showToast(`${getDisplayName(kin)} replaced ${oldName} with ${mDef.name}!`);
            }}
            onSkip={() => {
              setPostEvoMoveQueue((prev) => prev.slice(1));
              showToast(`${getDisplayName(kin)} did not learn ${mDef.name}.`);
            }}
          />
        );
      })()}
    </div>
  );
}
export default App;
