import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const BRAIN_DIR = 'C:/Users/ejmor/.gemini/antigravity/brain/d174c857-9f03-487f-92a8-913010e7abb5';
const OUT_DIR = path.resolve('public/sprites');
fs.mkdirSync(OUT_DIR, { recursive: true });

const AI_SPRITES = {
  sproutlyn: 'sproutlyn_sprite_1796708319018.jpg',
  briarclaw: 'briarclaw_sprite_1796708335537.jpg',
  fungaloo:  'fungaloo_sprite_1796708344910.jpg',
  gustwing:  'gustwing_sprite_1796708343943.jpg',
  pebblit:   'pebblit_sprite_1796708358238.jpg',
  lumimoth:  'lumimoth_sprite_1796708366961.jpg',
};

/**
 * Full-HD transparent extraction from the high-res AI sprites (256x256 crisp output, no chunky 56px crush!).
 */
async function processAiSpriteHD(id, filename) {
  const srcPath = path.join(BRAIN_DIR, filename);
  if (!fs.existsSync(srcPath)) return;

  const { data, info } = await sharp(srcPath)
    .resize(320, 320, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const buf = Buffer.from(data);
  const visited = new Uint8Array(w * h);

  const isBg = (idx) => {
    const r = buf[idx], g = buf[idx + 1], b = buf[idx + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    return lum > 226 && sat < 28;
  };

  const queue = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const pos = y * w + x;
    if (visited[pos]) return;
    if (isBg(pos * 4)) {
      visited[pos] = 1;
      queue.push(pos);
    }
  };

  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }

  let head = 0;
  while (head < queue.length) {
    const pos = queue[head++];
    buf[pos * 4 + 3] = 0;
    const x = pos % w;
    const y = (pos - x) / w;
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }

  // Smooth anti-halo feather pass on border pixels
  for (let pass = 0; pass < 2; pass++) {
    const toClear = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = (y * w + x) * 4;
        if (buf[idx + 3] === 0) continue;
        const touchesBg =
          buf[((y - 1) * w + x) * 4 + 3] === 0 ||
          buf[((y + 1) * w + x) * 4 + 3] === 0 ||
          buf[(y * w + (x - 1)) * 4 + 3] === 0 ||
          buf[(y * w + (x + 1)) * 4 + 3] === 0;
        if (touchesBg) {
          const r = buf[idx], g = buf[idx + 1], b = buf[idx + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const sat = Math.max(r, g, b) - Math.min(r, g, b);
          if (lum > 186 && sat < 36) toClear.push(idx);
        }
      }
    }
    for (const idx of toClear) buf[idx + 3] = 0;
  }

  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (buf[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cropW = Math.max(1, maxX - minX + 1);
  const cropH = Math.max(1, maxY - minY + 1);

  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: minX, top: minY, width: cropW, height: cropH })
    .resize(232, 232, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: 12, bottom: 12, left: 12, right: 12, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .sharpen({ sigma: 0.6 })
    .png()
    .toFile(path.join(OUT_DIR, `${id}.png`));

  console.log(`HD AI sprite -> ${id}.png (256x256)`);
}

async function svgToPng(svg, filename, w, h) {
  await sharp(Buffer.from(svg))
    .resize(w, h)
    .png()
    .toFile(path.join(OUT_DIR, filename));
  console.log(`HD SVG sprite -> ${filename} (${w}x${h})`);
}

