import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('public/sprites');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function svgPng(svg, filename, w, h) {
  await sharp(Buffer.from(svg)).resize(w, h).png().toFile(path.join(OUT_DIR, filename));
  console.log(`Crafted -> ${filename} (${w}x${h})`);
}

// =============================================================================
// 1. STUDIO-CRAFT REDESIGNS: KINDLEKIT & RIPPUP (Anatomical dynamic poses!)
// =============================================================================
async function buildRedesignedStarters() {
  // KINDLEKIT — Dynamic, fierce-cute volcanic mountain ram-hound cub (zero stick legs or plain circles!)
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
    <defs>
      <linearGradient id="kkObs" x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stop-color="#60566e"/><stop offset="45%" stop-color="#3a3346"/><stop offset="100%" stop-color="#1b1624"/>
      </linearGradient>
      <linearGradient id="kkWool" x1="0.1" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stop-color="#fffdf5"/><stop offset="52%" stop-color="#f5e6c8"/><stop offset="100%" stop-color="#c4aa82"/>
      </linearGradient>
      <linearGradient id="kkFlame" x1="0.2" y1="1" x2="0.8" y2="0">
        <stop offset="0%" stop-color="#b91c1c"/><stop offset="45%" stop-color="#f97316"/><stop offset="82%" stop-color="#facc15"/><stop offset="100%" stop-color="#fef9c3"/>
      </linearGradient>
      <radialGradient id="kkEye" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f97316"/><stop offset="100%" stop-color="#9a3412"/>
      </radialGradient>
    </defs>
    <g stroke-linecap="round" stroke-linejoin="round">
      <!-- Sweeping Plume Tail with Layered Flame Wisps -->
      <path d="M180 144 C206 142, 232 124, 240 88 C224 100, 218 96, 224 74 C202 96, 198 116, 174 128 Z" fill="url(#kkFlame)" stroke="#23121a" stroke-width="5"/>
      <path d="M186 138 C206 132, 222 118, 228 96 C214 108, 204 118, 184 128 Z" fill="#fef08a"/>

      <!-- Far Hind & Front Legs (Tapered anatomical limbs with cloven hooves) -->
      <path d="M168 158 C182 174, 188 192, 180 214 L194 218 C204 196, 200 172, 188 150 Z" fill="#251f30" stroke="#181220" stroke-width="4.5"/>
      <path d="M178 210 L195 214 L192 224 L175 220 Z" fill="#14101a" stroke="#181220" stroke-width="3.5"/>
      <path d="M112 162 C110 184, 108 202, 114 218 L128 216 C126 196, 128 178, 132 160 Z" fill="#251f30" stroke="#181220" stroke-width="4.5"/>

      <!-- Sculpted Athletic Torso -->
      <path d="M96 142 C112 112, 174 110, 192 138 C200 156, 188 180, 160 182 C132 184, 100 174, 96 142 Z" fill="url(#kkObs)" stroke="#181220" stroke-width="5"/>

      <!-- Near Muscular Hind Leg (Dynamic bent hock) -->
      <path d="M148 150 C166 154, 176 172, 166 192 L158 218 L176 222 L184 192 C194 170, 184 144, 162 138 Z" fill="url(#kkObs)" stroke="#181220" stroke-width="5"/>
      <path d="M156 214 L177 218 L174 230 L153 226 Z" fill="#f97316" stroke="#181220" stroke-width="4"/>

      <!-- Layered Tufted Cream Volcanic Fleece Mantle & Chest Ruff -->
      <path d="M84 136 C74 124, 86 106, 104 108 C114 90, 146 88, 162 104 C184 100, 202 122, 190 142 C178 154, 166 146, 156 156 C142 168, 120 158, 108 168 C90 174, 76 156, 84 136 Z" fill="url(#kkWool)" stroke="#181220" stroke-width="5"/>
      <!-- Soft internal wool cel-shadow clusters -->
      <path d="M104 156 C118 148, 136 154, 150 144 C164 148, 178 144, 186 134 C180 152, 162 152, 154 156 C140 166, 120 156, 104 166 Z" fill="#d9c19c"/>
      <path d="M116 112 C126 104, 144 104, 152 114" fill="none" stroke="#c4aa82" stroke-width="3.5"/>

      <!-- Raised Dynamic Front Paw (Ready-to-pounce stance!) -->
      <path d="M86 148 C70 162, 58 176, 52 194 L68 202 C76 186, 86 174, 102 164 Z" fill="url(#kkObs)" stroke="#181220" stroke-width="5"/>
      <path d="M48 190 L68 198 L62 210 L44 202 Z" fill="#f97316" stroke="#181220" stroke-width="4"/>
      <path d="M98 164 L96 218 L114 220 L118 168 Z" fill="url(#kkObs)" stroke="#181220" stroke-width="5"/>
      <path d="M94 214 L115 216 L114 228 L93 226 Z" fill="#f97316" stroke="#181220" stroke-width="4"/>

      <!-- Expressive Angled 3/4 Head & Snout -->
      <path d="M52 104 C48 80, 74 64, 102 72 C122 78, 128 100, 118 122 C106 138, 74 142, 58 128 C46 122, 46 112, 52 104 Z" fill="url(#kkObs)" stroke="#181220" stroke-width="5"/>
      <!-- Flared Pointed Ear with Ember Inner Lining -->
      <path d="M112 88 C134 74, 156 78, 162 94 C146 106, 126 110, 112 102 Z" fill="url(#kkObs)" stroke="#181220" stroke-width="5"/>
      <path d="M118 92 C134 84, 146 86, 150 93 C139 99, 128 100, 118 96 Z" fill="#fb923c"/>
      <!-- Swept Tufted Forehead Fleece Crest -->
      <path d="M62 80 C66 60, 92 56, 106 68 C118 62, 126 76, 114 88 C98 92, 74 92, 62 80 Z" fill="url(#kkWool)" stroke="#181220" stroke-width="4.5"/>

      <!-- Sculpted Ridged Curved Volcanic Ram Horns! -->
      <path d="M68 74 C52 58, 38 42, 46 22 C60 32, 74 48, 82 66 Z" fill="url(#kkFlame)" stroke="#23121a" stroke-width="4.5"/>
      <path d="M54 46 L68 50 M50 34 L62 39" stroke="#7c2d12" stroke-width="3"/>
      <path d="M96 66 C100 42, 116 24, 134 18 C134 38, 124 58, 110 72 Z" fill="url(#kkFlame)" stroke="#23121a" stroke-width="4.5"/>
      <path d="M108 46 L122 48 M116 34 L128 36" stroke="#7c2d12" stroke-width="3"/>

      <!-- Detailed Anime-RPG Eyes with Confident Brow -->
      <path d="M56 96 L74 100 L72 116 C64 118, 56 114, 56 104 Z" fill="#181220"/>
      <ellipse cx="64" cy="107" rx="5.5" ry="7.5" fill="url(#kkEye)"/>
      <circle cx="62" cy="103" r="2.8" fill="#ffffff"/>
      <path d="M84 101 L104 97 L102 116 C92 118, 84 114, 84 105 Z" fill="#181220"/>
      <ellipse cx="94" cy="107" rx="6" ry="7.5" fill="url(#kkEye)"/>
      <circle cx="91" cy="103" r="2.8" fill="#ffffff"/>
      <!-- Confident Smile & Nose -->
      <path d="M52 118 L60 120 L56 125 Z" fill="#fca5a5"/>
      <path d="M60 126 Q70 132 80 126" fill="none" stroke="#f5e6c8" stroke-width="3"/>
      <!-- Floating Golden Ember Sparks -->
      <polygon points="34,36 38,26 42,36 38,42" fill="#fef08a"/>
      <polygon points="228,62 232,52 236,62 232,68" fill="#fef08a"/>
      <circle cx="144" cy="28" r="3.5" fill="#fb923c"/>
    </g>
  </svg>`, 'kindlekit.png', 256, 256);

  // RIPPUP — Sleek, spirited sea-otter martial explorer with coral fin ruff, shell bracers & hydro-ribbon tail!
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
    <defs>
      <linearGradient id="rpCoat" x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stop-color="#38bdf8"/><stop offset="48%" stop-color="#0284c7"/><stop offset="100%" stop-color="#083344"/>
      </linearGradient>
      <linearGradient id="rpCream" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f0fdfa"/><stop offset="70%" stop-color="#ccfbf1"/><stop offset="100%" stop-color="#99f6e4"/>
      </linearGradient>
      <linearGradient id="rpCoral" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fda4af"/><stop offset="50%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#9f1239"/>
      </linearGradient>
      <linearGradient id="rpHydro" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stop-color="#0284c7"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#e0f2fe"/>
      </linearGradient>
      <linearGradient id="rpShell" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#64748b"/>
      </linearGradient>
    </defs>
    <g stroke-linecap="round" stroke-linejoin="round">
      <!-- Dynamic Sweeping Hydro-Ribbon Tail with Seafoam Crest -->
      <path d="M156 174 C194 176, 228 156, 240 112 C244 92, 232 76, 214 84 C224 96, 218 118, 200 132 C188 142, 174 150, 158 154 Z" fill="url(#rpHydro)" stroke="#0c253d" stroke-width="5"/>
      <path d="M214 84 C202 88, 198 102, 206 112 C216 106, 224 96, 214 84 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="3.5"/>
      <path d="M174 166 C202 162, 222 146, 230 124" fill="none" stroke="#bae6fd" stroke-width="4.5"/>

      <!-- Dynamic Athletic Webbed Feet -->
      <path d="M88 196 C78 206, 68 214, 62 222 C76 228, 96 226, 110 218 L112 198 Z" fill="url(#rpCoat)" stroke="#0c253d" stroke-width="5"/>
      <path d="M144 196 C152 212, 166 224, 184 222 C186 212, 174 202, 160 192 Z" fill="url(#rpCoat)" stroke="#0c253d" stroke-width="5"/>

      <!-- Curved Sleek Otter Body -->
      <path d="M88 134 C82 168, 96 204, 128 208 C162 212, 180 184, 172 146 C166 120, 102 114, 88 134 Z" fill="url(#rpCoat)" stroke="#0c253d" stroke-width="5"/>
      <path d="M98 144 C94 172, 106 198, 126 200 C144 202, 156 184, 152 152 C148 136, 104 134, 98 144 Z" fill="url(#rpCream)"/>
      <!-- Belt Pearl Emblem -->
      <circle cx="122" cy="166" r="10" fill="url(#rpShell)" stroke="#0c253d" stroke-width="3.5"/>
      <circle cx="122" cy="166" r="4" fill="#38bdf8"/>

      <!-- Sculpted Coral Fin-Collar (Swept back dynamically!) -->
      <path d="M74 122 C66 138, 86 150, 102 138 C110 152, 134 154, 144 140 C162 150, 184 136, 176 118 C156 126, 100 128, 74 122 Z" fill="url(#rpCoral)" stroke="#0c253d" stroke-width="4.5"/>

      <!-- Forelimbs with Pearlescent Shell Bracers -->
      <path d="M88 142 C66 146, 52 156, 46 170 L62 178 C72 168, 84 162, 98 158 Z" fill="url(#rpCoat)" stroke="#0c253d" stroke-width="4.5"/>
      <path d="M54 156 L72 150 L76 168 L58 174 Z" fill="url(#rpShell)" stroke="#0c253d" stroke-width="3.5"/>
      <path d="M144 148 C158 156, 168 170, 170 184 L152 186 C146 174, 140 166, 132 160 Z" fill="url(#rpCoat)" stroke="#0c253d" stroke-width="4.5"/>
      <path d="M144 162 L162 158 L166 174 L148 178 Z" fill="url(#rpShell)" stroke="#0c253d" stroke-width="3.5"/>

      <!-- Sleek Pointed Otter Ears & Head Fin Crest -->
      <path d="M78 72 C64 56, 68 40, 86 48 L96 66 Z" fill="url(#rpCoat)" stroke="#0c253d" stroke-width="4.5"/>
      <path d="M136 66 C152 46, 166 50, 158 72 L144 82 Z" fill="url(#rpCoat)" stroke="#0c253d" stroke-width="4.5"/>
      <path d="M100 56 C108 32, 132 24, 144 38 C130 48, 126 58, 114 64 Z" fill="url(#rpCoral)" stroke="#0c253d" stroke-width="4.5"/>

      <!-- Sculpted Head with Cheek Whiskers & Snout -->
      <path d="M70 94 C66 68, 92 54, 122 58 C148 62, 162 84, 154 108 C146 126, 114 134, 88 126 C72 120, 68 108, 70 94 Z" fill="url(#rpCoat)" stroke="#0c253d" stroke-width="5"/>
      <path d="M72 104 C82 96, 116 96, 132 106 C134 120, 112 128, 88 124 C74 120, 68 112, 72 104 Z" fill="url(#rpCream)"/>
      <!-- Whisker tufts -->
      <path d="M62 106 L74 108 M60 114 L73 114 M136 106 L150 104 M138 114 L152 114" stroke="#0c253d" stroke-width="3"/>
      <!-- Determined Anime Eyes & Cute Nose -->
      <path d="M80 86 L98 90 L96 104 C88 106, 80 102, 80 92 Z" fill="#0c253d"/>
      <ellipse cx="89" cy="95" rx="5" ry="7" fill="#38bdf8"/>
      <circle cx="87" cy="91" r="2.6" fill="#ffffff"/>
      <path d="M112 90 L132 86 L130 104 C120 106, 112 102, 112 94 Z" fill="#0c253d"/>
      <ellipse cx="122" cy="95" rx="5.5" ry="7" fill="#38bdf8"/>
      <circle cx="120" cy="91" r="2.6" fill="#ffffff"/>
      <path d="M94 103 L106 103 L100 109 Z" fill="#0c253d"/>
      <path d="M92 114 Q100 120 108 114" fill="none" stroke="#0c253d" stroke-width="3"/>
      <!-- Floating Water Droplets -->
      <path d="M40 124 Q46 112 52 124 A6 6 0 1 1 40 124 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="3"/>
      <circle cx="206" cy="64" r="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
    </g>
  </svg>`, 'rippup.png', 256, 256);
}

