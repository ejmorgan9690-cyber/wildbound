import React, { useState } from 'react';
import { CheckCircle2, Compass, KeyRound, Map as MapIcon, ScrollText, Sparkles } from 'lucide-react';
import { RpgDialog } from './RpgDialog';
import { CLUE_SCROLLS } from '../shared/clues';
import { ITEMS } from '../shared/items';
import { getPlayerRank } from '../shared/ranks';
import {
  KEY_ITEMS,
  QUEST_LIST,
  getCurrentQuestStage,
  getDiscoveredClueIds,
  getQuestStageIndex,
  isQuestObjectiveMet,
} from '../shared/quests';
import type { PlayerProgress } from '../shared/types';

interface QuestLogModalProps {
  open: boolean;
  onClose: () => void;
  progress: PlayerProgress;
  onOpenClue: (clueId: string) => void;
}

export const QuestLogModal: React.FC<QuestLogModalProps> = ({
  open,
  onClose,
  progress,
  onOpenClue,
}) => {
  const [tab, setTab] = useState<'active' | 'clues' | 'completed' | 'key_items'>('active');

  const activeQuests = QUEST_LIST.filter(
    (q) => progress.activeQuests.includes(q.id) && !progress.completedQuests.includes(q.id),
  );
  const completedQuests = QUEST_LIST.filter((q) => progress.completedQuests.includes(q.id));
  const ownedKeyItems = progress.keyItems.map((id) => KEY_ITEMS[id]).filter(Boolean);
  const discoveredClueIds = getDiscoveredClueIds(progress);
  const rank = getPlayerRank(progress);

  return (
    <RpgDialog
      open={open}
      onClose={onClose}
      title="WILDBOUND CHRONICLE & CLUE TRAILS"
      subtitle={`Order Rank: ${rank.title} · ${activeQuests.length} Active · ${discoveredClueIds.length} Clues & Maps · ${completedQuests.length}/${QUEST_LIST.length} Done`}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition cursor-pointer flex items-center justify-center gap-1 ${
              tab === 'active'
                ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <ScrollText className="w-3.5 h-3.5 shrink-0" /> Active ({activeQuests.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('clues')}
            className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition cursor-pointer flex items-center justify-center gap-1 ${
              tab === 'clues'
                ? 'bg-orange-500/20 border-orange-400 text-orange-200'
                : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5 shrink-0" /> Clues ({discoveredClueIds.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('completed')}
            className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition cursor-pointer flex items-center justify-center gap-1 ${
              tab === 'completed'
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Done ({completedQuests.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('key_items')}
            className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition cursor-pointer flex items-center justify-center gap-1 ${
              tab === 'key_items'
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 shrink-0" /> Relics ({ownedKeyItems.length})
          </button>
        </div>

        {tab === 'active' && (
          <div className="space-y-2.5">
            {activeQuests.length === 0 ? (
              <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 text-center space-y-1.5">
                <Compass className="w-6 h-6 text-amber-300 mx-auto" />
                <p className="text-sm font-bold text-white">No Active Quests Right Now</p>
                <p className="text-xs text-slate-400">
                  Talk to villagers marked with a glowing <span className="text-sky-300 font-bold">?</span> — including <span className="text-amber-300 font-semibold">Keeper Orin</span> in Sunmeadow Village and <span className="text-amber-300 font-semibold">Cartographer Hal</span> in Sunlit Clearing for multi-step treasure trails!
                </p>
              </div>
            ) : (
              activeQuests.map((q) => {
                const ready = isQuestObjectiveMet(q, progress);
                const stageIdx = getQuestStageIndex(q, progress);
                const currentStage = getCurrentQuestStage(q, progress);
                const activeClueId = currentStage?.clueId;
                const activeClue = activeClueId ? CLUE_SCROLLS[activeClueId] : undefined;

                return (
                  <div
                    key={q.id}
                    className={`p-3.5 rounded-xl border space-y-2.5 ${
                      ready
                        ? 'bg-emerald-950/35 border-emerald-400/60'
                        : q.category === 'mystery'
                          ? 'bg-violet-950/30 border-amber-400/55'
                          : q.category === 'story'
                            ? 'bg-amber-950/25 border-amber-400/45'
                            : 'bg-slate-900/85 border-slate-700/90'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span
                            className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${
                              q.category === 'mystery'
                                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                                : q.category === 'story'
                                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                                  : 'bg-sky-400/15 text-sky-300 border border-sky-400/35'
                            }`}
                          >
                            {q.chapterLabel}
                          </span>
                          {q.stages && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                              Step {Math.min(stageIdx + 1, q.stages.length)} / {q.stages.length}
                            </span>
                          )}
                        </div>
                        <h4 className="font-display font-bold text-sm text-white">{q.title}</h4>
                        <div className="text-[11px] text-slate-400">
                          {q.giverName} · {q.locationLabel}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-1 rounded-full shrink-0 ${
                          ready
                            ? 'bg-emerald-400 text-slate-950'
                            : 'bg-slate-800 text-slate-300 border border-slate-600'
                        }`}
                      >
                        {ready ? 'Ready to Turn In!' : 'Investigating'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{q.summary}</p>

                    {/* OSRS-style Multi-Stage Chronicle Trail (crossed-out past steps + active step!) */}
                    {q.stages && q.stages.length > 0 && (
                      <div className="space-y-1.5 rounded-lg bg-slate-950/75 border border-slate-800 p-2.5">
                        <div className="text-[10px] uppercase tracking-wider font-bold text-amber-300/80">
                          Investigation Journal
                        </div>
                        {q.stages.slice(0, Math.min(stageIdx + 1, q.stages.length)).map((st, idx) => {
                          const doneStep = idx < stageIdx;
                          return (
                            <div
                              key={idx}
                              className={`text-xs leading-relaxed flex items-start gap-2 ${
                                doneStep ? 'text-emerald-400/75 line-through' : 'text-amber-100 font-medium'
                              }`}
                            >
                              <span className="mt-0.5 shrink-0">{doneStep ? '✓' : '▸'}</span>
                              <span>{st.journalEntry}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Actionable current clue button OR standard objective bar */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-semibold flex items-center gap-2">
                        <Sparkles
                          className={`w-3.5 h-3.5 shrink-0 ${ready ? 'text-emerald-400' : 'text-amber-300'}`}
                        />
                        <span className={ready ? 'text-emerald-300' : 'text-amber-100'}>
                          {ready
                            ? `Return to ${q.giverName} (${q.locationLabel}) to claim your reward!`
                            : (currentStage?.objective.label ?? q.objective.label)}
                        </span>
                      </div>

                      {!ready && activeClue && (
                        <button
                          type="button"
                          onClick={() => onOpenClue(activeClue.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-md flex items-center gap-1.5 transition cursor-pointer shrink-0"
                        >
                          {activeClue.kind === 'map' ? (
                            <MapIcon className="w-3.5 h-3.5" />
                          ) : (
                            <ScrollText className="w-3.5 h-3.5" />
                          )}
                          {activeClue.kind === 'map' ? 'Open Clue Map' : 'Read Riddle'}
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-300">Reward:</span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono-num">
                        {q.rewardGold}G
                      </span>
                      {q.rewardItems?.map((it) => (
                        <span key={it.itemId} className="px-2 py-0.5 rounded bg-slate-800 text-slate-200">
                          {it.quantity}× {ITEMS[it.itemId]?.name ?? it.itemId}
                        </span>
                      ))}
                      {q.rewardKeyItemId && KEY_ITEMS[q.rewardKeyItemId] && (
                        <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-200 border border-sky-400/35">
                          ★ {KEY_ITEMS[q.rewardKeyItemId].name}
                        </span>
                      )}
                      {q.rewardTreasureMapTier && (
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/40">
                          ★ Bonus Treasure Map
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'clues' && (
          <div className="space-y-2.5">
            {discoveredClueIds.length === 0 ? (
              <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 text-center space-y-1.5">
                <MapIcon className="w-6 h-6 text-amber-300 mx-auto" />
                <p className="text-sm font-bold text-white">No Clue Scrolls or Maps Yet</p>
                <p className="text-xs text-slate-400">
                  Speak with <span className="text-amber-300 font-semibold">Keeper Orin</span> in Sunmeadow Village or <span className="text-amber-300 font-semibold">Cartographer Hal</span> in Sunlit Clearing to begin a multi-stage Treasure Trail!
                </p>
              </div>
            ) : (
              discoveredClueIds.map((cid) => {
                const clue = CLUE_SCROLLS[cid];
                if (!clue) return null;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => onOpenClue(cid)}
                    className="w-full text-left p-3.5 rounded-xl bg-amber-950/25 hover:bg-amber-950/40 border border-amber-500/35 hover:border-amber-400 transition flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 mt-0.5 shadow"
                        style={{ backgroundColor: clue.waxColor }}
                      >
                        {clue.kind === 'map' ? (
                          <MapIcon className="w-4 h-4" />
                        ) : (
                          <ScrollText className="w-4 h-4" />
                        )}
                      </span>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          {clue.subtitle}
                        </div>
                        <div className="font-bold text-sm text-white">{clue.title}</div>
                        <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">{clue.marginNote}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-200 text-xs font-bold shrink-0">
                      Unfold
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}

        {tab === 'completed' && (
          <div className="space-y-2">
            {completedQuests.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-6">
                No completed quests yet — complete your first errand, mystery trail, or story chapter to record it here!
              </p>
            ) : (
              completedQuests.map((q) => (
                <div
                  key={q.id}
                  className="p-3 rounded-xl bg-slate-900/70 border border-emerald-500/30 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-[10px] font-bold text-emerald-400">{q.chapterLabel}</div>
                    <div className="font-bold text-sm text-white">{q.title}</div>
                    <div className="text-xs text-slate-400">
                      {q.giverName} · {q.locationLabel}
                    </div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'key_items' && (
          <div className="space-y-2">
            {ownedKeyItems.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-6">
                No Story Relics collected yet. Complete Mystery Trails and Story Quests to uncover Solara’s relics!
              </p>
            ) : (
              ownedKeyItems.map((ki) => (
                <div
                  key={ki.id}
                  className="p-3.5 rounded-xl bg-slate-900/85 border border-sky-500/35 flex items-start gap-3"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full mt-1 shrink-0 shadow"
                    style={{ backgroundColor: ki.accentColor }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">{ki.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 font-semibold">
                        {ki.chapter}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{ki.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </RpgDialog>
  );
};