function wrapSpriteSvg(defs, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <defs>${defs}</defs>
  <g stroke-linecap="round" stroke-linejoin="round">${body}</g>
</svg>`;
}

// =============================================================================
// High-Detail HD-2D Creature Sprites (256x256 cel-shaded anime RPG style!)
// =============================================================================
async function buildHdCreatures() {
  // 1. KINDLEKIT — Adorable Volcanic Mountain Lamb
  await svgToPng(
    wrapSpriteSvg(
      `<radialGradient id="kFlame" cx="35%" cy="35%" r="70%"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f97316"/><stop offset="100%" stop-color="#b91c1c"/></radialGradient>
       <linearGradient id="kWool" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="65%" stop-color="#efe3c8"/><stop offset="100%" stop-color="#cbb792"/></linearGradient>
       <linearGradient id="kDark" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#585266"/><stop offset="55%" stop-color="#3a3545"/><stop offset="100%" stop-color="#211e29"/></linearGradient>`,
      `
      <!-- Flame Tail -->
      <path d="M188 142 C214 134, 228 110, 222 92 C236 114, 232 146, 206 160 Z" fill="url(#kFlame)" stroke="#231624" stroke-width="5"/>
      <path d="M196 144 C210 135, 218 122, 216 110 C222 124, 218 142, 203 150 Z" fill="#fef08a"/>
      <!-- Back Legs -->
      <rect x="148" y="176" width="20" height="44" rx="9" fill="url(#kDark)" stroke="#1b1521" stroke-width="5"/>
      <rect x="174" y="172" width="20" height="44" rx="9" fill="url(#kDark)" stroke="#1b1521" stroke-width="5"/>
      <ellipse cx="158" cy="218" rx="11" ry="6" fill="#1b1521"/>
      <ellipse cx="184" cy="214" rx="11" ry="6" fill="#1b1521"/>
      <!-- Charcoal Underbody -->
      <ellipse cx="148" cy="166" rx="50" ry="34" fill="url(#kDark)" stroke="#1b1521" stroke-width="5"/>
      <!-- Fluffy Cream Wool Cloud -->
      <path d="M98 158 C86 140, 96 114, 120 114 C128 96, 160 94, 174 112 C198 110, 212 136, 198 156 C188 170, 164 170, 152 162 C136 172, 108 172, 98 158 Z" fill="url(#kWool)" stroke="#1b1521" stroke-width="5"/>
      <!-- Front Legs -->
      <rect x="96" y="178" width="20" height="44" rx="9" fill="url(#kDark)" stroke="#1b1521" stroke-width="5"/>
      <rect x="122" y="182" width="20" height="44" rx="9" fill="url(#kDark)" stroke="#1b1521" stroke-width="5"/>
      <ellipse cx="106" cy="220" rx="11" ry="6" fill="#1b1521"/>
      <ellipse cx="132" cy="224" rx="11" ry="6" fill="#1b1521"/>
      <!-- Head -->
      <ellipse cx="88" cy="112" rx="38" ry="33" fill="url(#kDark)" stroke="#1b1521" stroke-width="5"/>
      <!-- Pointed Ear -->
      <path d="M118 98 C138 88, 154 94, 158 106 C144 114, 128 116, 118 110 Z" fill="url(#kDark)" stroke="#1b1521" stroke-width="5"/>
      <path d="M124 102 C136 96, 146 99, 148 105 C139 109, 130 110, 124 106 Z" fill="#fb923c"/>
      <!-- Forehead Wool Crown -->
      <path d="M68 88 C68 72, 90 66, 102 76 C116 68, 128 82, 120 94 C104 100, 78 100, 68 88 Z" fill="url(#kWool)" stroke="#1b1521" stroke-width="5"/>
      <!-- Glowing Ember Horns -->
      <path d="M74 82 C62 66, 56 48, 66 36 C74 48, 84 62, 88 76 Z" fill="url(#kFlame)" stroke="#231624" stroke-width="4.5"/>
      <path d="M100 74 C102 54, 112 40, 122 34 C122 50, 118 66, 112 78 Z" fill="url(#kFlame)" stroke="#231624" stroke-width="4.5"/>
      <!-- Expressive Anime RPG Eyes -->
      <ellipse cx="70" cy="112" rx="8" ry="11" fill="#181220"/>
      <ellipse cx="70" cy="114" rx="6" ry="7.5" fill="#fb923c"/>
      <circle cx="68" cy="109" r="3" fill="#ffffff"/>
      <ellipse cx="96" cy="114" rx="8.5" ry="11" fill="#181220"/>
      <ellipse cx="96" cy="116" rx="6" ry="7.5" fill="#fb923c"/>
      <circle cx="94" cy="111" r="3" fill="#ffffff"/>
      <!-- Cute Muzzle & Ember Sparks -->
      <ellipse cx="62" cy="126" rx="5" ry="3.5" fill="#f4a28c"/>
      <circle cx="48" cy="48" r="4" fill="#fde047"/>
      <circle cx="222" cy="78" r="4.5" fill="#fde047"/>
      `
    ),
    'kindlekit.png', 256, 256
  );

  // 2. CINDERAM — Fierce Basalt Volcanic Ram
  await svgToPng(
    wrapSpriteSvg(
      `<radialGradient id="cFire" cx="35%" cy="35%" r="70%"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f97316"/><stop offset="100%" stop-color="#b91c1c"/></radialGradient>
       <linearGradient id="cStone" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#78716c"/><stop offset="55%" stop-color="#44403c"/><stop offset="100%" stop-color="#1c1917"/></linearGradient>
       <linearGradient id="cBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#524b5e"/><stop offset="60%" stop-color="#322d3b"/><stop offset="100%" stop-color="#1a1621"/></linearGradient>`,
      `
      <!-- Blazing Tail -->
      <path d="M192 138 C222 126, 240 94, 232 72 C248 98, 244 146, 206 164 Z" fill="url(#cFire)" stroke="#231624" stroke-width="5"/>
      <!-- Back Legs -->
      <rect x="164" y="168" width="24" height="58" rx="10" fill="url(#cBody)" stroke="#1b1521" stroke-width="5"/>
      <rect x="190" y="162" width="24" height="58" rx="10" fill="url(#cBody)" stroke="#1b1521" stroke-width="5"/>
      <path d="M162 216 L190 216 L186 228 L166 228 Z" fill="url(#cFire)" stroke="#1b1521" stroke-width="4"/>
      <path d="M188 210 L216 210 L212 222 L192 222 Z" fill="url(#cFire)" stroke="#1b1521" stroke-width="4"/>
      <!-- Muscular Body -->
      <ellipse cx="146" cy="148" rx="64" ry="44" fill="url(#cBody)" stroke="#1b1521" stroke-width="5.5"/>
      <!-- Volcanic Basalt Armor Plates with Magma Veins -->
      <path d="M112 112 L182 104 L204 136 L176 154 L118 148 Z" fill="url(#cStone)" stroke="#1b1521" stroke-width="5"/>
      <path d="M132 118 L166 138 M156 112 L182 128" stroke="#fb923c" stroke-width="4.5"/>
      <!-- Fiery Mane -->
      <path d="M74 114 C82 86, 118 82, 134 104 C146 122, 136 154, 108 160 C84 162, 68 138, 74 114 Z" fill="url(#cFire)" stroke="#231624" stroke-width="5"/>
      <!-- Front Legs -->
      <rect x="86" y="172" width="24" height="58" rx="10" fill="url(#cBody)" stroke="#1b1521" stroke-width="5"/>
      <rect x="118" y="176" width="24" height="58" rx="10" fill="url(#cBody)" stroke="#1b1521" stroke-width="5"/>
      <path d="M84 220 L112 220 L108 232 L88 232 Z" fill="url(#cFire)" stroke="#1b1521" stroke-width="4"/>
      <path d="M116 224 L144 224 L140 236 L120 236 Z" fill="url(#cFire)" stroke="#1b1521" stroke-width="4"/>
      <!-- Fierce Ram Head -->
      <ellipse cx="76" cy="106" rx="34" ry="30" fill="url(#cBody)" stroke="#1b1521" stroke-width="5"/>
      <!-- Massive Curved Magma Ram Horns -->
      <path d="M66 84 C44 62, 18 68, 22 96 C26 114, 48 114, 54 100 C40 100, 36 86, 48 84 C58 82, 64 90, 66 84 Z" fill="url(#cFire)" stroke="#231624" stroke-width="5"/>
      <path d="M90 80 C104 46, 146 44, 152 72 C156 90, 134 96, 126 84 C138 82, 138 66, 122 66 C110 66, 102 80, 90 80 Z" fill="url(#cFire)" stroke="#231624" stroke-width="5"/>
      <!-- Fierce Golden Eyes -->
      <path d="M52 102 L68 106 L64 114 L52 110 Z" fill="#fef08a" stroke="#1b1521" stroke-width="3"/>
      <path d="M78 106 L94 102 L92 112 L78 114 Z" fill="#fef08a" stroke="#1b1521" stroke-width="3"/>
      `
    ),
    'cinderam.png', 256, 256
  );

  // 3. RIPPUP — Playful Turquoise Reef Otter
  await svgToPng(
    wrapSpriteSvg(
      `<linearGradient id="rAqua" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="55%" stop-color="#0284c7"/><stop offset="100%" stop-color="#075985"/></linearGradient>
       <linearGradient id="rBelly" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f0fdfa"/><stop offset="100%" stop-color="#99f6e4"/></linearGradient>
       <linearGradient id="rCoral" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fda4af"/><stop offset="60%" stop-color="#fb7185"/><stop offset="100%" stop-color="#be123c"/></linearGradient>
       <radialGradient id="rBub" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#38bdf8"/></radialGradient>`,
      `
      <!-- Otter Tail + Bubble -->
      <path d="M158 176 C192 174, 214 156, 224 134 C230 156, 212 194, 166 202 Z" fill="url(#rAqua)" stroke="#0f2238" stroke-width="5"/>
      <circle cx="222" cy="128" r="20" fill="url(#rBub)" stroke="#0284c7" stroke-width="4"/>
      <circle cx="215" cy="121" r="5" fill="#ffffff"/>
      <!-- Feet -->
      <ellipse cx="104" cy="214" rx="22" ry="12" fill="url(#rAqua)" stroke="#0f2238" stroke-width="5"/>
      <ellipse cx="154" cy="214" rx="22" ry="12" fill="url(#rAqua)" stroke="#0f2238" stroke-width="5"/>
      <!-- Body -->
      <ellipse cx="128" cy="166" rx="46" ry="50" fill="url(#rAqua)" stroke="#0f2238" stroke-width="5"/>
      <ellipse cx="120" cy="172" rx="30" ry="36" fill="url(#rBelly)"/>
      <!-- Webbed Paws -->
      <ellipse cx="90" cy="174" rx="16" ry="12" transform="rotate(-22 90 174)" fill="url(#rAqua)" stroke="#0f2238" stroke-width="5"/>
      <ellipse cx="142" cy="178" rx="16" ry="12" transform="rotate(18 142 178)" fill="url(#rAqua)" stroke="#0f2238" stroke-width="5"/>
      <!-- Coral Ruffled Collar -->
      <path d="M84 128 C76 144, 96 154, 108 144 C116 156, 138 156, 146 144 C158 154, 176 142, 168 126 C144 134, 106 134, 84 128 Z" fill="url(#rCoral)" stroke="#0f2238" stroke-width="5"/>
      <!-- Ears & Head -->
      <circle cx="82" cy="68" r="14" fill="url(#rAqua)" stroke="#0f2238" stroke-width="5"/>
      <circle cx="150" cy="68" r="14" fill="url(#rAqua)" stroke="#0f2238" stroke-width="5"/>
      <ellipse cx="116" cy="96" rx="42" ry="36" fill="url(#rAqua)" stroke="#0f2238" stroke-width="5"/>
      <!-- Cream Snout -->
      <ellipse cx="106" cy="108" rx="24" ry="16" fill="url(#rBelly)"/>
      <ellipse cx="100" cy="103" rx="6" ry="4" fill="#0f2238"/>
      <path d="M94 112 Q100 118 106 112 Q112 118 118 112" fill="none" stroke="#0f2238" stroke-width="3.5"/>
      <!-- Big Gleaming Eyes -->
      <ellipse cx="90" cy="92" rx="8" ry="10.5" fill="#0f2238"/>
      <ellipse cx="90" cy="94" rx="5.5" ry="6.5" fill="#38bdf8"/>
      <circle cx="88" cy="89" r="3" fill="#ffffff"/>
      <ellipse cx="122" cy="92" rx="8" ry="10.5" fill="#0f2238"/>
      <ellipse cx="122" cy="94" rx="5.5" ry="6.5" fill="#38bdf8"/>
      <circle cx="120" cy="89" r="3" fill="#ffffff"/>
      <!-- Floating Splash Droplet -->
      <circle cx="56" cy="144" r="9" fill="url(#rBub)" stroke="#0284c7" stroke-width="3"/>
      `
    ),
    'rippup.png', 256, 256
  );

  // 4. TORRENTER — Sleek Shell-Armored Otter Lancer
  await svgToPng(
    wrapSpriteSvg(
      `<linearGradient id="tBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#0369a1"/><stop offset="100%" stop-color="#0c4a6e"/></linearGradient>
       <linearGradient id="tShell" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="55%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#64748b"/></linearGradient>
       <linearGradient id="tHydro" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="60%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>`,
      `
      <!-- Hydro Blade Tail -->
      <path d="M164 166 C204 150, 232 110, 238 82 C244 126, 224 180, 174 198 Z" fill="url(#tHydro)" stroke="#0c253d" stroke-width="5"/>
      <!-- Legs -->
      <rect x="96" y="182" width="22" height="48" rx="10" fill="url(#tBlue)" stroke="#0c253d" stroke-width="5"/>
      <rect x="144" y="182" width="22" height="48" rx="10" fill="url(#tBlue)" stroke="#0c253d" stroke-width="5"/>
      <!-- Athletic Torso -->
      <ellipse cx="130" cy="148" rx="40" ry="52" fill="url(#tBlue)" stroke="#0c253d" stroke-width="5"/>
      <ellipse cx="122" cy="152" rx="24" ry="38" fill="#e0f2fe"/>
      <!-- Shell Armor Pauldrons -->
      <path d="M74 114 L112 104 L106 138 L66 132 Z" fill="url(#tShell)" stroke="#0c253d" stroke-width="5"/>
      <path d="M148 106 L186 118 L182 142 L148 136 Z" fill="url(#tShell)" stroke="#0c253d" stroke-width="5"/>
      <!-- Hydro Fore-Lance Arm -->
      <path d="M24 152 L96 132 L100 158 L28 164 Z" fill="url(#tShell)" stroke="#0c253d" stroke-width="5"/>
      <path d="M10 156 L56 144 L56 164 Z" fill="url(#tHydro)" stroke="#0284c7" stroke-width="3.5"/>
      <!-- Warrior Head + Coral & Shell Crest -->
      <ellipse cx="118" cy="82" rx="36" ry="32" fill="url(#tBlue)" stroke="#0c253d" stroke-width="5"/>
      <path d="M104 54 L134 26 L156 60 L124 66 Z" fill="#fb7185" stroke="#0c253d" stroke-width="5"/>
      <path d="M88 64 L116 48 L124 68 L94 74 Z" fill="url(#tShell)" stroke="#0c253d" stroke-width="4.5"/>
      <!-- Sharp Determined Eyes -->
      <path d="M90 78 L108 82 L104 92 L90 88 Z" fill="#e0f2fe" stroke="#0c253d" stroke-width="3.5"/>
      <circle cx="97" cy="85" r="3.5" fill="#0284c7"/>
      <path d="M118 82 L136 78 L134 88 L118 92 Z" fill="#e0f2fe" stroke="#0c253d" stroke-width="3.5"/>
      <circle cx="125" cy="85" r="3.5" fill="#0284c7"/>
      `
    ),
    'torrenter.png', 256, 256
  );

  // 5. ZEPHYRET — Cheerful Sky-Blue Songbird
  await svgToPng(
    wrapSpriteSvg(
      `<linearGradient id="zSky" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="55%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#0369a1"/></linearGradient>
       <linearGradient id="zGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="60%" stop-color="#facc15"/><stop offset="100%" stop-color="#d97706"/></linearGradient>`,
      `
      <!-- Tail Feathers -->
      <path d="M164 164 L232 138 L220 170 L170 182 Z" fill="url(#zSky)" stroke="#12233d" stroke-width="5"/>
      <path d="M180 166 L236 154 L216 174 Z" fill="url(#zGold)" stroke="#12233d" stroke-width="4"/>
      <!-- Bird Feet -->
      <path d="M114 192 L108 222 M98 222 L120 222 M140 192 L144 222 M134 222 L156 222" stroke="#d97706" stroke-width="6"/>
      <!-- Plump Body -->
      <ellipse cx="132" cy="156" rx="48" ry="40" fill="url(#zSky)" stroke="#12233d" stroke-width="5"/>
      <ellipse cx="116" cy="166" rx="32" ry="26" fill="#fefce8"/>
      <!-- Spread Wing with Gold Wind Tips -->
      <path d="M124 136 C158 106, 198 84, 224 88 C214 118, 194 148, 152 158 Z" fill="url(#zSky)" stroke="#12233d" stroke-width="5"/>
      <path d="M180 96 C202 86, 218 86, 226 90 C216 108, 204 122, 188 128 Z" fill="url(#zGold)" stroke="#12233d" stroke-width="4"/>
      <!-- Head & Golden Wind Crest -->
      <circle cx="98" cy="100" r="34" fill="url(#zSky)" stroke="#12233d" stroke-width="5"/>
      <path d="M88 70 C102 44, 128 38, 144 50 C130 62, 122 72, 108 76 Z" fill="url(#zGold)" stroke="#12233d" stroke-width="4.5"/>
      <!-- Beak -->
      <path d="M68 96 L42 106 L70 114 Z" fill="url(#zGold)" stroke="#12233d" stroke-width="4.5"/>
      <!-- Expressive Eye -->
      <circle cx="84" cy="96" r="9.5" fill="#12233d"/>
      <circle cx="81" cy="93" r="3.5" fill="#ffffff"/>
      <ellipse cx="94" cy="108" rx="6" ry="3.5" fill="#fda4af" opacity="0.75"/>
      `
    ),
    'zephyret.png', 256, 256
  );

  // 6. DEWGRUB — Glowing Lantern Caterpillar
  await svgToPng(
    wrapSpriteSvg(
      `<radialGradient id="dGreen" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#86efac"/><stop offset="60%" stop-color="#22c55e"/><stop offset="100%" stop-color="#15803d"/></radialGradient>
       <radialGradient id="dTeal" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#5eead4"/><stop offset="60%" stop-color="#14b8a6"/><stop offset="100%" stop-color="#0f766e"/></radialGradient>
       <radialGradient id="dGlow" cx="40%" cy="40%" r="60%"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#fef08a"/><stop offset="100%" stop-color="#eab308"/></radialGradient>`,
      `
      <!-- Segmented Plump Body -->
      <circle cx="196" cy="180" r="24" fill="url(#dTeal)" stroke="#0f2a1d" stroke-width="5"/>
      <circle cx="168" cy="176" r="28" fill="url(#dGreen)" stroke="#0f2a1d" stroke-width="5"/>
      <circle cx="136" cy="166" r="32" fill="url(#dTeal)" stroke="#0f2a1d" stroke-width="5"/>
      <circle cx="104" cy="150" r="34" fill="url(#dGreen)" stroke="#0f2a1d" stroke-width="5"/>
      <!-- Glowing Lantern Spots -->
      <circle cx="196" cy="178" r="8" fill="url(#dGlow)"/>
      <circle cx="168" cy="172" r="9" fill="url(#dGlow)"/>
      <circle cx="136" cy="162" r="10" fill="url(#dGlow)"/>
      <!-- Stubby Cute Feet -->
      <ellipse cx="104" cy="188" rx="9" ry="7" fill="#15803d" stroke="#0f2a1d" stroke-width="4"/>
      <ellipse cx="138" cy="198" rx="9" ry="7" fill="#0f766e" stroke="#0f2a1d" stroke-width="4"/>
      <ellipse cx="170" cy="204" rx="9" ry="7" fill="#15803d" stroke="#0f2a1d" stroke-width="4"/>
      <!-- Head -->
      <ellipse cx="82" cy="116" rx="36" ry="32" fill="url(#dGreen)" stroke="#0f2a1d" stroke-width="5"/>
      <!-- Dewdrop Lantern Antennae -->
      <path d="M68 88 Q56 62 50 52" fill="none" stroke="#15803d" stroke-width="5"/>
      <path d="M92 86 Q94 58 96 46" fill="none" stroke="#15803d" stroke-width="5"/>
      <circle cx="50" cy="50" r="12" fill="#bae6fd" stroke="#0284c7" stroke-width="4"/>
      <circle cx="47" cy="46" r="4" fill="#ffffff"/>
      <circle cx="96" cy="44" r="12" fill="url(#dGlow)" stroke="#ca8a04" stroke-width="4"/>
      <!-- Cute Wide Eyes -->
      <circle cx="66" cy="116" r="8.5" fill="#0f2a1d"/>
      <circle cx="64" cy="113" r="3" fill="#ffffff"/>
      <circle cx="92" cy="118" r="8.5" fill="#0f2a1d"/>
      <circle cx="90" cy="115" r="3" fill="#ffffff"/>
      <ellipse cx="56" cy="128" rx="6" ry="3.5" fill="#fda4af"/>
      <ellipse cx="102" cy="130" rx="6" ry="3.5" fill="#fda4af"/>
      `
    ),
    'dewgrub.png', 256, 256
  );

  // 7. SPARKIT — Electric Zigzag-Eared Jackrabbit
  await svgToPng(
    wrapSpriteSvg(
      `<linearGradient id="sYel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#facc15"/><stop offset="100%" stop-color="#ca8a04"/></linearGradient>
       <linearGradient id="sNavy" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="60%" stop-color="#1e293b"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>`,
      `
      <!-- Lightning Tail -->
      <path d="M174 168 L224 140 L208 170 L232 184 L180 198 Z" fill="url(#sYel)" stroke="#141829" stroke-width="5"/>
      <!-- Springy Hind Leg -->
      <ellipse cx="164" cy="192" rx="24" ry="26" fill="url(#sNavy)" stroke="#141829" stroke-width="5"/>
      <ellipse cx="150" cy="218" rx="26" ry="12" fill="url(#sYel)" stroke="#141829" stroke-width="5"/>
      <!-- Energetic Body -->
      <ellipse cx="136" cy="166" rx="40" ry="42" fill="url(#sYel)" stroke="#141829" stroke-width="5"/>
      <ellipse cx="124" cy="172" rx="24" ry="28" fill="#ffffff"/>
      <!-- Navy Collar & Front Paws -->
      <ellipse cx="106" cy="144" rx="26" ry="14" fill="url(#sNavy)" stroke="#141829" stroke-width="4.5"/>
      <ellipse cx="92" cy="188" rx="13" ry="20" fill="url(#sYel)" stroke="#141829" stroke-width="5"/>
      <!-- Zigzag Lightning Ears -->
      <path d="M84 94 L50 56 L76 50 L60 20 L102 62 L100 92 Z" fill="url(#sNavy)" stroke="#141829" stroke-width="5"/>
      <path d="M68 34 L88 60 L76 66 Z" fill="#fef08a"/>
      <path d="M112 92 L130 50 L156 54 L142 20 L118 62 L124 94 Z" fill="url(#sNavy)" stroke="#141829" stroke-width="5"/>
      <path d="M138 34 L126 60 L138 64 Z" fill="#fef08a"/>
      <!-- Head -->
      <ellipse cx="102" cy="112" rx="36" ry="32" fill="url(#sYel)" stroke="#141829" stroke-width="5"/>
      <ellipse cx="78" cy="124" rx="14" ry="10" fill="#ffffff"/>
      <ellipse cx="122" cy="124" rx="14" ry="10" fill="#ffffff"/>
      <!-- Bright Electric Eyes -->
      <ellipse cx="84" cy="108" rx="7.5" ry="10" fill="#0f172a"/>
      <ellipse cx="84" cy="110" rx="5" ry="6" fill="#38bdf8"/>
      <circle cx="82" cy="105" r="3" fill="#ffffff"/>
      <ellipse cx="112" cy="108" rx="7.5" ry="10" fill="#0f172a"/>
      <ellipse cx="112" cy="110" rx="5" ry="6" fill="#38bdf8"/>
      <circle cx="110" cy="105" r="3" fill="#ffffff"/>
      <!-- Sparks -->
      <path d="M40 100 L50 92 L46 104 L56 100" fill="none" stroke="#38bdf8" stroke-width="4"/>
      <path d="M168 88 L178 80 L174 92 L184 88" fill="none" stroke="#fef08a" stroke-width="4"/>
      `
    ),
    'sparkit.png', 256, 256
  );

  // 8. DUSKIMP — Mischievous Twilight Fox Kit
  await svgToPng(
    wrapSpriteSvg(
      `<linearGradient id="duIndigo" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6366f1"/><stop offset="55%" stop-color="#3730a3"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient>
       <radialGradient id="duWisp" cx="45%" cy="45%" r="60%"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#7e22ce"/></radialGradient>`,
      `
      <!-- Curling Lantern-Wisp Tail -->
      <path d="M158 170 C200 162, 224 134, 218 96 C200 108, 198 134, 166 154 Z" fill="url(#duIndigo)" stroke="#120f29" stroke-width="5"/>
      <ellipse cx="216" cy="82" rx="20" ry="26" fill="url(#duWisp)" stroke="#581c87" stroke-width="4"/>
      <ellipse cx="216" cy="82" rx="8" ry="12" fill="#fef08a"/>
      <!-- Fox Legs -->
      <rect x="96" y="182" width="16" height="44" rx="8" fill="url(#duIndigo)" stroke="#120f29" stroke-width="5"/>
      <rect x="122" y="186" width="16" height="44" rx="8" fill="url(#duIndigo)" stroke="#120f29" stroke-width="5"/>
      <rect x="158" y="182" width="16" height="44" rx="8" fill="url(#duIndigo)" stroke="#120f29" stroke-width="5"/>
      <!-- Body & Twilight Scarf Ruff -->
      <ellipse cx="136" cy="164" rx="44" ry="30" fill="url(#duIndigo)" stroke="#120f29" stroke-width="5"/>
      <path d="M76 136 C96 122, 134 126, 146 144 C128 158, 92 158, 76 136 Z" fill="#a5b4fc" stroke="#120f29" stroke-width="4.5"/>
      <!-- Big Pointed Twilight Ears -->
      <path d="M72 86 L42 36 L94 70 Z" fill="url(#duIndigo)" stroke="#120f29" stroke-width="5"/>
      <path d="M68 78 L54 52 L82 70 Z" fill="#c084fc"/>
      <path d="M110 82 L148 36 L134 90 Z" fill="url(#duIndigo)" stroke="#120f29" stroke-width="5"/>
      <path d="M116 78 L138 52 L128 82 Z" fill="#c084fc"/>
      <!-- Head -->
      <ellipse cx="96" cy="106" rx="36" ry="30" fill="url(#duIndigo)" stroke="#120f29" stroke-width="5"/>
      <!-- Glowing Golden Crescent Eyes -->
      <ellipse cx="80" cy="106" rx="8" ry="10" fill="#120f29"/>
      <ellipse cx="80" cy="108" rx="6" ry="7" fill="#facc15"/>
      <circle cx="78" cy="103" r="2.8" fill="#ffffff"/>
      <ellipse cx="108" cy="106" rx="8" ry="10" fill="#120f29"/>
      <ellipse cx="108" cy="108" rx="6" ry="7" fill="#facc15"/>
      <circle cx="106" cy="103" r="2.8" fill="#ffffff"/>
      <!-- Floating Wisps -->
      <circle cx="48" cy="132" r="8" fill="url(#duWisp)" opacity="0.9"/>
      <circle cx="176" cy="70" r="6" fill="#c084fc" opacity="0.85"/>
      `
    ),
    'duskimp.png', 256, 256
  );
}