// =============================================================================
// 2. ORIGINAL HEXAGONAL AETHER PRISM CRYSTAL SEAL (ZERO POKE BALLS!)
// =============================================================================
async function buildAetherPrisms() {
  // High-res Aether Prism (used in battle capture animation, UI & Codex!)
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
    <defs>
      <linearGradient id="prCry" x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stop-color="#e0f2fe"/><stop offset="40%" stop-color="#38bdf8"/><stop offset="80%" stop-color="#0284c7"/><stop offset="100%" stop-color="#1e3a8a"/>
      </linearGradient>
      <linearGradient id="prGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/>
      </linearGradient>
    </defs>
    <!-- Outer Rotating Runic Halo Ring -->
    <ellipse cx="64" cy="64" rx="54" ry="22" transform="rotate(-24 64 64)" fill="none" stroke="url(#prGold)" stroke-width="6"/>
    <ellipse cx="64" cy="64" rx="54" ry="22" transform="rotate(24 64 64)" fill="none" stroke="#7dd3fc" stroke-width="3.5" opacity="0.85"/>
    <!-- Faceted Hexagonal Crystal Prism Core -->
    <polygon points="64,10 104,36 104,92 64,118 24,92 24,36" fill="url(#prCry)" stroke="#0f172a" stroke-width="5"/>
    <polygon points="64,10 104,36 64,54 24,36" fill="#e0f2fe" opacity="0.72"/>
    <polygon points="64,54 104,36 104,92 64,118" fill="#0369a1" opacity="0.45"/>
    <!-- Glowing Center Diamond Rune -->
    <polygon points="64,40 80,64 64,88 48,64" fill="#fef08a" stroke="#0f172a" stroke-width="3.5"/>
    <polygon points="64,48 73,64 64,80 55,64" fill="#ffffff"/>
    <!-- Brass Crown Caps -->
    <polygon points="50,18 64,8 78,18 64,26" fill="url(#prGold)" stroke="#0f172a" stroke-width="3"/>
    <polygon points="50,110 64,120 78,110 64,102" fill="url(#prGold)" stroke="#0f172a" stroke-width="3"/>
  </svg>`, 'aether-prism.png', 128, 128);

  // Overworld Ground Relic Prism Pickup (transparent background, hexagonal glowing crystal!)
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
    <ellipse cx="16" cy="26" rx="8" ry="3" fill="#0f172a" opacity="0.42"/>
    <ellipse cx="16" cy="17" rx="11" ry="4.5" transform="rotate(-18 16 17)" fill="none" stroke="#fbbf24" stroke-width="1.8"/>
    <polygon points="16,4 24,11 24,21 16,26 8,21 8,11" fill="#38bdf8" stroke="#0f172a" stroke-width="1.8"/>
    <polygon points="16,4 24,11 16,14 8,11" fill="#e0f2fe"/>
    <polygon points="16,11 20,16 16,21 12,16" fill="#fef08a"/>
  </svg>`, 'prop-pickup.png', 32, 32);
}

