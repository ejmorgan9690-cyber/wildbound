import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('public/sprites');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function svgPng(svg, filename, w, h) {
  await sharp(Buffer.from(svg)).resize(w, h).png().toFile(path.join(OUT_DIR, filename));
  console.log(`Built Phase 3 world asset -> ${filename} (${w}x${h})`);
}

async function buildArenas() {
  // 1. Bogveil Marsh Battle Arena
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <linearGradient id="ms" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="60%" stop-color="#4c1d95"/><stop offset="100%" stop-color="#6d28d9"/></linearGradient>
      <linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3f6212"/><stop offset="55%" stop-color="#1e3a2f"/><stop offset="100%" stop-color="#0f2920"/></linearGradient>
    </defs>
    <rect width="1280" height="270" fill="url(#ms)"/>
    <rect y="235" width="1280" height="485" fill="url(#mg)"/>
    <ellipse cx="640" cy="410" rx="560" ry="120" fill="#581c87" opacity="0.45"/>
    <ellipse cx="260" cy="430" rx="48" ry="16" fill="#4d7c0f"/><ellipse cx="1010" cy="360" rx="52" ry="16" fill="#4d7c0f"/>
    <circle cx="320" cy="280" r="5" fill="#c084fc"/><circle cx="890" cy="260" r="6" fill="#a3e635"/><circle cx="640" cy="310" r="4" fill="#c084fc"/>
    <ellipse cx="910" cy="390" rx="150" ry="46" fill="none" stroke="#c084fc" stroke-width="3.5" opacity="0.65"/>
    <ellipse cx="365" cy="565" rx="175" ry="54" fill="none" stroke="#a3e635" stroke-width="3.5" opacity="0.65"/>
  </svg>`, 'battle-bg-marsh.png', 1280, 720);

  // 2. Sunken Coast Cove Battle Arena (straight from PokeNexus Image 5!)
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0284c7"/><stop offset="60%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#bae6fd"/></linearGradient>
      <linearGradient id="co" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22d3ee"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#075985"/></linearGradient>
    </defs>
    <rect width="1280" height="240" fill="url(#cs)"/>
    <rect y="210" width="1280" height="510" fill="url(#co)"/>
    <!-- Golden Sandy Beach Curve -->
    <path d="M0 210 L560 210 C420 290, 260 320, 0 380 Z" fill="#f3d69d"/>
    <path d="M1280 210 L820 210 C960 270, 1120 300, 1280 340 Z" fill="#f3d69d"/>
    <path d="M-20 560 L190 590 L220 720 L-20 720 Z" fill="#6b523d" stroke="#2e2118" stroke-width="4"/>
    <path d="M1080 540 L1300 500 L1300 720 L1020 720 Z" fill="#6b523d" stroke="#2e2118" stroke-width="4"/>
    <!-- Shimmering Ocean Ripples & Concentric Water Rings -->
    <ellipse cx="910" cy="390" rx="155" ry="48" fill="none" stroke="#bae6fd" stroke-width="3.5" opacity="0.7"/>
    <ellipse cx="910" cy="390" rx="100" ry="30" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.5"/>
    <ellipse cx="365" cy="565" rx="180" ry="56" fill="none" stroke="#bae6fd" stroke-width="3.5" opacity="0.7"/>
    <ellipse cx="365" cy="565" rx="115" ry="35" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.5"/>
  </svg>`, 'battle-bg-coast.png', 1280, 720);

  // 3. Frostspire Pass Aurora Snow Battle Arena
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <linearGradient id="fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="#1e3a5f"/><stop offset="100%" stop-color="#67e8f9"/></linearGradient>
      <linearGradient id="fg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0f9ff"/><stop offset="55%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#7dd3fc"/></linearGradient>
    </defs>
    <rect width="1280" height="270" fill="url(#fs)"/>
    <!-- Aurora Ribbon -->
    <path d="M0 110 Q320 40 640 120 T1280 80 L1280 165 Q960 205 640 160 T0 175 Z" fill="#34d399" opacity="0.28"/>
    <path d="M0 130 Q360 75 720 140 T1280 110" fill="none" stroke="#a855f7" stroke-width="18" opacity="0.25"/>
    <rect y="235" width="1280" height="485" fill="url(#fg)"/>
    <ellipse cx="640" cy="465" rx="490" ry="130" fill="#e0f2fe" opacity="0.75"/>
    <ellipse cx="910" cy="390" rx="150" ry="46" fill="none" stroke="#0284c7" stroke-width="3.5" opacity="0.55"/>
    <ellipse cx="365" cy="565" rx="175" ry="54" fill="none" stroke="#0284c7" stroke-width="3.5" opacity="0.55"/>
  </svg>`, 'battle-bg-frost.png', 1280, 720);

  // 4. Cinderpeak Volcano Magma Arena (inspired by PokeNexus Image 8!)
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <linearGradient id="vs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1c0a0a"/><stop offset="55%" stop-color="#7f1d1d"/><stop offset="100%" stop-color="#ea580c"/></linearGradient>
      <linearGradient id="vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#44403c"/><stop offset="55%" stop-color="#292524"/><stop offset="100%" stop-color="#0c0a09"/></linearGradient>
    </defs>
    <rect width="1280" height="270" fill="url(#vs)"/>
    <rect y="235" width="1280" height="485" fill="url(#vg)"/>
    <!-- Glowing Lava River -->
    <path d="M-20 350 C340 300, 620 410, 960 350 C1120 325, 1220 355, 1300 340 L1300 415 C1120 440, 860 400, 600 450 C340 495, 140 420, -20 440 Z" fill="#f97316"/>
    <path d="M-20 368 C340 320, 620 426, 960 368 C1120 345, 1220 370, 1300 358 L1300 392 C1120 415, 860 380, 600 428 C340 470, 140 402, -20 420 Z" fill="#fde047" opacity="0.8"/>
    <ellipse cx="910" cy="390" rx="150" ry="46" fill="none" stroke="#fb923c" stroke-width="4" opacity="0.7"/>
    <ellipse cx="365" cy="565" rx="175" ry="54" fill="none" stroke="#fb923c" stroke-width="4" opacity="0.7"/>
  </svg>`, 'battle-bg-volcano.png', 1280, 720);

  // 5. Astral Ruins & Celestial Summit Cosmic Sanctuary Arena
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <linearGradient id="as" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#09071a"/><stop offset="55%" stop-color="#312e81"/><stop offset="100%" stop-color="#701a75"/></linearGradient>
      <linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#312e81"/><stop offset="50%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>
    </defs>
    <rect width="1280" height="300" fill="url(#as)"/>
    <g fill="#ffffff" opacity="0.85">
      <circle cx="140" cy="70" r="2.5"/><circle cx="320" cy="120" r="2"/><circle cx="510" cy="55" r="3"/>
      <circle cx="780" cy="95" r="2.5"/><circle cx="990" cy="60" r="3"/><circle cx="1150" cy="130" r="2"/>
    </g>
    <rect y="255" width="1280" height="465" fill="url(#ag)"/>
    <!-- Glowing Cosmic Marble Floor Sigil -->
    <ellipse cx="640" cy="485" rx="510" ry="165" fill="none" stroke="#f0abfc" stroke-width="3" opacity="0.4"/>
    <ellipse cx="640" cy="485" rx="340" ry="110" fill="none" stroke="#67e8f9" stroke-width="2.5" opacity="0.4"/>
    <ellipse cx="910" cy="390" rx="150" ry="46" fill="none" stroke="#fde047" stroke-width="4" opacity="0.75"/>
    <ellipse cx="365" cy="565" rx="175" ry="54" fill="none" stroke="#67e8f9" stroke-width="4" opacity="0.75"/>
  </svg>`, 'battle-bg-astral.png', 1280, 720);
}

async function buildBiomeProps() {
  // Snowy Pine Tree (like PokeNexus Image 8!)
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" width="64" height="80">
    <ellipse cx="32" cy="70" rx="22" ry="8" fill="#1e3a5f" opacity="0.35"/>
    <rect x="27" y="54" width="10" height="16" rx="2" fill="#593620" stroke="#1e293b" stroke-width="1.5"/>
    <path d="M32 26 L56 58 Q32 64 8 58 Z" fill="#bae6fd" stroke="#0e7490" stroke-width="1.6"/>
    <path d="M32 14 L52 44 Q32 50 12 44 Z" fill="#e0f2fe" stroke="#0e7490" stroke-width="1.6"/>
    <path d="M32 4 L46 28 Q32 34 18 28 Z" fill="#ffffff" stroke="#0e7490" stroke-width="1.6"/>
  </svg>`, 'prop-tree-snow.png', 64, 80);

  // Swamp Willow / Marsh Tree
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" width="64" height="80">
    <ellipse cx="32" cy="70" rx="24" ry="8" fill="#1e1b4b" opacity="0.45"/>
    <rect x="25" y="48" width="14" height="22" rx="3" fill="#4c1d95" stroke="#1e1b4b" stroke-width="1.6"/>
    <circle cx="20" cy="40" r="16" fill="#4d7c0f" stroke="#1a2e05" stroke-width="1.6"/>
    <circle cx="44" cy="40" r="16" fill="#4d7c0f" stroke="#1a2e05" stroke-width="1.6"/>
    <circle cx="32" cy="26" r="18" fill="#65a30d" stroke="#1a2e05" stroke-width="1.6"/>
    <circle cx="24" cy="24" r="4" fill="#c084fc"/><circle cx="40" cy="34" r="3.5" fill="#c084fc"/>
  </svg>`, 'prop-tree-marsh.png', 64, 80);

  // Tropical Palm Tree (Sunken Coast)
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" width="64" height="80">
    <ellipse cx="32" cy="71" rx="20" ry="7" fill="#78350f" opacity="0.32"/>
    <path d="M30 70 Q34 48 28 28" fill="none" stroke="#a16207" stroke-width="9" stroke-linecap="round"/>
    <path d="M28 28 Q6 20 4 38 Q18 32 28 30 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/>
    <path d="M28 28 Q54 18 60 36 Q44 30 28 30 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/>
    <path d="M28 28 Q16 4 32 4 Q34 18 28 28 Z" fill="#4ade80" stroke="#14532d" stroke-width="1.5"/>
    <path d="M28 28 Q48 4 54 18 Q38 22 28 28 Z" fill="#4ade80" stroke="#14532d" stroke-width="1.5"/>
  </svg>`, 'prop-palm.png', 64, 80);

  // Mythic Shrine Pedestal (Glowing Ancient Altar!)
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 96" width="128" height="96">
    <ellipse cx="64" cy="70" rx="56" ry="20" fill="#fde047" opacity="0.22"/>
    <ellipse cx="64" cy="68" rx="46" ry="16" fill="#475569" stroke="#0f172a" stroke-width="2.5"/>
    <ellipse cx="64" cy="64" rx="34" ry="12" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/>
    <ellipse cx="64" cy="62" rx="22" ry="8" fill="#67e8f9" opacity="0.8"/>
    <rect x="18" y="22" width="12" height="44" rx="2" fill="#64748b" stroke="#0f172a" stroke-width="2"/>
    <rect x="98" y="22" width="12" height="44" rx="2" fill="#64748b" stroke="#0f172a" stroke-width="2"/>
    <circle cx="24" cy="20" r="6" fill="#fde047"/><circle cx="104" cy="20" r="6" fill="#fde047"/>
  </svg>`, 'prop-mythic-shrine.png', 128, 96);

  // Transparent Ground Prism Capsule Pickup (works seamlessly on EVERY biome floor!)
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
    <ellipse cx="16" cy="25" rx="8" ry="3.2" fill="#0f172a" opacity="0.42"/>
    <circle cx="16" cy="16" r="7.5" fill="#f59e0b" stroke="#0f172a" stroke-width="1.8"/>
    <path d="M8.5 16 A7.5 7.5 0 0 0 23.5 16 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="8.5" y1="16" x2="23.5" y2="16" stroke="#0f172a" stroke-width="2"/>
    <circle cx="16" cy="16" r="2.6" fill="#38bdf8" stroke="#0f172a" stroke-width="1.3"/>
  </svg>`, 'prop-pickup.png', 32, 32);
}

