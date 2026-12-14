import React, { useState } from 'react';
import { ArrowUpDown, Award, Coins, Compass, Edit3, Fish, Heart, MapPin, Search, Shield, Sparkles, Star } from 'lucide-react';
import { RpgDialog } from './RpgDialog';
import { ItemIcon } from './ItemIcon';
import { CODEX_100 } from '../shared/codex100';
import { ELEMENT_META } from '../shared/elements';
import { formatHeightFtIn, getDisplayName, getRelearnableMoves, getWildkinBodyMetrics } from '../shared/engine';
import {
  FISHING_BAIT_DEFS,
  FISHING_ROD_TIERS,
  FISH_SPECIES,
  formatFishWeight,
  getFishSellPrice,
} from '../shared/fish';
import {
  BAG_TIERS,
  ITEMS,
  ORCHARD_FRUIT_IDS,
  MUSHROOM_ITEM_IDS,
  SHOP_ITEM_IDS,
  getBagCapacity,
  getItemSellPrice,
  getUsedBagSlots,
  skillXpForNextLevel,
} from '../shared/items';
import { MOVES } from '../shared/moves';
import { SHARD_EVOLUTIONS, SPECIES, SPECIES_LIST, STARTER_IDS } from '../shared/species';
import { DIG_SPOT_BY_ID, TREASURE_TIER_META } from '../shared/treasureMaps';
import type { CaughtFish, ElementType, InventorySlot, MapId, OwnedTreasureMap, WildkinInstance } from '../shared/types';

