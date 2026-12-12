import fs from 'node:fs';
import path from 'node:path';
import { MAPS } from '../src/game/maps';
import { QUEST_LIST } from '../src/shared/quests';
import { hashVoiceLine } from '../src/game/voice';

const root = process.cwd();
const envText = fs.readFileSync(path.join(root, '.env'), 'utf8');
const apiKey = envText.match(/ELEVENLABS_API_KEY=(.+)/)?.[1]?.trim();
if (!apiKey) {
  console.error('Missing ELEVENLABS_API_KEY in .env');
  process.exit(1);
}

// 100% American-accent, gender- & character-matched premade ElevenLabs voices
const NPC_VOICE_CAST: Record<string, string> = {
  // Female characters (American)
  'Aunt Clara': 'hpp4J3VqNfWAUOO0d1Us',        // Bella - Warm, caring middle-aged female
  'Mara (Kael’s Mom)': 'hpp4J3VqNfWAUOO0d1Us', // Bella - Warm motherly female
  'Medic Clara': 'hpp4J3VqNfWAUOO0d1Us',       // Bella - Reassuring healer female
  'Elder Maeve': 'XrExE9yKIg1WjnnlVkGX',       // Matilda - Warm, wise middle-aged female
  'Baker Talia': 'XrExE9yKIg1WjnnlVkGX',       // Matilda - Friendly village baker female
  'Traveler Mara': 'XrExE9yKIg1WjnnlVkGX',     // Matilda - Seasoned traveler female
  'Scout Lena': 'EXAVITQu4vr4xnSDxMaL',        // Sarah - Confident young female scout
  'Healer Mira': 'EXAVITQu4vr4xnSDxMaL',       // Sarah - Reassuring young female healer
  'Herbalist Claire': 'EXAVITQu4vr4xnSDxMaL',  // Sarah - Confident young female herbalist
  'Botanist Fern': 'FGY2WhTYpPnrIDTdsKH5',     // Laura - Enthusiastic young female botanist
  'Orchardist Hazel': 'FGY2WhTYpPnrIDTdsKH5',  // Laura - Lively young female orchardist
  'Herbalist Hazel': 'FGY2WhTYpPnrIDTdsKH5',   // Laura - Lively young female herbalist
  Pippa: 'cgSgspJ2msm6clMCkdW9',               // Jessica - Bright, playful young female

  // Male characters (American)
  'Guildmaster Aldric': 'pqHfZKP75CvOlQylNhV4', // Bill - Wise older mentor
  'Keeper Orin': 'pqHfZKP75CvOlQylNhV4',        // Bill - Wise village keeper
  Kael: 'bIHbv24MWmeRgasZH58o',                 // Will - Energetic young rival
  'Apprentice Leo': 'bIHbv24MWmeRgasZH58o',     // Will - Young eager apprentice
  'Cousin Leo': 'bIHbv24MWmeRgasZH58o',         // Will - Young energetic cousin
  'Squire Pip': 'TX3LPaxmHKxFdv7VOQHJ',         // Liam - Energetic young squire
  'Scout Milo': 'TX3LPaxmHKxFdv7VOQHJ',         // Liam - Confident young scout
  'Scribe Milo': 'TX3LPaxmHKxFdv7VOQHJ',        // Liam - Young scribe
  'Riverfolk Toby': 'TX3LPaxmHKxFdv7VOQHJ',     // Liam - Young river villager
  'Syndicate Scout Ronan': 'SOYHLrjzK2X1ezoPC6cr', // Harry - Fierce rough young antagonist
  'Carpenter Rowan': 'iP95p4xoKVk53GoZ742B',    // Chris - Down-to-earth craftsman
  'Forager Theo': 'iP95p4xoKVk53GoZ742B',       // Chris - Friendly outdoorsman
  Bryn: 'iP95p4xoKVk53GoZ742B',                 // Chris - Casual villager
  'Merchant Bram': 'CwhRBWXzGAHq8TQ4Fs17',      // Roger - Resonant friendly merchant
  'Mountaineer Bren': 'pNInz6obpgDQGcFmaJgB',   // Adam - Deep rugged mountaineer
  'Trailhand Sam': 'TX3LPaxmHKxFdv7VOQHJ',      // Liam - Young upbeat trailhand
  'Angler Wade': 'iP95p4xoKVk53GoZ742B',        // Chris - Down-to-earth outdoorsman angler
  'Scout Cora': 'EXAVITQu4vr4xnSDxMaL',         // Sarah - Confident young female scout
  'Old Angler Finn': 'pqHfZKP75CvOlQylNhV4',    // Bill - Wise older fisherman
  'Deckhand Coral': 'cgSgspJ2msm6clMCkdW9',     // Jessica - Bright young female deckhand
};

