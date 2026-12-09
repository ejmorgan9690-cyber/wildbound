import React, { useCallback, useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import {
  Award,
  Backpack,
  BookOpen,
  Coins,
  Compass,
  Gamepad2,
  Map as MapIcon,
  RotateCcw,
  Save,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { initNativeMobileUi, registerAndroidBackHandler } from './mobile/nativeBridge';
import { OverworldScene } from './game/OverworldScene';
import { gameBus } from './game/events';
import { MAPS, type MapNpc } from './game/maps';
import { sfx } from './game/sound';
import { BattleView, type BattleConfig, type PendingEvolutionItem } from './components/BattleView';
import { EvolutionOverlay } from './components/EvolutionOverlay';
import { MobileControls } from './components/MobileControls';
import { MoveLearnModal } from './components/MoveLearnModal';
import { StoryCutsceneOverlay } from './components/StoryCutsceneOverlay';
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
  getDisplayName,
  healWildkin,
  learnMoveOnWildkin,
  loadProgress,
  saveProgress,
} from './shared/engine';
import { ITEMS } from './shared/items';
import { MOVES } from './shared/moves';
import { SHARD_EVOLUTIONS, SPECIES, SPECIES_LIST, STARTER_IDS } from './shared/species';
import { STORY_CUTSCENES, type StoryCutscene } from './shared/story';
import type { MapId, PlayerProgress } from './shared/types';

type ActiveModal = 'none' | 'starter' | 'party' | 'vault' | 'codex' | 'bag' | 'shop' | 'waystone';

interface DialogueState {
  speaker: string;
  lines: string[];
  index: number;
  onComplete?: () => void;
}

export function App() {
  const [hasSavedGame] = useState<boolean>(() => loadProgress() !== null);
  const [started, setStarted] = useState<boolean>(false);
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress() ?? createInitialProgress());
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const [zoneBanner, setZoneBanner] = useState<{ name: string; subtitle: string }>({
    name: MAPS[progress.mapId].name,
    subtitle: MAPS[progress.mapId].subtitle,
  });
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [dialogue, setDialogue] = useState<DialogueState | null>(null);
  const [battle, setBattle] = useState<BattleConfig | null>(null);
  const [activeCutscene, setActiveCutscene] = useState<{ scene: StoryCutscene; onDone?: () => void } | null>(null);
  const [evolutionQueue, setEvolutionQueue] = useState<
    Array<PendingEvolutionItem & { allowCancel: boolean; shardItemId?: string }>
  >([]);
  const [postEvoMoveQueue, setPostEvoMoveQueue] = useState<
    Array<{ wildkinUid: string; moveId: string }>
  >([]);
  const [showTouchPad, setShowTouchPad] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 1024 || window.matchMedia('(pointer: coarse)').matches;
  });
  const [touchSprint, setTouchSprint] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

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

  // Sync audio enabled flag
  useEffect(() => {
    sfx.enabled = progress.soundEnabled;
  }, [progress.soundEnabled]);

  // Native Android Play Store shell polish (status bar + hardware back button)
  useEffect(() => {
    void initNativeMobileUi();
    return registerAndroidBackHandler(() => {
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
  }, [activeModal, dialogue]);

  // Auto-save whenever key progress changes (after game starts)
  useEffect(() => {
    if (!started) return;
    saveProgress(progress);
  }, [progress, started]);

  // Sync React state -> Phaser OverworldScene
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const lead = progress.party[0];
    scene.syncExternalState({
      starterChosen: progress.starterChosen,
      leadSpeciesId: lead?.speciesId,
      leadIsRadiant: lead?.isRadiant,
      collectedPickups: progress.collectedPickups,
      defeatedTrainers: progress.defeatedTrainers,
      defeatedMythics: progress.defeatedMythics,
      paused:
        activeModal !== 'none' ||
        dialogue !== null ||
        battle !== null ||
        activeCutscene !== null ||
        evolutionQueue.length > 0 ||
        postEvoMoveQueue.length > 0,
    });
  }, [progress, activeModal, dialogue, battle, activeCutscene, evolutionQueue.length, postEvoMoveQueue.length]);

  // Mount Phaser 3 Overworld when started
  useEffect(() => {
    if (!started || !phaserHostRef.current) return;

    const p = progressRef.current;
    const lead = p.party[0];
    const scene = new OverworldScene({
      mapId: p.mapId,
      tileX: p.tileX,
      tileY: p.tileY,
      facing: p.facing,
      starterChosen: p.starterChosen,
      leadSpeciesId: lead?.speciesId,
      leadIsRadiant: lead?.isRadiant,
      collectedPickups: p.collectedPickups,
      defeatedTrainers: p.defeatedTrainers,
      defeatedMythics: p.defeatedMythics,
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
      gameBus.on('blocked:no_starter', () => {
        sfx.blip();
        setDialogue({
          speaker: 'Scout Lena',
          lines: [
            'Hold on! Wildkins roam the tall grass on Route 1!',
            'Step inside the blue-roofed Wayfarer Lab first and talk to Professor Aldric to get your starter partner.',
          ],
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
            lines: ['The remaining hexagonal Aether Prisms shimmer softly on Professor Aldric’s resonance table.'],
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
      gameBus.on('interact:waystone', () => {
        sfx.confirm();
        if (!progressRef.current.starterChosen) {
          setDialogue({
            speaker: 'Ancient Waystone',
            lines: ['The Waystone hums faintly. Register your first Wildkin at Wayfarer Lab to attune to it!'],
            index: 0,
          });
          return;
        }
        setActiveModal('waystone');
      }),
      gameBus.on('interact:pickup', ({ pickup }) => {
        sfx.pickup();
        const item = ITEMS[pickup.itemId];
        setProgress((prev) => {
          const existing = prev.inventory.find((s) => s.itemId === pickup.itemId);
          const nextInv = existing
            ? prev.inventory.map((s) =>
                s.itemId === pickup.itemId ? { ...s, quantity: s.quantity + pickup.quantity } : s,
              )
            : [...prev.inventory, { itemId: pickup.itemId, quantity: pickup.quantity }];
          return {
            ...prev,
            collectedPickups: [...prev.collectedPickups, pickup.id],
            inventory: nextInv,
          };
        });
        setDialogue({
          speaker: 'Found Item!',
          lines: [`You opened the Prism Capsule and found ${pickup.quantity}× ${item?.name ?? pickup.itemId}!`],
          index: 0,
        });
      }),
      gameBus.on('interact:npc', ({ npc }) => {
        handleNpcInteract(npc);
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

  const handleNpcInteract = (npc: MapNpc) => {
    sfx.blip();
    const p = progressRef.current;

    if (npc.role === 'professor') {
      if (!p.starterChosen) {
        if (!p.completedCutscenes.includes('chapter1_lab_bonding')) {
          playStoryCutscene('chapter1_lab_bonding', () => setActiveModal('starter'));
        } else {
          setActiveModal('starter');
        }
      } else {
        setDialogue({
          speaker: npc.name,
          lines: [
            `Your ${SPECIES[p.starterSpeciesId ?? 'blazeling'].name} looks full of spirit!`,
            `You’ve bound ${p.caughtSpecies.length}/${SPECIES_LIST.length} species in your Field Codex so far. Follow the Syndicate’s trail across Solara’s eight biomes!`,
          ],
          index: 0,
        });
      }
      return;
    }

    if (npc.role === 'healer') {
      if (p.party.length > 0) {
        sfx.heal();
        setProgress((prev) => ({ ...prev, party: prev.party.map(healWildkin) }));
      }
      setDialogue({
        speaker: npc.name,
        lines:
          p.party.length > 0
            ? [...npc.dialogue, 'All done! Your Wildkins are back at full strength!']
            : npc.dialogue,
        index: 0,
      });
      return;
    }

    if (npc.role === 'merchant') {
      setDialogue({
        speaker: npc.name,
        lines: npc.dialogue,
        index: 0,
        onComplete: () => setActiveModal('shop'),
      });
      return;
    }

    if (npc.trainerTeam) {
      if (!p.starterChosen) {
        setDialogue({
          speaker: npc.name,
          lines: ['Hey! Pick your starter Wildkin from Professor Aldric first, then come challenge me!'],
          index: 0,
        });
        return;
      }
      if (p.defeatedTrainers.includes(npc.id)) {
        setDialogue({
          speaker: npc.name,
          lines: npc.afterDefeatDialogue ?? ['Great battle earlier! Keep training hard!'],
          index: 0,
        });
        return;
      }
      const startTrainerBattle = () => {
        let teamSpec = npc.trainerTeam!;
        if (npc.id === 'rival_kael') {
          const playerStarter = p.starterSpeciesId ?? p.party[0]?.speciesId;
          const others = STARTER_IDS.filter((id) => id !== playerStarter);
          const kaelPick =
            p.kaelStarterId && p.kaelStarterId !== playerStarter
              ? p.kaelStarterId
              : others[Math.floor(Math.random() * others.length)] ?? 'finspark';
          if (kaelPick !== p.kaelStarterId) {
            setProgress((prev) => ({ ...prev, kaelStarterId: kaelPick }));
          }
          teamSpec = [{ speciesId: kaelPick, level: 5 }];
        }
        const team = teamSpec.map((t) =>
          createWildkin(t.speciesId, t.level, npc.name, false),
        );
        setBattle({
          mode: 'trainer',
          battleBg: MAPS[p.mapId].battleBg,
          zoneName: MAPS[p.mapId].name,
          trainerId: npc.id,
          trainerName: npc.name,
          rewardGold: npc.rewardGold ?? 250,
          sigilReward: npc.sigilReward,
          enemyTeam: team,
        });
      };

      if (npc.id === 'warden_vance' && !p.completedCutscenes.includes('chapter2_vance_clearing')) {
        playStoryCutscene('chapter2_vance_clearing', startTrainerBattle);
        return;
      }
      if (npc.id === 'warden_lyra' && !p.completedCutscenes.includes('chapter3_lyra_sanctum')) {
        playStoryCutscene('chapter3_lyra_sanctum', startTrainerBattle);
        return;
      }

      setDialogue({
        speaker: npc.name,
        lines: npc.dialogue,
        index: 0,
        onComplete: startTrainerBattle,
      });
      return;
    }

    setDialogue({ speaker: npc.name, lines: npc.dialogue, index: 0 });
  };

  // Advance dialogue with Space / Enter / E
  useEffect(() => {
    if (!dialogue) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') {
        e.preventDefault();
        advanceDialogue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialogue]);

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
    const starter = createWildkin(speciesId, 5, 'Wayfarer Lab', false);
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
    setBattle(null);

    if (res.outcome === 'defeat') {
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

    setProgress((prev) => {
      const nextParty = [...res.updatedParty];
      const nextVault = [...prev.vault];
      if (res.pendingEvolutions && res.pendingEvolutions.length > 0) {
      setEvolutionQueue((prev) => [
        ...prev,
        ...res.pendingEvolutions!.map((e) => ({ ...e, allowCancel: true })),
      ]);
    }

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

      return {
        ...prev,
        party: nextParty,
        vault: nextVault,
        inventory: res.updatedInventory,
        gold: prev.gold + res.earnedGold,
        seenSpecies: Array.from(new Set([...prev.seenSpecies, ...res.newlySeenIds])),
        caughtSpecies: Array.from(new Set([...prev.caughtSpecies, ...res.newlyCaughtIds])),
        defeatedTrainers: nextDefeated,
        defeatedMythics: nextMythics,
        sigils: nextSigils,
        lastCoreId: res.usedCoreId ?? prev.lastCoreId,
      };
    });

    if (res.pendingEvolutions && res.pendingEvolutions.length > 0) {
      setEvolutionQueue((prev) => [
        ...prev,
        ...res.pendingEvolutions!.map((e) => ({ ...e, allowCancel: true })),
      ]);
    }

    if (res.caughtWildkin) {
      const spName = SPECIES[res.caughtWildkin.speciesId].name;
      showToast(
        progressRef.current.party.length < 6
          ? `${spName} joined your party!`
          : `${spName} was sent to your Aether Vault!`,
      );
    } else if (res.earnedSigil) {
      setDialogue({
        speaker: 'Trial Complete!',
        lines: [
          `Congratulations! You earned the ${res.earnedSigil}!`,
          'You’ve conquered the Sunmeadow vertical slice! Keep catching, leveling, evolving starters at Lv. 10, and hunting rare Radiant Wildkins!',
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

  const handleUseMedicine = (partyIdx: number, itemId: string) => {
    const item = ITEMS[itemId];
    if (!item) return;
    setProgress((prev) => {
      const kin = prev.party[partyIdx];
      if (!kin) return prev;
      if (item.revive && kin.currentHp > 0) return prev;
      if (!item.revive && kin.currentHp <= 0) return prev;
      if (item.healAmount && kin.currentHp >= kin.maxHp) return prev;

      const updated = { ...kin };
      if (item.revive) updated.currentHp = Math.max(1, Math.floor(kin.maxHp / 2));
      else if (item.healAmount) updated.currentHp = Math.min(kin.maxHp, kin.currentHp + item.healAmount);
      else if (item.curesStatus) updated.status = 'None';

      const nextParty = prev.party.map((p, i) => (i === partyIdx ? updated : p));
      const nextInv = prev.inventory
        .map((s) => (s.itemId === itemId ? { ...s, quantity: s.quantity - 1 } : s))
        .filter((s) => s.quantity > 0);
      sfx.heal();
      return { ...prev, party: nextParty, inventory: nextInv };
    });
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
    sfx.confirm();
    setProgress((prev) => {
      const existing = prev.inventory.find((s) => s.itemId === itemId);
      const nextInv = existing
        ? prev.inventory.map((s) => (s.itemId === itemId ? { ...s, quantity: s.quantity + 1 } : s))
        : [...prev.inventory, { itemId, quantity: 1 }];
      return { ...prev, gold: prev.gold - item.price, inventory: nextInv };
    });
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

  const handleResetSave = () => {
    const fresh = createInitialProgress();
    saveProgress(fresh);
    setProgress(fresh);
    setBattle(null);
    setDialogue(null);
    setActiveModal('none');
    sceneRef.current?.teleportTo(fresh.mapId, fresh.tileX, fresh.tileY, fresh.facing);
    showToast('Started a fresh adventure in Sunmeadow Village!');
  };

  // Current goal hint for top bar
  const currentObjective = !progress.starterChosen
    ? 'Enter Wayfarer Lab (blue roof) to pick your starter Wildkin'
    : progress.sigils.length < 8
      ? `Sigils: ${progress.sigils.length}/8 — Explore all 8 Solara Biomes & challenge Trial Wardens!`
      : !progress.sigils.includes('Celestial Summit Crown')
        ? 'All 8 Sigils earned! Ascend Astral Summit to battle Grand Champion Aurelia!'
        : `Solara Grand Champion! Catch all 6 Mythics & complete the ${SPECIES_LIST.length}-Wildkin Codex (${progress.caughtSpecies.length}/${SPECIES_LIST.length})!`;

  // ---------------------------------------------------------------------------
  // Title Screen
  // ---------------------------------------------------------------------------
  if (!started) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,#1b3b4b_0%,#0b121b_72%)]">
        <div className="rpg-panel max-w-2xl w-full rounded-2xl p-6 sm:p-8 text-center relative overflow-hidden">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Complete Campaign · 8 Biomes · {SPECIES_LIST.length} Wildkins · 6 Mythic Guardians
          </div>

          <h1 className="font-pixel text-2xl sm:text-4xl text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-400 to-orange-500 drop-shadow-[0_4px_0_rgba(0,0,0,0.5)]">
            WILDBOUND
          </h1>
          <p className="font-pixel text-[10px] sm:text-xs text-sky-300 mt-2 tracking-widest">
            CHRONICLES OF SOLARA
          </p>

          {/* Starter Showcase */}
          <div className="mt-7 flex items-end justify-center gap-4 sm:gap-8">
            {(['blazeling', 'finspark', 'bramblet'] as const).map((id, i) => (
              <div key={id} className="flex flex-col items-center">
                <img
                  src={`/sprites/${id}.png`}
                  alt={SPECIES[id].name}
                  className="w-28 h-28 sm:w-36 sm:h-36 object-contain anim-bob drop-shadow-[0_14px_12px_rgba(0,0,0,0.5)]"
                  style={{ animationDelay: `${i * 0.35}s` }}
                />
                <span className="text-xs font-bold text-slate-200 mt-1">{SPECIES[id].name}</span>
              </div>
            ))}
          </div>

          <p className="text-sm text-slate-300 mt-6 max-w-lg mx-auto leading-relaxed">
            Explore all 8 biomes of Solara in PokeNexus-inspired HD-2D. Catch &amp; evolve {SPECIES_LIST.length} original Wildkins, earn 8 Trial Sigils, challenge Grand Champion Aurelia, and bind all 6 Mythic Guardians!
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            {hasSavedGame && (
              <button
                type="button"
                onClick={() => {
                  sfx.confirm();
                  setStarted(true);
                }}
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs shadow-lg transition cursor-pointer"
              >
                CONTINUE ADVENTURE
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                sfx.confirm();
                const fresh = createInitialProgress();
                saveProgress(fresh);
                setProgress(fresh);
                setStarted(true);
                playStoryCutscene('prologue_fracture');
              }}
              className={`w-full sm:w-auto px-7 py-3.5 rounded-xl font-pixel text-xs transition cursor-pointer ${
                hasSavedGame
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg'
              }`}
            >
              NEW ADVENTURE
            </button>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            <span>Move: <strong className="text-slate-200">WASD / Arrows</strong></span>
            <span>Sprint: <strong className="text-slate-200">Shift</strong></span>
            <span>Interact / Talk: <strong className="text-slate-200">Space / E</strong></span>
          </div>
        </div>
      </div>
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
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-amber-200/90 truncate">
            <Compass className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{currentObjective}</span>
          </div>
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
              setProgress((prev) => ({ ...prev, expShareEnabled: !prev.expShareEnabled }));
              showToast(`Party EXP Share ${!progress.expShareEnabled ? 'ENABLED' : 'OFF'}`);
            }}
            title="Toggle Party EXP Share"
            aria-label="Toggle Party EXP Share"
            className={`hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
              progress.expShareEnabled
                ? 'bg-emerald-900/60 border-emerald-400/60 text-emerald-200'
                : 'bg-slate-800 border-slate-600 text-slate-400'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> EXP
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
            title="Wayfarer Bag"
            aria-label="Wayfarer Bag"
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-600 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Backpack className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Bag</span>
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
              saveProgress(progress);
              sfx.confirm();
              showToast('Progress saved!');
            }}
            title="Save Game"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 cursor-pointer"
          >
            <Save className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
            title={progress.soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 cursor-pointer"
          >
            {progress.soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>
          <button
            type="button"
            onClick={handleResetSave}
            title="Restart New Adventure"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/70 border border-slate-600 text-slate-300 hover:text-rose-200 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Viewport Container */}
      <main className="relative flex-1 overflow-hidden">
        {/* Phaser 3 Overworld Canvas */}
        <div ref={phaserHostRef} className="w-full h-full" />

        {/* Live Party Mini-Strip (Top-Left floating when phone D-pad is visible, else Bottom-Left) */}
        {!battle && !activeCutscene && progress.party.length > 0 && (
          <div className={`absolute ${showTouchPad ? 'top-3 left-3' : 'bottom-3 left-3'} z-10 flex items-center gap-1.5 pointer-events-auto`}>
            {progress.party.map((kin, idx) => {
              const sp = SPECIES[kin.speciesId];
              const pct = (kin.currentHp / kin.maxHp) * 100;
              return (
                <button
                  key={kin.uid}
                  type="button"
                  onClick={() => setActiveModal('party')}
                  title={`${getDisplayName(kin)} Lv.${kin.level} (${kin.currentHp}/${kin.maxHp} HP)`}
                  className={`rpg-panel rounded-lg px-2 py-1 flex items-center gap-1.5 hover:border-amber-400 transition cursor-pointer ${
                    idx === 0 ? 'border-amber-400/80' : ''
                  }`}
                >
                  <img
                    src={`/sprites/${sp.spriteKey}.png`}
                    alt={sp.name}
                    className={`w-7 h-7 pixelated object-contain ${kin.currentHp <= 0 ? 'grayscale opacity-50' : ''}`}
                  />
                  <div className="w-10">
                    <div className="text-[9px] font-mono-num text-amber-200 font-bold leading-none">Lv.{kin.level}</div>
                    <div className="mt-1 h-1.5 rounded-full bg-slate-950 overflow-hidden">
                      <div
                        className={`h-full ${pct > 50 ? 'bg-emerald-400' : pct > 22 ? 'bg-amber-400' : 'bg-rose-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Controls Hint Pill (Desktop only when Touch Pad is off) */}
        {!battle && !dialogue && !activeCutscene && !showTouchPad && (
          <div className="hidden sm:flex absolute bottom-3 right-3 z-10 px-3 py-1.5 rounded-lg bg-slate-950/75 border border-slate-700/80 text-[11px] text-slate-300 items-center gap-3">
            <span><strong className="text-white">WASD / Arrows</strong> Move</span>
            <span><strong className="text-white">Shift</strong> Sprint</span>
            <span><strong className="text-white">Space / E</strong> Talk & Interact</span>
          </div>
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
            onComplete={() => {
              const done = activeCutscene.onDone;
              setActiveCutscene(null);
              done?.();
            }}
          />
        )}

        {/* RPG Dialogue Box */}
        {dialogue && !battle && (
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

        {/* Toast Notification */}
        {toast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-emerald-500 text-slate-950 font-bold text-xs shadow-xl border border-white/60">
            {toast}
          </div>
        )}

        {/* Turn-Based Battle View */}
        {battle && (
          <BattleView
            config={battle}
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
        onUseMedicine={handleUseMedicine}
        onUseShard={handleUseShard}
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
        open={activeModal === 'bag' || activeModal === 'shop'}
        onClose={() => setActiveModal('none')}
        mode={activeModal === 'shop' ? 'shop' : 'bag'}
        gold={progress.gold}
        inventory={progress.inventory}
        onBuy={handleBuyItem}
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
