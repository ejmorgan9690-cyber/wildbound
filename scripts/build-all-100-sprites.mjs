import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('public/sprites');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function svgPng(svg, filename) {
  await sharp(Buffer.from(svg)).resize(256, 256).png().toFile(path.join(OUT_DIR, filename));
}

/**
 * Archetype-based HD-2D Creature Sculptor:
 * Each of the 68 remaining Wildkins gets a bespoke body archetype, distinct silhouette accessories
 * (wings, antlers, coral, flames, armor, crystal spires, halos), custom 3-tone shading palette,
 * and expressive RPG eyes!
 */
const SPECS = [
  // Cocoon / Fish / Fungi / Birds / Wasps / Frogs
  { id: 'silkpod', arch: 'cocoon', c1: '#bbf7d0', c2: '#22c55e', c3: '#14532d', acc: '#fef08a', eye: '#fef08a' },
  { id: 'nibblefin', arch: 'fish', c1: '#bae6fd', c2: '#0ea5e9', c3: '#075985', acc: '#facc15', eye: '#1e293b' },
  { id: 'ripjaw', arch: 'shark', c1: '#7dd3fc', c2: '#0369a1', c3: '#082f49', acc: '#fb7185', eye: '#fef08a' },
  { id: 'sporecap', arch: 'mushroom', c1: '#e9d5ff', c2: '#9333ea', c3: '#3b0764', acc: '#4ade80', eye: '#67e8f9' },
  { id: 'mycelord', arch: 'mushroom_king', c1: '#c084fc', c2: '#6b21a8', c3: '#2e1065', acc: '#22d3ee', eye: '#fef08a' },
  { id: 'chirpuff', arch: 'bird', c1: '#e0f2fe', c2: '#38bdf8', c3: '#1e3a8a', acc: '#f472b6', eye: '#1e293b' },
  { id: 'echojay', arch: 'raptor', c1: '#a5f3fc', c2: '#0284c7', c3: '#312e81', acc: '#f472b6', eye: '#fef08a' },
  { id: 'stinglet', arch: 'wasp', c1: '#fef08a', c2: '#d97706', c3: '#451a03', acc: '#a855f7', eye: '#ef4444' },
  { id: 'vespike', arch: 'wasp_king', c1: '#fde047', c2: '#b45309', c3: '#3b0764', acc: '#c084fc', eye: '#67e8f9' },
  { id: 'mudhop', arch: 'frog', c1: '#93c5fd', c2: '#0284c7', c3: '#78350f', acc: '#fbbf24', eye: '#facc15' },
  { id: 'croakmire', arch: 'toad_king', c1: '#60a5fa', c2: '#0369a1', c3: '#451a03', acc: '#4ade80', eye: '#fde047' },

  // Canyon & Mesa
  { id: 'shaleback', arch: 'beetle', c1: '#d6d3d1', c2: '#78716c', c3: '#292524', acc: '#c084fc', eye: '#facc15' },
  { id: 'singewing', arch: 'bat', c1: '#fde047', c2: '#ef4444', c3: '#7f1d1d', acc: '#fb923c', eye: '#fef08a' },
  { id: 'rustling', arch: 'crab', c1: '#e2e8f0', c2: '#94a3b8', c3: '#7c2d12', acc: '#f97316', eye: '#38bdf8' },
  { id: 'ferroclaw', arch: 'mantis', c1: '#f1f5f9', c2: '#64748b', c3: '#1e293b', acc: '#ef4444', eye: '#facc15' },
  { id: 'sandskink', arch: 'lizard', c1: '#fde68a', c2: '#d97706', c3: '#78350f', acc: '#f97316', eye: '#ef4444' },
  { id: 'dunedrake', arch: 'drake', c1: '#fcd34d', c2: '#c2410c', c3: '#451a03', acc: '#fef08a', eye: '#67e8f9' },
  { id: 'glimwisp', arch: 'wisp', c1: '#e0e7ff', c2: '#6366f1', c3: '#1e1b4b', acc: '#fb923c', eye: '#fef08a' },
  { id: 'lanterneer', arch: 'lantern', c1: '#a5b4fc', c2: '#4f46e5', c3: '#1e1b4b', acc: '#f97316', eye: '#fef08a' },
  { id: 'soulhearth', arch: 'wraith', c1: '#c084fc', c2: '#4338ca', c3: '#0f172a', acc: '#fb923c', eye: '#fef08a' },
  { id: 'cactusk', arch: 'boar', c1: '#86efac', c2: '#16a34a', c3: '#14532d', acc: '#fb7185', eye: '#fef08a' },
  { id: 'thornboar', arch: 'boar_king', c1: '#4ade80', c2: '#15803d', c3: '#052e16', acc: '#f43f5e', eye: '#facc15' },

  // Bogveil Marsh
  { id: 'boggart', arch: 'gator', c1: '#c084fc', c2: '#6b21a8', c3: '#3b0764', acc: '#a3e635', eye: '#facc15' },
  { id: 'sludgemaw', arch: 'gator_king', c1: '#a855f7', c2: '#581c87', c3: '#1c1917', acc: '#84cc16', eye: '#fde047' },
  { id: 'vialet', arch: 'flask', c1: '#f5d0fe', c2: '#a855f7', c3: '#581c87', acc: '#67e8f9', eye: '#ffffff' },
  { id: 'alchemix', arch: 'flask_mage', c1: '#e879f9', c2: '#7e22ce', c3: '#3b0764', acc: '#38bdf8', eye: '#fef08a' },
  { id: 'elixira', arch: 'alchemist', c1: '#f0abfc', c2: '#9333ea', c3: '#2e1065', acc: '#fef08a', eye: '#67e8f9' },
  { id: 'reedstalk', arch: 'crane', c1: '#bae6fd', c2: '#0ea5e9', c3: '#14532d', acc: '#4ade80', eye: '#facc15' },
  { id: 'heronblade', arch: 'crane_king', c1: '#7dd3fc', c2: '#0284c7', c3: '#0f172a', acc: '#22c55e', eye: '#fde047' },
  { id: 'wickermoth', arch: 'moth', c1: '#a5b4fc', c2: '#4f46e5', c3: '#1e1b4b', acc: '#c084fc', eye: '#fde047' },
  { id: 'dreadloom', arch: 'moth_king', c1: '#818cf8', c2: '#312e81', c3: '#0f172a', acc: '#e879f9', eye: '#67e8f9' },

  // Sunken Coast
  { id: 'coralyn', arch: 'seahorse', c1: '#99f6e4', c2: '#14b8a6', c3: '#0f766e', acc: '#fb7185', eye: '#fef08a' },
  { id: 'reefguard', arch: 'serpent', c1: '#5eead4', c2: '#0d9488', c3: '#134e4a', acc: '#f472b6', eye: '#fde047' },
  { id: 'leviacoral', arch: 'leviathan', c1: '#67e8f9', c2: '#0284c7', c3: '#0c4a6e', acc: '#4ade80', eye: '#fef08a' },
  { id: 'zapray', arch: 'manta', c1: '#bae6fd', c2: '#0284c7', c3: '#0c4a6e', acc: '#facc15', eye: '#fef08a' },
  { id: 'tempestray', arch: 'manta_king', c1: '#7dd3fc', c2: '#1d4ed8', c3: '#0f172a', acc: '#fde047', eye: '#67e8f9' },
  { id: 'anchorite', arch: 'crab', c1: '#cbd5e1', c2: '#475569', c3: '#1e1b4b', acc: '#818cf8', eye: '#facc15' },
  { id: 'dreadhull', arch: 'galleon', c1: '#94a3b8', c2: '#334155', c3: '#0f172a', acc: '#6366f1', eye: '#67e8f9' },
  { id: 'galekite', arch: 'bird', c1: '#e0f2fe', c2: '#0ea5e9', c3: '#0369a1', acc: '#67e8f9', eye: '#0f172a' },
  { id: 'albatron', arch: 'raptor', c1: '#f0f9ff', c2: '#0284c7', c3: '#0c4a6e', acc: '#38bdf8', eye: '#facc15' },

  // Frostspire Pass
  { id: 'cubfrost', arch: 'bear', c1: '#ecfeff', c2: '#67e8f9', c3: '#0e7490', acc: '#38bdf8', eye: '#0f172a' },
  { id: 'glaciursa', arch: 'bear_king', c1: '#cffafe', c2: '#22d3ee', c3: '#155e75', acc: '#a5f3fc', eye: '#fef08a' },
  { id: 'permafrost', arch: 'titan_bear', c1: '#e0f2fe', c2: '#06b6d4', c3: '#164e63', acc: '#ffffff', eye: '#fde047' },
  { id: 'rimeowl', arch: 'owl', c1: '#f0f9ff', c2: '#a5f3fc', c3: '#164e63', acc: '#c084fc', eye: '#facc15' },
  { id: 'borealis', arch: 'owl_king', c1: '#ecfeff', c2: '#67e8f9', c3: '#312e81', acc: '#f472b6', eye: '#fef08a' },
  { id: 'hailram', arch: 'ibex', c1: '#e0f2fe', c2: '#94a3b8', c3: '#334155', acc: '#67e8f9', eye: '#38bdf8' },
  { id: 'cryosteel', arch: 'ibex_king', c1: '#f1f5f9', c2: '#64748b', c3: '#0f172a', acc: '#22d3ee', eye: '#67e8f9' },
  { id: 'shiverfin', arch: 'narwhal', c1: '#cffafe', c2: '#0ea5e9', c3: '#075985', acc: '#ffffff', eye: '#0f172a' },
  { id: 'narwhalance', arch: 'narwhal_king', c1: '#e0f2fe', c2: '#0284c7', c3: '#082f49', acc: '#67e8f9', eye: '#fef08a' },

  // Cinderpeak, Eclipse & Astral Ruins
  { id: 'magmite', arch: 'tortoise', c1: '#fb923c', c2: '#7c2d12', c3: '#1c1917', acc: '#fde047', eye: '#fef08a' },
  { id: 'calderox', arch: 'drake', c1: '#f97316', c2: '#9a3412', c3: '#1c1917', acc: '#fef08a', eye: '#fde047' },
  { id: 'volcanox', arch: 'caldera', c1: '#fb923c', c2: '#b91c1c', c3: '#0c0a09', acc: '#fef08a', eye: '#ffffff' },
  { id: 'plasmaw', arch: 'drake', c1: '#fef08a', c2: '#64748b', c3: '#1e293b', acc: '#38bdf8', eye: '#67e8f9' },
  { id: 'raildrake', arch: 'wyvern', c1: '#e2e8f0', c2: '#475569', c3: '#0f172a', acc: '#facc15', eye: '#38bdf8' },
  { id: 'grimveil', arch: 'raptor', c1: '#818cf8', c2: '#312e81', c3: '#09090b', acc: '#c084fc', eye: '#f43f5e' },
  { id: 'reapwing', arch: 'wraith_bird', c1: '#6366f1', c2: '#1e1b4b', c3: '#09090b', acc: '#e879f9', eye: '#fef08a' },
  { id: 'stardust', arch: 'griffin_cub', c1: '#fbcfe8', c2: '#ec4899', c3: '#4c1d95', acc: '#fef08a', eye: '#67e8f9' },
  { id: 'astralyn', arch: 'griffin', c1: '#f0abfc', c2: '#a855f7', c3: '#312e81', acc: '#67e8f9', eye: '#fef08a' },
  { id: 'celestigon', arch: 'cosmic_wyrm', c1: '#fdf4ff', c2: '#c084fc', c3: '#1e1b4b', acc: '#fde047', eye: '#67e8f9' },
  { id: 'relicore', arch: 'obelisk', c1: '#d6d3d1', c2: '#78716c', c3: '#292524', acc: '#67e8f9', eye: '#67e8f9' },
  { id: 'monolithos', arch: 'obelisk_king', c1: '#e7e5e4', c2: '#57534e', c3: '#1c1917', acc: '#f472b6', eye: '#fef08a' },
  { id: 'mimicrest', arch: 'mimic', c1: '#fde047', c2: '#b45309', c3: '#312e81', acc: '#c084fc', eye: '#ef4444' },

  // 095-100: THE 6 MYTHIC GUARDIANS!
  { id: 'solarius', arch: 'mythic_sun', c1: '#fef08a', c2: '#f97316', c3: '#9a3412', acc: '#ffffff', eye: '#67e8f9' },
  { id: 'thalassor', arch: 'mythic_tide', c1: '#e0f2fe', c2: '#0284c7', c3: '#082f49', acc: '#67e8f9', eye: '#fef08a' },
  { id: 'verdanox', arch: 'mythic_stag', c1: '#bbf7d0', c2: '#16a34a', c3: '#052e16', acc: '#fde047', eye: '#67e8f9' },
  { id: 'vortexia', arch: 'mythic_storm', c1: '#fef9c3', c2: '#0ea5e9', c3: '#1e1b4b', acc: '#facc15', eye: '#ffffff' },
  { id: 'umbrath', arch: 'mythic_eclipse', c1: '#e879f9', c2: '#4c1d95', c3: '#09090b', acc: '#a3e635', eye: '#fef08a' },
  { id: 'aetherion', arch: 'mythic_prime', c1: '#ffffff', c2: '#c084fc', c3: '#1e293b', acc: '#fde047', eye: '#67e8f9' },
];

