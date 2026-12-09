import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Layers,
  Map as MapIcon,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MAPS, type EncounterEntry } from '../game/maps';
import { ELEMENT_META } from '../shared/elements';
import { SPECIES, SPECIES_LIST } from '../shared/species';
import type { MapId, RarityTier } from '../shared/types';

const RARITY_ORDER: RarityTier[] = ['Common', 'Uncommon', 'Rare', 'Ultra Rare', 'Starter', 'Mythic'];

const RARITY_STYLES: Record<RarityTier, { bg: string; text: string; border: string }> = {
  Common:      { bg: 'bg-emerald-500/20', text: 'text-emerald-300', border: 'border-emerald-400/50' },
  Uncommon:    { bg: 'bg-sky-500/20',     text: 'text-sky-300',     border: 'border-sky-400/50' },
  Rare:        { bg: 'bg-violet-500/20',  text: 'text-violet-300',  border: 'border-violet-400/50' },
  'Ultra Rare':{ bg: 'bg-amber-500/20',   text: 'text-amber-300',   border: 'border-amber-400/50' },
  Starter:     { bg: 'bg-orange-500/20',  text: 'text-orange-300',  border: 'border-orange-400/50' },
  Mythic:      { bg: 'bg-rose-500/20',    text: 'text-rose-300',    border: 'border-rose-400/50' },
};

const WILD_MAP_IDS: MapId[] = [
  'sunmeadow_village',
  'route_1',
  'sunlit_clearing',
  'whispering_woods',
  'rustcanyon_trail',
  'bogveil_marsh',
  'sunken_coast',
  'frostspire_pass',
  'cinderpeak_wastes',
  'astral_summit',
];

const PLANNER_STORAGE_KEY = 'wildbound_custom_planner_v1';

interface SavedPlannerState {
  rarities: Record<string, RarityTier>;
  zoneEncounters: Record<string, EncounterEntry[]>;
}

function loadDefaultRarities(): Record<string, RarityTier> {
  const out: Record<string, RarityTier> = {};
  for (const sp of SPECIES_LIST) out[sp.id] = sp.rarity;
  return out;
}

function loadDefaultZones(): Record<string, EncounterEntry[]> {
  const out: Record<string, EncounterEntry[]> = {};
  for (const id of WILD_MAP_IDS) {
    out[id] = MAPS[id].encounters.map((e) => ({ ...e }));
  }
  return out;
}

function loadPlannerState(): SavedPlannerState {
  const defR = loadDefaultRarities();
  const defZ = loadDefaultZones();
  try {
    const raw = localStorage.getItem(PLANNER_STORAGE_KEY);
    if (!raw) return { rarities: defR, zoneEncounters: defZ };
    const parsed = JSON.parse(raw) as Partial<SavedPlannerState>;
    return {
      rarities: { ...defR, ...(parsed.rarities ?? {}) },
      zoneEncounters: { ...defZ, ...(parsed.zoneEncounters ?? {}) },
    };
  } catch {
    return { rarities: defR, zoneEncounters: defZ };
  }
}