/**
 * Append row 5 (tiles 32..39) to tileset.png while keeping tiles 0..31 identical!
 */
async function expandTilesetWithBiomes() {
  const existingPath = path.join(OUT_DIR, 'tileset.png');
  const existingMeta = await sharp(existingPath).metadata();
  const cols = 8, tw = 32, th = 32, pad = 1, cellW = 34, cellH = 34;

  const tileSvg = (col, content) =>
    `<g transform="translate(${col * tw},0)"><clipPath id="cp_r4_${col}"><rect width="${tw}" height="${th}"/></clipPath><g clip-path="url(#cp_r4_${col})">${content}</g></g>`;

  const row4 = [
    // 32: Bogveil Marsh Mire Floor
    tileSvg(0, `<rect width="32" height="32" fill="#3a5a40"/><circle cx="10" cy="12" r="6" fill="#581c87" opacity="0.28"/><circle cx="24" cy="24" r="5" fill="#4d7c0f" opacity="0.4"/>`),
    // 33: Sunken Coast Golden Beach Sand
    tileSvg(1, `<rect width="32" height="32" fill="#f3d69d"/><circle cx="9" cy="10" r="5" fill="#fae5b8" opacity="0.6"/><circle cx="24" cy="23" r="4" fill="#dec085" opacity="0.5"/>`),
    // 34: Frostspire Crisp Snow Ground
    tileSvg(2, `<rect width="32" height="32" fill="#e8f6ff"/><circle cx="8" cy="10" r="6" fill="#ffffff" opacity="0.7"/><circle cx="24" cy="22" r="5" fill="#bae6fd" opacity="0.45"/>`),
    // 35: Frostspire Ice Rink Floor (like PokeNexus Image 8!)
    tileSvg(3, `<rect width="32" height="32" fill="#bae6fd"/><path d="M-4 12 L16 -4 M-4 28 L28 -4 M8 36 L36 8" stroke="#e0f2fe" stroke-width="4" opacity="0.75"/>`),
    // 36: Cinderpeak Volcanic Obsidian Floor
    tileSvg(4, `<rect width="32" height="32" fill="#3b3330"/><circle cx="10" cy="12" r="6" fill="#4f4440" opacity="0.5"/><path d="M6 24 L14 20 L20 26" stroke="#f97316" stroke-width="1.2" fill="none" opacity="0.6"/>`),
    // 37: Glowing Lava A
    tileSvg(5, `<rect width="32" height="32" fill="#dc2626"/><path d="M-4 10 Q8 4 16 10 T36 10" fill="none" stroke="#fb923c" stroke-width="5"/><path d="M-4 24 Q8 18 16 24 T36 24" fill="none" stroke="#fde047" stroke-width="2.5"/>`),
    // 38: Glowing Lava B
    tileSvg(6, `<rect width="32" height="32" fill="#dc2626"/><path d="M-4 14 Q8 8 16 14 T36 14" fill="none" stroke="#fb923c" stroke-width="5"/><path d="M-4 28 Q8 22 16 28 T36 28" fill="none" stroke="#fde047" stroke-width="2.5"/>`),
    // 39: Astral Summit Cosmic Marble Floor
    tileSvg(7, `<rect width="32" height="32" fill="#272452"/><rect x="1" y="1" width="30" height="30" fill="none" stroke="#6366f1" stroke-width="1" opacity="0.6"/><circle cx="16" cy="16" r="2" fill="#fde047" opacity="0.65"/>`),
  ];

  const rowSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * tw} ${th}" width="${cols * tw}" height="${th}">${row4.join('')}</svg>`;
  const { data } = await sharp(Buffer.from(rowSvg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  const outW = cols * cellW;
  const rowBuf = Buffer.alloc(outW * cellH * 4, 0);
  const copyPx = (sx, sy, dx, dy) => {
    const si = (sy * (cols * tw) + sx) * 4;
    const di = (dy * outW + dx) * 4;
    rowBuf[di] = data[si]; rowBuf[di + 1] = data[si + 1]; rowBuf[di + 2] = data[si + 2]; rowBuf[di + 3] = data[si + 3];
  };
  for (let c = 0; c < cols; c++) {
    const sx0 = c * tw, dx0 = c * cellW + pad;
    for (let y = 0; y < th; y++) {
      for (let x = 0; x < tw; x++) copyPx(sx0 + x, y, dx0 + x, y + pad);
      copyPx(sx0, y, dx0 - 1, y + pad);
      copyPx(sx0 + tw - 1, y, dx0 + tw, y + pad);
    }
    for (let x = -1; x <= tw; x++) {
      const cx = Math.max(0, Math.min(tw - 1, x));
      copyPx(sx0 + cx, 0, dx0 + x, 0);
      copyPx(sx0 + cx, th - 1, dx0 + x, th + pad);
    }
  }

  // Extract first 4 rows (height = 4 * 34 = 136) of existing tileset and composite row 5 underneath
  const base4 = await sharp(existingPath).extract({ left: 0, top: 0, width: outW, height: Math.min(136, existingMeta.height ?? 136) }).toBuffer();
  const row5Png = await sharp(rowBuf, { raw: { width: outW, height: cellH, channels: 4 } }).png().toBuffer();

  await sharp({
    create: { width: outW, height: 170, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      { input: base4, top: 0, left: 0 },
      { input: row5Png, top: 136, left: 0 },
    ])
    .png()
    .toFile(existingPath);
  console.log(`Expanded extruded tileset -> tileset.png (${outW}x170, 40 tiles!)`);
}

async function main() {
  await buildArenas();
  await buildBiomeProps();
  await expandTilesetWithBiomes();
}

main().catch((e) => { console.error(e); process.exit(1); });