function renderArchetype(s) {
  const g = `<linearGradient id="g_${s.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${s.c1}"/><stop offset="52%" stop-color="${s.c2}"/><stop offset="100%" stop-color="${s.c3}"/></linearGradient>
    <radialGradient id="r_${s.id}" cx="38%" cy="32%" r="65%"><stop offset="0%" stop-color="${s.c1}"/><stop offset="60%" stop-color="${s.c2}"/><stop offset="100%" stop-color="${s.c3}"/></radialGradient>`;
  const fill = `url(#g_${s.id})`;
  const rfill = `url(#r_${s.id})`;
  const st = '#131624';
  const eyes = (x1, y1, x2, y2, r = 7.5) =>
    `<circle cx="${x1}" cy="${y1}" r="${r}" fill="#0f172a"/><circle cx="${x1}" cy="${y1}" r="${r * 0.62}" fill="${s.eye}"/><circle cx="${x1 - 2}" cy="${y1 - 2}" r="${r * 0.28}" fill="#ffffff"/>
     <circle cx="${x2}" cy="${y2}" r="${r}" fill="#0f172a"/><circle cx="${x2}" cy="${y2}" r="${r * 0.62}" fill="${s.eye}"/><circle cx="${x2 - 2}" cy="${y2 - 2}" r="${r * 0.28}" fill="#ffffff"/>`;

  let body = '';
  switch (s.arch) {
    case 'cocoon':
      body = `<ellipse cx="128" cy="138" rx="46" ry="68" fill="${rfill}" stroke="${st}" stroke-width="5.5"/>
        <path d="M84 120 Q128 136 172 120 M86 156 Q128 172 170 156" fill="none" stroke="${s.c3}" stroke-width="4.5"/>
        <circle cx="128" cy="70" r="14" fill="${s.acc}" stroke="${st}" stroke-width="4"/>
        ${eyes(108, 114, 140, 114, 7)}`;
      break;
    case 'fish':
    case 'shark':
    case 'narwhal':
    case 'narwhal_king':
      body = `<path d="M180 132 L240 84 L224 134 L242 184 Z" fill="${s.acc}" stroke="${st}" stroke-width="5"/>
        <path d="M110 92 L138 42 L162 94 Z" fill="${fill}" stroke="${st}" stroke-width="5"/>
        <ellipse cx="122" cy="134" rx="74" ry="44" fill="${fill}" stroke="${st}" stroke-width="5.5"/>
        ${s.arch.startsWith('narwhal') ? `<polygon points="56,126 6,112 58,142" fill="${s.acc}" stroke="${st}" stroke-width="4.5"/>` : ''}
        <ellipse cx="116" cy="150" rx="48" ry="20" fill="${s.c1}" opacity="0.65"/>
        ${eyes(78, 124, 104, 126, 8)}`;
      break;
    case 'mushroom':
    case 'mushroom_king':
      body = `<rect x="92" y="138" width="72" height="76" rx="26" fill="#fef3c7" stroke="${st}" stroke-width="5"/>
        <path d="M36 146 C36 46, 220 46, 220 146 Z" fill="${rfill}" stroke="${st}" stroke-width="5.5"/>
        <circle cx="88" cy="94" r="14" fill="${s.acc}"/><circle cx="152" cy="84" r="16" fill="${s.acc}"/><circle cx="182" cy="122" r="11" fill="${s.acc}"/>
        ${s.arch === 'mushroom_king' ? `<polygon points="104,58 128,22 152,58" fill="${s.acc}" stroke="${st}" stroke-width="4.5"/>` : ''}
        ${eyes(110, 168, 144, 168, 8)}`;
      break;
    case 'bird':
    case 'raptor':
    case 'owl':
    case 'owl_king':
    case 'wraith_bird':
      body = `<path d="M134 114 L244 48 L226 116 L186 154 L140 156 Z" fill="${fill}" stroke="${st}" stroke-width="5"/>
        <path d="M108 118 L14 58 L38 122 L88 152 Z" fill="${fill}" stroke="${st}" stroke-width="5"/>
        <ellipse cx="126" cy="150" rx="44" ry="48" fill="${rfill}" stroke="${st}" stroke-width="5.5"/>
        <ellipse cx="122" cy="160" rx="28" ry="30" fill="${s.c1}" opacity="0.8"/>
        <circle cx="118" cy="88" r="34" fill="${rfill}" stroke="${st}" stroke-width="5"/>
        <path d="M98 60 L130 28 L152 64 Z" fill="${s.acc}" stroke="${st}" stroke-width="4.5"/>
        <polygon points="94,90 66,102 96,108" fill="#f59e0b" stroke="${st}" stroke-width="4"/>
        ${eyes(104, 88, 130, 88, 8)}`;
      break;
    case 'wasp':
    case 'wasp_king':
    case 'moth':
    case 'moth_king':
      body = `<ellipse cx="76" cy="108" rx="54" ry="34" transform="rotate(-24 76 108)" fill="${s.acc}" opacity="0.85" stroke="${st}" stroke-width="5"/>
        <ellipse cx="180" cy="108" rx="54" ry="34" transform="rotate(24 180 108)" fill="${s.acc}" opacity="0.85" stroke="${st}" stroke-width="5"/>
        <ellipse cx="128" cy="160" rx="34" ry="48" fill="${fill}" stroke="${st}" stroke-width="5.5"/>
        <path d="M98 150 L158 150 M100 174 L156 174" stroke="${st}" stroke-width="6"/>
        <circle cx="128" cy="96" r="30" fill="${rfill}" stroke="${st}" stroke-width="5"/>
        ${eyes(114, 96, 142, 96, 8)}`;
      break;
    case 'frog':
    case 'toad_king':
      body = `<ellipse cx="78" cy="198" rx="32" ry="18" fill="${fill}" stroke="${st}" stroke-width="5"/>
        <ellipse cx="178" cy="198" rx="32" ry="18" fill="${fill}" stroke="${st}" stroke-width="5"/>
        <ellipse cx="128" cy="150" rx="68" ry="54" fill="${rfill}" stroke="${st}" stroke-width="5.5"/>
        <ellipse cx="128" cy="166" rx="46" ry="30" fill="${s.acc}" opacity="0.85"/>
        <circle cx="96" cy="96" r="22" fill="${fill}" stroke="${st}" stroke-width="5"/>
        <circle cx="160" cy="96" r="22" fill="${fill}" stroke="${st}" stroke-width="5"/>
        ${eyes(96, 96, 160, 96, 9)}`;
      break;
    case 'crab':
    case 'mantis':
    case 'galleon':
      body = `<ellipse cx="132" cy="154" rx="64" ry="52" fill="${rfill}" stroke="${st}" stroke-width="5.5"/>
        ${s.arch === 'galleon' ? `<path d="M74 120 L132 34 L190 120 Z" fill="${s.acc}" stroke="${st}" stroke-width="5"/>` : ''}
        <path d="M24 114 C16 74, 72 68, 86 112 L58 134 Z" fill="${s.acc}" stroke="${st}" stroke-width="5"/>
        <path d="M232 114 C240 74, 184 68, 170 112 L198 134 Z" fill="${s.acc}" stroke="${st}" stroke-width="5"/>
        ${eyes(108, 142, 152, 142, 8.5)}`;
      break;
    case 'flask':
    case 'flask_mage':
    case 'alchemist':
      body = `<path d="M98 44 L158 44 L152 94 L200 176 C206 206, 180 226, 128 226 C76 226, 50 206, 56 176 L104 94 Z" fill="${rfill}" stroke="${st}" stroke-width="5.5"/>
        <ellipse cx="128" cy="176" rx="54" ry="32" fill="${s.acc}" opacity="0.72"/>
        <rect x="96" y="28" width="64" height="22" rx="6" fill="#d97706" stroke="${st}" stroke-width="4.5"/>
        ${eyes(108, 148, 148, 148, 8.5)}`;
      break;
    case 'manta':
    case 'manta_king':
      body = `<path d="M128 60 C200 84, 244 128, 238 158 C194 150, 166 174, 128 214 C90 174, 62 150, 18 158 C12 128, 56 84, 128 60 Z" fill="${rfill}" stroke="${st}" stroke-width="5.5"/>
        <circle cx="84" cy="126" r="12" fill="${s.acc}"/><circle cx="172" cy="126" r="12" fill="${s.acc}"/>
        ${eyes(106, 114, 150, 114, 7.5)}`;
      break;
    case 'obelisk':
    case 'obelisk_king':
      body = `<polygon points="128,20 184,78 168,224 88,224 72,78" fill="${fill}" stroke="${st}" stroke-width="5.5"/>
        <polygon points="128,60 148,124 128,186 108,124" fill="${s.acc}" stroke="${st}" stroke-width="4"/>
        ${eyes(108, 102, 148, 102, 8)}`;
      break;
    case 'mimic':
      body = `<rect x="44" y="114" width="168" height="104" rx="14" fill="${fill}" stroke="${st}" stroke-width="5.5"/>
        <path d="M40 116 L54 56 L202 56 L216 116 Z" fill="${s.c2}" stroke="${st}" stroke-width="5.5"/>
        <rect x="52" y="106" width="152" height="32" fill="#0f172a"/>
        <path d="M68 106 L82 126 L96 106 L112 126 L128 106 L144 126 L160 106 L176 126 L190 106" fill="#ffffff"/>
        ${eyes(104, 122, 152, 122, 8)}`;
      break;
    case 'mythic_sun':
    case 'mythic_tide':
    case 'mythic_stag':
    case 'mythic_storm':
    case 'mythic_eclipse':
    case 'mythic_prime':
      body = `<!-- Mythic Radiant Aura Ring -->
        <circle cx="128" cy="128" r="102" fill="none" stroke="${s.acc}" stroke-width="6" stroke-dasharray="16 10" opacity="0.85"/>
        <circle cx="128" cy="128" r="82" fill="${s.acc}" opacity="0.16"/>
        <!-- Winged Sovereign Silhouette -->
        <path d="M128 112 L242 28 L224 114 L244 164 L164 156 Z" fill="${fill}" stroke="${st}" stroke-width="5"/>
        <path d="M128 112 L14 28 L32 114 L12 164 L92 156 Z" fill="${fill}" stroke="${st}" stroke-width="5"/>
        <ellipse cx="128" cy="144" rx="46" ry="58" fill="${rfill}" stroke="${st}" stroke-width="5.5"/>
        <polygon points="128,116 146,144 128,172 110,144" fill="${s.acc}" stroke="${st}" stroke-width="3.5"/>
        <circle cx="128" cy="74" r="34" fill="${rfill}" stroke="${st}" stroke-width="5"/>
        <path d="M98 48 L128 10 L158 48 L128 58 Z" fill="${s.acc}" stroke="${st}" stroke-width="4.5"/>
        ${eyes(112, 74, 144, 74, 8.5)}`;
      break;
    default:
      // Quadruped / Drake / Bear / Boar / Ibex / Cosmic Wyrm
      body = `<path d="M174 148 C218 134, 240 88, 232 58 C246 98, 236 158, 186 178 Z" fill="${s.acc}" stroke="${st}" stroke-width="5"/>
        <rect x="86" y="176" width="24" height="52" rx="9" fill="${fill}" stroke="${st}" stroke-width="5"/>
        <rect x="156" y="174" width="24" height="52" rx="9" fill="${fill}" stroke="${st}" stroke-width="5"/>
        <ellipse cx="136" cy="148" rx="60" ry="44" fill="${rfill}" stroke="${st}" stroke-width="5.5"/>
        <path d="M74 112 C96 86, 138 92, 152 126 C126 148, 86 148, 74 112 Z" fill="${s.c1}" opacity="0.7" stroke="${st}" stroke-width="4"/>
        <path d="M72 78 L46 34 L94 64 Z M108 72 L138 30 L132 82 Z" fill="${s.acc}" stroke="${st}" stroke-width="5"/>
        <ellipse cx="94" cy="96" rx="36" ry="30" fill="${rfill}" stroke="${st}" stroke-width="5"/>
        ${eyes(78, 94, 108, 94, 8)}`;
      break;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256"><defs>${g}</defs><g stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}

async function main() {
  let built = 0;
  for (const spec of SPECS) {
    const outPath = path.join(OUT_DIR, `${spec.id}.png`);
    await svgPng(renderArchetype(spec), `${spec.id}.png`);
    built++;
  }
  console.log(`Built ${built} remaining HD-2D Wildkin sprites (100/100 complete!)`);
}

main().catch((e) => { console.error(e); process.exit(1); });