// -----------------------------------------------------------------------------
// 1. Starter Selection Modal
// -----------------------------------------------------------------------------
export const StarterModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSelect: (speciesId: string) => void;
}> = ({ open, onClose, onSelect }) => {
  const [selectedId, setSelectedId] = useState<string>('blazeling');
  const sp = SPECIES[selectedId];

  return (
    <RpgDialog
      open={open}
      onClose={onClose}
      title="WAYSTONE RESONANCE CALLING"
      subtitle="Hold your Heirloom Waystone Shard close — whichever young Wildkin answers its azure glow chooses you."
      allowLightDismiss={false}
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {STARTER_IDS.map((id) => {
          const s = SPECIES[id];
          const active = selectedId === id;
          const elMeta = ELEMENT_META[s.elements[0]];
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedId(id)}
              className={`rounded-xl p-3.5 text-center border-2 transition cursor-pointer flex flex-col items-center ${
                active
                  ? 'bg-slate-800/95 border-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.2)] scale-[1.02]'
                  : 'bg-slate-900/75 border-slate-700 hover:border-slate-500'
              }`}
            >
              <img
                src={`/sprites/${s.spriteKey}.png?v=hd2`}
                alt={s.name}
                className={`w-28 h-28 object-contain ${active ? 'anim-bob' : ''}`}
              />
              <h2 className="font-bold text-base text-white mt-2">{s.name}</h2>
              <p className="text-[11px] text-slate-400">{s.title}</p>
              <span
                className="mt-2 text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                style={{ backgroundColor: elMeta.bg, color: elMeta.text, border: `1px solid ${elMeta.border}` }}
              >
                {s.elements[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Details */}
      <div className="mt-4 rounded-xl bg-slate-900/80 border border-slate-700 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-amber-300">{sp.name}</span>
            <span className="text-xs text-slate-400">· Trait: {sp.trait.name}</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{sp.description}</p>
        </div>
        <button
          type="button"
          autoFocus
          onClick={() => onSelect(selectedId)}
          className="shrink-0 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs shadow-lg transition cursor-pointer"
        >
          ✦ BOND WITH {sp.name.toUpperCase()}
        </button>
      </div>
    </RpgDialog>
  );
};

// -----------------------------------------------------------------------------
// 2. Party & Aether Vault Modal
// -----------------------------------------------------------------------------
export const PartyModal: React.FC<{
  open: boolean;
  onClose: () => void;
  party: WildkinInstance[];
  vault: WildkinInstance[];
  inventory: InventorySlot[];
  showVault?: boolean;
  onMakeLead: (index: number) => void;
  onReorderParty: (fromIdx: number, toIdx: number) => void;
  onReorderMove: (partyIdx: number, fromIdx: number, toIdx: number) => void;
  onUseMedicine: (partyIdx: number, itemId: string) => void;
  onUseShard: (partyIdx: number, shardItemId: string) => void;
  onEquipFruit?: (partyIdx: number, fruitItemId: string) => void;
  onUnequipFruit?: (partyIdx: number) => void;
  onRelearnMove?: (partyIdx: number, moveId: string) => void;
  onRenameWildkin: (partyIdx: number, nickname: string) => void;
  onMoveToVault: (partyIdx: number) => void;
  onWithdrawFromVault: (vaultIdx: number) => void;
}> = ({
  open,
  onClose,
  party,
  vault,
  inventory,
  showVault = false,
  onMakeLead,
  onReorderParty,
  onReorderMove,
  onUseMedicine,
  onUseShard,
  onEquipFruit,
  onUnequipFruit,
  onRelearnMove,
  onRenameWildkin,
  onMoveToVault,
  onWithdrawFromVault,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [dragPartyIdx, setDragPartyIdx] = useState<number | null>(null);
  const [dragOverPartyIdx, setDragOverPartyIdx] = useState<number | null>(null);
  const [dragMoveIdx, setDragMoveIdx] = useState<number | null>(null);
  const [dragOverMoveIdx, setDragOverMoveIdx] = useState<number | null>(null);
  const [editingNick, setEditingNick] = useState(false);
  const [nickInput, setNickInput] = useState('');
  const medicines = inventory.filter((s) => ITEMS[s.itemId]?.category === 'medicine');
  const shards = inventory.filter((s) => ITEMS[s.itemId]?.category === 'shard');
  const activeKin = party[selectedIdx] ?? party[0];
  const compatibleShards = activeKin
    ? shards.filter((s) => Boolean(SHARD_EVOLUTIONS[activeKin.speciesId]?.[s.itemId]))
    : [];

  return (
    <RpgDialog
      open={open}
      onClose={onClose}
      title={showVault ? 'AETHER VAULT & PARTY' : 'WILDKIN PARTY'}
      subtitle="Drag & drop Wildkins to reorder your lineup, or drag moves on the right to reorder attacks."
    >
      {party.length === 0 ? (
        <div className="text-center py-10 text-slate-400 text-sm">
          You don’t have any Wildkins yet! Visit Guildmaster Aldric in the Wildbound Guildhall for your Bonding Rite.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 space-y-2">
            {party.map((kin, idx) => {
              const sp = SPECIES[kin.speciesId];
              const ratio = kin.currentHp / kin.maxHp;
              const isSelected = idx === selectedIdx;
              return (
                <div
                  key={kin.uid}
                  draggable
                  onDragStart={(e) => {
                    setDragPartyIdx(idx);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverPartyIdx !== idx) setDragOverPartyIdx(idx);
                  }}
                  onDragLeave={() => {
                    if (dragOverPartyIdx === idx) setDragOverPartyIdx(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragPartyIdx !== null && dragPartyIdx !== idx) {
                      onReorderParty(dragPartyIdx, idx);
                      setSelectedIdx(idx);
                    }
                    setDragPartyIdx(null);
                    setDragOverPartyIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragPartyIdx(null);
                    setDragOverPartyIdx(null);
                  }}
                  onClick={() => setSelectedIdx(idx)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border-2 transition cursor-grab active:cursor-grabbing ${
                    dragOverPartyIdx === idx && dragPartyIdx !== idx
                      ? 'bg-amber-500/20 border-amber-300 scale-[1.01]'
                      : isSelected
                        ? 'bg-slate-800 border-sky-400'
                        : 'bg-slate-900/70 border-slate-700 hover:border-slate-500'
                  } ${dragPartyIdx === idx ? 'opacity-55' : ''}`}
                >
                  <span className="text-slate-500 text-xs select-none font-bold" title="Drag to reorder">⋮⋮</span>
                  <img
                    src={`/sprites/${sp.spriteKey}.png`}
                    alt={sp.name}
                    className={`w-12 h-12 object-contain ${kin.isRadiant ? 'aether-touched-sprite' : ''}`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {idx === 0 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">
                            LEAD
                          </span>
                        )}
                        <span className="font-bold text-sm text-white truncate">{getDisplayName(kin)}</span>
                        {kin.isRadiant && (
                          <span
                            title="Aether-Touched Starlight Variant"
                            className="inline-flex items-center gap-0.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-gradient-to-r from-violet-500/30 via-sky-400/25 to-amber-300/30 border border-violet-300/60 text-violet-100 shrink-0"
                          >
                            <Sparkles className="w-2.5 h-2.5 text-amber-200" />
                            Aether-Touched
                          </span>
                        )}
                      </div>
                      <span className="font-mono-num text-xs font-bold text-amber-300">Lv.{kin.level}</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-slate-950 overflow-hidden">
                      <div
                        className={`h-full ${ratio > 0.5 ? 'bg-emerald-400' : ratio > 0.22 ? 'bg-amber-400' : 'bg-rose-500'}`}
                        style={{ width: `${ratio * 100}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                      <span>{sp.elements.join(' / ')}</span>
                      <span className="font-mono-num">
                        {kin.currentHp}/{kin.maxHp} HP
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMakeLead(idx);
                          setSelectedIdx(0);
                        }}
                        className="px-2 py-1 rounded bg-sky-600 hover:bg-sky-500 text-[10px] font-bold text-white cursor-pointer"
                      >
                        Set Lead
                      </button>
                    )}
                    {showVault && party.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveToVault(idx);
                          setSelectedIdx(0);
                        }}
                        className="px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-[10px] font-semibold text-slate-200 cursor-pointer"
                      >
                        Store
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detail Inspector */}
          {activeKin && (
            <div className="md:col-span-5 rounded-xl bg-slate-900/85 border border-slate-700 p-3.5 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <img
                    src={`/sprites/${SPECIES[activeKin.speciesId].spriteKey}.png`}
                    alt={getDisplayName(activeKin)}
                    className={`w-16 h-16 object-contain ${activeKin.isRadiant ? 'aether-touched-sprite' : ''}`}
                  />
                  {activeKin.isRadiant && (
                    <Sparkles className="w-3.5 h-3.5 text-amber-200 absolute -top-0.5 -right-0.5 drop-shadow-[0_0_6px_rgba(233,213,255,0.95)]" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  {editingNick ? (
                    <form
                      className="flex items-center gap-1"
                      onSubmit={(e) => {
                        e.preventDefault();
                        onRenameWildkin(selectedIdx, nickInput.trim());
                        setEditingNick(false);
                      }}
                    >
                      <input
                        type="text"
                        maxLength={14}
                        value={nickInput}
                        onChange={(e) => setNickInput(e.target.value)}
                        className="w-28 px-2 py-0.5 rounded bg-slate-950 border border-sky-400 text-xs text-white"
                        autoFocus
                      />
                      <button type="submit" className="px-2 py-0.5 rounded bg-sky-500 text-slate-950 text-[10px] font-bold cursor-pointer">
                        OK
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <h2 className="font-bold text-white truncate">{getDisplayName(activeKin)}</h2>
                      <button
                        type="button"
                        title="Nickname Wildkin"
                        onClick={() => {
                          setNickInput(getDisplayName(activeKin));
                          setEditingNick(true);
                        }}
                        className="text-slate-400 hover:text-amber-300 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  <p className="text-[11px] text-slate-400">
                    Trait: <span className="text-amber-300">{SPECIES[activeKin.speciesId].trait.name}</span>
                  </p>
                  <p className="text-[11px] text-sky-300 font-mono-num">
                    EXP: {activeKin.exp} / {activeKin.nextLevelExp}
                  </p>
                  {(() => {
                    const bm = getWildkinBodyMetrics(activeKin);
                    return (
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono-num">
                          Ht {formatHeightFtIn(bm.heightIn)}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono-num">
                          Wt {bm.weightLb.toFixed(1)} lb
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded font-bold border ${
                            bm.sizeClass === 'XL'
                              ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                              : bm.sizeClass === 'XS'
                                ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                                : 'bg-slate-800/80 border-slate-700 text-slate-300'
                          }`}
                        >
                          {bm.sizeClass}
                        </span>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Held Orchard Fruit Slot (Auto-heals in battle without using a turn!) */}
              <div className="rounded-xl bg-slate-950/75 border border-rose-400/30 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold text-rose-200 flex items-center gap-1.5">
                    <span>🍎 Held Orchard Fruit</span>
                    {activeKin.heldItemId && ITEMS[activeKin.heldItemId] ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/50 text-white text-[10px]">
                        {ITEMS[activeKin.heldItemId].name} (+{ITEMS[activeKin.heldItemId].healAmount} HP)
                      </span>
                    ) : (
                      <span className="text-slate-500 font-normal">None equipped</span>
                    )}
                  </div>
                  {activeKin.heldItemId && onUnequipFruit && (
                    <button
                      type="button"
                      onClick={() => onUnequipFruit(selectedIdx)}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] font-bold text-slate-200 cursor-pointer"
                    >
                      Unequip
                    </button>
                  )}
                </div>
                {onEquipFruit && (() => {
                  const ownedFruits = inventory.filter(
                    (s) => s.quantity > 0 && (ITEMS[s.itemId]?.category === 'fruit' || ITEMS[s.itemId]?.category === 'mushroom'),
                  );
                  if (ownedFruits.length === 0) {
                    return (
                      <p className="text-[10px] text-slate-400">
                        Visit the Blossom Orchard Fruit Stand to buy auto-healing Orchard Fruits!
                      </p>
                    );
                  }
                  return (
                    <div className="flex flex-wrap gap-1.5">
                      {ownedFruits.map((slot) => {
                        const fruit = ITEMS[slot.itemId];
                        const reqLv = fruit.minEquipLevel ?? 1;
                        const locked = activeKin.level < reqLv;
                        return (
                          <button
                            key={slot.itemId}
                            type="button"
                            disabled={locked}
                            onClick={() => onEquipFruit(selectedIdx, slot.itemId)}
                            title={
                              locked
                                ? `Requires Wildkin Lv.${reqLv}`
                                : `Equip ${fruit.name} (Auto-heals +${fruit.healAmount} HP)`
                            }
                            className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-rose-950/70 disabled:opacity-40 border border-slate-700 hover:border-rose-400/60 text-[10px] font-bold text-slate-100 cursor-pointer disabled:cursor-not-allowed"
                          >
                            {fruit.name} ({slot.quantity}){locked ? ` · Lv.${reqLv}` : ''}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center bg-slate-950/70 rounded-lg p-2">
                {(['atk', 'def', 'spi', 'res', 'spd', 'hp'] as const).map((k) => (
                  <div key={k} className="text-[11px]">
                    <div className="text-slate-400 uppercase">{k}</div>
                    <div className="font-mono-num font-bold text-white">{activeKin.stats[k]}</div>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center justify-between">
                  <span>Moves</span>
                  <span className="text-[9px] font-normal text-slate-500 normal-case">Drag to reorder</span>
                </h3>
                <div className="space-y-1">
                  {activeKin.moves.map((m, mIdx) => {
                    const def = MOVES[m.moveId];
                    const meta = ELEMENT_META[def.element];
                    return (
                      <div
                        key={m.moveId}
                        draggable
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
                            onReorderMove(selectedIdx, dragMoveIdx, mIdx);
                          }
                          setDragMoveIdx(null);
                          setDragOverMoveIdx(null);
                        }}
                        onDragEnd={() => {
                          setDragMoveIdx(null);
                          setDragOverMoveIdx(null);
                        }}
                        className={`flex items-center justify-between text-xs px-2 py-1 rounded border transition cursor-grab active:cursor-grabbing ${
                          dragOverMoveIdx === mIdx && dragMoveIdx !== mIdx
                            ? 'bg-amber-500/20 border-amber-300'
                            : 'bg-slate-800/90 border-slate-700 hover:border-slate-500'
                        } ${dragMoveIdx === mIdx ? 'opacity-50' : ''}`}
                      >
                        <span className="font-semibold text-white flex items-center gap-1.5">
                          <span className="text-slate-500 text-[10px] select-none">⋮⋮</span>
                          {def.name}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: meta.bg, color: meta.text }}>
                          {def.element} · {m.uses}/{m.maxUses}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {onRelearnMove && (() => {
                  const relearnable = getRelearnableMoves(activeKin);
                  if (relearnable.length === 0) return null;
                  return (
                    <div className="mt-2">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300 mb-1">
                        Relearnable Moves
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {relearnable.map((mId) => {
                          const def = MOVES[mId];
                          return (
                            <button
                              key={mId}
                              type="button"
                              onClick={() => onRelearnMove(selectedIdx, mId)}
                              className="px-2 py-0.5 rounded bg-sky-900/70 hover:bg-sky-700 border border-sky-500/40 text-[10px] font-semibold text-sky-100 cursor-pointer"
                            >
                              + {def.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {medicines.length > 0 && (
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Quick Heal
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {medicines.map((slot) => {
                      const item = ITEMS[slot.itemId];
                      return (
                        <button
                          key={slot.itemId}
                          type="button"
                          onClick={() => onUseMedicine(selectedIdx, slot.itemId)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-700/80 hover:bg-emerald-600 text-[11px] font-semibold text-white flex items-center gap-1 cursor-pointer"
                        >
                          <Heart className="w-3 h-3" /> {item.name} (×{slot.quantity})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {compatibleShards.length > 0 && (
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                    Shard Evolution Ready!
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {compatibleShards.map((slot) => {
                      const item = ITEMS[slot.itemId];
                      const targetId = SHARD_EVOLUTIONS[activeKin.speciesId][slot.itemId];
                      return (
                        <button
                          key={slot.itemId}
                          type="button"
                          onClick={() => onUseShard(selectedIdx, slot.itemId)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold flex items-center gap-1 shadow cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> {item.name} → {SPECIES[targetId]?.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {showVault && (
        <div className="mt-5 pt-4 border-t border-slate-700">
          <h2 className="font-pixel text-xs text-sky-300 mb-2.5 flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4" /> AETHER VAULT STORAGE ({vault.length})
          </h2>
          {vault.length === 0 ? (
            <p className="text-xs text-slate-400">
              Extra Wildkins caught when your 6-slot party is full are safely stored here.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {vault.map((kin, idx) => {
                const sp = SPECIES[kin.speciesId];
                return (
                  <div
                    key={kin.uid}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-900/80 border border-slate-700"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={`/sprites/${sp.spriteKey}.png`} alt={sp.name} className="w-9 h-9 object-contain" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{sp.name}</div>
                        <div className="text-[10px] text-slate-400">Lv.{kin.level}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={party.length >= 6}
                      onClick={() => onWithdrawFromVault(idx)}
                      className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-[10px] font-bold text-white cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </RpgDialog>
  );
};

// -----------------------------------------------------------------------------
// 3. Full 100-Wildkin Solara Field Codex Modal (with Search & Filter!)
// -----------------------------------------------------------------------------
export const CodexModal: React.FC<{
  open: boolean;
  onClose: () => void;
  seenSpecies: string[];
  caughtSpecies: string[];
}> = ({ open, onClose, seenSpecies, caughtSpecies }) => {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all100' | 'mythic' | 'caught'>('all100');
  const [elementFilter, setElementFilter] = useState<ElementType | 'ALL'>('ALL');

  const elementsList: Array<ElementType | 'ALL'> = [
    'ALL', 'Fire', 'Water', 'Grass', 'Electric', 'Wind', 'Earth', 'Ice', 'Poison', 'Metal', 'Shadow', 'Aether', 'Fighting',
  ];

  const entries = CODEX_100.filter((entry) => {
    const sp = SPECIES[entry.id];
    const caught = caughtSpecies.includes(entry.id);
    if (filterMode === 'mythic' && !sp?.isMythic) return false;
    if (filterMode === 'caught' && !caught) return false;
    if (elementFilter !== 'ALL' && !entry.elements.includes(elementFilter)) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.zone.toLowerCase().includes(q) ||
        String(entry.dexNumber).padStart(3, '0').includes(q)
      );
    }
    return true;
  });

  return (
    <RpgDialog
      open={open}
      onClose={onClose}
      title={`SOLARA FIELD CODEX (${SPECIES_LIST.length} PLAYABLE)`}
      subtitle={`Bound: ${caughtSpecies.length} / ${SPECIES_LIST.length} · Seen: ${seenSpecies.length} / ${SPECIES_LIST.length} · All ${SPECIES_LIST.length} Wildkins live across Solara’s 8 Biomes!`}
    >
      {/* Search + Mode Tabs */}
      <div className="flex flex-col sm:flex-row gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search by name, habitat, or #001–#${SPECIES_LIST.length}...`}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
          />
        </div>
        <div className="flex gap-1.5">
          {(
            [
              ['all100', `All ${SPECIES_LIST.length} Live`],
              ['mythic', '6 Mythics'],
              ['caught', `Bound (${caughtSpecies.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilterMode(id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                filterMode === id
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Element Pills */}
      <div className="flex flex-wrap gap-1 mb-3">
        {elementsList.map((el) => (
          <button
            key={el}
            type="button"
            onClick={() => setElementFilter(el)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold border transition cursor-pointer ${
              elementFilter === el
                ? 'border-amber-300 bg-amber-400 text-slate-950'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
            }`}
          >
            {el}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {entries.map((entry) => {
          const sp = SPECIES[entry.id];
          const caught = caughtSpecies.includes(entry.id);
          const seen = caught || seenSpecies.includes(entry.id);
          return (
            <div
              key={entry.id}
              className={`rounded-xl p-3 border flex items-start gap-3 ${
                caught
                  ? 'bg-slate-800/90 border-emerald-500/50'
                  : sp
                    ? 'bg-slate-900/80 border-slate-700'
                    : 'bg-slate-950/60 border-slate-800/70 opacity-75'
              }`}
            >
              <div className="w-16 h-16 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-center shrink-0">
                {sp ? (
                  <img
                    src={`/sprites/${sp.spriteKey}.png`}
                    alt={seen ? sp.name : 'Unknown Wildkin'}
                    className={`w-14 h-14 object-contain ${seen ? '' : 'brightness-0 opacity-45'}`}
                  />
                ) : (
                  <span className="font-pixel text-[10px] text-slate-600">#{String(entry.dexNumber).padStart(3, '0')}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-white truncate">
                    #{String(entry.dexNumber).padStart(3, '0')} {seen || !sp ? entry.name : '???'}
                  </span>
                  {caught ? (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 shrink-0">
                      <Star className="w-2.5 h-2.5 fill-current" /> BOUND
                    </span>
                  ) : !sp ? (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">FUTURE ZONE</span>
                  ) : seen ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-700 text-slate-300 shrink-0">SEEN</span>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {entry.elements.map((el) => (
                    <span
                      key={el}
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: ELEMENT_META[el].bg, color: ELEMENT_META[el].text }}
                    >
                      {el}
                    </span>
                  ))}
                  <span className="text-[10px] text-slate-400 ml-1">{sp ? sp.habitat : entry.zone}</span>
                </div>
                <p className="text-[11px] text-slate-300 mt-1.5 leading-snug">
                  {sp
                    ? seen
                      ? sp.description
                      : 'Explore tall grass, evolve starters, or use Elemental Shards to uncover this Wildkin.'
                    : `Planned for ${entry.zone} in the full 100-Wildkin Solara campaign.`}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </RpgDialog>
  );
};

// -----------------------------------------------------------------------------
// 4. Bag & Merchant Shop Modal (RPG Slots, Tools, Skills, Ore Selling & Bag Upgrades!)
// -----------------------------------------------------------------------------
export const ShopBagModal: React.FC<{
  open: boolean;
  onClose: () => void;
  mode: 'bag' | 'shop' | 'bait_shop' | 'orchard_shop' | 'mushroom_shop';
  gold: number;
  inventory: InventorySlot[];
  bagTier?: 1 | 2 | 3 | 4;
  miningLevel?: number;
  miningXp?: number;
  fishingLevel?: number;
  fishingXp?: number;
  diggingLevel?: number;
  diggingXp?: number;
  harvestingLevel?: number;
  harvestingXp?: number;
  treasureMaps?: OwnedTreasureMap[];
  caughtFish?: CaughtFish[];
  party?: WildkinInstance[];
  onBuy: (itemId: string) => void;
  onSell?: (itemId: string, qty: number) => void;
  onSellFish?: (fishUid: string) => void;
  onSellAllFish?: () => void;
  onUpgradeBag?: (nextTier: 2 | 3 | 4) => void;
  onUseTool?: (toolId: 'reed_rod' | 'iron_pickaxe' | 'iron_shovel') => void;
  onOpenTreasureMap?: (mapItem: OwnedTreasureMap) => void;
  onUseMedicine?: (partyIdx: number, itemId: string) => void;
  onUseShard?: (partyIdx: number, shardItemId: string) => void;
  onEquipFruit?: (partyIdx: number, fruitItemId: string) => void;
}> = ({
  open,
  onClose,
  mode,
  gold,
  inventory,
  bagTier = 1,
  miningLevel = 1,
  miningXp = 0,
  fishingLevel = 1,
  fishingXp = 0,
  diggingLevel = 1,
  diggingXp = 0,
  harvestingLevel = 1,
  harvestingXp = 0,
  treasureMaps = [],
  caughtFish = [],
  party = [],
  onBuy,
  onSell,
  onSellFish,
  onSellAllFish,
  onUpgradeBag,
  onUseTool,
  onOpenTreasureMap,
  onUseMedicine,
  onUseShard,
  onEquipFruit,
}) => {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [shopTab, setShopTab] = useState<'buy' | 'bait' | 'sell' | 'bags'>('buy');
  const [orchardTab, setOrchardTab] = useState<'buy' | 'sell'>('buy');
  const [bagFilter, setBagFilter] = useState<'all' | 'fish' | 'maps' | 'tool' | 'bait' | 'fruit' | 'ore' | 'medicine' | 'core' | 'shard'>('all');

  const hasStarterRod = inventory.some((s) => s.itemId === 'reed_rod' && s.quantity > 0);
  const effectiveShopTab = mode === 'bait_shop' && (shopTab === 'buy' || shopTab === 'bags') ? 'bait' : shopTab;

  const bagCapacity = getBagCapacity(bagTier);
  const usedSlots = getUsedBagSlots(inventory);
  const bagDef = BAG_TIERS[bagTier];
  const slotPct = Math.min(100, Math.round((usedSlots / bagCapacity) * 100));

  const selectedSlot = selectedItemId ? inventory.find((s) => s.itemId === selectedItemId && s.quantity > 0) : null;
  const selectedItem = selectedSlot ? ITEMS[selectedSlot.itemId] : null;

  const canApplyItemToKin = (itemId: string, kin: WildkinInstance): { ok: boolean; reason?: string } => {
    const item = ITEMS[itemId];
    if (!item) return { ok: false };
    if (item.category === 'fruit' || item.category === 'mushroom') {
      const reqLv = item.minEquipLevel ?? 1;
      if (kin.level < reqLv) return { ok: false, reason: `Needs Lv.${reqLv}+` };
      if (kin.heldItemId === itemId) return { ok: false, reason: 'Already holding' };
      return { ok: true };
    }
    if (item.category === 'shard') {
      const targetId = SHARD_EVOLUTIONS[kin.speciesId]?.[itemId];
      if (!targetId) return { ok: false, reason: 'Incompatible' };
      return { ok: true };
    }
    if (item.category === 'medicine') {
      if (item.revive) {
        return kin.currentHp <= 0 ? { ok: true } : { ok: false, reason: 'Healthy' };
      }
      if (kin.currentHp <= 0) {
        return { ok: false, reason: 'Fainted (needs Revival Dew)' };
      }
      const needsHeal = Boolean(item.healAmount && kin.currentHp < kin.maxHp);
      const needsCure = Boolean(item.curesStatus && kin.status !== 'None');
      if (!needsHeal && !needsCure) {
        return { ok: false, reason: item.curesStatus && !item.healAmount ? 'No status ailment' : 'Full HP' };
      }
      return { ok: true };
    }
    return { ok: false, reason: 'Use in battle' };
  };

  const filteredBag = inventory.filter((slot) => {
    const def = ITEMS[slot.itemId];
    if (!def || slot.quantity <= 0) return false;
    if (bagFilter === 'all') return true;
    return def.category === bagFilter;
  });

  const sellableSlots = inventory
    .filter((s) => s.quantity > 0 && getItemSellPrice(s.itemId) > 0)
    .sort((a, b) => {
      const aOre = ITEMS[a.itemId]?.category === 'ore' ? 0 : 1;
      const bOre = ITEMS[b.itemId]?.category === 'ore' ? 0 : 1;
      return aOre - bOre;
    });

  return (
    <RpgDialog
      open={open}
      onClose={() => {
        setSelectedItemId(null);
        onClose();
      }}
      title={
        mode === 'orchard_shop'
          ? 'BLOSSOM ORCHARD FRUIT STAND'
          : mode === 'mushroom_shop'
            ? 'FERN’S WOODLAND MUSHROOM STAND'
            : mode === 'bait_shop'
              ? 'BAIT & TACKLE SHOP'
              : mode === 'shop'
                ? 'OUTFITTER MART & BAG SMITH'
                : `PACK · ${bagDef.name.toUpperCase()}`
      }
      subtitle={
        mode === 'orchard_shop'
          ? 'Fresh-picked Orchard Fruits! Equip them on your Wildkins to auto-heal in battle without spending a turn.'
          : mode === 'mushroom_shop'
            ? 'Rare Woodland Mushrooms! Equip on a Wildkin before battle for a whole-battle Speed, Defense, Attack, or Crit boost—or sell foraged caps!'
            : mode === 'bait_shop'
              ? `Fishing Lv.${fishingLevel} · Stock specialized baits (Fish-only to 100% Wildkin) & unlock stronger fishing rods!`
              : mode === 'shop'
                ? 'Buy supplies, sell mined ores & fish for Gold, or upgrade your Pack for more inventory slots.'
                : 'Use Tools, Medicine, Fruits, Mushrooms, or Shards directly from your pack. Tools don’t consume bag slots!'
      }
    >
      {/* Top Funds & Bag Slot Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
        <div className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-slate-900 border border-amber-500/40">
          <span className="text-xs text-slate-300 font-medium">Available Funds</span>
          <span className="font-mono-num font-bold text-amber-300 flex items-center gap-1.5">
            <Coins className="w-4 h-4" /> {gold} Gold
          </span>
        </div>
        <div className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-300 font-medium">{bagDef.name}</span>
            <span className={`font-mono-num font-bold ${usedSlots >= bagCapacity ? 'text-rose-400' : 'text-sky-300'}`}>
              {usedSlots} / {bagCapacity} Slots
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all ${usedSlots >= bagCapacity ? 'bg-rose-500' : 'bg-sky-400'}`}
              style={{ width: `${slotPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Field Skills Summary (Bag mode — 4 RuneScape-style 1–99 Skills!) */}
      {mode === 'bag' && !selectedItem && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
          <div className="px-2.5 py-2 rounded-lg bg-slate-900/85 border border-amber-500/30">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold">
              <span className="text-amber-300">⛏ Mining</span>
              <span className="font-mono-num text-white">Lv.{miningLevel}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all"
                style={{ width: `${Math.min(100, Math.round((miningXp / skillXpForNextLevel(miningLevel)) * 100))}%` }}
              />
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5 font-mono-num">
              {miningXp}/{skillXpForNextLevel(miningLevel)} XP
            </div>
          </div>
          <div className="px-2.5 py-2 rounded-lg bg-slate-900/85 border border-sky-500/30">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold">
              <span className="text-sky-300">🎣 Fishing</span>
              <span className="font-mono-num text-white">Lv.{fishingLevel}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-sky-400 transition-all"
                style={{ width: `${Math.min(100, Math.round((fishingXp / skillXpForNextLevel(fishingLevel)) * 100))}%` }}
              />
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5 font-mono-num">
              {fishingXp}/{skillXpForNextLevel(fishingLevel)} XP
            </div>
          </div>
          <div className="px-2.5 py-2 rounded-lg bg-slate-900/85 border border-orange-500/30">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold">
              <span className="text-orange-300">⚱ Digging</span>
              <span className="font-mono-num text-white">Lv.{diggingLevel}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-orange-400 transition-all"
                style={{ width: `${Math.min(100, Math.round((diggingXp / skillXpForNextLevel(diggingLevel)) * 100))}%` }}
              />
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5 font-mono-num">
              {diggingXp}/{skillXpForNextLevel(diggingLevel)} XP
            </div>
          </div>
          <div className="px-2.5 py-2 rounded-lg bg-slate-900/85 border border-rose-500/30">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold">
              <span className="text-rose-300">🍎 Harvesting</span>
              <span className="font-mono-num text-white">Lv.{harvestingLevel}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-rose-400 transition-all"
                style={{ width: `${Math.min(100, Math.round((harvestingXp / skillXpForNextLevel(harvestingLevel)) * 100))}%` }}
              />
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5 font-mono-num">
              {harvestingXp}/{skillXpForNextLevel(harvestingLevel)} XP
            </div>
          </div>
        </div>
      )}

      {mode === 'mushroom_shop' ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setOrchardTab('buy')}
              className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                orchardTab === 'buy'
                  ? 'bg-purple-500/20 border-purple-400 text-purple-200'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              🍄 Buy Battle Mushrooms
            </button>
            <button
              type="button"
              onClick={() => setOrchardTab('sell')}
              className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                orchardTab === 'sell'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              Sell Foraged Mushrooms ({inventory.filter((s) => s.quantity > 0 && ITEMS[s.itemId]?.category === 'mushroom').length})
            </button>
          </div>

          {orchardTab === 'buy' ? (
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                🍄 Held Battle Mushrooms · Consumed at Battle Start (Lasts Whole Battle!)
              </div>
              {MUSHROOM_ITEM_IDS.map((mId) => {
                const item = ITEMS[mId];
                const owned = inventory.find((s) => s.itemId === mId)?.quantity ?? 0;
                const bagFullForNew = owned === 0 && usedSlots >= bagCapacity;
                const canAfford = gold >= item.price && !bagFullForNew;
                const reqLv = item.minEquipLevel ?? 1;
                const pct = Math.round((item.battleBuffBonus ?? 0.35) * 100);
                const statLbl = (item.battleBuffStat ?? 'spd').toUpperCase();
                return (
                  <div
                    key={mId}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/85 border border-purple-500/30"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.iconColor }} />
                        <span className="font-bold text-sm text-white">{item.name}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 border border-purple-400/50 text-purple-200">
                          +{pct}% {statLbl} (Whole Battle)
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 border border-amber-400/40 text-amber-200">
                          Equip Lv.{reqLv}+
                        </span>
                        <span className="text-[11px] text-slate-400">(Owned: {owned})</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuy(mId)}
                      className="px-3 py-2 rounded-lg bg-purple-500 hover:bg-purple-400 disabled:opacity-40 text-white font-bold text-xs shrink-0 cursor-pointer"
                    >
                      {bagFullForNew ? 'Pack Full' : `${item.price} G`}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              {(() => {
                const ownedMush = inventory.filter(
                  (s) => s.quantity > 0 && ITEMS[s.itemId]?.category === 'mushroom',
                );
                if (ownedMush.length === 0) {
                  return (
                    <div className="p-6 text-center rounded-xl bg-slate-900/70 border border-slate-700 text-xs text-slate-400">
                      Forage rare Wild Mushrooms sprouting in shady orchard &amp; forest corners, then sell extras here for Gold!
                    </div>
                  );
                }
                return ownedMush.map((slot) => {
                  const item = ITEMS[slot.itemId];
                  const sellVal = getItemSellPrice(slot.itemId);
                  return (
                    <div
                      key={slot.itemId}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/85 border border-emerald-500/30"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.iconColor }} />
                          <span className="font-bold text-sm text-white">{item.name}</span>
                          <span className="text-xs font-mono-num text-amber-300">×{slot.quantity}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Sells for <strong className="text-emerald-300">{sellVal}G</strong> each
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSell?.(slot.itemId, 1)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                        >
                          Sell 1 ({sellVal}G)
                        </button>
                        {slot.quantity > 1 && (
                          <button
                            type="button"
                            onClick={() => onSell?.(slot.itemId, slot.quantity)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                          >
                            Sell All ({sellVal * slot.quantity}G)
                          </button>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          )}
        </div>
      ) : mode === 'orchard_shop' ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setOrchardTab('buy')}
              className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                orchardTab === 'buy'
                  ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              🍎 Buy Orchard Fruits
            </button>
            <button
              type="button"
              onClick={() => setOrchardTab('sell')}
              className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                orchardTab === 'sell'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              Sell Harvested Fruits ({inventory.filter((s) => s.quantity > 0 && ITEMS[s.itemId]?.category === 'fruit').length})
            </button>
          </div>

          {orchardTab === 'buy' ? (
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                🍎 Fresh Orchard Held Fruits · Auto-Eat in Battle (Free Action)
              </div>
              {ORCHARD_FRUIT_IDS.map((fId) => {
                const item = ITEMS[fId];
                const owned = inventory.find((s) => s.itemId === fId)?.quantity ?? 0;
                const bagFullForNew = owned === 0 && usedSlots >= bagCapacity;
                const canAfford = gold >= item.price && !bagFullForNew;
                const reqLv = item.minEquipLevel ?? 1;
                const pct = Math.round((item.autoHealThreshold ?? 0.5) * 100);
                return (
                  <div
                    key={fId}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/85 border border-rose-500/30"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.iconColor }} />
                        <span className="font-bold text-sm text-white">{item.name}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 border border-emerald-400/50 text-emerald-200">
                          +{item.healAmount} HP at ≤{pct}%
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 border border-amber-400/40 text-amber-200">
                          Equip Lv.{reqLv}+
                        </span>
                        <span className="text-[11px] text-slate-400">(Owned: {owned})</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuy(fId)}
                      className="px-3 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 disabled:opacity-40 text-white font-bold text-xs shrink-0 cursor-pointer"
                    >
                      {bagFullForNew ? 'Pack Full' : `${item.price} G`}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              {(() => {
                const ownedFruits = inventory.filter(
                  (s) => s.quantity > 0 && ITEMS[s.itemId]?.category === 'fruit',
                );
                if (ownedFruits.length === 0) {
                  return (
                    <div className="p-6 text-center rounded-xl bg-slate-900/70 border border-slate-700 text-xs text-slate-400">
                      Shake fruit &amp; blossom trees around the orchard to harvest fruits, then sell extras here for Gold!
                    </div>
                  );
                }
                return ownedFruits.map((slot) => {
                  const item = ITEMS[slot.itemId];
                  const sellVal = getItemSellPrice(slot.itemId);
                  return (
                    <div
                      key={slot.itemId}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/85 border border-emerald-500/30"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.iconColor }} />
                          <span className="font-bold text-sm text-white">{item.name}</span>
                          <span className="text-xs font-mono-num text-amber-300">×{slot.quantity}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Sells for <strong className="text-emerald-300">{sellVal}G</strong> each
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSell?.(slot.itemId, 1)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                        >
                          Sell 1 ({sellVal}G)
                        </button>
                        {slot.quantity > 1 && (
                          <button
                            type="button"
                            onClick={() => onSell?.(slot.itemId, slot.quantity)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                          >
                            All ({sellVal * slot.quantity}G)
                          </button>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          )}
        </div>
      ) : mode === 'shop' || mode === 'bait_shop' ? (
        <div className="space-y-3">
          {mode === 'bait_shop' ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShopTab('bait')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  effectiveShopTab === 'bait'
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                🎣 Bait &amp; Fishing Rods
              </button>
              <button
                type="button"
                onClick={() => setShopTab('sell')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  effectiveShopTab === 'sell'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Sell Catch ({caughtFish.length + sellableSlots.length})
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setShopTab('buy')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  effectiveShopTab === 'buy'
                    ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Buy Supplies
              </button>
              <button
                type="button"
                onClick={() => setShopTab('bait')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  effectiveShopTab === 'bait'
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Bait &amp; Rods
              </button>
              <button
                type="button"
                onClick={() => setShopTab('sell')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  effectiveShopTab === 'sell'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Sell ({sellableSlots.length + caughtFish.length})
              </button>
              <button
                type="button"
                onClick={() => setShopTab('bags')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  effectiveShopTab === 'bags'
                    ? 'bg-indigo-500/20 border-indigo-400 text-indigo-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Upgrade Bag
              </button>
            </div>
          )}

          {effectiveShopTab === 'bait' && (
            <div className="space-y-4">
              {/* Specialized Fishing Baits */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                  Fishing Baits · Control Fish vs. Water Wildkin Odds
                </div>
                {(['river_worm', 'honey_grub', 'shimmer_lure', 'aether_bait'] as const).map((bId) => {
                  const item = ITEMS[bId];
                  const baitDef = FISHING_BAIT_DEFS[bId];
                  const owned = inventory.find((s) => s.itemId === bId)?.quantity ?? 0;
                  const bagFullForNew = owned === 0 && usedSlots >= bagCapacity;
                  const canAfford = gold >= item.price && !bagFullForNew;
                  return (
                    <div
                      key={bId}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/85 border border-slate-700"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.iconColor }} />
                          <span className="font-bold text-sm text-white">{item.name}</span>
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-950 border"
                            style={{ color: baitDef.accentHex, borderColor: baitDef.accentHex }}
                          >
                            {baitDef.tagline}
                          </span>
                          <span className="text-[11px] text-slate-400">(Owned: {owned})</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuy(bId)}
                        className="px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-bold text-xs shrink-0 cursor-pointer"
                      >
                        {bagFullForNew ? 'Pack Full' : `${item.price} G`}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Tiered Upgradeable Fishing Rods */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <span>Upgradeable Fishing Rods</span>
                  <span className="font-mono-num text-sky-300">Your Fishing Lv.{fishingLevel}</span>
                </div>
                {FISHING_ROD_TIERS.filter((r) => r.tier > 1).map((rod) => {
                  const item = ITEMS[rod.id];
                  const owned = inventory.some((s) => s.itemId === rod.id && s.quantity > 0);
                  const missingStarter = !hasStarterRod;
                  const levelLocked = fishingLevel < rod.minFishingLevel;
                  const canBuy = !owned && !missingStarter && !levelLocked && gold >= rod.price;
                  return (
                    <div
                      key={rod.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/85 border border-slate-700"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: rod.accentHex }} />
                          <span className="font-bold text-sm text-white">{rod.name}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-sky-300 border border-sky-500/40">
                            Req. Fishing Lv.{rod.minFishingLevel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>
                        {missingStarter && !owned && (
                          <p className="text-[11px] text-amber-300 mt-1 font-semibold">
                            Earn the starter Reed Fishing Rod from Old Angler Finn’s quest first!
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => onBuy(rod.id)}
                        className="px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-45 text-slate-950 font-bold text-xs shrink-0 cursor-pointer"
                      >
                        {owned
                          ? 'OWNED ✓'
                          : missingStarter
                            ? 'Needs Reed Rod'
                            : levelLocked
                              ? `Lv.${rod.minFishingLevel} Req`
                              : `${rod.price} G`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {effectiveShopTab === 'buy' && (
            <div className="space-y-2">
              {SHOP_ITEM_IDS.map((id) => {
                const item = ITEMS[id];
                const owned = inventory.find((s) => s.itemId === id)?.quantity ?? 0;
                const bagFullForNew = owned === 0 && usedSlots >= bagCapacity;
                const canAfford = gold >= item.price && !bagFullForNew;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/80 border border-slate-700"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.iconColor }} />
                        <span className="font-bold text-sm text-white">{item.name}</span>
                        <span className="text-[11px] text-slate-400">(Owned: {owned})</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuy(id)}
                      className="shrink-0 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-xs cursor-pointer"
                    >
                      {bagFullForNew ? 'Bag Full' : `Buy · ${item.price}G`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {effectiveShopTab === 'sell' && (
            <div className="space-y-3">
              {/* Caught Fish Selling Section (Individually Weighted, Non-Stacking!) */}
              {caughtFish.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                      <Fish className="w-3.5 h-3.5" /> Fresh Catch ({caughtFish.length})
                    </span>
                    {caughtFish.length > 1 && onSellAllFish && (
                      <button
                        type="button"
                        onClick={onSellAllFish}
                        className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-[11px] cursor-pointer"
                      >
                        Sell All Fish · +{caughtFish.reduce((sum, f) => sum + getFishSellPrice(f), 0)}G
                      </button>
                    )}
                  </div>
                  {caughtFish.map((fish) => {
                    const def = FISH_SPECIES[fish.speciesId];
                    if (!def) return null;
                    const price = getFishSellPrice(fish);
                    return (
                      <div
                        key={fish.uid}
                        className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border ${
                          fish.isTrophy
                            ? 'bg-amber-950/25 border-amber-400/50'
                            : 'bg-sky-950/25 border-sky-500/35'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: def.accentColor }} />
                            <span className="font-bold text-sm text-white">{def.name}</span>
                            <span className="font-mono-num text-xs text-sky-300 font-bold">
                              {formatFishWeight(fish.weightLb)} · {fish.lengthIn}&quot;
                            </span>
                            {fish.isTrophy && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/40 font-bold">
                                ★ TROPHY
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Caught in {fish.caughtZone} · {def.rarity}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSellFish?.(fish.uid)}
                          className="shrink-0 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                        >
                          Sell · +{price}G
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {sellableSlots.length === 0 && caughtFish.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-6">
                  Nothing to sell right now. Go fishing for fresh catches or mine ores from veins across Solara to sell here for Gold!
                </p>
              ) : (
                sellableSlots.map((slot) => {
                  const item = ITEMS[slot.itemId];
                  if (!item) return null;
                  const unitPrice = getItemSellPrice(slot.itemId);
                  return (
                    <div
                      key={slot.itemId}
                      className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${
                        item.category === 'ore'
                          ? 'bg-amber-950/25 border-amber-500/45'
                          : 'bg-slate-900/80 border-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.iconColor }} />
                          <span className="font-bold text-sm text-white">{item.name}</span>
                          <span className="font-mono-num text-xs text-amber-300">×{slot.quantity}</span>
                          {item.category === 'ore' && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                              ORE
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSell?.(slot.itemId, 1)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                        >
                          Sell 1 · +{unitPrice}G
                        </button>
                        {slot.quantity > 1 && (
                          <button
                            type="button"
                            onClick={() => onSell?.(slot.itemId, slot.quantity)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                          >
                            All · +{unitPrice * slot.quantity}G
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {effectiveShopTab === 'bags' && (
            <div className="space-y-2.5">
              {([2, 3, 4] as const).map((tierNum) => {
                const tier = BAG_TIERS[tierNum];
                const owned = bagTier >= tierNum;
                const prevOwned = bagTier === tierNum - 1;
                const canBuy = !owned && prevOwned && gold >= tier.price;
                return (
                  <div
                    key={tierNum}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border ${
                      owned
                        ? 'bg-emerald-950/30 border-emerald-500/45'
                        : 'bg-slate-900/85 border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-sm text-white">{tier.name}</span>
                        <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-mono-num text-[11px] font-bold">
                          {tier.slots} Slots
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{tier.description}</p>
                    </div>
                    {owned ? (
                      <span className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold text-xs shrink-0">
                        Owned ✓
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => onUpgradeBag?.(tierNum)}
                        className="px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
                      >
                        {!prevOwned ? 'Requires Prev Tier' : `Upgrade · ${tier.price}G`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : selectedItem && selectedSlot ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-emerald-950/40 border border-emerald-400/50">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: selectedItem.iconColor }} />
                <span className="font-bold text-sm text-white">
                  Use {selectedItem.name} <span className="text-amber-300 font-mono-num">(×{selectedSlot.quantity})</span>
                </span>
              </div>
              <p className="text-xs text-emerald-200/80 mt-0.5">Select a Wildkin from your team below:</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedItemId(null)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 cursor-pointer shrink-0"
            >
              ← Back to Pack
            </button>
          </div>

          {party.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">You don’t have any Wildkins yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {party.map((kin, idx) => {
                const sp = SPECIES[kin.speciesId];
                const check = canApplyItemToKin(selectedItem.id, kin);
                const hpPct = Math.max(0, Math.min(100, Math.round((kin.currentHp / Math.max(1, kin.maxHp)) * 100)));
                return (
                  <button
                    key={kin.uid}
                    type="button"
                    disabled={!check.ok}
                    onClick={() => {
                      if (selectedItem.category === 'fruit' || selectedItem.category === 'mushroom') {
                        onEquipFruit?.(idx, selectedItem.id);
                        setSelectedItemId(null);
                      } else if (selectedItem.category === 'shard') {
                        onUseShard?.(idx, selectedItem.id);
                        setSelectedItemId(null);
                      } else {
                        onUseMedicine?.(idx, selectedItem.id);
                      }
                    }}
                    className={`p-3 rounded-xl border text-left flex items-center gap-3 transition ${
                      check.ok
                        ? 'bg-slate-900/90 hover:bg-emerald-950/50 border-emerald-500/60 hover:border-emerald-300 cursor-pointer'
                        : 'bg-slate-900/50 border-slate-800 opacity-55 cursor-not-allowed'
                    }`}
                  >
                    <img
                      src={`/sprites/${sp.spriteKey}.png?v=hd2`}
                      alt={sp.name}
                      className={`w-12 h-12 object-contain shrink-0 ${kin.currentHp <= 0 ? 'grayscale opacity-60' : ''}`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-white truncate">{getDisplayName(kin)}</span>
                        <span className="font-mono-num text-xs text-amber-300 shrink-0">Lv.{kin.level}</span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
                        <div
                          className={`h-full transition-all ${
                            hpPct > 50 ? 'bg-emerald-400' : hpPct > 22 ? 'bg-amber-400' : 'bg-rose-500'
                          }`}
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between mt-1 text-[11px]">
                        <span className="font-mono-num text-slate-300">
                          {kin.currentHp}/{kin.maxHp} HP
                          {kin.status !== 'None' ? ` · ${kin.status}` : ''}
                        </span>
                        <span className={check.ok ? 'text-emerald-300 font-bold' : 'text-slate-400'}>
                          {check.ok ? 'Click to Use' : check.reason}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All'],
                ['fish', `Fish (${caughtFish.length})`],
                ['maps', `Treasure Maps (${treasureMaps.length})`],
                ['tool', 'Tools'],
                ['ore', 'Ores'],
                ['medicine', 'Medicine'],
                ['core', 'Prisms'],
                ['shard', 'Shards'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setBagFilter(k)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  bagFilter === k
                    ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {bagFilter === 'fish' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {caughtFish.length === 0 ? (
                <p className="text-xs text-slate-400 col-span-2 text-center py-6 leading-relaxed">
                  No caught fish in your creel yet! Cast your Fishing Rod into ponds, brooks, lakes, or coastal waters to catch 10 distinct species of fish—each with its own unique weight &amp; length!
                </p>
              ) : (
                caughtFish.map((fish) => {
                  const def = FISH_SPECIES[fish.speciesId];
                  if (!def) return null;
                  const val = getFishSellPrice(fish);
                  return (
                    <div
                      key={fish.uid}
                      className={`p-3 rounded-xl border text-left space-y-1 ${
                        fish.isTrophy
                          ? 'bg-amber-950/25 border-amber-400/50'
                          : 'bg-sky-950/25 border-sky-500/35'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-white flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: def.accentColor }} />
                          {def.name}
                        </span>
                        <span className="font-mono-num text-[11px] font-bold text-amber-300">
                          ~{val}G
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                        <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono-num text-sky-200 font-bold">
                          {formatFishWeight(fish.weightLb)}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono-num text-slate-200">
                          {fish.lengthIn}&quot;
                        </span>
                        {fish.isTrophy && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/40 font-bold text-[10px]">
                            ★ TROPHY
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug">{def.cookingNote}</p>
                      <div className="text-[10px] text-slate-500">Caught in {fish.caughtZone} · Sell at any Merchant</div>
                    </div>
                  );
                })
              )}
            </div>
          ) : bagFilter === 'maps' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {treasureMaps.length === 0 ? (
                <p className="text-xs text-slate-400 col-span-2 text-center py-6 leading-relaxed">
                  No Treasure Maps yet! Wild Wildkins have a rare 5% chance to drop a tiered Treasure Map when defeated, and bottled maps occasionally wash up across Solara’s routes, brooks, and ore veins!
                </p>
              ) : (
                treasureMaps.map((tm) => {
                  const meta = TREASURE_TIER_META[tm.tier];
                  const spot = DIG_SPOT_BY_ID[tm.spotId];
                  return (
                    <button
                      key={tm.uid}
                      type="button"
                      onClick={() => onOpenTreasureMap?.(tm)}
                      className="p-3 rounded-xl bg-amber-950/30 hover:bg-amber-950/50 border border-amber-400/45 hover:border-amber-300 text-left transition cursor-pointer space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${meta.badgeClass}`}>
                          {meta.shortLabel}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400/20 text-amber-200 border border-amber-400/40">
                          View Map
                        </span>
                      </div>
                      <div className="font-bold text-sm text-white flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        {meta.name}
                      </div>
                      <p className="text-[11px] text-slate-300 italic line-clamp-2">
                        “{spot?.regionClue ?? 'An inked parchment map pointing to buried treasure.'}”
                      </p>
                      <div className="text-[10px] text-slate-400">Found in: {tm.foundIn}</div>
                    </button>
                  );
                })
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {bagFilter === 'all' &&
                treasureMaps.map((tm) => {
                  const meta = TREASURE_TIER_META[tm.tier];
                  return (
                    <button
                      key={tm.uid}
                      type="button"
                      onClick={() => onOpenTreasureMap?.(tm)}
                      className="p-3 rounded-xl bg-amber-950/25 hover:bg-amber-950/45 border border-amber-400/45 hover:border-amber-300 text-left transition cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-white flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: meta.accentHex }} />
                          {meta.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 border border-amber-400/40 font-bold">
                          View Map
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        {meta.shortLabel} · Open parchment to locate the crimson ✕ and dig with your Shovel!
                      </p>
                    </button>
                  );
                })}
              {bagFilter === 'all' &&
                caughtFish.map((fish) => {
                  const def = FISH_SPECIES[fish.speciesId];
                  if (!def) return null;
                  const val = getFishSellPrice(fish);
                  return (
                    <div
                      key={fish.uid}
                      className={`p-3 rounded-xl border text-left ${
                        fish.isTrophy
                          ? 'bg-amber-950/25 border-amber-400/45'
                          : 'bg-sky-950/20 border-sky-500/35'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-white flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: def.accentColor }} />
                          {def.name}
                        </span>
                        <span className="font-mono-num text-[11px] font-bold text-sky-300">
                          {formatFishWeight(fish.weightLb)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        {fish.lengthIn}&quot; · {fish.isTrophy ? '★ Trophy Catch · ' : ''}~{val}G at Merchant ({fish.caughtZone})
                      </p>
                    </div>
                  );
                })}
              {filteredBag.length === 0 && (bagFilter !== 'all' || (treasureMaps.length === 0 && caughtFish.length === 0)) ? (
                <p className="text-sm text-slate-400 col-span-2 text-center py-6">
                  No items in this category yet.
                </p>
              ) : (
                filteredBag.map((slot) => {
                  const item = ITEMS[slot.itemId];
                  if (!item) return null;
                  const isTool = item.category === 'tool' && Boolean(onUseTool);
                  const isUsableOnKin =
                    (item.category === 'medicine' && Boolean(onUseMedicine)) ||
                    (item.category === 'shard' && Boolean(onUseShard)) ||
                    ((item.category === 'fruit' || item.category === 'mushroom') && Boolean(onEquipFruit));
                  const goldVal = getItemSellPrice(slot.itemId) || item.price || 0;
                  if (isTool) {
                    return (
                      <button
                        key={slot.itemId}
                        type="button"
                        onClick={() => {
                          if (
                            slot.itemId === 'reed_rod' ||
                            slot.itemId === 'iron_pickaxe' ||
                            slot.itemId === 'iron_shovel'
                          ) {
                            onUseTool?.(slot.itemId);
                          }
                        }}
                      className="p-2.5 rounded-xl bg-sky-950/45 hover:bg-sky-900/55 border border-sky-400/60 hover:border-sky-300 text-left flex items-start justify-between gap-2.5 transition cursor-pointer group"
                    >
                      <ItemIcon item={item} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="font-bold text-sm text-white">{item.name}</span>
                          <span className="px-1.5 py-0.5 rounded bg-sky-500/25 border border-sky-400/60 text-[10px] font-bold text-sky-200">
                            Use Tool ▸
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5 leading-snug">{item.description}</p>
                        {goldVal > 0 && (
                          <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-mono-num font-bold text-amber-300/90">
                            <Coins className="w-3 h-3" /> Value: {goldVal}G
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] font-bold text-sky-300 shrink-0">TOOL</span>
                    </button>
                  );
                }
                if (isUsableOnKin) {
                  return (
                    <button
                      key={slot.itemId}
                      type="button"
                      onClick={() => setSelectedItemId(slot.itemId)}
                      className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800/95 border border-emerald-500/45 hover:border-emerald-300 text-left flex items-start justify-between gap-2.5 transition cursor-pointer group"
                    >
                      <ItemIcon item={item} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="font-bold text-sm text-white">{item.name}</span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-bold text-emerald-300 group-hover:bg-emerald-500/35">
                            Use ▸
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 leading-snug">{item.description}</p>
                        {goldVal > 0 && (
                          <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-mono-num font-bold text-amber-300/90">
                            <Coins className="w-3 h-3" /> {goldVal}G each
                          </div>
                        )}
                      </div>
                      <span className="font-mono-num font-bold text-sm text-amber-300 shrink-0">×{slot.quantity}</span>
                    </button>
                  );
                }
                const sellVal = getItemSellPrice(slot.itemId);
                return (
                  <div
                    key={slot.itemId}
                    className={`p-2.5 rounded-xl border flex items-start justify-between gap-2.5 ${
                      item.category === 'ore'
                        ? 'bg-amber-950/25 border-amber-500/40'
                        : 'bg-slate-900/75 border-slate-700/80'
                    }`}
                  >
                    <ItemIcon item={item} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className="font-bold text-sm text-white">{item.name}</span>
                        <span className="text-[10px] text-amber-300/85 font-medium">
                          {item.category === 'ore' ? 'Ore' : 'Battle item'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 leading-snug">{item.description}</p>
                      {(sellVal > 0 || goldVal > 0) && (
                        <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-mono-num font-bold text-amber-300/90">
                          <Coins className="w-3 h-3" /> {sellVal > 0 ? `Sells: ${sellVal}G` : `Value: ${goldVal}G`}
                        </div>
                      )}
                    </div>
                    <span className="font-mono-num font-bold text-sm text-amber-300 shrink-0">×{slot.quantity}</span>
                  </div>
                );
              })
            )}
          </div>
          )}
        </div>
      )}
    </RpgDialog>
  );
};

// -----------------------------------------------------------------------------
// 5. Solara World Map, 8-Sigil Case & Ancient Waystone Network
// -----------------------------------------------------------------------------
const ALL_SIGILS = [
  'Sunmeadow Gale Sigil',
  'Millbrook Verdant Sigil',
  'Rustcanyon Terra Sigil',
  'Bogveil Venom Sigil',
  'Tidewatch Coast Sigil',
  'Frostspire Glacier Sigil',
  'Cinderpeak Ember Sigil',
  'Eclipse Gloom Sigil',
  'Celestial Summit Crown',
];

export const WaystoneModal: React.FC<{
  open: boolean;
  onClose: () => void;
  currentMap: MapId;
  starterChosen: boolean;
  sigils: string[];
  caughtCount: number;
  onTravel: (mapId: MapId, x: number, y: number) => void;
}> = ({ open, onClose, currentMap, starterChosen, sigils, caughtCount, onTravel }) => {
  const destinations: Array<{ mapId: MapId; zone: string; name: string; desc: string; x: number; y: number; color: string }> = [
    { mapId: 'sunmeadow_village', zone: 'Zone 1', name: 'Sunmeadow Village', desc: 'Wildbound Guildhall & Sanctuary Lodge', x: 12, y: 12, color: '#4ade80' },
    { mapId: 'route_1', zone: 'Zone 1', name: 'Route 1: Dewdrop Trail', desc: 'Lv. 1–3 · Crossroads, Orchard & Brook Hollow', x: 20, y: 16, color: '#86efac' },
    { mapId: 'sunlit_clearing', zone: 'Zone 1', name: 'Sunlit Clearing', desc: 'Lv. 2–5 · Trial 1 (Warden Vance) & Elder Hollow', x: 18, y: 24, color: '#34d399' },
    { mapId: 'whispering_woods', zone: 'Zone 2', name: 'Whispering Woods', desc: 'Lv. 5–11 · Deep Canopy & Rare Morphkin', x: 20, y: 28, color: '#22c55e' },
    { mapId: 'millbrook_town', zone: 'Zone 2', name: 'Millbrook Town', desc: 'Shard Mart & Trial 2 (Verdant Sanctum)', x: 12, y: 12, color: '#10b981' },
    { mapId: 'rustcanyon_trail', zone: 'Zone 3', name: 'Rustcanyon Trail', desc: 'Lv. 11–16 · Quartz Mesa & Trial 3 (Warden Brockton)', x: 18, y: 11, color: '#f59e0b' },
    { mapId: 'bogveil_marsh', zone: 'Zone 4', name: 'Bogveil Marsh', desc: 'Lv. 16–22 · Alchespire Mire & Trial 4 (Warden Vespera)', x: 12, y: 11, color: '#a855f7' },
    { mapId: 'sunken_coast', zone: 'Zone 5', name: 'Sunken Coast', desc: 'Lv. 22–28 · Trial 5 (Marina) & Mythic Thalassor', x: 12, y: 12, color: '#0ea5e9' },
    { mapId: 'frostspire_pass', zone: 'Zone 6', name: 'Frostspire Pass', desc: 'Lv. 28–35 · Trial 6 (Boreas) & Mythic Verdanox', x: 12, y: 12, color: '#67e8f9' },
    { mapId: 'cinderpeak_wastes', zone: 'Zone 7', name: 'Cinderpeak & Eclipse', desc: 'Lv. 36–46 · Trials 7 & 8 + Solarius, Vortexia & Umbrath', x: 12, y: 12, color: '#f97316' },
    { mapId: 'astral_summit', zone: 'Zone 8', name: 'Astral Ruins & Summit', desc: 'Lv. 44–58 · Champion Aurelia & #100 Aetherion', x: 11, y: 15, color: '#f472b6' },
  ];

  return (
    <RpgDialog
      open={open}
      onClose={onClose}
      title="SOLARA WORLD MAP & SIGIL CASE"
      subtitle={`All 8 Biomes Live · ${sigils.length}/9 Trials & Crown · ${caughtCount}/${SPECIES_LIST.length} Wildkins Bound`}
    >
      {/* 8-Sigil & Champion Crown Case */}
      <div className="mb-4 p-3 rounded-xl bg-slate-900/90 border border-amber-500/35">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
            <Award className="w-4 h-4" /> Solara Sigil Case ({sigils.length} / 9)
          </span>
          <span className="text-[11px] text-slate-400">Defeat Trial Wardens across all 8 Biomes</span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
          {ALL_SIGILS.map((s) => {
            const earned = sigils.includes(s);
            return (
              <div
                key={s}
                title={s}
                className={`p-1.5 rounded-lg text-center border text-[9px] font-bold leading-tight ${
                  earned
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-950/70 border-slate-800 text-slate-600'
                }`}
              >
                <Award className={`w-4 h-4 mx-auto mb-0.5 ${earned ? 'text-amber-300' : 'text-slate-700'}`} />
                {s.split(' ')[0]}
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive 8-Biome Waystone Fast Travel */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
          <Compass className="w-4 h-4" /> Ancient Waystone Network
        </span>
        {!starterChosen && (
          <span className="text-[11px] text-amber-300">Complete your Bonding Rite at the Wildbound Guildhall to unlock fast travel!</span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {destinations.map((d) => {
          const isHere = d.mapId === currentMap;
          return (
            <button
              key={d.mapId}
              type="button"
              disabled={!starterChosen || isHere}
              onClick={() => onTravel(d.mapId, d.x, d.y)}
              className={`flex items-center justify-between gap-2 p-3 rounded-xl border text-left transition cursor-pointer ${
                isHere
                  ? 'bg-sky-900/50 border-sky-400'
                  : 'bg-slate-900/85 hover:bg-slate-800 disabled:opacity-45 border-slate-700 hover:border-sky-400/60'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800" style={{ color: d.color }}>
                    {d.zone}
                  </span>
                  <span className="font-bold text-white text-xs truncate">{d.name}</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 truncate">{d.desc}</div>
              </div>
              <span className="text-[11px] font-bold text-sky-300 shrink-0 flex items-center gap-1">
                {isHere ? <><MapPin className="w-3.5 h-3.5 text-amber-300" /> Here</> : 'Warp →'}
              </span>
            </button>
          );
        })}
      </div>
    </RpgDialog>
  );
};