// =============================================================================
// PokeNexus-Inspired 3/4 Perspective Illustrated HD-2D Battle Arenas (1280x720)
// =============================================================================
async function buildHdBattleArenas() {
  // 1. Sunmeadow Lakeside Meadow Arena (inspired by PokeNexus Image 5!)
  const meadowSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#38bdf8"/><stop offset="55%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#e0f2fe"/>
      </linearGradient>
      <linearGradient id="grassField" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#7cd973"/><stop offset="50%" stop-color="#58b85c"/><stop offset="100%" stop-color="#388e47"/>
      </linearGradient>
      <linearGradient id="waterCove" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#075985"/>
      </linearGradient>
      <linearGradient id="cliff" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#9c7e62"/><stop offset="55%" stop-color="#6b523d"/><stop offset="100%" stop-color="#453326"/>
      </linearGradient>
      <radialGradient id="ringGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.32"/>
        <stop offset="70%" stop-color="#bbf7d0" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- Horizon Sky & Soft Hills -->
    <rect width="1280" height="260" fill="url(#sky)"/>
    <path d="M0 190 Q240 110 520 165 T1040 140 T1280 175 L1280 280 L0 280 Z" fill="#5aa18e"/>
    <path d="M0 215 Q310 155 640 205 T1280 185 L1280 300 L0 300 Z" fill="#3a8058"/>

    <!-- Lush 3/4 Perspective Ground Plane -->
    <rect y="220" width="1280" height="500" fill="url(#grassField)"/>

    <!-- Winding Sparkling Brook Cutting Across Background (like PokeNexus!) -->
    <path d="M-40 310 C280 260, 560 360, 880 320 C1060 296, 1180 330, 1320 300 L1320 435 C1120 465, 920 420, 700 455 C420 498, 180 435, -40 460 Z" fill="#e5ca97"/>
    <path d="M-40 326 C280 278, 560 376, 880 336 C1060 312, 1180 344, 1320 316 L1320 416 C1120 446, 920 402, 700 436 C420 478, 180 418, -40 442 Z" fill="url(#waterCove)"/>
    <!-- Water Wave Ripples -->
    <g stroke="#bae6fd" stroke-width="3" fill="none" opacity="0.45">
      <path d="M120 365 Q170 355 220 365 T320 365"/>
      <path d="M560 400 Q620 390 680 400 T800 400"/>
      <path d="M920 368 Q980 358 1040 368 T1160 368"/>
      <path d="M350 415 Q400 407 450 415"/>
    </g>

    <!-- Rocky Terraces & Lush 3/4 Pine/Oak Trees Framing Left & Right -->
    <g>
      <path d="M-20 490 L130 510 L170 610 L90 740 L-20 740 Z" fill="url(#cliff)" stroke="#2e2118" stroke-width="4"/>
      <path d="M1130 220 L1300 220 L1300 420 L1180 390 L1110 310 Z" fill="url(#cliff)" stroke="#2e2118" stroke-width="4"/>
      <!-- Shaded Tree Clusters -->
      <circle cx="95" cy="215" r="78" fill="#1e5e38"/><circle cx="88" cy="200" r="64" fill="#32944c"/><circle cx="76" cy="184" r="38" fill="#6ee36b" opacity="0.7"/>
      <circle cx="215" cy="225" r="64" fill="#1e5e38"/><circle cx="210" cy="212" r="52" fill="#2f8a48"/><circle cx="198" cy="198" r="30" fill="#6ee36b" opacity="0.65"/>
      <circle cx="1175" cy="205" r="82" fill="#1e5e38"/><circle cx="1165" cy="190" r="68" fill="#32944c"/><circle cx="1152" cy="174" r="40" fill="#6ee36b" opacity="0.7"/>
      <circle cx="1050" cy="225" r="58" fill="#1e5e38"/><circle cx="1044" cy="214" r="46" fill="#2f8a48"/>
    </g>

    <!-- Boulders & Wildflowers -->
    <g>
      <ellipse cx="290" cy="300" rx="34" ry="18" fill="#6b523d" stroke="#2e2118" stroke-width="3"/>
      <ellipse cx="284" cy="294" rx="22" ry="10" fill="#9c7e62"/>
      <ellipse cx="1010" cy="485" rx="42" ry="22" fill="#6b523d" stroke="#2e2118" stroke-width="3"/>
      <ellipse cx="1002" cy="477" rx="28" ry="12" fill="#9c7e62"/>
      <!-- Wildflower dots -->
      <circle cx="240" cy="540" r="5" fill="#fef08a"/><circle cx="255" cy="552" r="4" fill="#ffffff"/>
      <circle cx="620" cy="560" r="5" fill="#fda4af"/><circle cx="638" cy="548" r="4" fill="#fef08a"/>
      <circle cx="850" cy="610" r="5" fill="#ffffff"/><circle cx="1120" cy="590" r="5" fill="#fef08a"/>
    </g>

    <!-- Concentric Arena Rings Under Enemy (Top-Right) & Player (Bottom-Left) -->
    <g>
      <ellipse cx="910" cy="390" rx="165" ry="52" fill="url(#ringGlow)"/>
      <ellipse cx="910" cy="390" rx="145" ry="44" fill="none" stroke="#e0f2fe" stroke-width="3" opacity="0.55"/>
      <ellipse cx="910" cy="390" rx="95" ry="28" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.45"/>

      <ellipse cx="365" cy="565" rx="195" ry="62" fill="url(#ringGlow)"/>
      <ellipse cx="365" cy="565" rx="170" ry="52" fill="none" stroke="#dcfce7" stroke-width="3.5" opacity="0.55"/>
      <ellipse cx="365" cy="565" rx="112" ry="34" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.45"/>
    </g>
  </svg>`;

  // 2. Sunlit Clearing Ancient Grove Arena
  const clearingSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <linearGradient id="cSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0f2942"/><stop offset="55%" stop-color="#1e4e68"/><stop offset="100%" stop-color="#4ea39b"/>
      </linearGradient>
      <linearGradient id="cMoss" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#36805a"/><stop offset="55%" stop-color="#236143"/><stop offset="100%" stop-color="#15402d"/>
      </linearGradient>
      <radialGradient id="cRing" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#67e8f9" stop-opacity="0.34"/>
        <stop offset="70%" stop-color="#c084fc" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#67e8f9" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="270" fill="url(#cSky)"/>
    <rect y="230" width="1280" height="490" fill="url(#cMoss)"/>
    <!-- Ancient Stone Path Circle -->
    <ellipse cx="640" cy="485" rx="460" ry="155" fill="#475569" opacity="0.35"/>
    <!-- Glowing Ancient Waystone Pillars in Background -->
    <g>
      <rect x="570" y="135" width="44" height="120" rx="6" fill="#475569" stroke="#1e293b" stroke-width="4"/>
      <rect x="586" y="158" width="12" height="68" rx="4" fill="#67e8f9"/>
      <rect x="665" y="145" width="40" height="110" rx="6" fill="#475569" stroke="#1e293b" stroke-width="4"/>
      <rect x="680" y="168" width="10" height="62" rx="4" fill="#c084fc"/>
    </g>
    <!-- Sunbeam Shafts -->
    <polygon points="320,0 470,0 640,720 420,720" fill="#fef08a" opacity="0.07"/>
    <polygon points="780,0 920,0 1120,720 900,720" fill="#67e8f9" opacity="0.08"/>
    <!-- Ancient Pines Framing Sides -->
    <g>
      <circle cx="90" cy="210" r="90" fill="#0d3326"/><circle cx="80" cy="195" r="70" fill="#185943"/>
      <circle cx="220" cy="235" r="68" fill="#0d3326"/><circle cx="212" cy="222" r="54" fill="#1d6b50"/>
      <circle cx="1180" cy="200" r="95" fill="#0d3326"/><circle cx="1168" cy="185" r="74" fill="#185943"/>
      <circle cx="1040" cy="230" r="64" fill="#0d3326"/><circle cx="1032" cy="218" r="50" fill="#1d6b50"/>
    </g>
    <!-- Firefly Glows -->
    <g fill="#fef08a" opacity="0.85">
      <circle cx="240" cy="320" r="4"/><circle cx="480" cy="270" r="3.5"/><circle cx="860" cy="260" r="4.5"/>
      <circle cx="1050" cy="340" r="4"/><circle cx="710" cy="390" r="3.5"/><circle cx="310" cy="440" r="3"/>
    </g>
    <!-- Concentric Rune Battle Rings -->
    <ellipse cx="910" cy="390" rx="165" ry="52" fill="url(#cRing)"/>
    <ellipse cx="910" cy="390" rx="145" ry="44" fill="none" stroke="#67e8f9" stroke-width="3" opacity="0.6"/>
    <ellipse cx="365" cy="565" rx="195" ry="62" fill="url(#cRing)"/>
    <ellipse cx="365" cy="565" rx="170" ry="52" fill="none" stroke="#c084fc" stroke-width="3.5" opacity="0.6"/>
  </svg>`;

  await svgToPng(meadowSvg, 'battle-bg-meadow.png', 1280, 720);
  await svgToPng(clearingSvg, 'battle-bg-clearing.png', 1280, 720);
}

async function main() {
  for (const [id, file] of Object.entries(AI_SPRITES)) {
    await processAiSpriteHD(id, file);
  }
  await buildHdCreatures();
  await buildHdBattleArenas();
  console.log('All HD-2D creature sprites + 3/4 illustrated battle arenas built!');
}

main().catch((e) => { console.error(e); process.exit(1); });
