import React, { useState } from 'react';
import { CheckCircle2, Compass, KeyRound, ScrollText, Sparkles } from 'lucide-react';
import { RpgDialog } from './RpgDialog';
import { ITEMS } from '../shared/items';
import { KEY_ITEMS, QUEST_LIST, isQuestObjectiveMet } from '../shared/quests';
import type { PlayerProgress } from '../shared/types';

interface QuestLogModalProps {
  open: boolean;
  onClose: () => void;
  progress: PlayerProgress;
}

export const QuestLogModal: React.FC<QuestLogModalProps> = ({ open, onClose, progress }) => {
  const [tab, setTab] = useState<'active' | 'completed' | 'key_items'>('active');

  const activeQuests = QUEST_LIST.filter(
    (q) => progress.activeQuests.includes(q.id) && !progress.completedQuests.includes(q.id),
  );
  const completedQuests = QUEST_LIST.filter((q) => progress.completedQuests.includes(q.id));
  const ownedKeyItems = progress.keyItems.map((id) => KEY_ITEMS[id]).filter(Boolean);

  return (
    <RpgDialog
      open={open}
      onClose={onClose}
      title="WAYFARER CHRONICLE & QUESTS"
      subtitle={`${activeQuests.length} Active · ${completedQuests.length}/${QUEST_LIST.length} Completed · ${ownedKeyItems.length} Story Relics`}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'active'
                ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <ScrollText className="w-3.5 h-3.5" /> Active ({activeQuests.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('completed')}
            className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'completed'
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Done ({completedQuests.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('key_items')}
            className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'key_items'
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" /> Relics ({ownedKeyItems.length})
          </button>
        </div>

        {tab === 'active' && (
          <div className="space-y-2.5">
            {activeQuests.length === 0 ? (
              <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 text-center space-y-1.5">
                <Compass className="w-6 h-6 text-amber-300 mx-auto" />
                <p className="text-sm font-bold text-white">No Active Quests Right Now</p>
                <p className="text-xs text-slate-400">
                  Explore cottages, outposts, and talk to villagers marked with a glowing <span className="text-sky-300 font-bold">?</span> to pick up story quests and side errands!
                </p>
              </div>
            ) : (
              activeQuests.map((q) => {
                const ready = isQuestObjectiveMet(q, progress);
                return (
                  <div
                    key={q.id}
                    className={`p-3.5 rounded-xl border space-y-2 ${
                      ready
                        ? 'bg-emerald-950/35 border-emerald-400/60'
                        : q.category === 'story'
                          ? 'bg-amber-950/25 border-amber-400/45'
                          : 'bg-slate-900/85 border-slate-700/90'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded mb-1 ${
                            q.category === 'story'
                              ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                              : 'bg-sky-400/15 text-sky-300 border border-sky-400/35'
                          }`}
                        >
                          {q.chapterLabel}
                        </span>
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
                        {ready ? 'Ready to Turn In!' : 'In Progress'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{q.summary}</p>
                    <div className="px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-semibold flex items-center gap-2">
                      <Sparkles className={`w-3.5 h-3.5 shrink-0 ${ready ? 'text-emerald-400' : 'text-amber-300'}`} />
                      <span className={ready ? 'text-emerald-300' : 'text-amber-100'}>
                        {ready ? `Return to ${q.giverName} (${q.locationLabel}) to claim reward!` : q.objective.label}
                      </span>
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
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'completed' && (
          <div className="space-y-2">
            {completedQuests.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-6">
                No completed quests yet — complete your first errand or story chapter to record it here!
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
                    <div className="text-xs text-slate-400">{q.giverName} · {q.locationLabel}</div>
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
                No Story Relics collected yet. Visit cottages, outposts, and pursue the Syndicate of Cinders to uncover Solara’s relics!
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