export const WildkinPlanner: React.FC = () => {
  const initial = useMemo(() => loadPlannerState(), []);
  const [tab, setTab] = useState<'tiers' | 'poster' | 'zones'>('tiers');
  const [rarities, setRarities] = useState<Record<string, RarityTier>>(initial.rarities);
  const [zoneEncounters, setZoneEncounters] = useState<Record<string, EncounterEntry[]>>(
    initial.zoneEncounters,
  );
  const [selectedMapId, setSelectedMapId] = useState<MapId>('sunmeadow_village');
  const [search, setSearch] = useState('');
  const [rarityFilter, setRarityFilter] = useState<RarityTier | 'ALL' | 'NEW20'>('ALL');
  const [copied, setCopied] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);

  const persist = (nextR: Record<string, RarityTier>, nextZ: Record<string, EncounterEntry[]>) => {
    try {
      localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify({ rarities: nextR, zoneEncounters: nextZ }));
    } catch {
      // ignore storage errors
    }
  };

  const setSpeciesRarity = (id: string, tier: RarityTier) => {
    const next = { ...rarities, [id]: tier };
    setRarities(next);
    persist(next, zoneEncounters);
  };

  const cycleSpeciesRarity = (id: string) => {
    const curr = rarities[id] ?? 'Common';
    const nextTier = RARITY_ORDER[(RARITY_ORDER.indexOf(curr) + 1) % RARITY_ORDER.length];
    setSpeciesRarity(id, nextTier);
  };

  const currentZoneList = zoneEncounters[selectedMapId] ?? [];
  const totalWeight = currentZoneList.reduce((acc, e) => acc + e.weight, 0);

  const addToZone = (mapId: MapId, speciesId: string) => {
    const list = zoneEncounters[mapId] ?? [];
    if (list.some((e) => e.speciesId === speciesId)) return;
    const avgMin = list.length > 0 ? list[0].minLevel : 1;
    const avgMax = list.length > 0 ? list[0].maxLevel : 2;
    const nextZ = {
      ...zoneEncounters,
      [mapId]: [...list, { speciesId, minLevel: avgMin, maxLevel: avgMax, weight: 15 }],
    };
    setZoneEncounters(nextZ);
    persist(rarities, nextZ);
  };

  const toggleInZone = (speciesId: string) => {
    const exists = currentZoneList.some((e) => e.speciesId === speciesId);
    let nextList: EncounterEntry[];
    if (exists) {
      nextList = currentZoneList.filter((e) => e.speciesId !== speciesId);
    } else {
      const avgMin = currentZoneList.length > 0 ? currentZoneList[0].minLevel : 1;
      const avgMax = currentZoneList.length > 0 ? currentZoneList[0].maxLevel : 2;
      nextList = [...currentZoneList, { speciesId, minLevel: avgMin, maxLevel: avgMax, weight: 15 }];
    }
    const nextZ = { ...zoneEncounters, [selectedMapId]: nextList };
    setZoneEncounters(nextZ);
    persist(rarities, nextZ);
  };

  const updateEncounterField = (
    speciesId: string,
    field: 'minLevel' | 'maxLevel' | 'weight',
    value: number,
  ) => {
    const clamped = Math.max(1, Math.min(field === 'weight' ? 100 : 80, Math.round(value) || 1));
    const nextList = currentZoneList.map((e) => {
      if (e.speciesId !== speciesId) return e;
      const updated = { ...e, [field]: clamped };
      if (updated.maxLevel < updated.minLevel) updated.maxLevel = updated.minLevel;
      return updated;
    });
    const nextZ = { ...zoneEncounters, [selectedMapId]: nextList };
    setZoneEncounters(nextZ);
    persist(rarities, nextZ);
  };

  const handleReset = () => {
    const defR = loadDefaultRarities();
    const defZ = loadDefaultZones();
    setRarities(defR);
    setZoneEncounters(defZ);
    persist(defR, defZ);
  };

  const handleCopyExport = async () => {
    const changedRarities: Record<string, RarityTier> = {};
    for (const sp of SPECIES_LIST) {
      if (rarities[sp.id] !== sp.rarity) changedRarities[sp.id] = rarities[sp.id];
    }
    const payload = {
      changedRarities,
      zoneEncounters,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      alert('Copy failed — check browser clipboard permission.');
    }
  };

  const filteredSpecies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SPECIES_LIST.filter((sp) => {
      const r = rarities[sp.id] ?? sp.rarity;
      if (rarityFilter === 'NEW20' && sp.dexNumber < 121) return false;
      if (rarityFilter !== 'ALL' && rarityFilter !== 'NEW20' && r !== rarityFilter) return false;
      if (!q) return true;
      return (
        sp.name.toLowerCase().includes(q) ||
        sp.elements.some((el) => el.toLowerCase().includes(q)) ||
        String(sp.dexNumber).padStart(3, '0').includes(q)
      );
    });
  }, [search, rarityFilter, rarities]);

  const counts = useMemo(() => {
    const c: Record<RarityTier, number> = {
      Common: 0, Uncommon: 0, Rare: 0, 'Ultra Rare': 0, Starter: 0, Mythic: 0,
    };
    for (const sp of SPECIES_LIST) c[rarities[sp.id] ?? sp.rarity] += 1;
    return c;
  }, [rarities]);

  return (
    <div className="min-h-screen bg-[#070c16] text-slate-100 pb-12">
      {/* Top Sticky Toolbar */}
      <header className="sticky top-0 z-30 bg-slate-950/92 backdrop-blur-md border-b border-slate-800 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Game
            </a>
            <div>
              <h1 className="font-display font-extrabold text-base sm:text-xl text-amber-300 tracking-wider">
                WILDBOUND · 140-WILDKIN RARITY &amp; ZONE PLANNER
              </h1>
              <p className="text-[11px] text-slate-400">
                Click any Wildkin’s rarity badge to change it, or switch to Zone Editor to pick which Wildkins spawn in each area’s grass.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
            </button>
            <button
              type="button"
              onClick={handleCopyExport}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied! Paste to Antigravity' : 'Copy My Changes'}
            </button>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="max-w-7xl mx-auto mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('tiers')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition ${
              tab === 'tiers'
                ? 'bg-amber-400 text-slate-950 shadow'
                : 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" /> 1. Drag &amp; Drop Rarity Tiers
          </button>
          <button
            type="button"
            onClick={() => setTab('poster')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition ${
              tab === 'poster'
                ? 'bg-emerald-400 text-slate-950 shadow'
                : 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" /> 2. Full 140-Wildkin Poster
          </button>
          <button
            type="button"
            onClick={() => setTab('zones')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition ${
              tab === 'zones'
                ? 'bg-sky-400 text-slate-950 shadow'
                : 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
            }`}
          >
            <MapIcon className="w-4 h-4" /> 3. Zone &amp; Grass Encounter Picker (10 Areas)
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-5">
        {tab === 'tiers' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900/80 border border-slate-800 px-3.5 py-2.5 text-xs text-slate-300">
              <span>
                <strong className="text-amber-300">Drag &amp; drop</strong> any Wildkin card into a rarity row below (or click a card to cycle its tier).
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by name or element..."
                className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white w-52"
              />
            </div>

            {RARITY_ORDER.map((tier) => {
              const st = RARITY_STYLES[tier];
              const q = search.trim().toLowerCase();
              const tierSpecies = SPECIES_LIST.filter((sp) => {
                if ((rarities[sp.id] ?? sp.rarity) !== tier) return false;
                if (!q) return true;
                return (
                  sp.name.toLowerCase().includes(q) ||
                  sp.elements.some((el) => el.toLowerCase().includes(q)) ||
                  String(sp.dexNumber).padStart(3, '0').includes(q)
                );
              });
              const isDropTarget = dragOverTarget === `tier:${tier}`;
              return (
                <section
                  key={tier}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverTarget(`tier:${tier}`);
                  }}
                  onDragLeave={() => {
                    if (dragOverTarget === `tier:${tier}`) setDragOverTarget(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = e.dataTransfer.getData('text/plain') || draggedId;
                    if (id) setSpeciesRarity(id, tier);
                    setDraggedId(null);
                    setDragOverTarget(null);
                  }}
                  className={`rounded-2xl border-2 p-3 transition ${
                    isDropTarget
                      ? 'bg-amber-500/15 border-amber-300 scale-[1.005]'
                      : `bg-slate-900/75 ${st.border}`
                  }`}
                >
                  <div className="flex items-center justify-between mb-2.5 px-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-lg border text-xs font-extrabold uppercase tracking-wider ${st.bg} ${st.text} ${st.border}`}>
                        {tier}
                      </span>
                      <span className="text-xs text-slate-400 font-mono-num">
                        {tierSpecies.length} Wildkins
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">Drop here to set {tier}</span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 min-h-[76px]">
                    {tierSpecies.map((sp) => (
                      <div
                        key={sp.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', sp.id);
                          setDraggedId(sp.id);
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverTarget(null);
                        }}
                        onClick={() => cycleSpeciesRarity(sp.id)}
                        title={`#${String(sp.dexNumber).padStart(3, '0')} ${sp.name} (${sp.elements.join('/')}) — Drag to another tier or click to cycle`}
                        className={`rounded-xl bg-slate-950/85 border p-1.5 flex flex-col items-center text-center cursor-grab active:cursor-grabbing hover:border-amber-400/80 transition ${
                          sp.dexNumber >= 121 ? 'border-emerald-400/60' : 'border-slate-800'
                        }`}
                      >
                        <img
                          src={`/sprites/${sp.spriteKey}.png`}
                          alt={sp.name}
                          className="w-12 h-12 object-contain pointer-events-none"
                        />
                        <span className="text-[10px] font-bold text-white truncate w-full mt-0.5">
                          {sp.name}
                        </span>
                        <span className="text-[9px] text-slate-400 truncate w-full">
                          {sp.elements[0]}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : tab === 'poster' ? (
          <>
            {/* Filter Bar */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Wildkin by name, element, or #001–#140..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <button
                type="button"
                onClick={() => setRarityFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  rarityFilter === 'ALL' ? 'bg-white text-slate-950' : 'bg-slate-900 text-slate-300 border border-slate-700'
                }`}
              >
                All ({SPECIES_LIST.length})
              </button>
              <button
                type="button"
                onClick={() => setRarityFilter('NEW20')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                  rarityFilter === 'NEW20'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/50'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> New 20 Basic (#121–#140)
              </button>
              {RARITY_ORDER.map((tier) => {
                const st = RARITY_STYLES[tier];
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setRarityFilter(tier)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      rarityFilter === tier
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : `${st.bg} ${st.text} ${st.border}`
                    }`}
                  >
                    {tier} ({counts[tier]})
                  </button>
                );
              })}
            </div>

            {/* 140-Wildkin Clickable Poster Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-3">
              {filteredSpecies.map((sp) => {
                const tier = rarities[sp.id] ?? sp.rarity;
                const st = RARITY_STYLES[tier];
                const bst =
                  sp.baseStats.hp +
                  sp.baseStats.atk +
                  sp.baseStats.def +
                  sp.baseStats.spi +
                  sp.baseStats.res +
                  sp.baseStats.spd;
                return (
                  <div
                    key={sp.id}
                    className={`rounded-xl bg-slate-900/90 border p-2.5 flex flex-col items-center text-center transition hover:scale-[1.02] ${
                      sp.dexNumber >= 121 ? 'border-emerald-400/60' : 'border-slate-700/80'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[10px] font-mono-num text-slate-400">
                      <span>#{String(sp.dexNumber).padStart(3, '0')}</span>
                      <span>BST {bst}</span>
                    </div>
                    <img
                      src={`/sprites/${sp.spriteKey}.png`}
                      alt={sp.name}
                      className="w-20 h-20 object-contain my-1.5 drop-shadow"
                    />
                    <div className="font-bold text-xs text-white truncate w-full">{sp.name}</div>
                    <div className="flex items-center justify-center gap-1 mt-1 flex-wrap">
                      {sp.elements.map((el) => (
                        <span
                          key={el}
                          className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: ELEMENT_META[el].bg, color: ELEMENT_META[el].text }}
                        >
                          {el}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => cycleSpeciesRarity(sp.id)}
                      title="Click to cycle rarity tier"
                      className={`mt-2 w-full py-1 px-2 rounded-lg border text-[10px] font-extrabold uppercase tracking-wide cursor-pointer transition hover:brightness-125 ${st.bg} ${st.text} ${st.border}`}
                    >
                      {tier}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* Tab 2: Zone & Tall-Grass Encounter Editor */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Column: All 10 Built Areas */}
            <div className="lg:col-span-4 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Built Solara Areas ({WILD_MAP_IDS.length})
              </div>
              {WILD_MAP_IDS.map((mapId, idx) => {
                const map = MAPS[mapId];
                const list = zoneEncounters[mapId] ?? [];
                const active = selectedMapId === mapId;
                return (
                  <button
                    key={mapId}
                    type="button"
                    onClick={() => setSelectedMapId(mapId)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverTarget(`zone:${mapId}`);
                    }}
                    onDragLeave={() => {
                      if (dragOverTarget === `zone:${mapId}`) setDragOverTarget(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id = e.dataTransfer.getData('text/plain') || draggedId;
                      if (id) {
                        addToZone(mapId, id);
                        setSelectedMapId(mapId);
                      }
                      setDraggedId(null);
                      setDragOverTarget(null);
                    }}
                    className={`w-full text-left rounded-xl p-3 border transition cursor-pointer ${
                      dragOverTarget === `zone:${mapId}`
                        ? 'bg-amber-500/20 border-amber-300 scale-[1.01]'
                        : active
                          ? 'bg-sky-950/75 border-sky-400 shadow-lg'
                          : 'bg-slate-900/85 border-slate-700/80 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-white">
                        {idx + 1}. {map.name}
                      </span>
                      <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-slate-950 text-sky-300 border border-slate-700">
                        {list.length} species
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{map.subtitle}</div>
                    <div className="flex items-center gap-1 mt-2 flex-wrap">
                      {list.slice(0, 7).map((e) => (
                        <img
                          key={e.speciesId}
                          src={`/sprites/${SPECIES[e.speciesId]?.spriteKey}.png`}
                          alt={e.speciesId}
                          title={`${SPECIES[e.speciesId]?.name} Lv.${e.minLevel}-${e.maxLevel}`}
                          className="w-7 h-7 object-contain rounded bg-slate-950/80 border border-slate-700"
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Column: Selected Zone Lineup + Add/Remove Picker */}
            <div className="lg:col-span-8 space-y-4">
              <div className="rounded-2xl bg-slate-900/90 border border-sky-500/40 p-4">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <h2 className="font-display font-bold text-lg text-sky-300">
                      {MAPS[selectedMapId].name} — Tall Grass Encounters
                    </h2>
                    <p className="text-xs text-slate-400">
                      Adjust Min/Max Level and Spawn Weight below, or click any Wildkin underneath to add/remove it.
                    </p>
                  </div>
                </div>

                {currentZoneList.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    No Wildkins selected for this area yet — click any Wildkin below to add it!
                  </p>
                ) : (
                  <div className="space-y-2">
                    {currentZoneList.map((entry) => {
                      const sp = SPECIES[entry.speciesId];
                      if (!sp) return null;
                      const pct = totalWeight > 0 ? Math.round((entry.weight / totalWeight) * 100) : 0;
                      const tier = rarities[sp.id] ?? sp.rarity;
                      const st = RARITY_STYLES[tier];
                      return (
                        <div
                          key={entry.speciesId}
                          className="rounded-xl bg-slate-950/80 border border-slate-700/80 p-2.5 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-[160px]">
                            <img
                              src={`/sprites/${sp.spriteKey}.png`}
                              alt={sp.name}
                              className="w-10 h-10 object-contain"
                            />
                            <div>
                              <div className="font-bold text-xs text-white flex items-center gap-1.5">
                                {sp.name}
                                <span className={`text-[9px] px-1.5 py-0.5 rounded border ${st.bg} ${st.text} ${st.border}`}>
                                  {tier}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {sp.elements.join(' / ')} · Spawn Odds: <strong className="text-amber-300">{pct}%</strong>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-xs">
                            <label className="flex items-center gap-1 text-slate-300">
                              Min Lv
                              <input
                                type="number"
                                min={1}
                                max={80}
                                value={entry.minLevel}
                                onChange={(e) => updateEncounterField(entry.speciesId, 'minLevel', Number(e.target.value))}
                                className="w-12 px-1.5 py-1 rounded bg-slate-900 border border-slate-700 text-white font-mono-num text-center"
                              />
                            </label>
                            <label className="flex items-center gap-1 text-slate-300">
                              Max Lv
                              <input
                                type="number"
                                min={1}
                                max={80}
                                value={entry.maxLevel}
                                onChange={(e) => updateEncounterField(entry.speciesId, 'maxLevel', Number(e.target.value))}
                                className="w-12 px-1.5 py-1 rounded bg-slate-900 border border-slate-700 text-white font-mono-num text-center"
                              />
                            </label>
                            <label className="flex items-center gap-1 text-slate-300">
                              Weight
                              <input
                                type="number"
                                min={1}
                                max={100}
                                value={entry.weight}
                                onChange={(e) => updateEncounterField(entry.speciesId, 'weight', Number(e.target.value))}
                                className="w-14 px-1.5 py-1 rounded bg-slate-900 border border-slate-700 text-amber-300 font-mono-num text-center"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => toggleInZone(entry.speciesId)}
                              title="Remove from zone"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/60 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Quick Picker to Add/Remove Wildkins */}
              <div className="rounded-2xl bg-slate-900/80 border border-slate-700/80 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Click Any Wildkin to Add / Remove from {MAPS[selectedMapId].name}
                  </span>
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter Wildkins..."
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white w-48"
                  />
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2 max-h-[420px] overflow-y-auto pr-1">
                  {filteredSpecies.map((sp) => {
                    const inZone = currentZoneList.some((e) => e.speciesId === sp.id);
                    const tier = rarities[sp.id] ?? sp.rarity;
                    const st = RARITY_STYLES[tier];
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', sp.id);
                          setDraggedId(sp.id);
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverTarget(null);
                        }}
                        onClick={() => toggleInZone(sp.id)}
                        className={`rounded-xl p-2 border text-center transition cursor-grab active:cursor-grabbing flex flex-col items-center ${
                          inZone
                            ? 'bg-sky-900/60 border-sky-400 ring-1 ring-sky-300'
                            : 'bg-slate-950/70 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <img
                          src={`/sprites/${sp.spriteKey}.png`}
                          alt={sp.name}
                          className="w-12 h-12 object-contain"
                        />
                        <span className="text-[11px] font-bold text-white truncate w-full mt-1">
                          {sp.name}
                        </span>
                        <span className={`text-[9px] mt-0.5 px-1.5 rounded ${st.bg} ${st.text}`}>
                          {tier}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
