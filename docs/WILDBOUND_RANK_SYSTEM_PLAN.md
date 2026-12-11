# Wildbound — Order Ranking System & World-Reaction Plan

## 1. Core Identity Shift (Witcher / Harry Potter Arcane Order Vibe)
- **Drop overused "Wayfarer" labels** on everyday nouns (`Wayfarer Pack` → `Pack`, `Wayfarer Guildhall` → `Wildbound Guildhall` / `Guildhall`, `Wayfarer battle` → `Duel`, `Wayfarer Charm` → `Heirloom Charm`).
- People mostly call the player by their **name**, and use their **Order Rank** when addressing their standing in the world.
- **The Order:** **The Wildbound** — an ancient order of arcane-bonded protectors who channel Aether through Prisms and Waystones to partner with Wildkins and guard Solara's Leylines.

---

## 2. The 7 Ranks of the Wildbound Order

| Tier | Rank Title | Unlock Milestone | World & NPC Tone Shift | Unlocks / Gameplay Impact |
| :--- | :--- | :--- | :--- | :--- |
| **0** | **Unbound** | New Game (before Bonding Rite) | Protective / dismissive (*"Wilds aren't safe for an Unbound."*) | Village gates sealed until Bonding Rite |
| **1** | **Initiate** | Complete Bonding Rite (0 Sigils) | Teasing / skeptical (*"Another fresh Initiate? Don't trip over a Pipmouse out there."*) | Route 1, Orchard, Brook, basic Guild quests |
| **2** | **Seeker** | Earn **1 Sigil** (Vance) | Surprised respect (*"Wait, you actually beat Vance? Maybe you're not just another rookie."*) | North Waystone Barrier → Whispering Woods & Millbrook; Clue Trail & Mystery quests |
| **3** | **Binder** | Earn **2–3 Sigils** (Lyra / Brockton) | Genuine respect; townsfolk recognize your badge; previously rude NPCs soften | Syndicate Relay Outpost raid access, mid-tier Wildkin Trades, Rustcanyon → Bogveil |
| **4** | **Vanguard** | Earn **4–5 Sigils** (Vespera / Marina) | Admiration; Syndicate operatives get nervous; cocky villagers apologize & ask for tips | High-tier Excavation & Treasure Maps, Frostspire Pass access |
| **5** | **Warden** | Earn **6–7 Sigils** (Boreas / Ignis & Moros) | Deep reverence — full regional Warden equal to Lyra & Aldric | Mythic Shrine trials & Astral Summit ascent |
| **6** | **Grand Warden** | Earn **8 Sigils** + Defeat **Grand Champion Aurelia** | Living legend across every town; starstruck reactions everywhere | Endgame title, Master Codex & Mythic hunts |

---

## 3. Technical Implementation Plan (Ready to Build on Next Session)
1. **Shared Rank Helper (`src/shared/ranks.ts`):**
   - Pure helper `getPlayerRank(progress: PlayerProgress)` returning `{ tier: 0..6, id, title, badgeColor, nextMilestoneHint }`.
   - Zero save-schema breaking changes — derived cleanly from `starterChosen`, `sigils.length`, and `defeatedTrainers.includes('champion_aurelia')`!
   - Optional toast/fanfare banner when your rank increases (`★ RANK UP: You are now a SEEKER of the Wildbound!`).
2. **Dynamic NPC Tone-Shift Dialogue (`src/game/maps.ts` + `src/App.tsx`):**
   - Add optional `dialogueByRank?: Partial<Record<RankId, string[]>>` and `minRankTier?: number` onto `MapNpc` and `QuestDef`.
   - When talking to any villager/townsperson, `App.tsx` picks the highest matching `dialogueByRank` tier ≤ player's current rank (falling back to default `dialogue`), so NPCs naturally shift from skeptical/rude → surprised → respectful → awestruck as you rank up!
3. **HUD & Menu Display (`src/App.tsx`, `GameMenuModal.tsx`):**
   - Show the player's current **Rank Crest & Title** cleanly in the Game Menu / Profile header (and on the Rank-Up celebration banner) without cluttering the overworld HUD.
4. **Rank-Gated Quests & Barriers:**
   - Gate high-stakes Guild commissions, Syndicate strongholds, and regional Waystone Barriers by Rank/Sigil with clear in-world NPC explanations.
5. **Global "Wayfarer" Cleanup:**
   - Replace overused `Wayfarer` prefixes across UI/dialogue with natural terms (`Pack`, `Guildhall`, `Duel`, `Wildbound Order`).