// =============================================================================
// 3. ANIME-RPG STORY CUTSCENE PORTRAITS (280x340 cel-shaded busts!)
// =============================================================================
async function buildStoryPortraits() {
  const portrait = (cfg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 340" width="280" height="340">
    <defs>
      <linearGradient id="coat_${cfg.id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${cfg.coatHi}"/><stop offset="60%" stop-color="${cfg.coat}"/><stop offset="100%" stop-color="${cfg.coatDark}"/>
      </linearGradient>
      <linearGradient id="hair_${cfg.id}" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stop-color="${cfg.hairHi}"/><stop offset="55%" stop-color="${cfg.hair}"/><stop offset="100%" stop-color="${cfg.hairDark}"/>
      </linearGradient>
      <linearGradient id="skin_${cfg.id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${cfg.skin}"/><stop offset="100%" stop-color="${cfg.skinShade}"/>
      </linearGradient>
    </defs>
    <g stroke-linecap="round" stroke-linejoin="round">
      <!-- Back Hair Volume -->
      ${cfg.backHair}
      <!-- Shoulders & Detailed Layered RPG Outfit -->
      <path d="M30 340 C38 258, 76 226, 140 222 C204 226, 242 258, 250 340 Z" fill="url(#coat_${cfg.id})" stroke="#131624" stroke-width="5"/>
      <!-- Inner Shirt & Lapels -->
      <polygon points="104,228 140,308 176,228" fill="${cfg.shirt}" stroke="#131624" stroke-width="4"/>
      <path d="M84 234 L126 300 L102 312 L68 256 Z M196 234 L154 300 L178 312 L212 256 Z" fill="${cfg.trim}" stroke="#131624" stroke-width="4"/>
      ${cfg.accessory}
      <!-- Neck & Jaw Shadow -->
      <rect x="122" y="196" width="36" height="38" rx="12" fill="url(#skin_${cfg.id})" stroke="#131624" stroke-width="4"/>
      <path d="M124 202 Q140 218 156 202" fill="#000000" opacity="0.16"/>
      <!-- Expressive Anime Face Silhouette -->
      <path d="M86 116 C86 78, 194 78, 194 116 C194 166, 174 202, 140 210 C106 202, 86 166, 86 116 Z" fill="url(#skin_${cfg.id})" stroke="#131624" stroke-width="4.5"/>
      <!-- Ears -->
      <ellipse cx="84" cy="144" rx="8" ry="13" fill="url(#skin_${cfg.id})" stroke="#131624" stroke-width="3.5"/>
      <ellipse cx="196" cy="144" rx="8" ry="13" fill="url(#skin_${cfg.id})" stroke="#131624" stroke-width="3.5"/>
      <!-- Anime Eyes & Eyebrows -->
      <path d="${cfg.browL}" fill="none" stroke="${cfg.hairDark}" stroke-width="4.5"/>
      <path d="${cfg.browR}" fill="none" stroke="${cfg.hairDark}" stroke-width="4.5"/>
      <ellipse cx="114" cy="146" rx="11" ry="12" fill="#ffffff" stroke="#131624" stroke-width="3"/>
      <ellipse cx="115" cy="147" rx="7" ry="9" fill="${cfg.eye}"/>
      <circle cx="115" cy="148" r="4" fill="#0f172a"/><circle cx="112" cy="143" r="3" fill="#ffffff"/>
      <ellipse cx="166" cy="146" rx="11" ry="12" fill="#ffffff" stroke="#131624" stroke-width="3"/>
      <ellipse cx="165" cy="147" rx="7" ry="9" fill="${cfg.eye}"/>
      <circle cx="165" cy="148" r="4" fill="#0f172a"/><circle cx="162" cy="143" r="3" fill="#ffffff"/>
      <!-- Nose & Expression -->
      <path d="M139 154 L136 166 L142 167" fill="none" stroke="#8c5a46" stroke-width="2.5"/>
      <path d="${cfg.mouth}" fill="none" stroke="#5c2c24" stroke-width="3.5"/>
      ${cfg.facialExtra ?? ''}
      <!-- Front Styled Anime Hair / Hat -->
      ${cfg.frontHair}
    </g>
  </svg>`;

  const cast = [
    {
      id: 'aldric',
      coatHi: '#f8fafc', coat: '#e2e8f0', coatDark: '#94a3b8', shirt: '#16a34a', trim: '#0f766e',
      hairHi: '#e2e8f0', hair: '#94a3b8', hairDark: '#475569', skin: '#fbd5b8', skinShade: '#e5b08a', eye: '#10b981',
      browL: 'M100 130 Q114 125 126 130', browR: 'M154 130 Q166 125 180 130', mouth: 'M126 182 Q140 192 154 182',
      backHair: `<path d="M74 140 C66 64, 214 64, 206 140 L194 176 L86 176 Z" fill="url(#hair_aldric)" stroke="#131624" stroke-width="4.5"/>`,
      frontHair: `<path d="M78 126 C78 66, 202 66, 202 126 C182 104, 166 96, 146 116 C132 96, 108 98, 78 126 Z" fill="url(#hair_aldric)" stroke="#131624" stroke-width="4.5"/>`,
      facialExtra: `<path d="M114 190 Q140 218 166 190 Q140 202 114 190 Z" fill="#94a3b8" stroke="#475569" stroke-width="2.5"/>`,
      accessory: `<polygon points="140,248 154,268 140,288 126,268" fill="#38bdf8" stroke="#0f172a" stroke-width="3.5"/>`,
    },
    {
      id: 'kael',
      coatHi: '#4f46e5', coat: '#312e81', coatDark: '#1e1b4b', shirt: '#e0e7ff', trim: '#818cf8',
      hairHi: '#818cf8', hair: '#4338ca', hairDark: '#1e1b4b', skin: '#fce0c5', skinShade: '#e5b892', eye: '#f59e0b',
      browL: 'M100 128 L126 134', browR: 'M154 134 L180 128', mouth: 'M126 184 Q142 190 156 178',
      backHair: `<path d="M62 146 L76 62 L140 42 L204 62 L218 146 L186 172 L94 172 Z" fill="url(#hair_kael)" stroke="#131624" stroke-width="4.5"/>`,
      frontHair: `<path d="M68 126 L88 64 L112 92 L138 48 L158 90 L190 62 L212 126 L180 108 L158 124 L138 100 L114 126 L94 106 Z" fill="url(#hair_kael)" stroke="#131624" stroke-width="4.5"/>`,
      accessory: `<path d="M84 224 Q140 258 196 224 L208 256 Q140 282 72 256 Z" fill="#c084fc" stroke="#131624" stroke-width="4"/>`,
    },
    {
      id: 'vex',
      coatHi: '#9f1239', coat: '#4c0519', coatDark: '#1c0a12', shirt: '#18181b', trim: '#f43f5e',
      hairHi: '#e2e8f0', hair: '#94a3b8', hairDark: '#334155', skin: '#f3d7c3', skinShade: '#cfa68d', eye: '#f43f5e',
      browL: 'M98 124 L128 136', browR: 'M152 136 L182 124', mouth: 'M126 184 Q142 178 156 186',
      backHair: `<path d="M66 180 L76 62 L204 62 L214 180 Z" fill="url(#hair_vex)" stroke="#131624" stroke-width="4.5"/>`,
      frontHair: `<path d="M74 134 C76 58, 204 58, 206 134 L168 106 L140 132 L114 104 Z" fill="url(#hair_vex)" stroke="#131624" stroke-width="4.5"/>`,
      facialExtra: `<path d="M148 134 L182 134 L176 158 L154 158 Z" fill="#f43f5e" opacity="0.4" stroke="#f43f5e" stroke-width="3"/>`,
      accessory: `<path d="M56 244 L106 218 L140 250 L174 218 L224 244 L212 292 L68 292 Z" fill="#881337" stroke="#131624" stroke-width="4.5"/>`,
    },
    {
      id: 'hero',
      coatHi: '#ef4444', coat: '#dc2626', coatDark: '#991b1b', shirt: '#f8fafc', trim: '#1e3a8a',
      hairHi: '#52525b', hair: '#27272a', hairDark: '#09090b', skin: '#fde0c5', skinShade: '#e5b892', eye: '#0ea5e9',
      browL: 'M100 130 Q114 126 126 130', browR: 'M154 130 Q166 126 180 130', mouth: 'M128 182 Q140 190 152 182',
      backHair: `<path d="M74 148 L82 72 L198 72 L206 148 Z" fill="url(#hair_hero)" stroke="#131624" stroke-width="4.5"/>`,
      frontHair: `<path d="M78 124 L98 92 L116 116 L140 88 L164 116 L184 94 L202 124 Z" fill="url(#hair_hero)" stroke="#131624" stroke-width="4"/>
        <path d="M72 104 C76 48, 204 48, 208 104 Z" fill="#dc2626" stroke="#131624" stroke-width="4.5"/>
        <path d="M62 104 Q140 88 218 104 Q140 116 62 104 Z" fill="#f8fafc" stroke="#131624" stroke-width="4"/>`,
      accessory: `<path d="M98 232 L114 316 M182 232 L166 316" stroke="#b45309" stroke-width="10"/>`,
    },
    {
      id: 'vance',
      coatHi: '#0284c7', coat: '#0369a1', coatDark: '#0c4a6e', shirt: '#e0f2fe', trim: '#38bdf8',
      hairHi: '#fde047', hair: '#eab308', hairDark: '#a16207', skin: '#f5c7a3', skinShade: '#d9a47c', eye: '#0284c7',
      browL: 'M100 128 L126 132', browR: 'M154 132 L180 128', mouth: 'M126 182 Q140 188 154 180',
      backHair: `<path d="M72 152 L80 62 L200 62 L208 152 Z" fill="url(#hair_vance)" stroke="#131624" stroke-width="4.5"/>`,
      frontHair: `<path d="M76 124 C84 56, 196 56, 204 124 L172 96 L140 120 L110 96 Z" fill="url(#hair_vance)" stroke="#131624" stroke-width="4.5"/>`,
      accessory: `<path d="M84 226 Q140 256 196 226 L186 266 Q140 284 94 266 Z" fill="#7dd3fc" stroke="#131624" stroke-width="4"/>`,
    },
    {
      id: 'lyra',
      coatHi: '#22c55e', coat: '#15803d', coatDark: '#14532d', shirt: '#f0fdf4', trim: '#86efac',
      hairHi: '#f9a8d4', hair: '#ec4899', hairDark: '#9d174d', skin: '#fde2cc', skinShade: '#e5b896', eye: '#16a34a',
      browL: 'M100 130 Q114 124 126 130', browR: 'M154 130 Q166 124 180 130', mouth: 'M128 182 Q140 192 152 182',
      backHair: `<path d="M62 248 C62 72, 218 72, 218 248 Z" fill="url(#hair_lyra)" stroke="#131624" stroke-width="4.5"/>`,
      frontHair: `<path d="M74 132 C80 60, 200 60, 206 132 C180 104, 158 96, 140 116 C122 96, 100 104, 74 132 Z" fill="url(#hair_lyra)" stroke="#131624" stroke-width="4.5"/>`,
      accessory: `<circle cx="140" cy="256" r="14" fill="#fef08a" stroke="#14532d" stroke-width="3.5"/>`,
    },
  ];

  for (const c of cast) {
    await svgPng(portrait(c), `portrait-${c.id}.png`, 280, 340);
  }
}

// =============================================================================
// 4. WIDESCREEN CINEMATIC CUTSCENE BACKDROPS (1280x720)
// =============================================================================
async function buildCutsceneBackdrops() {
  // Sunmeadow Dawn with Violet Sky Rift!
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="45%" stop-color="#7c3aed"/><stop offset="78%" stop-color="#f97316"/><stop offset="100%" stop-color="#fef08a"/></linearGradient>
    </defs>
    <rect width="1280" height="520" fill="url(#dawn)"/>
    <!-- Glowing Aether Rift Crack in the Sky -->
    <path d="M640 30 L670 110 L620 175 L685 250 L640 320 L615 240 L655 170 L610 105 Z" fill="#e879f9" opacity="0.85"/>
    <path d="M640 42 L662 112 L626 175 L674 248 L640 306" fill="none" stroke="#ffffff" stroke-width="5"/>
    <circle cx="640" cy="175" r="160" fill="#c084fc" opacity="0.18"/>
    <!-- Distant Solara Peaks & Sunmeadow Village Silhouettes -->
    <path d="M0 480 L240 340 L480 440 L760 310 L1040 420 L1280 350 L1280 720 L0 720 Z" fill="#1e293b"/>
    <path d="M0 540 Q320 470 640 520 T1280 490 L1280 720 L0 720 Z" fill="#14532d"/>
    <!-- Glowing Village Waystone -->
    <rect x="622" y="450" width="36" height="100" rx="6" fill="#475569"/>
    <rect x="634" y="468" width="12" height="60" rx="4" fill="#67e8f9"/>
  </svg>`, 'cutscene-sunmeadow_dawn.png', 1280, 720);

  // Wayfarer Lab Interior Cutscene Backdrop
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <linearGradient id="lw" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="65%" stop-color="#1e293b"/><stop offset="100%" stop-color="#334155"/></linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#lw)"/>
    <!-- Panoramic Research Windows -->
    <rect x="120" y="70" width="320" height="240" rx="12" fill="#0369a1" stroke="#38bdf8" stroke-width="5"/>
    <rect x="840" y="70" width="320" height="240" rx="12" fill="#0369a1" stroke="#38bdf8" stroke-width="5"/>
    <!-- Holographic Solara Map Screen -->
    <rect x="480" y="65" width="320" height="210" rx="12" fill="#082f49" stroke="#67e8f9" stroke-width="4"/>
    <circle cx="640" cy="170" r="64" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="10 6"/>
    <circle cx="640" cy="170" r="26" fill="#67e8f9" opacity="0.35"/>
    <!-- Glowing Pedestal Desk -->
    <rect x="0" y="470" width="1280" height="250" fill="#1e293b"/>
    <rect x="280" y="440" width="720" height="75" rx="16" fill="#475569" stroke="#94a3b8" stroke-width="4"/>
  </svg>`, 'cutscene-wayfarer_lab.png', 1280, 720);

  // Sunlit Clearing & Sanctum Hall Backdrops
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs><linearGradient id="rc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f2942"/><stop offset="60%" stop-color="#115e59"/><stop offset="100%" stop-color="#14532d"/></linearGradient></defs>
    <rect width="1280" height="720" fill="url(#rc)"/>
    <polygon points="300,0 500,0 720,720 440,720" fill="#fef08a" opacity="0.09"/>
    <polygon points="820,0 1000,0 1220,720 960,720" fill="#67e8f9" opacity="0.09"/>
    <rect x="580" y="210" width="120" height="320" rx="14" fill="#334155" stroke="#67e8f9" stroke-width="4"/>
    <rect x="625" y="255" width="30" height="190" rx="10" fill="#67e8f9"/>
  </svg>`, 'cutscene-rift_clearing.png', 1280, 720);

  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs><linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#052e16"/><stop offset="55%" stop-color="#14532d"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs>
    <rect width="1280" height="720" fill="url(#sh)"/>
    <circle cx="640" cy="240" r="160" fill="#4ade80" opacity="0.14"/>
    <circle cx="640" cy="240" r="95" fill="none" stroke="#86efac" stroke-width="4"/>
  </svg>`, 'cutscene-sanctum_hall.png', 1280, 720);
}

// =============================================================================
// 5. UPGRADED HIGH-DETAIL OVERWORLD CHARACTERS (32x48 rich JRPG style!)
// =============================================================================
async function buildUpgradedCharacters() {
  const tw = 32, th = 48;
  const palettes = [
    { hat: '#e11d48', hatHi: '#fda4af', hair: '#18181b', jacket: '#dc2626', trim: '#f8fafc', scarf: '#38bdf8', pants: '#1e3a8a', pack: '#b45309', skin: '#fde0c5' },
    { hat: '#e2e8f0', hatHi: '#ffffff', hair: '#94a3b8', jacket: '#f8fafc', trim: '#10b981', scarf: '#0f766e', pants: '#334155', pack: '#475569', skin: '#f5c7a3' },
    { hat: '#0d9488', hatHi: '#5eead4', hair: '#ec4899', jacket: '#14b8a6', trim: '#f0fdfa', scarf: '#f472b6', pants: '#0f766e', pack: '#0d9488', skin: '#fde2cc' },
    { hat: '#4338ca', hatHi: '#818cf8', hair: '#312e81', jacket: '#1e1b4b', trim: '#c7d2fe', scarf: '#c084fc', pants: '#0f172a', pack: '#4338ca', skin: '#f5c7a3' },
    { hat: '#15803d', hatHi: '#4ade80', hair: '#713f12', jacket: '#16a34a', trim: '#fef08a', scarf: '#f59e0b', pants: '#365314', pack: '#78350f', skin: '#f5c7a3' },
    { hat: '#b45309', hatHi: '#fbbf24', hair: '#451a03', jacket: '#d97706', trim: '#fef3c7', scarf: '#ef4444', pants: '#44403c', pack: '#78350f', skin: '#f0be96' },
  ];

  const dirs = ['down', 'up', 'left', 'right'];
  const sprites = [];

  for (let r = 0; r < palettes.length; r++) {
    const p = palettes[r];
    for (let d = 0; d < 4; d++) {
      const dir = dirs[d];
      for (let step = 0; step < 3; step++) {
        const col = d * 3 + step;
        const bob = step === 0 ? 0 : -1.8;
        const lSwing = step === 1 ? -2.6 : step === 2 ? 2.2 : 0;
        const rSwing = -lSwing;

        let face = '';
        if (dir === 'down') {
          face = `
            <path d="M7.5 13 L11 10 L14 14 L17 9.5 L20 14 L24.5 13 L23 16.5 L9 16.5 Z" fill="${p.hair}"/>
            <ellipse cx="12.2" cy="19.2" rx="1.7" ry="2.4" fill="#0f172a"/><circle cx="11.7" cy="18.3" r="0.8" fill="#ffffff"/>
            <ellipse cx="19.8" cy="19.2" rx="1.7" ry="2.4" fill="#0f172a"/><circle cx="19.3" cy="18.3" r="0.8" fill="#ffffff"/>
          `;
        } else if (dir === 'up') {
          face = `<path d="M7.5 14 C8 8, 24 8, 24.5 14 L23.5 22 Q16 25 8.5 22 Z" fill="${p.hair}" stroke="#0f172a" stroke-width="1"/>`;
        } else if (dir === 'left') {
          face = `
            <path d="M12 11 C21 10, 24 16, 22 23 L15 22 Z" fill="${p.hair}"/>
            <ellipse cx="11.2" cy="19.2" rx="1.6" ry="2.4" fill="#0f172a"/><circle cx="10.8" cy="18.3" r="0.8" fill="#ffffff"/>
            <path d="M5 12 L13 13 L12 15.2 L5 14.2 Z" fill="${p.hat}" stroke="#0f172a" stroke-width="0.9"/>
          `;
        } else {
          face = `
            <path d="M20 11 C11 10, 8 16, 10 23 L17 22 Z" fill="${p.hair}"/>
            <ellipse cx="20.8" cy="19.2" rx="1.6" ry="2.4" fill="#0f172a"/><circle cx="21.2" cy="18.3" r="0.8" fill="#ffffff"/>
            <path d="M27 12 L19 13 L20 15.2 L27 14.2 Z" fill="${p.hat}" stroke="#0f172a" stroke-width="0.9"/>
          `;
        }

        const pack = dir === 'up'
          ? `<rect x="10" y="${24 + bob}" width="12" height="11" rx="3" fill="${p.pack}" stroke="#0f172a" stroke-width="1.2"/><rect x="12" y="${26 + bob}" width="8" height="2.6" rx="1" fill="#fde047"/>`
          : `<path d="M9.5 ${24 + bob} Q16 ${28 + bob} 22.5 ${24 + bob} L21 ${27.5 + bob} Q16 ${30 + bob} 11 ${27.5 + bob} Z" fill="${p.scarf}" stroke="#0f172a" stroke-width="0.9"/>`;

        sprites.push(`<g transform="translate(${col * tw},${r * th})">
          <ellipse cx="16" cy="44" rx="9" ry="3.4" fill="#0f172a" opacity="0.4"/>
          <!-- Layered Boots & Legs -->
          <rect x="10.5" y="${35 + lSwing * 0.4}" width="4.6" height="8.5" rx="2" fill="${p.pants}" stroke="#0f172a" stroke-width="1.1"/>
          <rect x="16.9" y="${35 + rSwing * 0.4}" width="4.6" height="8.5" rx="2" fill="${p.pants}" stroke="#0f172a" stroke-width="1.1"/>
          <rect x="10" y="${41 + lSwing * 0.4}" width="5.5" height="3.2" rx="1.5" fill="#1e293b"/>
          <rect x="16.5" y="${41 + rSwing * 0.4}" width="5.5" height="3.2" rx="1.5" fill="#1e293b"/>
          <!-- Coat & Flowing Hem -->
          <path d="M8.5 ${24 + bob} L23.5 ${24 + bob} L24.5 ${37 + bob} L7.5 ${37 + bob} Z" fill="${p.jacket}" stroke="#0f172a" stroke-width="1.3"/>
          <rect x="13" y="${24.5 + bob}" width="6" height="12" fill="${p.trim}"/>
          <!-- Arms -->
          <rect x="6.5" y="${25 + bob + lSwing * 0.4}" width="3.6" height="9.5" rx="1.8" fill="${p.jacket}" stroke="#0f172a" stroke-width="1.1"/>
          <rect x="21.9" y="${25 + bob + rSwing * 0.4}" width="3.6" height="9.5" rx="1.8" fill="${p.jacket}" stroke="#0f172a" stroke-width="1.1"/>
          ${pack}
          <!-- Expressive Anime Head -->
          <path d="M8 ${16 + bob} C8 ${8 + bob}, 24 ${8 + bob}, 24 ${16 + bob} C24 ${22.5 + bob}, 20 ${25 + bob}, 16 ${25.5 + bob} C12 ${25 + bob}, 8 ${22.5 + bob}, 8 ${16 + bob} Z" fill="${p.skin}" stroke="#0f172a" stroke-width="1.3"/>
          <!-- Styled Cap / Crown -->
          <path d="M7 ${14.5 + bob} C7.5 ${5.5 + bob}, 24.5 ${5.5 + bob}, 25 ${14.5 + bob} Z" fill="${p.hat}" stroke="#0f172a" stroke-width="1.3"/>
          <path d="M10.5 ${10 + bob} Q16 ${7.5 + bob} 21.5 ${10 + bob}" fill="none" stroke="${p.hatHi}" stroke-width="2" stroke-linecap="round"/>
          <g transform="translate(0,${bob})">${face}</g>
        </g>`);
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${12 * tw} ${palettes.length * th}" width="${12 * tw}" height="${palettes.length * th}">${sprites.join('')}</svg>`;
  await svgPng(svg, 'characters.png', 12 * tw, palettes.length * th);
}

