import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const envText = fs.readFileSync(path.join(root, '.env'), 'utf8');
const apiKey = envText.match(/ELEVENLABS_API_KEY=(.+)/)?.[1]?.trim();
if (!apiKey) {
  console.error('Missing ELEVENLABS_API_KEY in .env');
  process.exit(1);
}

const VOICE_CAST = {
  Narrator: 'nPczCjzI2devNBz1zQrb',                  // Brian - American, Male, Middle-Aged, Deep Resonant Storyteller
  'Guildmaster Aldric': 'pqHfZKP75CvOlQylNhV4',      // Bill - American, Male, Old, Wise & Mature Mentor
  Kael: 'bIHbv24MWmeRgasZH58o',                      // Will - American, Male, Young, Energetic Optimist
  'Commander Vex': 'pNInz6obpgDQGcFmaJgB',           // Adam - American, Male, Middle-Aged, Dominant & Firm Villain
  'Aunt Clara': 'hpp4J3VqNfWAUOO0d1Us',              // Bella - American, Female, Middle-Aged, Warm & Caring
  'Elder Maeve': 'XrExE9yKIg1WjnnlVkGX',             // Matilda - American, Female, Middle-Aged, Knowledgeable & Warm
  'Warden Lyra': 'EXAVITQu4vr4xnSDxMaL',             // Sarah - American, Female, Young, Mature & Confident
  'Warden Apprentice Vance': 'SOYHLrjzK2X1ezoPC6cr', // Harry - American, Male, Young, Fierce Warrior
  'Archivist Soren': 'cjVigY5qzO86Huf0OWal',         // Eric - American, Male, Middle-Aged, Smooth & Trustworthy
  'Master Wren': 'CwhRBWXzGAHq8TQ4Fs17',             // Roger - American, Male, Middle-Aged, Resonant Hermit
};

const TARGET_SCENES = new Set([
  'prologue_fracture',
  'chapter1_lab_bonding',
  'chapter1_after_starter',
  'chapter1_home_sendoff',
]);

// Parse story.ts cutscenes cleanly
const storySrc = fs.readFileSync(path.join(root, 'src', 'shared', 'story.ts'), 'utf8');
const sceneRegex = /^\s{2}([a-z0-9_]+):\s*\{\s*\n\s*id:\s*'([a-z0-9_]+)'/gm;
const sceneStarts = [];
let m;
while ((m = sceneRegex.exec(storySrc)) !== null) {
  sceneStarts.push({ id: m[2], index: m.index });
}

const outDir = path.join(root, 'public', 'audio', 'voices');
fs.mkdirSync(outDir, { recursive: true });

let generated = 0;
let skipped = 0;
let totalChars = 0;

for (let s = 0; s < sceneStarts.length; s++) {
  const { id, index } = sceneStarts[s];
  if (!TARGET_SCENES.has(id)) continue;
  const end = s + 1 < sceneStarts.length ? sceneStarts[s + 1].index : storySrc.length;
  const block = storySrc.slice(index, end);

  const beatRegex = /speaker:\s*'([^']+)'[\s\S]*?text:\s*'((?:\\'|[^'])+)'/g;
  let bIdx = 0;
  let bm;
  while ((bm = beatRegex.exec(block)) !== null) {
    const speaker = bm[1];
    const nameSub = speaker === 'Aunt Clara' ? 'sweetheart' : speaker === 'Guildmaster Aldric' ? 'young friend' : 'my friend';
    const rawText = bm[2].replace(/\\'/g, "'").replace(/\{name\}/g, nameSub);
    const voiceId = VOICE_CAST[speaker] ?? VOICE_CAST.Narrator;
    const outFile = path.join(outDir, `${id}_${bIdx}.mp3`);

    if (fs.existsSync(outFile) && fs.statSync(outFile).size > 1024) {
      skipped++;
      bIdx++;
      continue;
    }

    totalChars += rawText.length;
    console.log(`Generating ${id}_${bIdx}.mp3 (${speaker}, ${rawText.length} chars)...`);
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_96`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: rawText,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: speaker === 'Commander Vex' ? 0.45 : 0.55,
          similarity_boost: 0.78,
          style: speaker === 'Kael' ? 0.35 : 0.2,
          use_speaker_boost: true,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error(`Failed ${id}_${bIdx}:`, res.status, errText);
      process.exit(1);
    }

    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(outFile, buf);
    generated++;
    bIdx++;
  }
}

console.log(`Done! Generated ${generated} clips (${totalChars} chars), skipped ${skipped} existing.`);
