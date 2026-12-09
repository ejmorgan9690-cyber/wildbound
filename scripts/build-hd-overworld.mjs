import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('public/sprites');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function svgPng(svg, filename, w, h) {
  await sharp(Buffer.from(svg))
    .resize(w, h)
    .png()
    .toFile(path.join(OUT_DIR, filename));
  console.log(`Built HD asset -> ${filename} (${w}x${h})`);
}

// =============================================================================
// 1. Multi-Tile Illustrated Buildings & PokeNexus World Props
// =============================================================================
async function buildBuildingsAndProps() {
  // Lush Overlapping 2x2.5 Oak Forest Tree (PokeNexus / HGSS signature look!)
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" width="64" height="80">
      <defs>
        <radialGradient id="oakTop" cx="38%" cy="30%" r="65%">
          <stop offset="0%" stop-color="#a3e65c"/>
          <stop offset="48%" stop-color="#48b35a"/>
          <stop offset="82%" stop-color="#227a4d"/>
          <stop offset="100%" stop-color="#144d38"/>
        </radialGradient>
        <radialGradient id="oakSide" cx="40%" cy="32%" r="68%">
          <stop offset="0%" stop-color="#6dd165"/>
          <stop offset="58%" stop-color="#2d8c52"/>
          <stop offset="100%" stop-color="#144d38"/>
        </radialGradient>
        <linearGradient id="trunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#5c3822"/><stop offset="45%" stop-color="#8c5a37"/><stop offset="100%" stop-color="#472816"/>
        </linearGradient>
      </defs>
      <!-- Soft cast shadow -->
      <ellipse cx="32" cy="70" rx="24" ry="8.5" fill="#103322" opacity="0.42"/>
      <!-- Shaded Trunk -->
      <path d="M25 52 L23 70 Q32 74 41 70 L39 52 Z" fill="url(#trunk)" stroke="#2b180d" stroke-width="1.6"/>
      <!-- Layered lush rounded foliage clusters -->
      <circle cx="18" cy="44" r="16" fill="url(#oakSide)" stroke="#133d2c" stroke-width="1.6"/>
      <circle cx="46" cy="44" r="16" fill="url(#oakSide)" stroke="#133d2c" stroke-width="1.6"/>
      <circle cx="32" cy="48" r="18" fill="url(#oakSide)" stroke="#133d2c" stroke-width="1.6"/>
      <circle cx="21" cy="30" r="15" fill="url(#oakTop)" stroke="#154732" stroke-width="1.4"/>
      <circle cx="43" cy="30" r="15" fill="url(#oakTop)" stroke="#154732" stroke-width="1.4"/>
      <circle cx="32" cy="24" r="18" fill="url(#oakTop)" stroke="#154732" stroke-width="1.5"/>
      <!-- Sunlit crown leaf highlights -->
      <ellipse cx="27" cy="17" rx="9" ry="5.5" fill="#c4f57a" opacity="0.65"/>
      <ellipse cx="18" cy="27" rx="5" ry="3.5" fill="#b4ee72" opacity="0.45"/>
    </svg>`,
    'prop-tree-oak.png', 64, 80
  );

  // Ancient Clearing Pine Tree
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" width="64" height="80">
      <defs>
        <linearGradient id="pLeaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#48b88a"/><stop offset="55%" stop-color="#1e6b54"/><stop offset="100%" stop-color="#0f3d32"/>
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="70" rx="22" ry="8" fill="#092119" opacity="0.45"/>
      <rect x="27" y="54" width="10" height="16" rx="2" fill="#593620" stroke="#241309" stroke-width="1.5"/>
      <path d="M32 26 L56 58 Q32 65 8 58 Z" fill="url(#pLeaf)" stroke="#0c2e25" stroke-width="1.6"/>
      <path d="M32 14 L52 44 Q32 50 12 44 Z" fill="url(#pLeaf)" stroke="#0c2e25" stroke-width="1.6"/>
      <path d="M32 4 L47 29 Q32 34 17 29 Z" fill="url(#pLeaf)" stroke="#0c2e25" stroke-width="1.6"/>
      <path d="M32 7 L23 23 L32 21 Z" fill="#86efcb" opacity="0.45"/>
    </svg>`,
    'prop-tree-pine.png', 64, 80
  );

  // Cherry Blossom Tree (inspired by PokeNexus Image 2!)
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" width="64" height="80">
      <defs>
        <radialGradient id="sakTop" cx="38%" cy="30%" r="65%">
          <stop offset="0%" stop-color="#ffe4e6"/><stop offset="48%" stop-color="#f9a8d4"/><stop offset="85%" stop-color="#db2777"/><stop offset="100%" stop-color="#831843"/>
        </radialGradient>
        <radialGradient id="sakSide" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#fbcfe8"/><stop offset="60%" stop-color="#ec4899"/><stop offset="100%" stop-color="#831843"/>
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="70" rx="23" ry="8" fill="#3b1224" opacity="0.38"/>
      <path d="M26 52 L24 70 Q32 73 40 70 L38 52 Z" fill="#6e4434" stroke="#2e1810" stroke-width="1.5"/>
      <circle cx="18" cy="44" r="15" fill="url(#sakSide)" stroke="#611437" stroke-width="1.5"/>
      <circle cx="46" cy="44" r="15" fill="url(#sakSide)" stroke="#611437" stroke-width="1.5"/>
      <circle cx="32" cy="46" r="17" fill="url(#sakSide)" stroke="#611437" stroke-width="1.5"/>
      <circle cx="21" cy="29" r="15" fill="url(#sakTop)" stroke="#701a40" stroke-width="1.4"/>
      <circle cx="43" cy="29" r="15" fill="url(#sakTop)" stroke="#701a40" stroke-width="1.4"/>
      <circle cx="32" cy="23" r="17" fill="url(#sakTop)" stroke="#701a40" stroke-width="1.5"/>
      <ellipse cx="27" cy="16" rx="8" ry="4.5" fill="#ffffff" opacity="0.65"/>
    </svg>`,
    'prop-tree-blossom.png', 64, 80
  );

  // Wayfarer Research Lab (Unified 192x160 = 6x5 tiles, Door centered at x=64..96 bottom!)
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 160" width="192" height="160">
      <defs>
        <linearGradient id="labRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38bdf8"/><stop offset="45%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0c4a6e"/>
        </linearGradient>
        <linearGradient id="labWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f8fafc"/><stop offset="75%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#cbd5e1"/>
        </linearGradient>
        <linearGradient id="glassWin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#bae6fd"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/>
        </linearGradient>
      </defs>
      <!-- Building Ground Drop Shadow -->
      <rect x="6" y="142" width="184" height="16" rx="6" fill="#0f291e" opacity="0.4"/>
      <!-- Stone Foundation & Facade -->
      <rect x="12" y="66" width="168" height="84" rx="3" fill="url(#labWall)" stroke="#1e293b" stroke-width="2.5"/>
      <rect x="12" y="132" width="168" height="18" fill="#64748b" stroke="#1e293b" stroke-width="2"/>
      <!-- Eave Shadow under Roof -->
      <rect x="13" y="68" width="166" height="10" fill="#1e293b" opacity="0.24"/>
      <!-- Modern Glass Lab Windows -->
      <g stroke="#1e293b" stroke-width="2">
        <rect x="22" y="84" width="32" height="32" rx="3" fill="url(#glassWin)"/>
        <rect x="114" y="84" width="26" height="32" rx="3" fill="url(#glassWin)"/>
        <rect x="146" y="84" width="26" height="32" rx="3" fill="url(#glassWin)"/>
      </g>
      <path d="M26 88 L36 88 L26 102 Z M118 88 L128 88 L118 102 Z M150 88 L160 88 L150 102 Z" fill="#ffffff" opacity="0.5"/>
      <!-- Recessed Entry Door (Aligned precisely to tile col 2 = x:64..96!) -->
      <rect x="62" y="92" width="36" height="58" rx="4" fill="#334155" stroke="#1e293b" stroke-width="2.5"/>
      <rect x="66" y="98" width="28" height="50" rx="2" fill="url(#glassWin)" stroke="#0f172a" stroke-width="1.8"/>
      <line x1="80" y1="98" x2="80" y2="148" stroke="#0f172a" stroke-width="2"/>
      <rect x="64" y="146" width="32" height="6" rx="1" fill="#0ea5e9"/>
      <!-- Sloped Hip Roof with Shingle Lines & Skylight -->
      <polygon points="4,72 28,16 164,16 188,72" fill="url(#labRoof)" stroke="#0c253d" stroke-width="2.8"/>
      <line x1="28" y1="16" x2="164" y2="16" stroke="#bae6fd" stroke-width="3"/>
      <g stroke="#075985" stroke-width="1.2" opacity="0.55">
        <line x1="18" y1="34" x2="174" y2="34"/>
        <line x1="12" y1="50" x2="180" y2="50"/>
        <line x1="7" y1="64" x2="185" y2="64"/>
      </g>
      <!-- Center Lab Crest & Skylight -->
      <rect x="70" y="26" width="52" height="22" rx="4" fill="#0f172a" stroke="#7dd3fc" stroke-width="2"/>
      <rect x="75" y="30" width="42" height="14" rx="2" fill="url(#glassWin)"/>
      <!-- Wayfarer Lab Signboard -->
      <rect x="52" y="66" width="88" height="16" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="1.6"/>
      <text x="96" y="77" font-family="sans-serif" font-weight="800" font-size="9" fill="#e0f2fe" text-anchor="middle">WAYFARER LAB</text>
    </svg>`,
    'prop-lab.png', 192, 160
  );

  // Sanctuary Lodge (Unified 192x160 = 6x5 tiles, Door centered at x=64..96!)
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 160" width="192" height="160">
      <defs>
        <linearGradient id="sancRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fb7185"/><stop offset="48%" stop-color="#e11d48"/><stop offset="100%" stop-color="#881337"/>
        </linearGradient>
        <linearGradient id="sancWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fffbeb"/><stop offset="75%" stop-color="#f3e5c8"/><stop offset="100%" stop-color="#d6c19e"/>
        </linearGradient>
        <linearGradient id="warmWin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
      </defs>
      <rect x="6" y="142" width="184" height="16" rx="6" fill="#0f291e" opacity="0.4"/>
      <rect x="12" y="66" width="168" height="84" rx="4" fill="url(#sancWall)" stroke="#3b1d14" stroke-width="2.5"/>
      <rect x="12" y="132" width="168" height="18" fill="#8c6d53" stroke="#3b1d14" stroke-width="2"/>
      <rect x="13" y="68" width="166" height="10" fill="#3b1d14" opacity="0.22"/>
      <!-- Warm glowing windows + planter boxes -->
      <g stroke="#3b1d14" stroke-width="2">
        <rect x="22" y="86" width="30" height="28" rx="4" fill="url(#warmWin)"/>
        <rect x="114" y="86" width="26" height="28" rx="4" fill="url(#warmWin)"/>
        <rect x="146" y="86" width="26" height="28" rx="4" fill="url(#warmWin)"/>
      </g>
      <!-- Entry Arch Door (Aligned to tile col 2 = x:64..96!) -->
      <path d="M62 150 L62 102 Q80 86 98 102 L98 150 Z" fill="#5c311b" stroke="#2e160a" stroke-width="2.5"/>
      <path d="M67 148 L67 105 Q80 94 93 105 L93 148 Z" fill="#a86238"/>
      <circle cx="88" cy="126" r="2.5" fill="#fde047"/>
      <rect x="64" y="146" width="32" height="6" rx="2" fill="#e11d48"/>
      <!-- Curved Terracotta Roof with Sanctuary Emblem -->
      <path d="M4 72 Q96 2 188 72 Z" fill="url(#sancRoof)" stroke="#4c0519" stroke-width="2.8"/>
      <circle cx="96" cy="40" r="16" fill="#fff1f2" stroke="#881337" stroke-width="2.5"/>
      <path d="M96 30 L102 40 L96 50 L90 40 Z" fill="#0ea5e9"/>
      <circle cx="96" cy="40" r="4" fill="#ffffff"/>
      <!-- Sign -->
      <rect x="50" y="66" width="92" height="16" rx="4" fill="#4c0519" stroke="#fda4af" stroke-width="1.6"/>
      <text x="96" y="77" font-family="sans-serif" font-weight="800" font-size="9" fill="#ffe4e6" text-anchor="middle">SANCTUARY</text>
    </svg>`,
    'prop-sanctuary.png', 192, 160
  );

  // Cozy Village Cottage (128x128 = 4x4 tiles)
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
      <defs>
        <linearGradient id="cotRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4ade80"/><stop offset="55%" stop-color="#16a34a"/><stop offset="100%" stop-color="#14532d"/>
        </linearGradient>
      </defs>
      <rect x="6" y="112" width="120" height="14" rx="5" fill="#0f291e" opacity="0.4"/>
      <rect x="12" y="56" width="104" height="62" rx="3" fill="#faf0dc" stroke="#3b2615" stroke-width="2.4"/>
      <rect x="12" y="106" width="104" height="12" fill="#8c735a" stroke="#3b2615" stroke-width="2"/>
      <!-- Chimney -->
      <rect x="92" y="16" width="16" height="30" fill="#7c2d12" stroke="#3b1608" stroke-width="2"/>
      <!-- Roof -->
      <polygon points="4,60 22,18 106,18 124,60" fill="url(#cotRoof)" stroke="#0f3d20" stroke-width="2.5"/>
      <!-- Door & Windows -->
      <rect x="52" y="80" width="24" height="38" rx="3" fill="#7c4a26" stroke="#3b200d" stroke-width="2"/>
      <circle cx="71" cy="99" r="2" fill="#fde047"/>
      <rect x="20" y="74" width="22" height="20" rx="2" fill="#bae6fd" stroke="#3b2615" stroke-width="2"/>
      <rect x="86" y="74" width="22" height="20" rx="2" fill="#bae6fd" stroke="#3b2615" stroke-width="2"/>
      <!-- Flower boxes -->
      <rect x="18" y="94" width="26" height="6" rx="1" fill="#16a34a" stroke="#14532d" stroke-width="1.2"/>
      <circle cx="24" cy="95" r="2" fill="#fb7185"/><circle cx="32" cy="95" r="2" fill="#fef08a"/><circle cx="38" cy="95" r="2" fill="#ffffff"/>
    </svg>`,
    'prop-cottage.png', 128, 128
  );

  // Wildkin Emergency Clinic (ER-Style Medical Center, 192x160 = 6x5 tiles, Door centered at x=64..96!)
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 160" width="192" height="160">
      <defs>
        <linearGradient id="erRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f87171"/><stop offset="45%" stop-color="#dc2626"/><stop offset="100%" stop-color="#991b1b"/>
        </linearGradient>
        <linearGradient id="erWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff"/><stop offset="80%" stop-color="#f1f5f9"/><stop offset="100%" stop-color="#cbd5e1"/>
        </linearGradient>
        <linearGradient id="erGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#cffafe"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
      </defs>
      <rect x="6" y="142" width="184" height="16" rx="6" fill="#0f291e" opacity="0.4"/>
      <!-- Crisp Clinical White Facade -->
      <rect x="12" y="64" width="168" height="86" rx="4" fill="url(#erWall)" stroke="#1e293b" stroke-width="2.5"/>
      <!-- Emergency Red Hazard/Medical Stripe -->
      <rect x="13" y="124" width="166" height="8" fill="#dc2626"/>
      <rect x="12" y="132" width="168" height="18" fill="#64748b" stroke="#1e293b" stroke-width="2"/>
      <!-- Bright Clinical Triage Windows -->
      <g stroke="#1e293b" stroke-width="2">
        <rect x="20" y="86" width="34" height="30" rx="3" fill="url(#erGlass)"/>
        <rect x="112" y="86" width="28" height="30" rx="3" fill="url(#erGlass)"/>
        <rect x="146" y="86" width="26" height="30" rx="3" fill="url(#erGlass)"/>
      </g>
      <path d="M24 90 L35 90 L24 104 Z M116 90 L127 90 L116 104 Z" fill="#ffffff" opacity="0.55"/>
      <!-- Automatic Sliding Glass ER Doors (Aligned to tile col 2 = x:64..96!) -->
      <rect x="60" y="90" width="40" height="60" rx="3" fill="#334155" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="64" y="96" width="32" height="52" rx="2" fill="url(#erGlass)" stroke="#0f172a" stroke-width="1.8"/>
      <line x1="80" y1="96" x2="80" y2="148" stroke="#0f172a" stroke-width="2"/>
      <!-- Glowing Red ER Entry Mat -->
      <rect x="64" y="146" width="32" height="6" rx="1" fill="#ef4444"/>
      <!-- Curved Emergency Roof with Bold Medical Cross (+) Beacon -->
      <polygon points="4,70 22,16 170,16 188,70" fill="url(#erRoof)" stroke="#450a0a" stroke-width="2.8"/>
      <line x1="22" y1="16" x2="170" y2="16" stroke="#fecaca" stroke-width="3"/>
      <!-- Glowing White Circle + Red Emergency Medical Cross -->
      <circle cx="96" cy="40" r="18" fill="#ffffff" stroke="#7f1d1d" stroke-width="2.6"/>
      <rect x="91.5" y="28" width="9" height="24" rx="1.5" fill="#dc2626"/>
      <rect x="84" y="35.5" width="24" height="9" rx="1.5" fill="#dc2626"/>
      <!-- Emergency Beacon Lights -->
      <circle cx="34" cy="42" r="5" fill="#fef08a" stroke="#991b1b" stroke-width="1.8"/>
      <circle cx="158" cy="42" r="5" fill="#fef08a" stroke="#991b1b" stroke-width="1.8"/>
      <!-- Signboard -->
      <rect x="44" y="64" width="104" height="16" rx="4" fill="#0f172a" stroke="#f87171" stroke-width="1.6"/>
      <text x="96" y="75" font-family="sans-serif" font-weight="800" font-size="8.2" fill="#fee2e2" text-anchor="middle">EMERGENCY CLINIC</text>
    </svg>`,
    'prop-clinic.png', 192, 160
  );

  // Outfitter Supply Shop (128x128 = 4x4 tiles, Door centered at x=48..80!)
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
      <defs>
        <linearGradient id="shopRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#60a5fa"/><stop offset="50%" stop-color="#2563eb"/><stop offset="100%" stop-color="#1e3a8a"/>
        </linearGradient>
        <linearGradient id="shopGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e0f2fe"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/>
        </linearGradient>
      </defs>
      <rect x="6" y="112" width="116" height="14" rx="5" fill="#0f291e" opacity="0.4"/>
      <!-- Crisp Stone/Cream Storefront -->
      <rect x="12" y="54" width="104" height="64" rx="3" fill="#f8fafc" stroke="#1e293b" stroke-width="2.4"/>
      <rect x="12" y="106" width="104" height="12" fill="#64748b" stroke="#1e293b" stroke-width="2"/>
      <!-- Blue-and-White Striped Awning -->
      <rect x="10" y="58" width="108" height="11" rx="2" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.6"/>
      <g fill="#eff6ff">
        <rect x="20" y="59" width="12" height="9"/><rect x="44" y="59" width="12" height="9"/>
        <rect x="68" y="59" width="12" height="9"/><rect x="92" y="59" width="12" height="9"/>
      </g>
      <!-- Store Display Windows with Colorful Goods -->
      <rect x="18" y="75" width="26" height="24" rx="2" fill="url(#shopGlass)" stroke="#1e293b" stroke-width="1.8"/>
      <circle cx="25" cy="92" r="3" fill="#fbbf24"/><circle cx="35" cy="92" r="3" fill="#4ade80"/>
      <rect x="84" y="75" width="26" height="24" rx="2" fill="url(#shopGlass)" stroke="#1e293b" stroke-width="1.8"/>
      <polygon points="97,83 102,89 97,95 92,89" fill="#38bdf8" stroke="#ffffff" stroke-width="1"/>
      <!-- Centered Shop Entry Door -->
      <rect x="50" y="76" width="28" height="42" rx="3" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
      <rect x="54" y="80" width="20" height="34" rx="1.5" fill="url(#shopGlass)"/>
      <line x1="64" y1="80" x2="64" y2="114" stroke="#0f172a" stroke-width="1.6"/>
      <rect x="52" y="114" width="24" height="5" rx="1" fill="#3b82f6"/>
      <!-- Sloped Blue Shop Roof -->
      <polygon points="4,58 20,16 108,16 124,58" fill="url(#shopRoof)" stroke="#172554" stroke-width="2.5"/>
      <line x1="20" y1="16" x2="108" y2="16" stroke="#bfdbfe" stroke-width="2.5"/>
      <!-- Shop Signboard -->
      <rect x="30" y="42" width="68" height="15" rx="3.5" fill="#0f172a" stroke="#60a5fa" stroke-width="1.6"/>
      <text x="64" y="52.5" font-family="sans-serif" font-weight="800" font-size="8.2" fill="#dbeafe" text-anchor="middle">SUPPLY SHOP</text>
    </svg>`,
    'prop-shop.png', 128, 128
  );

  // Ornate Solara Trail Archway Gate (128x96 = 4x3 tiles, clean golden crest — no hardcoded zone text!)
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 96" width="128" height="96">
      <ellipse cx="22" cy="88" rx="14" ry="5" fill="#0f291e" opacity="0.4"/>
      <ellipse cx="106" cy="88" rx="14" ry="5" fill="#0f291e" opacity="0.4"/>
      <rect x="16" y="28" width="12" height="60" rx="2" fill="#7c4a26" stroke="#3b200d" stroke-width="2"/>
      <rect x="100" y="28" width="12" height="60" rx="2" fill="#7c4a26" stroke="#3b200d" stroke-width="2"/>
      <rect x="8" y="26" width="112" height="10" rx="2" fill="#92582e" stroke="#3b200d" stroke-width="2"/>
      <path d="M2 16 Q64 4 126 16 L122 27 Q64 18 6 27 Z" fill="#1e293b" stroke="#020617" stroke-width="2"/>
      <rect x="48" y="19" width="32" height="17" rx="3" fill="#0f172a" stroke="#f59e0b" stroke-width="2"/>
      <polygon points="64,22 70,27.5 64,33 58,27.5" fill="#38bdf8" stroke="#fef08a" stroke-width="1.2"/>
    </svg>`,
    'prop-archway.png', 128, 96
  );

  // Original Hexagonal Solara Aether Compass Plaza Mosaic (192x192, zero Poké-Ball look!)
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" width="192" height="192">
      <!-- Outer carved sandstone hexagon -->
      <polygon points="96,8 172,52 172,140 96,184 20,140 20,52" fill="#a89882" stroke="#6e604f" stroke-width="4" stroke-linejoin="round"/>
      <!-- Inner warm limestone hexagon -->
      <polygon points="96,20 162,58 162,134 96,172 30,134 30,58" fill="#c7b8a1" stroke="#857460" stroke-width="3" stroke-linejoin="round"/>
      <!-- Subtle carved radial paving lines to the 6 corners -->
      <g stroke="#8c7b66" stroke-width="2.5" opacity="0.75">
        <line x1="96" y1="20" x2="96" y2="172"/>
        <line x1="30" y1="58" x2="162" y2="134"/>
        <line x1="162" y1="58" x2="30" y2="134"/>
      </g>
      <!-- Rotated recessed gold-trimmed compass star -->
      <polygon points="96,34 110,74 150,65 122,96 150,127 110,118 96,158 82,118 42,127 70,96 42,65 82,74" fill="#b8a68c" stroke="#7a6a58" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Center inlaid Solara Aether Diamond -->
      <polygon points="96,68 122,96 96,124 70,96" fill="#d9cbb6" stroke="#6e604f" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="96,79 111,96 96,113 81,96" fill="#38bdf8" opacity="0.65" stroke="#0284c7" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="96,86 103,96 96,106 89,96" fill="#fef08a" opacity="0.85"/>
    </svg>`,
    'prop-plaza.png', 192, 192
  );

  // Cast-iron Streetlamp & Wooden Bench (like PokeNexus Image 2!)
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 64" width="32" height="64">
      <ellipse cx="16" cy="59" rx="9" ry="4" fill="#0f291e" opacity="0.38"/>
      <rect x="13.5" y="18" width="5" height="41" rx="2" fill="#334155" stroke="#0f172a" stroke-width="1.5"/>
      <rect x="10" y="53" width="12" height="6" rx="2" fill="#475569" stroke="#0f172a" stroke-width="1.5"/>
      <path d="M16 18 Q16 8 24 8" fill="none" stroke="#334155" stroke-width="3.5"/>
      <circle cx="24" cy="13" r="6" fill="#fef08a" opacity="0.35"/>
      <rect x="20" y="9" width="8" height="8" rx="3" fill="#fef08a" stroke="#1e293b" stroke-width="1.4"/>
    </svg>`,
    'prop-lamp.png', 32, 64
  );

  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32" width="64" height="32">
      <ellipse cx="32" cy="27" rx="27" ry="5" fill="#0f291e" opacity="0.35"/>
      <rect x="8" y="6" width="48" height="10" rx="2" fill="#b47842" stroke="#4a2b13" stroke-width="1.8"/>
      <rect x="6" y="15" width="52" height="8" rx="2" fill="#cf9057" stroke="#4a2b13" stroke-width="1.8"/>
      <rect x="10" y="21" width="5" height="8" fill="#334155"/><rect x="49" y="21" width="5" height="8" fill="#334155"/>
    </svg>`,
    'prop-bench.png', 64, 32
  );
}

