import React, { useEffect, useState } from 'react';
import { Compass, Eye, EyeOff, ScrollText, X } from 'lucide-react';
import { CLUE_SCROLLS, type ClueMapSceneId } from '../shared/clues';

interface ClueParchmentModalProps {
  clueId: string | null;
  onClose: () => void;
}

const ParchmentMapSvg: React.FC<{ scene: ClueMapSceneId }> = ({ scene }) => {
  return (
    <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-amber-900/70 shadow-[0_10px_28px_rgba(0,0,0,0.65)] select-none">
      <img
        src="/sprites/treasure-parchment.jpg?v=hd1"
        alt="Crinkled antique clue parchment"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />
      <div className="absolute inset-[12%] flex items-center justify-center">
        <svg
          viewBox="0 0 360 220"
          className="w-full h-full mix-blend-multiply"
        >
      <defs>
        <pattern id="parchmentGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#8a6a3f" strokeOpacity="0.11" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="360" height="220" fill="url(#parchmentGrid)" />

      {/* Aged ink border */}
      <rect x="8" y="8" width="344" height="204" fill="none" stroke="#6b4c28" strokeWidth="1.5" strokeDasharray="6 3" opacity="0.65" />

      {/* Compass Rose (Top-Right) */}
      <g transform="translate(322, 36)" opacity="0.82">
        <circle cx="0" cy="0" r="15" fill="none" stroke="#5b3d1e" strokeWidth="1" />
        <polygon points="0,-13 3,-3 0,-5 -3,-3" fill="#8b261d" />
        <polygon points="0,13 3,3 0,5 -3,3" fill="#5b3d1e" />
        <polygon points="-13,0 -3,-3 -5,0 -3,3" fill="#5b3d1e" />
        <polygon points="13,0 3,-3 5,0 3,3" fill="#5b3d1e" />
        <text x="0" y="-17" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#5b3d1e" fontFamily="serif">
          N
        </text>
      </g>

      {scene === 'village_pond' && (
        <g>
          {/* Cobblestone road west & north */}
          <path d="M 24 148 L 175 148" stroke="#9e825a" strokeWidth="16" strokeLinecap="round" opacity="0.55" />
          <path d="M 105 26 L 105 148" stroke="#9e825a" strokeWidth="14" opacity="0.45" />
          {/* Red-roofed cottage west of pond */}
          <g transform="translate(76, 86)">
            <rect x="0" y="16" width="54" height="32" fill="#d9be90" stroke="#5b3d1e" strokeWidth="1.8" />
            <polygon points="-5,18 27,-4 59,18" fill="#a84332" stroke="#5b3d1e" strokeWidth="1.8" />
            <rect x="21" y="29" width="12" height="19" fill="#6b4226" stroke="#452813" strokeWidth="1.2" />
            <text x="27" y="61" textAnchor="middle" fontSize="9" fill="#5b3d1e" fontStyle="italic" fontFamily="serif">
              Cottage
            </text>
          </g>
          {/* Wooden fences north of pond */}
          <line x1="168" y1="68" x2="292" y2="68" stroke="#6b4c28" strokeWidth="2.5" strokeDasharray="8 5" />
          {/* Southeast Village Pond */}
          <rect x="168" y="88" width="130" height="72" rx="14" fill="#6ca0b8" fillOpacity="0.62" stroke="#3c667a" strokeWidth="2" />
          {/* Water ripples */}
          <path d="M 182 110 Q 192 106 202 110 M 252 122 Q 262 118 272 122 M 248 144 Q 258 140 268 144" stroke="#f0f9ff" strokeWidth="1.3" fill="none" opacity="0.8" />
          {/* Wooden Bridge crossing pond */}
          <rect x="212" y="84" width="32" height="80" fill="#a97848" stroke="#5b3d1e" strokeWidth="1.8" />
          {[96, 108, 120, 132, 144, 156].map((py) => (
            <line key={py} x1="212" y1={py} x2="244" y2={py} stroke="#5b3d1e" strokeWidth="1.1" />
          ))}
          {/* Trees along southern & eastern edge */}
          {[
            [316, 98],
            [322, 146],
            [314, 186],
            [260, 196],
            [184, 196],
          ].map(([tx, ty], i) => (
            <g key={i} transform={`translate(${tx}, ${ty})`}>
              <circle cx="0" cy="0" r="11" fill="#6d8c52" fillOpacity="0.72" stroke="#3f572c" strokeWidth="1.4" />
            </g>
          ))}
          {/* Hand-drawn crimson X at southeast shore */}
          <g transform="translate(290, 174)">
            <circle cx="0" cy="0" r="13" fill="none" stroke="#b91c1c" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.75" />
            <path d="M -8 -8 L 8 8 M 8 -8 L -8 8" stroke="#b91c1c" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        </g>
      )}

      {scene === 'orchard_pond' && (
        <g>
          {/* Orchard dirt paths */}
          <path d="M 122 30 L 122 192 M 122 114 L 315 114" stroke="#a68a5e" strokeWidth="14" opacity="0.5" />
          {/* Cobble petal court in center */}
          <rect x="172" y="84" width="66" height="60" rx="6" fill="#bda57b" fillOpacity="0.65" stroke="#6b4c28" strokeWidth="1.5" />
          <text x="205" y="118" textAnchor="middle" fontSize="9.5" fill="#4f3518" fontStyle="italic" fontFamily="serif">
            Petal Court
          </text>
          {/* North Red Cottage */}
          <g transform="translate(184, 22)">
            <rect x="0" y="12" width="44" height="24" fill="#d9be90" stroke="#5b3d1e" strokeWidth="1.6" />
            <polygon points="-4,14 22,-2 48,14" fill="#a84332" stroke="#5b3d1e" strokeWidth="1.6" />
            <text x="22" y="48" textAnchor="middle" fontSize="8.5" fill="#5b3d1e" fontStyle="italic" fontFamily="serif">
              Orchard Cottage
            </text>
          </g>
          {/* Wooden fence between path & petal court */}
          <line x1="138" y1="112" x2="168" y2="112" stroke="#5b3d1e" strokeWidth="3" strokeDasharray="6 3" />
          {/* Western Garden Pond */}
          <rect x="44" y="84" width="44" height="66" rx="10" fill="#6ca0b8" fillOpacity="0.68" stroke="#3c667a" strokeWidth="2" />
          <path d="M 52 106 Q 66 101 78 106 M 54 128 Q 66 124 76 128" stroke="#f0f9ff" strokeWidth="1.3" fill="none" />
          {/* Blossom trees along west border */}
          {[
            [24, 56],
            [24, 118],
            [24, 178],
          ].map(([tx, ty], i) => (
            <circle key={i} cx={tx} cy={ty} r="12" fill="#d68fa1" fillOpacity="0.62" stroke="#854556" strokeWidth="1.3" />
          ))}
          {/* Crimson X tucked just south of the western pond */}
          <g transform="translate(68, 172)">
            <circle cx="0" cy="0" r="13" fill="none" stroke="#b91c1c" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.8" />
            <path d="M -8 -8 L 8 8 M 8 -8 L -8 8" stroke="#b91c1c" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        </g>
      )}

      {scene === 'cavern_lake' && (
        <g>
          {/* Dark slate tint for underground parchment */}
          <rect x="10" y="10" width="340" height="200" fill="#2c241b" fillOpacity="0.12" />
          {/* Cobblestone mine tunnels */}
          <path d="M 86 38 L 288 38 M 86 154 L 320 154 M 96 38 L 96 196 M 214 38 L 214 196" stroke="#8f7858" strokeWidth="16" opacity="0.55" />
          {/* Rocky cavern pillars */}
          <rect x="134" y="68" width="52" height="58" rx="8" fill="#6d6255" fillOpacity="0.72" stroke="#3e362c" strokeWidth="2" />
          <rect x="242" y="68" width="52" height="58" rx="8" fill="#6d6255" fillOpacity="0.72" stroke="#3e362c" strokeWidth="2" />
          <text x="160" y="101" textAnchor="middle" fontSize="8.5" fill="#f5ecd6" fontFamily="serif">
            Pillar
          </text>
          {/* Northwest underground crystal lake */}
          <rect x="28" y="64" width="54" height="72" rx="12" fill="#38bdf8" fillOpacity="0.52" stroke="#0c4a6e" strokeWidth="2" />
          <path d="M 38 92 Q 55 86 70 92 M 40 116 Q 55 111 68 116" stroke="#e0f2fe" strokeWidth="1.4" fill="none" />
          <text x="55" y="56" textAnchor="middle" fontSize="8.5" fill="#3e362c" fontStyle="italic" fontFamily="serif">
            Crystal Lake
          </text>
          {/* East Cavern Mouth arrow */}
          <text x="312" y="142" textAnchor="middle" fontSize="8.5" fill="#5b3d1e" fontWeight="bold" fontFamily="serif">
            Exit ▶
          </text>
          {/* Crimson X right on southern bank of northwest lake */}
          <g transform="translate(55, 152)">
            <circle cx="0" cy="0" r="13" fill="none" stroke="#b91c1c" strokeWidth="1.6" strokeDasharray="3 2" />
            <path d="M -8 -8 L 8 8 M 8 -8 L -8 8" stroke="#b91c1c" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        </g>
      )}

      {scene === 'elder_vault' && (
        <g>
          {/* Forest hollow trail loop */}
          <path d="M 24 126 L 120 126 M 90 62 L 210 62 L 210 176 L 90 176 Z" fill="none" stroke="#9e825a" strokeWidth="12" opacity="0.52" />
          {/* Central Moss Shrine & Waystone */}
          <rect x="116" y="88" width="70" height="68" rx="6" fill="#bda57b" fillOpacity="0.62" stroke="#5b3d1e" strokeWidth="1.6" />
          <polygon points="151,78 158,98 144,98" fill="#38bdf8" stroke="#1e3a5f" strokeWidth="1.5" />
          <text x="151" y="132" textAnchor="middle" fontSize="8.5" fill="#4f3518" fontStyle="italic" fontFamily="serif">
            Moss Shrine
          </text>
          {/* Northern tall grass strokes */}
          <path d="M 238 48 l 4 -10 l 4 10 M 254 48 l 4 -10 l 4 10 M 270 48 l 4 -10 l 4 10 M 286 48 l 4 -10 l 4 10" stroke="#3f6212" strokeWidth="1.6" fill="none" />
          {/* Eastern Spring Pond */}
          <rect x="246" y="96" width="66" height="72" rx="14" fill="#6ca0b8" fillOpacity="0.65" stroke="#3c667a" strokeWidth="2" />
          <path d="M 258 122 Q 278 117 298 122 M 262 146 Q 280 142 296 146" stroke="#f0f9ff" strokeWidth="1.4" fill="none" />
          <text x="279" y="182" textAnchor="middle" fontSize="8.5" fill="#3c667a" fontStyle="italic" fontFamily="serif">
            Spring Pond
          </text>
          {/* Crimson X tucked north of Eastern Spring Pond */}
          <g transform="translate(274, 76)">
            <circle cx="0" cy="0" r="13" fill="none" stroke="#b91c1c" strokeWidth="1.6" strokeDasharray="3 2" />
            <path d="M -8 -8 L 8 8 M 8 -8 L -8 8" stroke="#b91c1c" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        </g>
      )}

      {scene === 'elder_relay' && (
        <g>
          {/* West entrance trail into Elder Moss Hollow */}
          <path d="M 20 124 L 154 124" stroke="#9e825a" strokeWidth="14" opacity="0.52" />
          <text x="48" y="112" fontSize="8.5" fill="#5b3d1e" fontWeight="bold" fontFamily="serif">
            ◀ Clearing
          </text>
          {/* Central Moss Shrine & Waystone */}
          <rect x="154" y="84" width="84" height="78" rx="6" fill="#bda57b" fillOpacity="0.62" stroke="#5b3d1e" strokeWidth="1.6" />
          <polygon points="196,72 204,96 188,96" fill="#7c3aed" stroke="#3b0764" strokeWidth="1.5" />
          <text x="196" y="130" textAnchor="middle" fontSize="9" fill="#4f3518" fontStyle="italic" fontFamily="serif">
            Waystone Shrine
          </text>
          {/* Twin Boulders west of shrine */}
          <ellipse cx="132" cy="76" rx="12" ry="9" fill="#78716c" stroke="#44403c" strokeWidth="1.5" />
          <ellipse cx="132" cy="172" rx="12" ry="9" fill="#78716c" stroke="#44403c" strokeWidth="1.5" />
          {/* Crimson X tucked just south of the northern boulder, northwest of the shrine */}
          <g transform="translate(132, 102)">
            <circle cx="0" cy="0" r="13" fill="none" stroke="#b91c1c" strokeWidth="1.6" strokeDasharray="3 2" />
            <path d="M -8 -8 L 8 8 M 8 -8 L -8 8" stroke="#b91c1c" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        </g>
      )}

      {scene === 'coast_crate' && (
        <g>
          {/* Coastal ocean water west & south */}
          <rect x="10" y="10" width="42" height="200" fill="#5c9ab5" fillOpacity="0.6" />
          {/* Wooden west bridge from Bogveil Marsh */}
          <rect x="12" y="92" width="52" height="34" fill="#9c6f3e" stroke="#5b3d1e" strokeWidth="1.6" />
          {[24, 36, 48].map((px) => (
            <line key={px} x1={px} y1="92" x2={px} y2="126" stroke="#5b3d1e" strokeWidth="1.2" />
          ))}
          <text x="38" y="84" textAnchor="middle" fontSize="8.5" fill="#3b2610" fontWeight="bold" fontFamily="serif">
            ◀ Marsh
          </text>
          {/* Cobble Boardwalk Pier */}
          <rect x="64" y="92" width="230" height="34" fill="#bda57b" fillOpacity="0.68" stroke="#6b4c28" strokeWidth="1.4" />
          <rect x="180" y="24" width="44" height="180" fill="#bda57b" fillOpacity="0.58" stroke="#6b4c28" strokeWidth="1.3" />
          <text x="202" y="112" textAnchor="middle" fontSize="8.5" fill="#4f3518" fontStyle="italic" fontFamily="serif">
            Pier Square
          </text>
          {/* Tidepool tall reeds south of west pier */}
          <path d="M 74 176 l 4 -10 l 4 10 M 92 176 l 4 -10 l 4 10 M 110 176 l 4 -10 l 4 10 M 128 176 l 4 -10 l 4 10" stroke="#3f6212" strokeWidth="1.6" fill="none" />
          {/* Crimson X tucked just south of the west cobble pier above the reeds */}
          <g transform="translate(88, 142)">
            <circle cx="0" cy="0" r="13" fill="none" stroke="#b91c1c" strokeWidth="1.6" strokeDasharray="3 2" />
            <path d="M -8 -8 L 8 8 M 8 -8 L -8 8" stroke="#b91c1c" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        </g>
      )}
        </svg>
      </div>
    </div>
  );
};

