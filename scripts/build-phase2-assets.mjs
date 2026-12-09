import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('public/sprites');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function svgPng(svg, filename, w = 256, h = 256) {
  await sharp(Buffer.from(svg)).resize(w, h).png().toFile(path.join(OUT_DIR, filename));
  console.log(`Built Phase 2 HD asset -> ${filename} (${w}x${h})`);
}

function wrap(defs, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256"><defs>${defs}</defs><g stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}

// =============================================================================
// 18 New Phase 2 HD-2D Wildkin Sprites (256x256 cel-shaded anime RPG style!)
// =============================================================================
async function buildNewWildkins() {
  // 003 PYREHORN — Volcanic Sovereign Titan Ram
  await svgPng(wrap(
    `<radialGradient id="pf" cx="35%" cy="35%" r="70%"><stop offset="0%" stop-color="#fef08a"/><stop offset="48%" stop-color="#f97316"/><stop offset="100%" stop-color="#b91c1c"/></radialGradient>
     <linearGradient id="pb" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#44403c"/><stop offset="60%" stop-color="#292524"/><stop offset="100%" stop-color="#0c0a09"/></linearGradient>`,
    `<path d="M188 128 C230 108, 248 64, 234 40 C254 78, 248 144, 200 166 Z" fill="url(#pf)" stroke="#1c1118" stroke-width="5"/>
     <rect x="166" y="164" width="28" height="64" rx="10" fill="url(#pb)" stroke="#1c1118" stroke-width="5"/>
     <rect x="196" y="158" width="26" height="64" rx="10" fill="url(#pb)" stroke="#1c1118" stroke-width="5"/>
     <ellipse cx="144" cy="142" rx="70" ry="50" fill="url(#pb)" stroke="#1c1118" stroke-width="5.5"/>
     <!-- Volcanic Ridge Armor -->
     <path d="M104 98 L142 74 L172 94 L208 86 L204 134 L112 138 Z" fill="#57534e" stroke="#1c1118" stroke-width="5"/>
     <path d="M126 104 L166 128 M158 96 L192 118" stroke="#fde047" stroke-width="5"/>
     <!-- Blazing Crown Mane -->
     <path d="M66 106 C76 68, 124 64, 142 96 C154 124, 138 164, 102 168 C74 168, 58 134, 66 106 Z" fill="url(#pf)" stroke="#1c1118" stroke-width="5"/>
     <rect x="78" y="170" width="28" height="62" rx="10" fill="url(#pb)" stroke="#1c1118" stroke-width="5"/>
     <rect x="114" y="174" width="28" height="62" rx="10" fill="url(#pb)" stroke="#1c1118" stroke-width="5"/>
     <ellipse cx="72" cy="96" rx="34" ry="30" fill="url(#pb)" stroke="#1c1118" stroke-width="5"/>
     <!-- Massive Sovereign Magma Horns -->
     <path d="M62 72 C24 38, 8 64, 16 96 C24 118, 52 114, 56 94 C38 94, 34 76, 48 72 Z" fill="url(#pf)" stroke="#1c1118" stroke-width="5"/>
     <path d="M88 68 C108 22, 164 20, 174 58 C178 82, 150 92, 140 76 C154 72, 154 50, 132 50 C116 50, 102 68, 88 68 Z" fill="url(#pf)" stroke="#1c1118" stroke-width="5"/>
     <path d="M48 92 L66 96 L62 104 L48 100 Z M76 96 L94 92 L92 102 L76 104 Z" fill="#fef08a" stroke="#1c1118" stroke-width="3"/>`
  ), 'pyrehorn.png');

  // 006 ABYSSAIL — Abyssal Armored Tidal Knight
  await svgPng(wrap(
    `<linearGradient id="ab" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#0369a1"/><stop offset="100%" stop-color="#082f49"/></linearGradient>
     <linearGradient id="as" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="55%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient>`,
    `<path d="M168 158 C218 134, 246 84, 242 48 C252 106, 232 178, 176 202 Z" fill="#38bdf8" stroke="#082f49" stroke-width="5"/>
     <rect x="92" y="182" width="24" height="52" rx="10" fill="url(#ab)" stroke="#082f49" stroke-width="5"/>
     <rect x="146" y="182" width="24" height="52" rx="10" fill="url(#ab)" stroke="#082f49" stroke-width="5"/>
     <ellipse cx="130" cy="144" rx="44" ry="58" fill="url(#ab)" stroke="#082f49" stroke-width="5.5"/>
     <!-- Full Pearlescent Chestplate & Pauldrons -->
     <path d="M88 112 L172 112 L160 176 L130 190 L100 176 Z" fill="url(#as)" stroke="#082f49" stroke-width="5"/>
     <path d="M130 124 L144 146 L130 168 L116 146 Z" fill="#38bdf8"/>
     <!-- Giant Hydro Trident Lance -->
     <path d="M12 138 L104 120 L108 152 L16 156 Z" fill="url(#as)" stroke="#082f49" stroke-width="5"/>
     <path d="M2 146 L52 126 L44 146 L52 164 Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="4"/>
     <!-- Knight Helm Crest -->
     <ellipse cx="120" cy="76" rx="36" ry="34" fill="url(#ab)" stroke="#082f49" stroke-width="5"/>
     <path d="M90 56 L132 16 L164 58 L128 66 Z" fill="#fb7185" stroke="#082f49" stroke-width="5"/>
     <path d="M82 68 L122 44 L158 68 L122 76 Z" fill="url(#as)" stroke="#082f49" stroke-width="4.5"/>
     <path d="M92 78 L110 82 L106 90 L92 86 Z M122 82 L140 78 L138 86 L122 90 Z" fill="#7dd3fc" stroke="#082f49" stroke-width="3"/>`
  ), 'abyssail.png');

  // 009 SYLVANARK — Radiant Emerald Forest Stag-Lynx
  await svgPng(wrap(
    `<linearGradient id="sy" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4ade80"/><stop offset="55%" stop-color="#15803d"/><stop offset="100%" stop-color="#052e16"/></linearGradient>
     <radialGradient id="syg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fef08a"/><stop offset="60%" stop-color="#67e8f9"/><stop offset="100%" stop-color="#10b981"/></radialGradient>`,
    `<!-- Flowering Aether Antlers -->
     <path d="M88 68 C68 38, 42 26, 26 32 M64 46 L56 18 M112 66 C132 34, 162 20, 182 28 M142 42 L154 14" fill="none" stroke="#854d0e" stroke-width="8"/>
     <circle cx="28" cy="30" r="10" fill="url(#syg)"/><circle cx="56" cy="18" r="9" fill="#f472b6"/>
     <circle cx="182" cy="28" r="10" fill="url(#syg)"/><circle cx="154" cy="14" r="9" fill="#fef08a"/>
     <!-- Flowing Leaf Cape & Tail -->
     <path d="M164 134 C206 116, 238 128, 240 162 C214 176, 182 174, 162 158 Z" fill="#22c55e" stroke="#052e16" stroke-width="5"/>
     <rect x="164" y="168" width="18" height="62" rx="8" fill="url(#sy)" stroke="#052e16" stroke-width="5"/>
     <rect x="190" y="164" width="18" height="62" rx="8" fill="url(#sy)" stroke="#052e16" stroke-width="5"/>
     <ellipse cx="144" cy="148" rx="58" ry="38" fill="url(#sy)" stroke="#052e16" stroke-width="5"/>
     <!-- Glowing Cyan Rune Stripes -->
     <path d="M126 136 Q146 146 168 134 M130 154 Q152 162 174 150" fill="none" stroke="#67e8f9" stroke-width="4.5"/>
     <rect x="92" y="170" width="18" height="62" rx="8" fill="url(#sy)" stroke="#052e16" stroke-width="5"/>
     <rect x="118" y="174" width="18" height="62" rx="8" fill="url(#sy)" stroke="#052e16" stroke-width="5"/>
     <!-- Blossom Mane & Regal Head -->
     <path d="M74 114 C94 96, 132 104, 140 132 C120 154, 84 152, 74 114 Z" fill="#bbf7d0" stroke="#052e16" stroke-width="4.5"/>
     <ellipse cx="94" cy="92" rx="34" ry="30" fill="url(#sy)" stroke="#052e16" stroke-width="5"/>
     <ellipse cx="78" cy="92" rx="7" ry="9" fill="#052e16"/><circle cx="77" cy="90" r="3" fill="#fef08a"/>
     <ellipse cx="104" cy="92" rx="7" ry="9" fill="#052e16"/><circle cx="103" cy="90" r="3" fill="#fef08a"/>`
  ), 'sylvanark.png');

  // 011 BURROWMAW — Granite-Gauntlet Badger
  await svgPng(wrap(
    `<linearGradient id="bm" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d97706"/><stop offset="55%" stop-color="#92400e"/><stop offset="100%" stop-color="#451a03"/></linearGradient>
     <linearGradient id="rk" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a8a29e"/><stop offset="60%" stop-color="#57534e"/><stop offset="100%" stop-color="#292524"/></linearGradient>`,
    `<ellipse cx="140" cy="154" rx="64" ry="52" fill="url(#bm)" stroke="#241205" stroke-width="5.5"/>
     <ellipse cx="132" cy="166" rx="40" ry="34" fill="#fef3c7"/>
     <!-- Oversized Granite Digging Gauntlets -->
     <path d="M36 146 L94 134 L104 186 L46 196 Z" fill="url(#rk)" stroke="#1c1917" stroke-width="5.5"/>
     <path d="M24 154 L44 148 L44 166 Z M24 174 L44 168 L44 188 Z" fill="#e7e5e4" stroke="#1c1917" stroke-width="4"/>
     <path d="M160 156 L220 144 L228 194 L168 202 Z" fill="url(#rk)" stroke="#1c1917" stroke-width="5.5"/>
     <!-- Striped Badger Head -->
     <ellipse cx="118" cy="94" rx="44" ry="36" fill="url(#bm)" stroke="#241205" stroke-width="5"/>
     <path d="M104 60 L132 60 L124 116 L112 116 Z" fill="#fef3c7"/>
     <path d="M84 86 L104 92 L100 100 L84 96 Z M130 92 L150 86 L148 96 L130 100 Z" fill="#1c1917"/>
     <circle cx="94" cy="93" r="3" fill="#fef08a"/><circle cx="140" cy="93" r="3" fill="#fef08a"/>
     <ellipse cx="116" cy="112" rx="10" ry="6" fill="#fb7185" stroke="#241205" stroke-width="3"/>`
  ), 'burrowmaw.png');

  // 014 SKYREND — Supersonic Storm Raptor
  await svgPng(wrap(
    `<linearGradient id="sk" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient>
     <linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#facc15"/><stop offset="100%" stop-color="#ca8a04"/></linearGradient>`,
    `<path d="M126 116 L246 40 L232 104 L196 138 L142 150 Z" fill="url(#sk)" stroke="#0f172a" stroke-width="5"/>
     <path d="M180 76 L246 40 L226 92 L244 108 L192 126 Z" fill="url(#sg)" stroke="#0f172a" stroke-width="4.5"/>
     <path d="M104 120 L16 62 L38 118 L84 148 Z" fill="url(#sk)" stroke="#0f172a" stroke-width="5"/>
     <path d="M16 62 L66 94 L46 112 Z" fill="url(#sg)" stroke="#0f172a" stroke-width="4"/>
     <ellipse cx="122" cy="146" rx="40" ry="48" fill="url(#sk)" stroke="#0f172a" stroke-width="5"/>
     <ellipse cx="116" cy="156" rx="24" ry="30" fill="#f8fafc"/>
     <path d="M100 190 L90 226 M136 190 L146 226" stroke="#f59e0b" stroke-width="7"/>
     <circle cx="108" cy="86" r="32" fill="url(#sk)" stroke="#0f172a" stroke-width="5"/>
     <path d="M98 58 L138 22 L152 62 L116 68 Z" fill="url(#sg)" stroke="#0f172a" stroke-width="4.5"/>
     <path d="M80 82 L44 96 L82 104 Z" fill="url(#sg)" stroke="#0f172a" stroke-width="4.5"/>
     <path d="M86 80 L104 86 L98 94 L86 90 Z" fill="#fef08a" stroke="#0f172a" stroke-width="3"/>`
  ), 'skyrend.png');

  // 019 VOLTHARE — Sleek Plasma Lightning Hare
  await svgPng(wrap(
    `<linearGradient id="vh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#eab308"/><stop offset="100%" stop-color="#a16207"/></linearGradient>`,
    `<path d="M174 156 L242 116 L216 158 L244 176 L180 196 Z" fill="url(#vh)" stroke="#0f172a" stroke-width="5"/>
     <ellipse cx="164" cy="182" rx="28" ry="34" fill="#1e293b" stroke="#0f172a" stroke-width="5"/>
     <ellipse cx="144" cy="218" rx="34" ry="13" fill="url(#vh)" stroke="#0f172a" stroke-width="5"/>
     <ellipse cx="128" cy="154" rx="38" ry="48" fill="url(#vh)" stroke="#0f172a" stroke-width="5"/>
     <path d="M84 128 L166 124 L154 152 L94 152 Z" fill="#1e293b" stroke="#0f172a" stroke-width="4"/>
     <!-- Giant Twin Lightning Ears -->
     <path d="M84 84 L38 28 L76 28 L52 6 L108 54 L102 86 Z" fill="#1e293b" stroke="#0f172a" stroke-width="5"/>
     <path d="M64 16 L96 54 L76 62 Z" fill="#38bdf8"/>
     <path d="M114 84 L144 26 L182 32 L162 6 L124 54 L132 88 Z" fill="#1e293b" stroke="#0f172a" stroke-width="5"/>
     <path d="M156 16 L136 54 L154 62 Z" fill="#38bdf8"/>
     <ellipse cx="104" cy="100" rx="34" ry="30" fill="url(#vh)" stroke="#0f172a" stroke-width="5"/>
     <path d="M78 96 L96 100 L92 108 L78 104 Z M108 100 L126 96 L124 104 L108 108 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/>`
  ), 'volthare.png');

  // 020 ACORNIP — Cute Acorn-Shelled Forest Tortoise
  await svgPng(wrap(
    `<radialGradient id="ac" cx="40%" cy="30%" r="65%"><stop offset="0%" stop-color="#b45309"/><stop offset="65%" stop-color="#78350f"/><stop offset="100%" stop-color="#451a03"/></radialGradient>
     <linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#86efac"/><stop offset="60%" stop-color="#22c55e"/><stop offset="100%" stop-color="#15803d"/></linearGradient>`,
    `<ellipse cx="96" cy="204" rx="18" ry="14" fill="url(#ag)" stroke="#142919" stroke-width="5"/>
     <ellipse cx="174" cy="204" rx="18" ry="14" fill="url(#ag)" stroke="#142919" stroke-width="5"/>
     <ellipse cx="144" cy="166" rx="64" ry="48" fill="#d97706" stroke="#2e1608" stroke-width="5"/>
     <!-- Textured Acorn Cap Shell -->
     <path d="M78 164 C74 96, 214 96, 210 164 Z" fill="url(#ac)" stroke="#2e1608" stroke-width="5.5"/>
     <path d="M144 102 L144 74 C156 72, 166 80, 162 94" fill="none" stroke="#451a03" stroke-width="9"/>
     <path d="M150 78 C172 60, 194 64, 198 84 C176 92, 160 88, 150 78 Z" fill="#4ade80" stroke="#142919" stroke-width="4"/>
     <!-- Peeking Cute Tortoise Head -->
     <ellipse cx="70" cy="158" rx="34" ry="30" fill="url(#ag)" stroke="#142919" stroke-width="5"/>
     <circle cx="56" cy="152" r="7.5" fill="#142919"/><circle cx="54" cy="149" r="2.8" fill="#fff"/>
     <circle cx="80" cy="154" r="7.5" fill="#142919"/><circle cx="78" cy="151" r="2.8" fill="#fff"/>`
  ), 'acornip.png');

  // 021 BARKBRUTE — Ancient Oak Fortress Tortoise
  await svgPng(wrap(
    `<linearGradient id="bk" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#92400e"/><stop offset="60%" stop-color="#5c2d16"/><stop offset="100%" stop-color="#2b1408"/></linearGradient>
     <radialGradient id="bkl" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#86efac"/><stop offset="55%" stop-color="#16a34a"/><stop offset="100%" stop-color="#14532d"/></radialGradient>`,
    `<rect x="74" y="176" width="32" height="52" rx="10" fill="#15803d" stroke="#0f2918" stroke-width="5"/>
     <rect x="168" y="176" width="32" height="52" rx="10" fill="#15803d" stroke="#0f2918" stroke-width="5"/>
     <!-- Giant Oak Shell with Mini Canopy Tree Growing on Back! -->
     <ellipse cx="144" cy="158" rx="76" ry="52" fill="url(#bk)" stroke="#1f0e05" stroke-width="6"/>
     <rect x="136" y="76" width="22" height="44" fill="#78350f" stroke="#1f0e05" stroke-width="4.5"/>
     <circle cx="118" cy="70" r="32" fill="url(#bkl)" stroke="#0f2918" stroke-width="4.5"/>
     <circle cx="172" cy="70" r="32" fill="url(#bkl)" stroke="#0f2918" stroke-width="4.5"/>
     <circle cx="146" cy="48" r="36" fill="url(#bkl)" stroke="#0f2918" stroke-width="4.5"/>
     <!-- Armored Head -->
     <ellipse cx="64" cy="152" rx="34" ry="28" fill="#16a34a" stroke="#0f2918" stroke-width="5"/>
     <path d="M36 144 L64 132 L88 144 L60 152 Z" fill="#78350f" stroke="#1f0e05" stroke-width="4"/>
     <circle cx="52" cy="154" r="6" fill="#fef08a" stroke="#0f2918" stroke-width="2.5"/>`
  ), 'barkbrute.png');

  // 023 SHADEFOX — Elegant Multi-Tailed Umbral Kitsune
  await svgPng(wrap(
    `<linearGradient id="sf" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#818cf8"/><stop offset="50%" stop-color="#3730a3"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient>
     <radialGradient id="sfw" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#c084fc"/><stop offset="100%" stop-color="#6b21a8"/></radialGradient>`,
    `<path d="M158 158 C206 140, 240 94, 232 54 C210 74, 200 110, 166 140 Z" fill="url(#sf)" stroke="#120f29" stroke-width="5"/>
     <path d="M168 172 C216 172, 246 138, 246 102 C222 120, 206 148, 168 158 Z" fill="url(#sf)" stroke="#120f29" stroke-width="5"/>
     <circle cx="230" cy="54" r="16" fill="url(#sfw)"/><circle cx="240" cy="100" r="14" fill="url(#sfw)"/>
     <rect x="92" y="174" width="16" height="56" rx="8" fill="url(#sf)" stroke="#120f29" stroke-width="5"/>
     <rect x="120" y="178" width="16" height="56" rx="8" fill="url(#sf)" stroke="#120f29" stroke-width="5"/>
     <rect x="162" y="174" width="16" height="56" rx="8" fill="url(#sf)" stroke="#120f29" stroke-width="5"/>
     <ellipse cx="136" cy="154" rx="50" ry="32" fill="url(#sf)" stroke="#120f29" stroke-width="5"/>
     <path d="M68 122 C96 106, 138 112, 152 138 C126 156, 86 156, 68 122 Z" fill="#c7d2fe" stroke="#120f29" stroke-width="4.5"/>
     <path d="M66 78 L34 22 L92 60 Z M108 72 L152 22 L134 82 Z" fill="url(#sf)" stroke="#120f29" stroke-width="5"/>
     <ellipse cx="92" cy="96" rx="34" ry="28" fill="url(#sf)" stroke="#120f29" stroke-width="5"/>
     <path d="M66 92 L84 96 L80 104 L66 100 Z M96 96 L114 92 L112 100 L96 104 Z" fill="#facc15" stroke="#120f29" stroke-width="3"/>`
  ), 'shadefox.png');

  // 029 TINKLET — Adorable Clockwork Stray Pup
  await svgPng(wrap(
    `<linearGradient id="tk" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2e8f0"/><stop offset="55%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#475569"/></linearGradient>
     <linearGradient id="tbr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="60%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>`,
    `<!-- Wind-up Brass Key Tail -->
     <path d="M180 144 L216 124" stroke="#b45309" stroke-width="8"/>
     <circle cx="222" cy="112" r="14" fill="none" stroke="url(#tbr)" stroke-width="7"/>
     <circle cx="230" cy="134" r="14" fill="none" stroke="url(#tbr)" stroke-width="7"/>
     <rect x="102" y="180" width="18" height="42" rx="7" fill="url(#tk)" stroke="#1e293b" stroke-width="5"/>
     <rect x="158" y="180" width="18" height="42" rx="7" fill="url(#tk)" stroke="#1e293b" stroke-width="5"/>
     <rect x="92" y="130" width="96" height="58" rx="24" fill="url(#tk)" stroke="#1e293b" stroke-width="5"/>
     <circle cx="144" cy="158" r="16" fill="url(#tbr)" stroke="#1e293b" stroke-width="4"/>
     <circle cx="144" cy="158" r="6" fill="#38bdf8"/>
     <!-- Floppy Metallic Ears & Cute Head -->
     <ellipse cx="88" cy="108" rx="38" ry="34" fill="url(#tk)" stroke="#1e293b" stroke-width="5"/>
     <ellipse cx="126" cy="110" rx="14" ry="26" transform="rotate(-18 126 110)" fill="url(#tbr)" stroke="#1e293b" stroke-width="4.5"/>
     <ellipse cx="54" cy="112" rx="12" ry="22" transform="rotate(14 54 112)" fill="url(#tbr)" stroke="#1e293b" stroke-width="4.5"/>
     <circle cx="72" cy="104" r="9" fill="#0f172a"/><circle cx="72" cy="104" r="5" fill="#38bdf8"/><circle cx="70" cy="101" r="2.2" fill="#fff"/>
     <circle cx="100" cy="106" r="9" fill="#0f172a"/><circle cx="100" cy="106" r="5" fill="#38bdf8"/><circle cx="98" cy="103" r="2.2" fill="#fff"/>`
  ), 'tinklet.png');

  // 030 GEARHOUND — Sleek Steel Turbine Hound
  await svgPng(wrap(
    `<linearGradient id="gh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f1f5f9"/><stop offset="55%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
     <linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="60%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient>`,
    `<path d="M188 134 L240 100 L226 136 L192 152 Z" fill="url(#gg)" stroke="#0f172a" stroke-width="5"/>
     <rect x="166" y="168" width="22" height="58" rx="8" fill="url(#gh)" stroke="#0f172a" stroke-width="5"/>
     <rect x="86" y="170" width="22" height="58" rx="8" fill="url(#gh)" stroke="#0f172a" stroke-width="5"/>
     <path d="M84 124 L196 116 L204 170 L88 176 Z" fill="url(#gh)" stroke="#0f172a" stroke-width="5.5"/>
     <!-- Brass Turbine Shoulder Core -->
     <circle cx="122" cy="144" r="24" fill="url(#gg)" stroke="#0f172a" stroke-width="5"/>
     <circle cx="122" cy="144" r="10" fill="#38bdf8"/>
     <!-- Sleek Hound Head + Steel Ears -->
     <path d="M68 78 L46 36 L94 68 Z M96 74 L120 34 L122 80 Z" fill="url(#gg)" stroke="#0f172a" stroke-width="5"/>
     <path d="M46 108 L80 76 L124 88 L112 126 L56 124 Z" fill="url(#gh)" stroke="#0f172a" stroke-width="5"/>
     <path d="M68 98 L92 94 L88 106 L68 106 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/>`
  ), 'gearhound.png');

  // 037 CRAGMITE — Quartz-Crystal Canyon Beetle
  await svgPng(wrap(
    `<linearGradient id="cr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#b45309"/><stop offset="60%" stop-color="#78350f"/><stop offset="100%" stop-color="#451a03"/></linearGradient>
     <linearGradient id="qz" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>`,
    `<!-- Sparkling Quartz Spires on Shell -->
     <polygon points="108,118 124,42 152,114" fill="url(#qz)" stroke="#0f172a" stroke-width="5"/>
     <polygon points="146,122 178,56 196,128" fill="url(#qz)" stroke="#0f172a" stroke-width="5"/>
     <polygon points="84,126 88,76 114,124" fill="url(#qz)" stroke="#0f172a" stroke-width="4.5"/>
     <!-- Rocky Beetle Shell & Legs -->
     <ellipse cx="136" cy="166" rx="68" ry="44" fill="url(#cr)" stroke="#291507" stroke-width="5.5"/>
     <rect x="78" y="196" width="22" height="28" rx="8" fill="#57534e" stroke="#1c1917" stroke-width="5"/>
     <rect x="130" y="200" width="22" height="28" rx="8" fill="#57534e" stroke="#1c1917" stroke-width="5"/>
     <rect x="176" y="194" width="22" height="28" rx="8" fill="#57534e" stroke="#1c1917" stroke-width="5"/>
     <!-- Cute Armored Visor Face -->
     <ellipse cx="78" cy="170" rx="28" ry="22" fill="#292524" stroke="#1c1917" stroke-width="5"/>
     <circle cx="68" cy="168" r="6" fill="#fef08a"/><circle cx="88" cy="168" r="6" fill="#fef08a"/>`
  ), 'cragmite.png');

  // 039 BASALTITAN — Towering Quartz Canyon Golem
  await svgPng(wrap(
    `<linearGradient id="bt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a8a29e"/><stop offset="55%" stop-color="#57534e"/><stop offset="100%" stop-color="#1c1917"/></linearGradient>
     <linearGradient id="bq" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient>`,
    `<polygon points="94,76 128,14 162,76" fill="url(#bq)" stroke="#0f172a" stroke-width="5"/>
     <polygon points="56,96 76,38 106,96" fill="url(#bq)" stroke="#0f172a" stroke-width="4.5"/>
     <polygon points="150,96 180,38 200,96" fill="url(#bq)" stroke="#0f172a" stroke-width="4.5"/>
     <!-- Massive Boulders & Arms -->
     <rect x="86" y="182" width="32" height="52" rx="8" fill="url(#bt)" stroke="#1c1917" stroke-width="5.5"/>
     <rect x="140" y="182" width="32" height="52" rx="8" fill="url(#bt)" stroke="#1c1917" stroke-width="5.5"/>
     <rect x="64" y="84" width="128" height="106" rx="26" fill="url(#bt)" stroke="#1c1917" stroke-width="6"/>
     <rect x="24" y="114" width="44" height="76" rx="16" fill="url(#bt)" stroke="#1c1917" stroke-width="5.5"/>
     <rect x="188" y="114" width="44" height="76" rx="16" fill="url(#bt)" stroke="#1c1917" stroke-width="5.5"/>
     <!-- Glowing Rune Visor -->
     <rect x="92" y="114" width="72" height="24" rx="10" fill="#0f172a"/>
     <circle cx="112" cy="126" r="6" fill="#67e8f9"/><circle cx="144" cy="126" r="6" fill="#67e8f9"/>`
  ), 'basaltitan.png');

  // 040 FLAREBAT — Sulfur Flame Cave Bat
  await svgPng(wrap(
    `<linearGradient id="fb" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fb923c"/><stop offset="55%" stop-color="#dc2626"/><stop offset="100%" stop-color="#7f1d1d"/></linearGradient>`,
    `<path d="M126 122 L242 52 L226 112 L242 146 L186 144 L144 156 Z" fill="url(#fb)" stroke="#240b0b" stroke-width="5"/>
     <path d="M104 122 L14 58 L30 118 L18 148 L74 146 L108 156 Z" fill="url(#fb)" stroke="#240b0b" stroke-width="5"/>
     <ellipse cx="124" cy="138" rx="34" ry="38" fill="#451a03" stroke="#240b0b" stroke-width="5"/>
     <path d="M100 104 L84 54 L120 94 Z M136 100 L166 54 L152 106 Z" fill="#451a03" stroke="#240b0b" stroke-width="5"/>
     <circle cx="110" cy="132" r="8" fill="#fef08a" stroke="#240b0b" stroke-width="3"/>
     <circle cx="136" cy="132" r="8" fill="#fef08a" stroke="#240b0b" stroke-width="3"/>
     <path d="M114 148 L120 158 L126 148 L132 158 L138 148" fill="#ffffff" stroke="#240b0b" stroke-width="2.5"/>`
  ), 'flarebat.png');

  // 078 MORPHKIN — Luminous Aether Prism Fox (3-Way Shard Evolver!)
  await svgPng(wrap(
    `<radialGradient id="mk" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#fdf4ff"/><stop offset="55%" stop-color="#f472b6"/><stop offset="100%" stop-color="#a21caf"/></radialGradient>
     <linearGradient id="mkr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#67e8f9"/><stop offset="50%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f472b6"/></linearGradient>`,
    `<path d="M160 162 C204 150, 232 114, 224 84 C204 102, 198 130, 166 148 Z" fill="url(#mkr)" stroke="#3b0764" stroke-width="5"/>
     <rect x="98" y="176" width="16" height="46" rx="8" fill="url(#mk)" stroke="#3b0764" stroke-width="5"/>
     <rect x="124" y="180" width="16" height="46" rx="8" fill="url(#mk)" stroke="#3b0764" stroke-width="5"/>
     <rect x="158" y="176" width="16" height="46" rx="8" fill="url(#mk)" stroke="#3b0764" stroke-width="5"/>
     <ellipse cx="136" cy="160" rx="44" ry="30" fill="url(#mk)" stroke="#3b0764" stroke-width="5"/>
     <path d="M74 134 C96 122, 130 124, 144 144 C122 158, 86 158, 74 134 Z" fill="url(#mkr)" stroke="#3b0764" stroke-width="4"/>
     <!-- Long Crystalline Prism Ears -->
     <path d="M76 86 L46 30 L96 70 Z M110 82 L148 30 L132 88 Z" fill="url(#mk)" stroke="#3b0764" stroke-width="5"/>
     <ellipse cx="96" cy="106" rx="34" ry="28" fill="url(#mk)" stroke="#3b0764" stroke-width="5"/>
     <polygon points="96,74 104,88 96,98 88,88" fill="#67e8f9" stroke="#3b0764" stroke-width="3"/>
     <circle cx="80" cy="108" r="8" fill="#3b0764"/><circle cx="78" cy="105" r="3" fill="#fff"/>
     <circle cx="108" cy="108" r="8" fill="#3b0764"/><circle cx="106" cy="105" r="3" fill="#fff"/>`
  ), 'morphkin.png');

  // 079 PYREKIN, 080 TIDEKIN, 081 VOLTKIN (The 3 Branched Shard Evolutions!)
  const branchSpecs = [
    { id: 'pyrekin', c1: '#fef08a', c2: '#f97316', c3: '#b91c1c', gem: '#fde047', stroke: '#450a0a' },
    { id: 'tidekin', c1: '#e0f2fe', c2: '#0ea5e9', c3: '#075985', gem: '#67e8f9', stroke: '#082f49' },
    { id: 'voltkin', c1: '#fef9c3', c2: '#facc15', c3: '#a16207', gem: '#38bdf8', stroke: '#1e1b4b' },
  ];
  for (const b of branchSpecs) {
    await svgPng(wrap(
      `<linearGradient id="b_${b.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${b.c1}"/><stop offset="52%" stop-color="${b.c2}"/><stop offset="100%" stop-color="${b.c3}"/></linearGradient>`,
      `<path d="M164 156 C214 138, 246 86, 236 44 C216 74, 204 114, 168 140 Z" fill="url(#b_${b.id})" stroke="${b.stroke}" stroke-width="5"/>
       <path d="M170 168 C218 164, 248 128, 246 92 C222 114, 206 144, 170 156 Z" fill="${b.gem}" stroke="${b.stroke}" stroke-width="4.5"/>
       <rect x="92" y="176" width="18" height="54" rx="8" fill="url(#b_${b.id})" stroke="${b.stroke}" stroke-width="5"/>
       <rect x="122" y="180" width="18" height="54" rx="8" fill="url(#b_${b.id})" stroke="${b.stroke}" stroke-width="5"/>
       <rect x="164" y="174" width="18" height="54" rx="8" fill="url(#b_${b.id})" stroke="${b.stroke}" stroke-width="5"/>
       <ellipse cx="136" cy="154" rx="50" ry="34" fill="url(#b_${b.id})" stroke="${b.stroke}" stroke-width="5"/>
       <path d="M68 120 C98 102, 140 108, 152 138 C124 158, 84 158, 68 120 Z" fill="${b.c1}" stroke="${b.stroke}" stroke-width="4.5"/>
       <path d="M68 78 L32 22 L92 60 Z M108 72 L152 20 L134 82 Z" fill="url(#b_${b.id})" stroke="${b.stroke}" stroke-width="5"/>
       <ellipse cx="94" cy="96" rx="34" ry="28" fill="url(#b_${b.id})" stroke="${b.stroke}" stroke-width="5"/>
       <polygon points="94,64 104,80 94,92 84,80" fill="${b.gem}" stroke="${b.stroke}" stroke-width="3.5"/>
       <circle cx="78" cy="98" r="8" fill="${b.stroke}"/><circle cx="76" cy="95" r="3" fill="#fff"/>
       <circle cx="108" cy="98" r="8" fill="${b.stroke}"/><circle cx="106" cy="95" r="3" fill="#fff"/>`
    ), `${b.id}.png`);
  }
}

// =============================================================================
// New Phase 2 Battle Arenas (Whispering Woods & Rustcanyon Mesa) + Props
// =============================================================================
async function buildNewArenasAndProps() {
  // Whispering Woods Battle Arena
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <linearGradient id="ws" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f3d2e"/><stop offset="60%" stop-color="#1e6b4c"/><stop offset="100%" stop-color="#48b878"/></linearGradient>
      <linearGradient id="wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4ca662"/><stop offset="55%" stop-color="#2f7d47"/><stop offset="100%" stop-color="#1a5230"/></linearGradient>
    </defs>
    <rect width="1280" height="270" fill="url(#ws)"/>
    <rect y="230" width="1280" height="490" fill="url(#wg)"/>
    <!-- Sunbeam shafts through tall ancient woods -->
    <polygon points="220,0 380,0 560,720 320,720" fill="#fef08a" opacity="0.09"/>
    <polygon points="760,0 940,0 1160,720 900,720" fill="#fef08a" opacity="0.09"/>
    <!-- Giant Forest Trunks in background -->
    <g fill="#452614" stroke="#241208" stroke-width="4">
      <rect x="60" y="0" width="76" height="270"/><rect x="280" y="0" width="60" height="250"/>
      <rect x="940" y="0" width="64" height="255"/><rect x="1140" y="0" width="84" height="275"/>
    </g>
    <!-- Glowing Mushrooms -->
    <ellipse cx="180" cy="480" rx="28" ry="14" fill="#9333ea"/><ellipse cx="1090" cy="360" rx="26" ry="13" fill="#a855f7"/>
    <!-- Concentric Arena Rings -->
    <ellipse cx="910" cy="390" rx="150" ry="46" fill="none" stroke="#86efac" stroke-width="3.5" opacity="0.6"/>
    <ellipse cx="365" cy="565" rx="175" ry="54" fill="none" stroke="#86efac" stroke-width="3.5" opacity="0.6"/>
  </svg>`, 'battle-bg-woods.png', 1280, 720);

  // Rustcanyon Red-Rock Mesa Battle Arena
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ea580c"/><stop offset="50%" stop-color="#fb923c"/><stop offset="100%" stop-color="#fef08a"/></linearGradient>
      <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e09f67"/><stop offset="55%" stop-color="#c2743e"/><stop offset="100%" stop-color="#8c4820"/></linearGradient>
    </defs>
    <rect width="1280" height="260" fill="url(#cs)"/>
    <!-- Canyon Mesa Silhouettes -->
    <path d="M0 240 L0 140 L180 140 L230 210 L460 210 L510 120 L760 120 L820 205 L1020 205 L1080 130 L1280 130 L1280 260 Z" fill="#9a3412"/>
    <rect y="235" width="1280" height="485" fill="url(#cg)"/>
    <!-- Sparkling Quartz Clusters & Canyon Rocks -->
    <polygon points="160,340 190,260 225,340" fill="#38bdf8" stroke="#0f172a" stroke-width="4"/>
    <polygon points="1050,310 1090,230 1130,310" fill="#38bdf8" stroke="#0f172a" stroke-width="4"/>
    <ellipse cx="910" cy="390" rx="150" ry="46" fill="none" stroke="#fef08a" stroke-width="3.5" opacity="0.6"/>
    <ellipse cx="365" cy="565" rx="175" ry="54" fill="none" stroke="#fef08a" stroke-width="3.5" opacity="0.6"/>
  </svg>`, 'battle-bg-canyon.png', 1280, 720);

  // Millbrook Trial Sanctum Building (192x160 = 6x5 tiles)
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 160" width="192" height="160">
    <defs>
      <linearGradient id="trRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4ade80"/><stop offset="50%" stop-color="#15803d"/><stop offset="100%" stop-color="#052e16"/></linearGradient>
    </defs>
    <rect x="6" y="142" width="184" height="16" rx="6" fill="#0f291e" opacity="0.4"/>
    <rect x="12" y="64" width="168" height="86" rx="4" fill="#f1f5f9" stroke="#14532d" stroke-width="2.5"/>
    <!-- Sanctum Pillars -->
    <rect x="20" y="72" width="14" height="76" fill="#cbd5e1" stroke="#334155" stroke-width="1.8"/>
    <rect x="158" y="72" width="14" height="76" fill="#cbd5e1" stroke="#334155" stroke-width="1.8"/>
    <!-- Grand Entryway aligned to col 2 (x: 64..96) -->
    <path d="M60 150 L60 96 Q80 80 100 96 L100 150 Z" fill="#14532d" stroke="#052e16" stroke-width="2.5"/>
    <path d="M66 148 L66 100 Q80 88 94 100 L94 148 Z" fill="#4ade80" opacity="0.75"/>
    <polygon points="4,70 30,12 162,12 188,70" fill="url(#trRoof)" stroke="#052e16" stroke-width="2.8"/>
    <circle cx="96" cy="40" r="16" fill="#fef08a" stroke="#14532d" stroke-width="2.5"/>
    <text x="96" y="45" font-family="sans-serif" font-weight="900" font-size="14" fill="#14532d" text-anchor="middle">★</text>
    <rect x="38" y="64" width="116" height="16" rx="4" fill="#052e16" stroke="#4ade80" stroke-width="1.6"/>
    <text x="96" y="75" font-family="sans-serif" font-weight="800" font-size="8.5" fill="#dcfce7" text-anchor="middle">VERDANT SANCTUM</text>
  </svg>`, 'prop-sanctum.png', 192, 160);

  // Rustcanyon Red-Rock Spire Prop (64x80)
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" width="64" height="80">
    <ellipse cx="32" cy="70" rx="24" ry="8" fill="#451a03" opacity="0.4"/>
    <polygon points="10,68 20,16 44,16 54,68" fill="#b45309" stroke="#451a03" stroke-width="2"/>
    <polygon points="20,16 44,16 38,34 24,34" fill="#f59e0b" opacity="0.5"/>
    <polygon points="36,34 46,12 52,38" fill="#38bdf8" stroke="#0f172a" stroke-width="1.6"/>
  </svg>`, 'prop-canyon-rock.png', 64, 80);
}

async function main() {
  await buildNewWildkins();
  await buildNewArenasAndProps();
  console.log('Phase 2 HD sprites, arenas, and architectural props built successfully!');
}

main().catch((e) => { console.error(e); process.exit(1); });