// =============================================================================
// 2. Smooth HD-2D Extruded Ground Tileset (8 cols x 4 rows, 32x32 + 1px extrude)
// =============================================================================
async function buildHdTileset() {
  const cols = 8, rows = 4, tw = 32, th = 32;
  const tileSvg = (col, row, content) =>
    `<g transform="translate(${col * tw},${row * th})"><clipPath id="cp_${col}_${row}"><rect width="${tw}" height="${th}"/></clipPath><g clip-path="url(#cp_${col}_${row})">${content}</g></g>`;

  const grassBase = `
    <rect width="32" height="32" fill="#7bd688"/>
    <circle cx="7" cy="9" r="6" fill="#89e093" opacity="0.45"/>
    <circle cx="24" cy="22" r="7" fill="#6ac779" opacity="0.4"/>
    <path d="M5 24 L6 20 L8 24 M21 10 L22 7 L24 10" stroke="#53ad63" stroke-width="1.2" fill="none" opacity="0.65"/>
  `;

  const cells = [
    // 0: Smooth Mint-Emerald Grass (PokeNexus signature!)
    tileSvg(0, 0, grassBase),
    // 1: Wildflower Bed Grass
    tileSvg(1, 0, `${grassBase}
      <circle cx="8" cy="10" r="3" fill="#e9d5ff"/><circle cx="8" cy="10" r="1.2" fill="#facc15"/>
      <circle cx="22" cy="8" r="3" fill="#ffffff"/><circle cx="22" cy="8" r="1.2" fill="#fb7185"/>
      <circle cx="14" cy="23" r="3.2" fill="#fef08a"/><circle cx="14" cy="23" r="1.2" fill="#f97316"/>
      <circle cx="25" cy="22" r="2.6" fill="#fbcfe8"/><circle cx="25" cy="22" r="1" fill="#facc15"/>
    `),
    // 2: Warm Creamy Sandy Trail (PokeNexus Image 1 & 3!)
    tileSvg(2, 0, `
      <rect width="32" height="32" fill="#edd7a1"/>
      <circle cx="9" cy="11" r="6" fill="#f5e3b5" opacity="0.5"/>
      <circle cx="24" cy="23" r="5" fill="#dec283" opacity="0.45"/>
      <circle cx="7" cy="25" r="1.3" fill="#c7a565" opacity="0.7"/>
      <circle cx="25" cy="8" r="1.1" fill="#c7a565" opacity="0.6"/>
    `),
    // 3: Warm Sandstone Plaza Stonework (PokeNexus Image 2 & 3!)
    tileSvg(3, 0, `
      <rect width="32" height="32" fill="#bfb099"/>
      <rect x="1" y="1" width="14" height="14" rx="1.5" fill="#cfc1aa" stroke="#9e8e78" stroke-width="1"/>
      <rect x="17" y="1" width="14" height="14" rx="1.5" fill="#c7b8a0" stroke="#9e8e78" stroke-width="1"/>
      <rect x="1" y="17" width="14" height="14" rx="1.5" fill="#c7b8a0" stroke="#9e8e78" stroke-width="1"/>
      <rect x="17" y="17" width="14" height="14" rx="1.5" fill="#cfc1aa" stroke="#9e8e78" stroke-width="1"/>
      <line x1="2" y1="2" x2="14" y2="2" stroke="#e5d9c5" stroke-width="1" opacity="0.6"/>
      <line x1="18" y1="18" x2="30" y2="18" stroke="#e5d9c5" stroke-width="1" opacity="0.6"/>
    `),
    // 4: Tall Grass A (Layered wild blades with soft shadow base)
    tileSvg(4, 0, `${grassBase}
      <ellipse cx="16" cy="26" rx="13" ry="5" fill="#236b3d" opacity="0.4"/>
      <path d="M3 26 Q5 12 9 8 Q10 18 11 26 M9 27 Q13 10 17 6 Q18 18 19 27 M17 27 Q21 11 25 7 Q26 18 28 27" fill="#2b8c4e" stroke="#164f2d" stroke-width="1.2"/>
      <path d="M6 27 Q9 16 13 12 Q14 20 15 27 M15 28 Q19 15 23 11 Q24 20 26 28" fill="#46bd63" stroke="#1d6639" stroke-width="1"/>
    `),
    // 5: Tall Grass B (Gentle breeze sway)
    tileSvg(5, 0, `${grassBase}
      <ellipse cx="16" cy="26" rx="13" ry="5" fill="#236b3d" opacity="0.4"/>
      <path d="M4 26 Q8 12 12 8 Q12 18 12 26 M10 27 Q16 10 20 6 Q20 18 20 27 M18 27 Q24 11 28 7 Q28 18 29 27" fill="#2b8c4e" stroke="#164f2d" stroke-width="1.2"/>
      <path d="M7 27 Q12 16 16 12 Q16 20 16 27 M16 28 Q22 15 26 11 Q26 20 27 28" fill="#46bd63" stroke="#1d6639" stroke-width="1"/>
    `),
    // 6: Smooth Wave Water A (PokeNexus Image 2 wavy ocean sheen!)
    tileSvg(6, 0, `
      <rect width="32" height="32" fill="#2c7ec9"/>
      <path d="M-4 8 Q8 2 16 8 T36 8" fill="none" stroke="#5ea9eb" stroke-width="4" opacity="0.55"/>
      <path d="M-4 22 Q8 16 16 22 T36 22" fill="none" stroke="#5ea9eb" stroke-width="4" opacity="0.55"/>
      <path d="M4 13 Q10 10 16 13" fill="none" stroke="#bae6fd" stroke-width="1.6" opacity="0.7"/>
      <path d="M18 27 Q24 24 30 27" fill="none" stroke="#bae6fd" stroke-width="1.6" opacity="0.7"/>
    `),
    // 7: Smooth Wave Water B (Shifted ripple phase)
    tileSvg(7, 0, `
      <rect width="32" height="32" fill="#2c7ec9"/>
      <path d="M-4 12 Q8 6 16 12 T36 12" fill="none" stroke="#5ea9eb" stroke-width="4" opacity="0.55"/>
      <path d="M-4 26 Q8 20 16 26 T36 26" fill="none" stroke="#5ea9eb" stroke-width="4" opacity="0.55"/>
      <path d="M14 9 Q20 6 26 9" fill="none" stroke="#bae6fd" stroke-width="1.6" opacity="0.7"/>
      <path d="M2 23 Q8 20 14 23" fill="none" stroke="#bae6fd" stroke-width="1.6" opacity="0.7"/>
    `),
    // 8-9: Forest / Pine grass base (actual 2x2.5 trees render as HD layered props on top!)
    tileSvg(0, 1, `<rect width="32" height="32" fill="#5eb86e"/>`),
    tileSvg(1, 1, `<rect width="32" height="32" fill="#3a7d56"/>`),
    // 10: Wooden Bridge with Railings
    tileSvg(2, 1, `
      <rect width="32" height="32" fill="#2c7ec9"/>
      <rect x="0" y="2" width="32" height="28" fill="#b87e48"/>
      <g stroke="#6b421f" stroke-width="1.2">
        <line x1="6" y1="3" x2="6" y2="29"/><line x1="13" y1="3" x2="13" y2="29"/><line x1="20" y1="3" x2="20" y2="29"/><line x1="27" y1="3" x2="27" y2="29"/>
      </g>
      <rect x="0" y="1" width="32" height="4" fill="#8c5527" stroke="#4a2b12" stroke-width="1"/>
      <rect x="0" y="27" width="32" height="4" fill="#8c5527" stroke="#4a2b12" stroke-width="1"/>
    `),
    // 11: Trim Wooden Fence
    tileSvg(3, 1, `${grassBase}
      <ellipse cx="16" cy="27" rx="14" ry="3" fill="#236b3d" opacity="0.35"/>
      <rect x="0" y="12" width="32" height="4" fill="#c99057" stroke="#5c3618" stroke-width="1"/>
      <rect x="0" y="20" width="32" height="4" fill="#b87d46" stroke="#5c3618" stroke-width="1"/>
      <rect x="4" y="7" width="6" height="20" rx="1.5" fill="#d49e66" stroke="#5c3618" stroke-width="1.2"/>
      <rect x="22" y="7" width="6" height="20" rx="1.5" fill="#d49e66" stroke="#5c3618" stroke-width="1.2"/>
    `),
    // 12: Crisp Signpost
    tileSvg(4, 1, `${grassBase}
      <ellipse cx="16" cy="28" rx="7" ry="3" fill="#1e5732" opacity="0.4"/>
      <rect x="13.5" y="16" width="5" height="12" fill="#7c4a26" stroke="#3b200d" stroke-width="1.2"/>
      <rect x="4" y="5" width="24" height="14" rx="2.5" fill="#d9a66c" stroke="#4a2b13" stroke-width="1.5"/>
      <line x1="8" y1="10" x2="24" y2="10" stroke="#6b421f" stroke-width="1.6"/>
      <line x1="8" y1="14" x2="20" y2="14" stroke="#6b421f" stroke-width="1.6"/>
    `),
    // 13-16: Building footprint grass base (rendered by unified multi-tile HD building sprites!)
    tileSvg(5, 1, grassBase),
    tileSvg(6, 1, grassBase),
    tileSvg(7, 1, grassBase),
    tileSvg(0, 2, `<rect width="32" height="32" fill="#bfb099"/>`),
    // 17: Interior Polished Hardwood Floor
    tileSvg(1, 2, `
      <rect width="32" height="32" fill="#d4a772"/>
      <g stroke="#a87b48" stroke-width="1">
        <line x1="0" y1="8" x2="32" y2="8"/><line x1="0" y1="16" x2="32" y2="16"/><line x1="0" y1="24" x2="32" y2="24"/>
        <line x1="16" y1="0" x2="16" y2="8"/><line x1="7" y1="8" x2="7" y2="16"/><line x1="23" y1="16" x2="23" y2="24"/>
      </g>
    `),
    // 18: Interior Modern Clean Lab Floor
    tileSvg(2, 2, `
      <rect width="32" height="32" fill="#e2edf5"/>
      <rect width="16" height="16" fill="#edf4fa"/><rect x="16" y="16" width="16" height="16" fill="#edf4fa"/>
      <rect width="32" height="32" fill="none" stroke="#c3d5e3" stroke-width="1"/>
    `),
    // 19: Interior Sleek Wall
    tileSvg(3, 2, `
      <rect width="32" height="32" fill="#2c3e52"/>
      <rect x="0" y="22" width="32" height="10" fill="#475d75"/>
      <rect x="0" y="21" width="32" height="2" fill="#94a3b8"/>
    `),
    // 20: Glowing Restoration Fountain
    tileSvg(4, 2, `
      <rect width="32" height="32" fill="#e2edf5"/>
      <circle cx="16" cy="17" r="13" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/>
      <circle cx="16" cy="16" r="10" fill="#0ea5e9"/>
      <circle cx="16" cy="14" r="5.5" fill="#67e8f9"/>
      <circle cx="15" cy="12" r="2.2" fill="#ffffff"/>
    `),
    // 21: Starter Table with Bind Core
    tileSvg(5, 2, `
      <rect width="32" height="32" fill="#e2edf5"/>
      <rect x="2" y="6" width="28" height="22" rx="3" fill="#a8703b" stroke="#4a2b13" stroke-width="1.5"/>
      <circle cx="16" cy="15" r="6.5" fill="#0ea5e9" stroke="#0f172a" stroke-width="1.6"/>
      <line x1="10" y1="15" x2="22" y2="15" stroke="#0f172a" stroke-width="1.6"/>
      <circle cx="16" cy="15" r="2.4" fill="#ffffff" stroke="#0f172a" stroke-width="1"/>
    `),
    // 22: Glowing Ancient Waystone
    tileSvg(6, 2, `${grassBase}
      <ellipse cx="16" cy="28" rx="10" ry="3.5" fill="#144028" opacity="0.45"/>
      <polygon points="10,27 12,4 20,4 22,27" fill="#64748b" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="14.2" y="8" width="3.6" height="13" rx="1.8" fill="#67e8f9"/>
    `),
    // 23: Ground Prism Pickup Capsule
    tileSvg(7, 2, `${grassBase}
      <ellipse cx="16" cy="24" rx="7" ry="3" fill="#1e5732" opacity="0.4"/>
      <circle cx="16" cy="17" r="6.5" fill="#f59e0b" stroke="#1e293b" stroke-width="1.6"/>
      <line x1="10" y1="17" x2="22" y2="17" stroke="#1e293b" stroke-width="1.6"/>
      <circle cx="16" cy="17" r="2.3" fill="#ffffff" stroke="#1e293b" stroke-width="1"/>
    `),
    // 24: Interior Exit Mat
    tileSvg(0, 3, `
      <rect width="32" height="32" fill="#e2edf5"/>
      <rect x="3" y="9" width="26" height="18" rx="3" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5"/>
      <rect x="7" y="13" width="18" height="10" rx="1.5" fill="#fca5a5" opacity="0.7"/>
    `),
    // 25: Aether Vault Terminal PC
    tileSvg(1, 3, `
      <rect width="32" height="32" fill="#e2edf5"/>
      <rect x="5" y="2" width="22" height="27" rx="3" fill="#334155" stroke="#0f172a" stroke-width="1.5"/>
      <rect x="8" y="5" width="16" height="11" rx="1.5" fill="#38bdf8"/>
      <rect x="9" y="19" width="14" height="5" rx="1" fill="#64748b"/>
      <circle cx="21" cy="21.5" r="1.5" fill="#4ade80"/>
    `),
    // 26: Bookshelf
    tileSvg(2, 3, `
      <rect width="32" height="32" fill="#7c4a26" stroke="#3b200d" stroke-width="1.5"/>
      <rect x="3" y="4" width="26" height="10" fill="#2e180a"/>
      <rect x="4" y="5" width="4" height="9" fill="#ef4444"/><rect x="9" y="5" width="4" height="9" fill="#38bdf8"/>
      <rect x="14" y="5" width="4" height="9" fill="#4ade80"/><rect x="19" y="5" width="5" height="9" fill="#facc15"/>
      <rect x="3" y="17" width="26" height="10" fill="#2e180a"/>
      <rect x="5" y="18" width="5" height="9" fill="#c084fc"/><rect x="12" y="18" width="6" height="9" fill="#fb923c"/>
    `),
    // 27: Shaded Mossy Boulder
    tileSvg(3, 3, `${grassBase}
      <ellipse cx="16" cy="26" rx="12" ry="4.5" fill="#1e5732" opacity="0.4"/>
      <ellipse cx="16" cy="19" rx="12" ry="9" fill="#64748b" stroke="#1e293b" stroke-width="1.6"/>
      <ellipse cx="13" cy="15" rx="7" ry="4.5" fill="#94a3b8"/>
    `),
    // 28: Cottage grass base
    tileSvg(4, 3, grassBase),
    // 29: Ancient Sunlit Clearing Mossy Glade Floor
    tileSvg(5, 3, `
      <rect width="32" height="32" fill="#52a873"/>
      <circle cx="9" cy="11" r="7" fill="#5fb880" opacity="0.45"/>
      <circle cx="23" cy="22" r="6" fill="#3e8c5c" opacity="0.4"/>
      <circle cx="10" cy="23" r="1.4" fill="#c084fc" opacity="0.8"/>
      <circle cx="24" cy="9" r="1.4" fill="#67e8f9" opacity="0.8"/>
    `),
  ];

  const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * tw} ${rows * th}" width="${cols * tw}" height="${rows * th}">${cells.join('')}</svg>`;
  const { data } = await sharp(Buffer.from(fullSvg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  // Extrude 1px around every 32x32 tile (margin=1, spacing=2) for zero seams!
  const w = cols * tw, h = rows * th;
  const pad = 1, cellW = tw + 2, cellH = th + 2;
  const outW = cols * cellW, outH = rows * cellH;
  const out = Buffer.alloc(outW * outH * 4, 0);

  const copyPx = (sx, sy, dx, dy) => {
    const si = (sy * w + sx) * 4;
    const di = (dy * outW + dx) * 4;
    out[di] = data[si]; out[di + 1] = data[si + 1]; out[di + 2] = data[si + 2]; out[di + 3] = data[si + 3];
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sx0 = c * tw, sy0 = r * th;
      const dx0 = c * cellW + pad, dy0 = r * cellH + pad;
      for (let y = 0; y < th; y++) {
        for (let x = 0; x < tw; x++) copyPx(sx0 + x, sy0 + y, dx0 + x, dy0 + y);
        copyPx(sx0, sy0 + y, dx0 - 1, dy0 + y);
        copyPx(sx0 + tw - 1, sy0 + y, dx0 + tw, dy0 + y);
      }
      for (let x = -1; x <= tw; x++) {
        const cx = Math.max(0, Math.min(tw - 1, x));
        copyPx(sx0 + cx, sy0, dx0 + x, dy0 - 1);
        copyPx(sx0 + cx, sy0 + th - 1, dx0 + x, dy0 + th);
      }
    }
  }

  await sharp(out, { raw: { width: outW, height: outH, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, 'tileset.png'));
  console.log(`Built HD extruded tileset -> tileset.png (${outW}x${outH})`);
}

// =============================================================================
// 3. Detailed 32x48 RMXP / PokeNexus-Style Chibi Character Sheet (12x6)
// =============================================================================
async function buildHdCharacters() {
  const tw = 32, th = 48;
  const palettes = [
    // 0: Player Wayfarer (emerald-teal expedition cap, slate-navy adventurer jacket, cream tunic, amber leather pack)
    { hat: '#0f766e', hatHi: '#2dd4bf', hair: '#27272a', jacket: '#1e3a5f', shirt: '#fef3c7', pants: '#334155', pack: '#d97706', skin: '#fcd5b5' },
    // 1: Prof. Aldric (silver hair, lab coat, emerald tie)
    { hat: '#94a3b8', hatHi: '#e2e8f0', hair: '#cbd5e1', jacket: '#f8fafc', shirt: '#16a34a', pants: '#334155', pack: '#475569', skin: '#f5c7a3' },
    // 2: Healer Mira (rose hair, teal healer dress)
    { hat: '#0d9488', hatHi: '#5eead4', hair: '#f472b6', jacket: '#14b8a6', shirt: '#f0fdfa', pants: '#0f766e', pack: '#0d9488', skin: '#fde2cc' },
    // 3: Rival Kael (spiky violet hair, sleek indigo coat)
    { hat: '#4f46e5', hatHi: '#818cf8', hair: '#312e81', jacket: '#312e81', shirt: '#e0e7ff', pants: '#0f172a', pack: '#4338ca', skin: '#f5c7a3' },
    // 4: Ranger Scout (forest cap, ranger tunic)
    { hat: '#15803d', hatHi: '#4ade80', hair: '#713f12', jacket: '#16a34a', shirt: '#fef08a', pants: '#365314', pack: '#78350f', skin: '#f5c7a3' },
    // 5: Merchant Bram (amber vest, warm cap)
    { hat: '#b45309', hatHi: '#f59e0b', hair: '#451a03', jacket: '#d97706', shirt: '#fef3c7', pants: '#44403c', pack: '#78350f', skin: '#f0be96' },
  ];

  const dirs = ['down', 'up', 'left', 'right'];
  const sprites = [];

  for (let r = 0; r < palettes.length; r++) {
    const p = palettes[r];
    for (let d = 0; d < 4; d++) {
      const dir = dirs[d];
      for (let step = 0; step < 3; step++) {
        const col = d * 3 + step;
        const bob = step === 0 ? 0 : -1.5;
        const legL = step === 1 ? -2.5 : step === 2 ? 2 : 0;
        const legR = step === 1 ? 2 : step === 2 ? -2.5 : 0;
        const armL = step === 1 ? 2 : step === 2 ? -2 : 0;
        const armR = -armL;

        let face = '';
        if (dir === 'down') {
          face = `
            <path d="M9 14 Q16 11 23 14 L23 17 Q16 15 9 17 Z" fill="${p.hair}"/>
            <ellipse cx="12.5" cy="19.5" rx="1.6" ry="2.2" fill="#18181b"/><circle cx="12" cy="18.6" r="0.7" fill="#fff"/>
            <ellipse cx="19.5" cy="19.5" rx="1.6" ry="2.2" fill="#18181b"/><circle cx="19" cy="18.6" r="0.7" fill="#fff"/>
            <ellipse cx="10.2" cy="21.5" rx="1.2" ry="0.7" fill="#fda4af" opacity="0.6"/>
            <ellipse cx="21.8" cy="21.5" rx="1.2" ry="0.7" fill="#fda4af" opacity="0.6"/>
          `;
        } else if (dir === 'up') {
          face = `<ellipse cx="16" cy="18.5" rx="7.5" ry="6.5" fill="${p.hair}"/>`;
        } else if (dir === 'left') {
          face = `
            <path d="M12 13 Q21 12 23 19 L17 22 Z" fill="${p.hair}"/>
            <ellipse cx="11.5" cy="19.5" rx="1.5" ry="2.2" fill="#18181b"/><circle cx="11" cy="18.6" r="0.7" fill="#fff"/>
            <path d="M6 12 L13 13 L12 15 L6 14 Z" fill="${p.hat}" stroke="#18181b" stroke-width="0.9"/>
          `;
        } else {
          face = `
            <path d="M20 13 Q11 12 9 19 L15 22 Z" fill="${p.hair}"/>
            <ellipse cx="20.5" cy="19.5" rx="1.5" ry="2.2" fill="#18181b"/><circle cx="21" cy="18.6" r="0.7" fill="#fff"/>
            <path d="M26 12 L19 13 L20 15 L26 14 Z" fill="${p.hat}" stroke="#18181b" stroke-width="0.9"/>
          `;
        }

        const backPack = dir === 'up'
          ? `<rect x="10.5" y="${25 + bob}" width="11" height="10" rx="3" fill="${p.pack}" stroke="#18181b" stroke-width="1.2"/><rect x="12" y="${27 + bob}" width="8" height="2.5" rx="1" fill="#fde047"/>`
          : '';

        sprites.push(`<g transform="translate(${col * tw},${r * th})">
          <!-- Soft oval shadow -->
          <ellipse cx="16" cy="43.5" rx="8.5" ry="3.2" fill="#0f172a" opacity="0.38"/>
          <!-- Legs & Boots -->
          <rect x="11" y="${35 + legL * 0.4}" width="4.2" height="8" rx="2" fill="${p.pants}" stroke="#18181b" stroke-width="1.1"/>
          <rect x="16.8" y="${35 + legR * 0.4}" width="4.2" height="8" rx="2" fill="${p.pants}" stroke="#18181b" stroke-width="1.1"/>
          <ellipse cx="13.1" cy="${43 + legL * 0.4}" rx="2.6" ry="1.6" fill="#1e293b"/>
          <ellipse cx="18.9" cy="${43 + legR * 0.4}" rx="2.6" ry="1.6" fill="#1e293b"/>
          <!-- Arms -->
          <rect x="7.2" y="${25 + bob + armL * 0.5}" width="3.5" height="9" rx="1.7" fill="${p.jacket}" stroke="#18181b" stroke-width="1.1"/>
          <rect x="21.3" y="${25 + bob + armR * 0.5}" width="3.5" height="9" rx="1.7" fill="${p.jacket}" stroke="#18181b" stroke-width="1.1"/>
          <!-- Torso Jacket -->
          <rect x="9.5" y="${24 + bob}" width="13" height="12.5" rx="3.5" fill="${p.jacket}" stroke="#18181b" stroke-width="1.3"/>
          <rect x="13" y="${24.5 + bob}" width="6" height="11" rx="1.5" fill="${p.shirt}"/>
          ${backPack}
          <!-- Chibi Head -->
          <ellipse cx="16" cy="${17.5 + bob}" rx="8.2" ry="7.8" fill="${p.skin}" stroke="#18181b" stroke-width="1.3"/>
          <!-- Styled Cap / Hair Crown -->
          <path d="M7.5 ${15.5 + bob} Q16 ${6 + bob} 24.5 ${15.5 + bob} Z" fill="${p.hat}" stroke="#18181b" stroke-width="1.3"/>
          <path d="M11 ${11 + bob} Q16 ${8.5 + bob} 21 ${11 + bob}" fill="none" stroke="${p.hatHi}" stroke-width="2" stroke-linecap="round"/>
          <g transform="translate(0,${bob})">${face}</g>
        </g>`);
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${12 * tw} ${palettes.length * th}" width="${12 * tw}" height="${palettes.length * th}">${sprites.join('')}</svg>`;
  await svgPng(svg, 'characters.png', 12 * tw, palettes.length * th);
}

async function main() {
  await buildBuildingsAndProps();
  await buildHdTileset();
  await buildHdCharacters();
  console.log('All PokeNexus-style HD-2D overworld assets built!');
}

main().catch((e) => { console.error(e); process.exit(1); });
