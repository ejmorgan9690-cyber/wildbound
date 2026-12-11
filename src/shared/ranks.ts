import type { PlayerProgress } from './types';

export type RankId =
  | 'unbound'
  | 'initiate'
  | 'seeker'
  | 'binder'
  | 'vanguard'
  | 'warden'
  | 'grand_warden';

export interface PlayerRankInfo {
  tier: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  id: RankId;
  title: string;
  badgeColor: string;
  bgTint: string;
  borderColor: string;
  tagline: string;
  nextMilestoneHint: string;
  unlockSummary: string;
}

export const WILDBOUND_RANKS: readonly PlayerRankInfo[] = [
  {
    tier: 0,
    id: 'unbound',
    title: 'Unbound',
    badgeColor: '#94a3b8',
    bgTint: 'rgba(148, 163, 184, 0.14)',
    borderColor: 'rgba(148, 163, 184, 0.45)',
    tagline: 'Not yet sworn to a Wildkin partner.',
    nextMilestoneHint: 'Complete the Bonding Rite at the Wildbound Guildhall in Sunmeadow Village.',
    unlockSummary: 'Sunmeadow Village & Wildbound Guildhall',
  },
  {
    tier: 1,
    id: 'initiate',
    title: 'Initiate',
    badgeColor: '#38bdf8',
    bgTint: 'rgba(56, 189, 248, 0.16)',
    borderColor: 'rgba(56, 189, 248, 0.5)',
    tagline: 'Freshly bonded Initiate of the Wildbound Order.',
    nextMilestoneHint: 'Earn 1 Sigil (defeat Warden Apprentice Vance in Sunlit Clearing) to reach Seeker.',
    unlockSummary: 'Dewdrop Trail, Blossom Orchard, Brook Hollow, Sunlit Clearing & Guild errands',
  },
  {
    tier: 2,
    id: 'seeker',
    title: 'Seeker',
    badgeColor: '#34d399',
    bgTint: 'rgba(52, 211, 153, 0.16)',
    borderColor: 'rgba(52, 211, 153, 0.52)',
    tagline: 'Proven field Seeker tracking the Syndicate across Solara.',
    nextMilestoneHint: 'Earn 2 Sigils (defeat Warden Lyra in Millbrook Sanctum) to reach Binder.',
    unlockSummary: 'North Waystone Barrier → Whispering Woods, Millbrook Town & Mystery Trails',
  },
  {
    tier: 3,
    id: 'binder',
    title: 'Binder',
    badgeColor: '#fbbf24',
    bgTint: 'rgba(251, 191, 36, 0.16)',
    borderColor: 'rgba(251, 191, 36, 0.55)',
    tagline: 'Respected Aether Binder recognized in every town square.',
    nextMilestoneHint: 'Earn 4 Sigils (Brockton & Vespera) to reach Vanguard.',
    unlockSummary: 'East Canyon Barrier → Rustcanyon Trail, Bogveil Marsh & Sunken Coast',
  },
  {
    tier: 4,
    id: 'vanguard',
    title: 'Vanguard',
    badgeColor: '#fb923c',
    bgTint: 'rgba(251, 146, 60, 0.18)',
    borderColor: 'rgba(251, 146, 60, 0.58)',
    tagline: 'Elite frontline Vanguard feared by Syndicate operatives.',
    nextMilestoneHint: 'Earn 6 Sigils (Marina & Boreas) to ascend to Warden.',
    unlockSummary: 'Glacier Barrier → Frostspire Pass, Relic-Hunter’s Shovel & Cinderpeak Wastes',
  },
  {
    tier: 5,
    id: 'warden',
    title: 'Warden',
    badgeColor: '#a78bfa',
    bgTint: 'rgba(167, 139, 250, 0.18)',
    borderColor: 'rgba(167, 139, 250, 0.6)',
    tagline: 'Full Regional Warden standing equal to Lyra and Guildmaster Aldric.',
    nextMilestoneHint: 'Earn all 8 Sigils & defeat Grand Champion Aurelia atop Celestial Summit.',
    unlockSummary: 'Celestial Summit Barrier → Astral Ruins, Mythic Trials & Champion Challenge',
  },
  {
    tier: 6,
    id: 'grand_warden',
    title: 'Grand Warden',
    badgeColor: '#fde047',
    bgTint: 'rgba(253, 224, 71, 0.2)',
    borderColor: 'rgba(253, 224, 71, 0.72)',
    tagline: 'Living legend of the Wildbound Order and protector of Solara’s Leylines.',
    nextMilestoneHint: 'Maximum Order Rank achieved! Complete the Field Codex & awaken all Mythics.',
    unlockSummary: 'Grand Champion title, full Solara renown & Master Mythic hunts',
  },
] as const;

export const RANK_BY_ID: Record<RankId, PlayerRankInfo> = Object.fromEntries(
  WILDBOUND_RANKS.map((r) => [r.id, r]),
) as Record<RankId, PlayerRankInfo>;

export function getRankByTier(tier: number): PlayerRankInfo {
  const clamped = Math.max(0, Math.min(WILDBOUND_RANKS.length - 1, Math.floor(tier)));
  return WILDBOUND_RANKS[clamped];
}

/**
 * Pure, save-compatible Order Rank calculation derived from Bonding Rite,
 * earned regional Sigils, and Grand Champion Aurelia's defeat.
 */
export function getPlayerRank(progress: PlayerProgress): PlayerRankInfo {
  if (!progress.starterChosen) return WILDBOUND_RANKS[0]; // Unbound

  // Count regional Trial Sigils (excluding the Champion Crown so the 8-Sigil curve stays exact)
  const regionalSigils = progress.sigils.filter((s) => s !== 'Celestial Summit Crown').length;
  const beatChampion =
    progress.defeatedTrainers.includes('champion_aurelia') ||
    progress.sigils.includes('Celestial Summit Crown');

  if (beatChampion && regionalSigils >= 8) return WILDBOUND_RANKS[6]; // Grand Warden
  if (regionalSigils >= 6) return WILDBOUND_RANKS[5]; // Warden
  if (regionalSigils >= 4) return WILDBOUND_RANKS[4]; // Vanguard
  if (regionalSigils >= 2) return WILDBOUND_RANKS[3]; // Binder
  if (regionalSigils >= 1) return WILDBOUND_RANKS[2]; // Seeker
  return WILDBOUND_RANKS[1]; // Initiate
}

/** Substitute `{name}` and `{rank}` tokens cleanly in dialogue lines. */
export function formatRankDialogue(lines: string[], progress: PlayerProgress): string[] {
  const name = progress.playerName?.trim() || 'Initiate';
  const rank = getPlayerRank(progress).title;
  return lines.map((line) => line.replace(/\{name\}/g, name).replace(/\{rank\}/g, rank));
}

/**
 * Pick the highest matching rank-specific dialogue tier <= the player's current rank,
 * falling back to default `dialogue`. Automatically interpolates `{name}` and `{rank}`.
 */
export function resolveNpcDialogueForRank(
  defaultDialogue: string[],
  dialogueByRank: Partial<Record<RankId, string[]>> | undefined,
  progress: PlayerProgress,
): string[] {
  if (!dialogueByRank) {
    return formatRankDialogue(defaultDialogue, progress);
  }
  const currentTier = getPlayerRank(progress).tier;
  for (let t = currentTier; t >= 0; t--) {
    const id = WILDBOUND_RANKS[t].id;
    const match = dialogueByRank[id];
    if (match && match.length > 0) {
      return formatRankDialogue(match, progress);
    }
  }
  return formatRankDialogue(defaultDialogue, progress);
}
