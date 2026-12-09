import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const BRAIN = 'C:/Users/ejmor/.gemini/antigravity/brain/d174c857-9f03-487f-92a8-913010e7abb5';
const SPRITES = path.resolve('public/sprites');

// High-craft AI anime sprites completed so far
const ANIME_IDS = new Set([
  'blazeling', 'scorchrex', 'infernarch',
  'finspark', 'surgefang', 'abyssaltusk',
  'bramblet', 'canopyrex', 'verdantyr',
  'kindlekit', 'rippup', 'sproutlyn',
  'pyrofox', 'cindervulp', 'solakitsune',
  'thornfawn', 'runestag', 'aetherhart',
  'tidecrest', 'coralotl', 'astraloth',
  'sparkit', 'volthare', 'galvanix',
  'duskimp', 'shadefox', 'nyxveil',
]);

// Parse species directly from species.ts by reading compiled list or regex
const src = fs.readFileSync(path.resolve('src/shared/species.ts'), 'utf8');
const rawEntries = [];
const regex = /\{\s*n:\s*(\d+),\s*id:\s*'([^']+)',\s*name:\s*'([^']+)',\s*title:\s*'([^']+)',\s*el:\s*\[([^\]]+)\]/g;
let m;
const formerDex = {
  kindlekit: 101, cinderam: 102, pyrehorn: 103,
  rippup: 104, torrenter: 105, abyssail: 106,
  sproutlyn: 107, briarclaw: 108, sylvanark: 109,
};
while ((m = regex.exec(src)) !== null) {
  const id = m[2];
  const dex = formerDex[id] ?? Number(m[1]);
  const name = m[3];
  const el = m[5].replace(/'/g, '').split(',').map((s) => s.trim()).join('/');
  rawEntries.push({ dex, id, name, el, anime: true });
}
rawEntries.sort((a, b) => a.dex - b.dex);

const COLS = 10;
const ROWS = Math.ceil(rawEntries.length / COLS);
const CARD_W = 160;
const CARD_H = 186;
const PAD = 16;
const HEADER_H = 74;
const W = COLS * CARD_W + PAD * 2;
const H = ROWS * CARD_H + PAD * 2 + HEADER_H;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

let cardsSvg = '';
const composites = [];

for (let i = 0; i < rawEntries.length; i++) {
  const sp = rawEntries[i];
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  const x = PAD + col * CARD_W;
  const y = HEADER_H + PAD + row * CARD_H;
  const border = sp.anime ? '#38bdf8' : '#334155';
  const badgeColor = sp.anime ? '#22c55e' : '#f59e0b';
  const badgeText = sp.anime ? 'ANIME' : 'SVG';

  cardsSvg += `
    <rect x="${x + 4}" y="${y + 4}" width="${CARD_W - 8}" height="${CARD_H - 8}" rx="12" fill="#0f172a" stroke="${border}" stroke-width="${sp.anime ? 2 : 1}"/>
    <text x="${x + 12}" y="${y + 22}" fill="#94a3b8" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700">#${String(sp.dex).padStart(3, '0')}</text>
    <rect x="${x + CARD_W - 56}" y="${y + 10}" width="44" height="16" rx="8" fill="${badgeColor}" fill-opacity="0.2" stroke="${badgeColor}" stroke-width="1"/>
    <text x="${x + CARD_W - 34}" y="${y + 21}" text-anchor="middle" fill="${badgeColor}" font-family="Segoe UI, Arial, sans-serif" font-size="9" font-weight="700">${badgeText}</text>
    <text x="${x + CARD_W / 2}" y="${y + 150}" text-anchor="middle" fill="#f8fafc" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700">${esc(sp.name)}</text>
    <text x="${x + CARD_W / 2}" y="${y + 168}" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Arial, sans-serif" font-size="10" font-weight="600">${esc(sp.el)}</text>
  `;

  const imgPath = path.join(SPRITES, `${sp.id}.png`);
  if (fs.existsSync(imgPath)) {
    const resized = await sharp(imgPath)
      .resize(104, 104, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    composites.push({ input: resized, left: x + Math.floor((CARD_W - 104) / 2), top: y + 30 });
  }
}

const animeCount = rawEntries.filter((e) => e.anime).length;
const svgCount = rawEntries.length - animeCount;

const bgSvg = Buffer.from(`
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${W}" height="${H}" fill="#070c16"/>
  <text x="${PAD + 6}" y="38" fill="#fbbf24" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800">WILDBOUND — FULL ${rawEntries.length}-WILDKIN ROSTER POSTER</text>
  <text x="${PAD + 6}" y="60" fill="#cbd5e1" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="600">GREEN [ANIME]: ${animeCount} High-Craft AI Anime Art   ·   AMBER [SVG]: ${svgCount} Phase-1 Placeholder Sprites (Queued for Anime Upgrade)</text>
  ${cardsSvg}
</svg>
`);

const outPath = path.join(BRAIN, 'wildbound_all_120_poster.png');
await sharp(bgSvg).composite(composites).png({ compressionLevel: 8 }).toFile(outPath);
console.log('Wrote poster:', outPath, 'Total:', rawEntries.length, 'Anime:', animeCount, 'SVG:', svgCount);