const TARGET_MAPS = [
  'sunmeadow_village',
  'sunmeadow_home',
  'kael_home',
  'orin_cottage',
  'talia_cottage',
  'rowan_cottage',
  'wayfarer_lab',
  'sanctuary_lodge',
  'healing_clinic',
  'outfitter_shop',
  'route_1',
  'sunmeadow_orchard',
  'orchard_cottage',
  'dewdrop_brook',
  'brook_cabin',
] as const;

const outDir = path.join(root, 'public', 'audio', 'voices');
fs.mkdirSync(outDir, { recursive: true });

interface VoiceJob {
  speaker: string;
  text: string;
  hash: string;
  voiceId: string;
}

const seen = new Set<string>();
const jobs: VoiceJob[] = [];

for (const mapId of TARGET_MAPS) {
  const map = MAPS[mapId];
  if (!map) continue;
  for (const npc of map.npcs) {
    if (npc.petSpeciesId) continue;
    const voiceId = NPC_VOICE_CAST[npc.name];
    if (!voiceId) {
      console.error(`Unmapped NPC voice for: ${npc.name} (${mapId})`);
      process.exit(1);
    }
    const questLines: string[] = [];
    for (const q of QUEST_LIST) {
      if (q.giverNpcId === npc.id) {
        questLines.push(
          ...(q.offerDialogue ?? []),
          ...(q.inProgressDialogue ?? []),
          ...(q.completeDialogue ?? []),
        );
      }
    }
    const lines = [
      ...(npc.dialogue ?? []),
      ...(npc.dialogueByRank?.initiate ?? []),
      ...(npc.afterDefeatDialogue ?? []),
      ...(npc.afterDefeatedTrainerDialogue?.lines ?? []),
      ...questLines,
    ];
    for (const text of lines) {
      const hash = hashVoiceLine(npc.name, text);
      if (seen.has(hash)) continue;
      seen.add(hash);
      jobs.push({ speaker: npc.name, text, hash, voiceId });
    }
  }
}

let generated = 0;
let skipped = 0;
let totalChars = 0;

for (const job of jobs) {
  const outFile = path.join(outDir, `npc_${job.hash}.mp3`);
  if (fs.existsSync(outFile) && fs.statSync(outFile).size > 1024) {
    skipped++;
    continue;
  }

  const spokenText = job.text.replace(/\{name\}/g, 'friend');
  totalChars += spokenText.length;
  console.log(`Generating npc_${job.hash}.mp3 (${job.speaker}, ${spokenText.length} chars)...`);

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${job.voiceId}?output_format=mp3_44100_96`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: spokenText,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.55,
          similarity_boost: 0.78,
          style: 0.22,
          use_speaker_boost: true,
        },
      }),
    },
  );

  if (!res.ok) {
    const errText = await res.text();
    console.error(`Failed npc_${job.hash} (${job.speaker}):`, res.status, errText);
    process.exit(1);
  }

  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outFile, buf);
  generated++;
}

console.log(`Done! Generated ${generated} NPC voice clips (${totalChars} chars), skipped ${skipped} existing.`);