/**
 * Replace tile #21 (Starter Pedestal in tileset.png) so it displays an original Hexagonal Aether Prism!
 */
async function updateStarterPedestalTile() {
  const tilesetPath = path.join(OUT_DIR, 'tileset.png');
  const pedestalSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
    <rect width="32" height="32" fill="#e2edf5"/>
    <rect x="2" y="6" width="28" height="22" rx="4" fill="#475569" stroke="#0f172a" stroke-width="1.5"/>
    <rect x="4" y="8" width="24" height="18" rx="3" fill="#1e293b"/>
    <ellipse cx="16" cy="17" rx="9.5" ry="4" transform="rotate(-15 16 17)" fill="none" stroke="#fbbf24" stroke-width="1.4"/>
    <polygon points="16,8 22,13 22,20 16,24 10,20 10,13" fill="#38bdf8" stroke="#0f172a" stroke-width="1.4"/>
    <polygon points="16,12 19,16 16,20 13,16" fill="#fef08a"/>
  </svg>`;
  const { data } = await sharp(Buffer.from(pedestalSvg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  // Extrude 32x32 -> 34x34
  const out = Buffer.alloc(34 * 34 * 4, 0);
  const copy = (sx, sy, dx, dy) => {
    const si = (sy * 32 + sx) * 4;
    const di = (dy * 34 + dx) * 4;
    out[di] = data[si]; out[di + 1] = data[si + 1]; out[di + 2] = data[si + 2]; out[di + 3] = data[si + 3];
  };
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) copy(x, y, x + 1, y + 1);
    copy(0, y, 0, y + 1); copy(31, y, 33, y + 1);
  }
  for (let x = -1; x <= 32; x++) {
    const cx = Math.max(0, Math.min(31, x));
    copy(cx, 0, x + 1, 0); copy(cx, 31, x + 1, 33);
  }
  const tilePng = await sharp(out, { raw: { width: 34, height: 34, channels: 4 } }).png().toBuffer();

  // Tile 21 is col=5, row=2 -> left=5*34=170, top=2*34=68
  const existingBuf = await sharp(tilesetPath).toBuffer();
  await sharp(existingBuf)
    .composite([{ input: tilePng, left: 5 * 34, top: 2 * 34 }])
    .png()
    .toFile(tilesetPath);
  console.log('Updated Starter Pedestal tile #21 to Hexagonal Aether Prism!');
}

async function main() {
  await buildRedesignedStarters();
  await buildAetherPrisms();
  await buildStoryPortraits();
  await buildCutsceneBackdrops();
  await buildUpgradedCharacters();
  await updateStarterPedestalTile();
  console.log('All craft art upgrades complete!');
}

main().catch((e) => { console.error(e); process.exit(1); });