export const ClueParchmentModal: React.FC<ClueParchmentModalProps> = ({ clueId, onClose }) => {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setShowHint(false);
  }, [clueId]);

  if (!clueId) return null;
  const clue = CLUE_SCROLLS[clueId];
  if (!clue) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border-2 border-[#7c5a2c]"
        style={{
          background: 'linear-gradient(160deg, #f5e6c3 0%, #ead2a0 52%, #d8b77e 100%)',
          color: '#3b2610',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top parchment header */}
        <div className="px-5 py-3.5 border-b border-[#8c6b3f]/45 flex items-center justify-between gap-3 bg-[#c8a367]/30">
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center text-amber-100 shadow-md border border-amber-200/40 shrink-0"
              style={{ backgroundColor: clue.waxColor }}
            >
              {clue.kind === 'map' ? <Compass className="w-4 h-4" /> : <ScrollText className="w-4 h-4" />}
            </span>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#704b20]">
                {clue.subtitle}
              </div>
              <h3 className="font-display font-extrabold text-base text-[#2d1a08] leading-tight">
                {clue.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#6b4c28]/15 hover:bg-[#6b4c28]/25 text-[#3b2610] flex items-center justify-center transition cursor-pointer"
            aria-label="Close parchment"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {clue.kind === 'map' && clue.mapScene && (
            <div className="space-y-2">
              <ParchmentMapSvg scene={clue.mapScene} />
              <p className="text-[11px] text-center italic text-[#5e3d1a]">
                Match the inked landmarks in Solara and inspect the spot marked with the crimson ✕.
              </p>
            </div>
          )}

          {clue.kind === 'riddle' && clue.riddleLines && (
            <div className="px-5 py-5 rounded-xl border border-[#8c6b3f]/50 bg-[#fbf1d9]/75 shadow-inner space-y-2 text-center">
              {clue.riddleLines.map((line, i) => (
                <p
                  key={i}
                  className="font-serif italic text-[15px] leading-relaxed text-[#2e1b09] font-medium"
                >
                  “{line}”
                </p>
              ))}
            </div>
          )}

          {/* Margin note */}
          <div className="px-3.5 py-2.5 rounded-lg bg-[#6b4c28]/10 border border-[#8c6b3f]/35 text-xs text-[#4a2f12] leading-relaxed">
            {clue.marginNote}
          </div>

          {/* Optional Spoiler-Free Hint Toggle */}
          <div className="pt-1 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-[#7c5a2c]/50 bg-[#f7ebd0]/80 hover:bg-[#fbf4e4] text-[#5b3d1e] flex items-center gap-1.5 transition cursor-pointer"
            >
              {showHint ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showHint ? 'Hide Hint' : 'Stuck? Peek at Hint'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg text-xs font-bold bg-[#5b3d1e] hover:bg-[#462d14] text-amber-100 shadow transition cursor-pointer"
            >
              Fold Parchment
            </button>
          </div>

          {showHint && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#3b2610] text-amber-100 text-xs leading-relaxed border border-amber-400/40">
              <span className="font-bold text-amber-300">Wayfarer Hint: </span>
              {clue.optionalHint}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
