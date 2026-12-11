import React from 'react';
import { ELEMENT_META } from '../shared/elements';
import type { ElementType, MoveDef } from '../shared/types';

export interface ActiveMoveVfx {
  id: number;
  vfx: MoveDef['vfx'];
  element: ElementType;
  from: 'player' | 'enemy';
  target: 'player' | 'enemy';
}

interface MoveVfxLayerProps {
  active: ActiveMoveVfx | null;
}

export const MoveVfxLayer: React.FC<MoveVfxLayerProps> = ({ active }) => {
  if (!active) return null;

  const meta = ELEMENT_META[active.element];
  const primary = meta.color;
  const light = meta.border;

  // Coordinates in a 1000 x 560 arena SVG viewBox (Side-by-Side JRPG Duel):
  // Player stands left-center (~270, 345), Enemy stands right-center (~730, 345)
  const sx = active.from === 'player' ? 280 : 720;
  const sy = 345;
  const tx = active.target === 'enemy' ? 730 : 270;
  const ty = 345;
  const dx = tx - sx;
  const dy = ty - sy;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  return (
    <div
      key={active.id}
      className="absolute inset-0 z-20 pointer-events-none overflow-hidden"
    >
      <svg
        viewBox="0 0 1000 560"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <defs>
          <radialGradient id="vfxCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="45%" stopColor={light} stopOpacity="0.95" />
            <stop offset="100%" stopColor={primary} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="vfxBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={primary} stopOpacity="0.2" />
            <stop offset="25%" stopColor={light} stopOpacity="0.95" />
            <stop offset="60%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="100%" stopColor={primary} stopOpacity="0.95" />
          </linearGradient>
          <filter id="vfxGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 0. IMPACT (Ramming Tackle, Pounce, Bash, Kick — kinetic speed lines + blunt shockwave burst!) */}
        {active.vfx === 'impact' && (
          <g filter="url(#vfxGlow)">
            {/* Motion charge speed-lines rushing into target */}
            {[-30, -10, 12, 32].map((oy, i) => (
              <line
                key={i}
                x1={sx + (dx > 0 ? 55 : -55)}
                y1={sy + oy}
                x2={tx - (dx > 0 ? 45 : -45)}
                y2={ty + oy * 0.7}
                stroke={i % 2 === 0 ? '#ffffff' : '#fde68a'}
                strokeWidth={i % 2 === 0 ? '6' : '4'}
                strokeLinecap="round"
                opacity="0.82"
                className="vfx-beam-shoot"
              />
            ))}
            {/* Heavy blunt collision starburst & concentric shockwave rings */}
            <g transform={`translate(${tx}, ${ty})`}>
              <circle r="24" fill="#ffffff" opacity="0.95" className="vfx-impact-burst" />
              <circle r="48" fill="none" stroke="#fef3c7" strokeWidth="9" className="vfx-impact-ring" />
              <circle r="70" fill="none" stroke="#f59e0b" strokeWidth="4.5" strokeDasharray="18 12" className="vfx-impact-ring" />
              {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => (
                <polygon
                  key={a}
                  points="0,-24 9,-66 -9,-66"
                  fill={a % 80 === 0 ? '#ffffff' : '#fde68a'}
                  transform={`rotate(${a})`}
                  className="vfx-impact-burst"
                />
              ))}
              {/* Dust/impact debris puffs */}
              {[-52, -26, 28, 54].map((ox, i) => (
                <circle
                  key={i}
                  cx={ox}
                  cy={24 - (i % 2) * 34}
                  r={10 + (i % 2) * 4}
                  fill="#fef3c7"
                  opacity="0.75"
                  className="vfx-impact-burst"
                />
              ))}
            </g>
          </g>
        )}

        {/* 0B. BITE (Bug Bite, Quick Nibble, Sear Bite, Glacier Fang, Cog Bite, Dusk Nip, Eclipse Fang — elemental glowing energy jaws clamping shut!) */}
        {active.vfx === 'bite' && (
          <g filter="url(#vfxGlow)" transform={`translate(${tx}, ${ty})`}>
            {/* Upper curved elemental jaw & fangs clamping down */}
            <g className="vfx-jaw-top">
              <path
                d="M -68,-14 Q 0,-56 68,-14 L 54,-4 Q 0,-36 -54,-4 Z"
                fill={primary}
                stroke={light}
                strokeWidth="3"
              />
              {/* Sharp luminous upper fangs/mandibles */}
              <polygon points="-50,-10 -36,24 -22,-16" fill="#ffffff" stroke={primary} strokeWidth="2.5" />
              <polygon points="-16,-20 -6,12 4,-20" fill="#ffffff" stroke={primary} strokeWidth="2.5" />
              <polygon points="22,-16 36,24 50,-10" fill="#ffffff" stroke={primary} strokeWidth="2.5" />
            </g>
            {/* Lower curved elemental jaw & fangs clamping up */}
            <g className="vfx-jaw-bottom">
              <path
                d="M -68,14 Q 0,56 68,14 L 54,4 Q 0,36 -54,4 Z"
                fill={primary}
                stroke={light}
                strokeWidth="3"
              />
              {/* Sharp luminous lower fangs/mandibles */}
              <polygon points="-46,10 -32,-22 -18,16" fill="#ffffff" stroke={primary} strokeWidth="2.5" />
              <polygon points="-8,20 0,-10 8,20" fill="#ffffff" stroke={primary} strokeWidth="2.5" />
              <polygon points="18,16 32,-22 46,10" fill="#ffffff" stroke={primary} strokeWidth="2.5" />
            </g>
            {/* Bite crunch flash at the exact moment jaws clamp */}
            <circle r="24" fill="url(#vfxCore)" className="vfx-impact-burst" style={{ animationDelay: '0.2s' }} />
            <circle r="44" fill="none" stroke={light} strokeWidth="5" className="vfx-impact-ring" style={{ animationDelay: '0.2s' }} />
          </g>
        )}

        {/* 0C. PECK (Quick Peck, Gale Peck, Riptide Lance — rapid darting piercing beak/lance jabs!) */}
        {active.vfx === 'peck' && (
          <g filter="url(#vfxGlow)" transform={`translate(${tx}, ${ty})`}>
            {[
              { ox: -16, oy: -28, delay: 0 },
              { ox: 12, oy: 0, delay: 0.11 },
              { ox: -10, oy: 26, delay: 0.22 },
            ].map((p, i) => (
              <g key={i} transform={`translate(${p.ox}, ${p.oy})`}>
                <g
                  className="vfx-peck-jab"
                  style={{
                    animationDelay: `${p.delay}s`,
                    ['--px-start' as string]: dx > 0 ? '-68px' : '68px',
                  }}
                >
                  <polygon
                    points={dx > 0 ? '-56,-9 22,0 -56,9 -42,0' : '56,-9 -22,0 56,9 42,0'}
                    fill="#ffffff"
                    stroke={primary}
                    strokeWidth="3.5"
                  />
                </g>
                <circle
                  r="24"
                  fill="none"
                  stroke={light}
                  strokeWidth="5"
                  className="vfx-impact-ring"
                  style={{ animationDelay: `${p.delay + 0.08}s` }}
                />
                <circle
                  r="12"
                  fill="#ffffff"
                  className="vfx-impact-burst"
                  style={{ animationDelay: `${p.delay + 0.08}s` }}
                />
              </g>
            ))}
          </g>
        )}

        {/* 0D. FROST (Frost Shard, Blizzard Spire — flying diamond ice crystals & shattering frost star!) */}
        {active.vfx === 'frost' && (
          <g filter="url(#vfxGlow)">
            {[-28, 0, 28].map((oy, i) => (
              <g
                key={i}
                style={{
                  animation: `vfxProjectile 0.42s ease-out ${i * 0.06}s forwards`,
                  ['--sx' as string]: `${sx}px`,
                  ['--sy' as string]: `${sy + oy}px`,
                  ['--tx' as string]: `${tx + (i - 1) * 18}px`,
                  ['--ty' as string]: `${ty + oy * 0.6}px`,
                }}
              >
                <polygon
                  points="-26,0 0,-11 26,0 0,11"
                  fill="#e0f2fe"
                  stroke="#38bdf8"
                  strokeWidth="3"
                  transform={`rotate(${angleDeg})`}
                />
              </g>
            ))}
            <g transform={`translate(${tx}, ${ty})`}>
              {[0, 60, 120].map((a) => (
                <line
                  key={a}
                  x1="-54"
                  y1="0"
                  x2="54"
                  y2="0"
                  stroke="#bae6fd"
                  strokeWidth="5"
                  strokeLinecap="round"
                  transform={`rotate(${a})`}
                  className="vfx-impact-burst"
                />
              ))}
              <polygon
                points="0,-52 38,-22 38,22 0,52 -38,22 -38,-22"
                fill="none"
                stroke="#e0f2fe"
                strokeWidth="4.5"
                className="vfx-impact-ring"
              />
            </g>
          </g>
        )}

        {/* 0E. SPORE (Spore Puff, Alchemic Acid, Venom Bloom, Mire Miasma, Lullaby Spore — billowing toxic/dreamy bubbles!) */}
        {active.vfx === 'spore' && (
          <g filter="url(#vfxGlow)">
            {[-24, 0, 24].map((oy, i) => (
              <g
                key={i}
                style={{
                  animation: `vfxProjectile 0.44s ease-out ${i * 0.06}s forwards`,
                  ['--sx' as string]: `${sx}px`,
                  ['--sy' as string]: `${sy + oy}px`,
                  ['--tx' as string]: `${tx + (i - 1) * 18}px`,
                  ['--ty' as string]: `${ty + oy * 0.5}px`,
                }}
              >
                <circle r={15 + (i % 2) * 5} fill={primary} stroke={light} strokeWidth="3" opacity="0.9" />
                <circle cx="-4" cy="-4" r="4" fill="#ffffff" opacity="0.7" />
              </g>
            ))}
            <g transform={`translate(${tx}, ${ty})`}>
              {[
                { cx: -42, cy: 14, r: 22, d: 0.06 },
                { cx: 38, cy: 18, r: 20, d: 0.1 },
                { cx: 0, cy: -12, r: 28, d: 0.12 },
                { cx: -20, cy: -34, r: 16, d: 0.16 },
                { cx: 24, cy: -28, r: 18, d: 0.18 },
              ].map((b, i) => (
                <g key={i} className="vfx-spore-float" style={{ animationDelay: `${b.d}s` }}>
                  <circle cx={b.cx} cy={b.cy} r={b.r} fill={primary} fillOpacity="0.65" stroke={light} strokeWidth="3" />
                  <circle cx={b.cx - b.r * 0.3} cy={b.cy - b.r * 0.3} r={b.r * 0.25} fill="#ffffff" opacity="0.75" />
                </g>
              ))}
            </g>
          </g>
        )}

        {/* 0F. DRAIN (Vital Sap — luminous emerald energy orbs siphoned from target back into attacker!) */}
        {active.vfx === 'drain' && (
          <g filter="url(#vfxGlow)">
            {[-26, -8, 10, 26].map((oy, i) => (
              <g
                key={i}
                style={{
                  animation: `vfxProjectile 0.46s ease-in-out ${i * 0.06}s forwards`,
                  ['--sx' as string]: `${tx}px`,
                  ['--sy' as string]: `${ty + oy}px`,
                  ['--tx' as string]: `${sx}px`,
                  ['--ty' as string]: `${sy + oy * 0.5}px`,
                }}
              >
                <circle r={13 + (i % 2) * 3} fill="#4ade80" stroke="#dcfce7" strokeWidth="3" />
                <circle r="5" fill="#ffffff" />
              </g>
            ))}
            <g transform={`translate(${sx}, ${sy})`}>
              <ellipse rx="58" ry="18" cy="24" fill="none" stroke="#86efac" strokeWidth="5" className="vfx-buff-rise" />
            </g>
          </g>
        )}

        {/* 1. BURST (Fireballs, Magma, Explosions) */}
        {active.vfx === 'burst' && (
          <g filter="url(#vfxGlow)">
            {[0, 0.08, 0.16].map((delay, i) => (
              <g
                key={i}
                style={{
                  animation: `vfxProjectile 0.42s cubic-bezier(0.2, 0.7, 0.3, 1) ${delay}s forwards`,
                  ['--sx' as string]: `${sx}px`,
                  ['--sy' as string]: `${sy + (i - 1) * 18}px`,
                  ['--tx' as string]: `${tx + (i - 1) * 16}px`,
                  ['--ty' as string]: `${ty + (i - 1) * 12}px`,
                }}
              >
                <circle r={26 - i * 4} fill="url(#vfxCore)" />
                <circle r={12 - i * 2} fill="#ffffff" />
              </g>
            ))}
            <g transform={`translate(${tx}, ${ty})`}>
              <circle r="18" fill="url(#vfxCore)" className="vfx-impact-burst" />
              <circle r="32" fill="none" stroke={light} strokeWidth="6" className="vfx-impact-ring" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <polygon
                  key={a}
                  points="0,-16 8,-52 -8,-52"
                  fill={primary}
                  transform={`rotate(${a})`}
                  className="vfx-impact-burst"
                />
              ))}
            </g>
          </g>
        )}

        {/* 2. WAVE (Water Jet, Hydro Surge, Reef Slap) */}
        {active.vfx === 'wave' && (
          <g filter="url(#vfxGlow)">
            <g
              transform={`translate(${sx}, ${sy}) rotate(${angleDeg})`}
              className="vfx-beam-shoot"
            >
              <path
                d={`M 0,0 Q 140,-42 280,0 T ${Math.hypot(dx, dy)},0`}
                fill="none"
                stroke={primary}
                strokeWidth="26"
                strokeLinecap="round"
                opacity="0.85"
              />
              <path
                d={`M 0,0 Q 140,-24 280,0 T ${Math.hypot(dx, dy)},0`}
                fill="none"
                stroke="#e0f2fe"
                strokeWidth="10"
                strokeLinecap="round"
              />
            </g>
            <g transform={`translate(${tx}, ${ty})`}>
              <ellipse rx="70" ry="26" fill="none" stroke="#bae6fd" strokeWidth="7" className="vfx-impact-ring" />
              {[-45, -18, 12, 42].map((ox, i) => (
                <circle
                  key={i}
                  cx={ox}
                  cy={-20 - (i % 2) * 24}
                  r={11 + (i % 2) * 4}
                  fill="#7dd3fc"
                  className="vfx-impact-burst"
                />
              ))}
            </g>
          </g>
        )}

        {/* 3. LEAF (Razor Leaves, Briar Swipe, Sylvan Nova) */}
        {active.vfx === 'leaf' && (
          <g filter="url(#vfxGlow)">
            {[-26, -8, 10, 28].map((offset, i) => (
              <g
                key={i}
                style={{
                  animation: `vfxProjectile 0.44s ease-out ${i * 0.06}s forwards`,
                  ['--sx' as string]: `${sx}px`,
                  ['--sy' as string]: `${sy + offset}px`,
                  ['--tx' as string]: `${tx + offset * 0.8}px`,
                  ['--ty' as string]: `${ty - offset * 0.6}px`,
                }}
              >
                <path
                  d="M -22,0 Q 0,-18 24,0 Q 0,18 -22,0 Z"
                  fill={primary}
                  stroke="#dcfce7"
                  strokeWidth="2.5"
                  transform={`rotate(${angleDeg + i * 28})`}
                />
              </g>
            ))}
            <g transform={`translate(${tx}, ${ty})`}>
              <circle r="48" fill="none" stroke={light} strokeWidth="5" strokeDasharray="16 10" className="vfx-impact-ring" />
            </g>
          </g>
        )}

        {/* 4. SPARK (Lightning Bolt Strike + Electric Arcs) */}
        {active.vfx === 'spark' && (
          <g filter="url(#vfxGlow)" className="vfx-lightning">
            <polyline
              points={`${tx - 10},10 ${tx + 24},85 ${tx - 16},145 ${tx + 18},${ty - 20} ${tx},${ty + 15}`}
              fill="none"
              stroke={primary}
              strokeWidth="16"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <polyline
              points={`${tx - 10},10 ${tx + 24},85 ${tx - 16},145 ${tx + 18},${ty - 20} ${tx},${ty + 15}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="6"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle cx={tx} cy={ty} r="54" fill="url(#vfxCore)" className="vfx-impact-burst" />
          </g>
        )}

        {/* 5. BEAM (Aurora Beam, Prism Pulse, Astral Meteor) */}
        {active.vfx === 'beam' && (
          <g filter="url(#vfxGlow)">
            <g transform={`translate(${sx}, ${sy}) rotate(${angleDeg})`} className="vfx-beam-shoot">
              <rect
                x="0"
                y="-18"
                width={Math.hypot(dx, dy)}
                height="36"
                rx="18"
                fill="url(#vfxBeamGrad)"
              />
              <rect
                x="0"
                y="-7"
                width={Math.hypot(dx, dy)}
                height="14"
                rx="7"
                fill="#ffffff"
                opacity="0.95"
              />
            </g>
            <g transform={`translate(${tx}, ${ty})`}>
              <circle r="52" fill="url(#vfxCore)" className="vfx-impact-burst" />
              <circle r="40" fill="none" stroke="#ffffff" strokeWidth="4" className="vfx-impact-ring" />
            </g>
          </g>
        )}

        {/* 6. SLASH (Physical Claws, Fangs, Blades, Fighting Strikes) */}
        {active.vfx === 'slash' && (
          <g filter="url(#vfxGlow)" transform={`translate(${tx}, ${ty})`}>
            <path
              d="M -70,-58 Q 0,-12 72,62"
              fill="none"
              stroke={primary}
              strokeWidth="14"
              strokeLinecap="round"
              className="vfx-slash-arc"
            />
            <path
              d="M -70,-58 Q 0,-12 72,62"
              fill="none"
              stroke="#ffffff"
              strokeWidth="5"
              strokeLinecap="round"
              className="vfx-slash-arc"
            />
            <path
              d="M 66,-56 Q 0,-8 -68,58"
              fill="none"
              stroke={light}
              strokeWidth="12"
              strokeLinecap="round"
              className="vfx-slash-arc-delay"
            />
            <path
              d="M 66,-56 Q 0,-8 -68,58"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4"
              strokeLinecap="round"
              className="vfx-slash-arc-delay"
            />
          </g>
        )}

        {/* 7. GUST (Wind Blades & Cyclone Vortex) */}
        {active.vfx === 'gust' && (
          <g filter="url(#vfxGlow)">
            {[-30, 0, 30].map((oy, i) => (
              <g
                key={i}
                style={{
                  animation: `vfxProjectile 0.44s ease-out ${i * 0.06}s forwards`,
                  ['--sx' as string]: `${sx}px`,
                  ['--sy' as string]: `${sy + oy}px`,
                  ['--tx' as string]: `${tx}px`,
                  ['--ty' as string]: `${ty + oy * 0.7}px`,
                }}
              >
                <path
                  d="M -30,-22 Q 24,0 -30,22 Q 6,0 -30,-22 Z"
                  fill="#e0f2fe"
                  stroke={primary}
                  strokeWidth="3"
                  transform={`rotate(${angleDeg})`}
                />
              </g>
            ))}
            <g transform={`translate(${tx}, ${ty})`}>
              <ellipse rx="62" ry="22" fill="none" stroke="#e0f2fe" strokeWidth="6" className="vfx-impact-ring" />
              <ellipse rx="42" ry="14" cy="-28" fill="none" stroke={primary} strokeWidth="5" className="vfx-impact-ring" />
            </g>
          </g>
        )}

        {/* 8. ROCK (Flying Boulders & Seismic Quake) */}
        {active.vfx === 'rock' && (
          <g filter="url(#vfxGlow)">
            {[-28, 0, 26].map((offset, i) => (
              <g
                key={i}
                style={{
                  animation: `vfxProjectile 0.45s cubic-bezier(0.3, 0.6, 0.4, 1) ${i * 0.06}s forwards`,
                  ['--sx' as string]: `${sx}px`,
                  ['--sy' as string]: `${sy - 20 + offset}px`,
                  ['--tx' as string]: `${tx + offset}px`,
                  ['--ty' as string]: `${ty + offset * 0.5}px`,
                }}
              >
                <polygon
                  points="-18,-8 -6,-20 14,-14 20,4 8,18 -14,14"
                  fill="#a16207"
                  stroke="#fef3c7"
                  strokeWidth="2.5"
                />
              </g>
            ))}
            <g transform={`translate(${tx}, ${ty + 20})`}>
              <ellipse rx="72" ry="20" fill="none" stroke="#f59e0b" strokeWidth="7" className="vfx-impact-ring" />
            </g>
          </g>
        )}

        {/* 9. SHADOW (Haunting Eclipse Wisp & Swirling Umbral Vortex — distinct from Leaf Flick!) */}
        {active.vfx === 'shadow' && (
          <g filter="url(#vfxGlow)">
            <g
              style={{
                animation: 'vfxProjectile 0.52s ease-in-out forwards',
                ['--sx' as string]: `${sx}px`,
                ['--sy' as string]: `${sy}px`,
                ['--tx' as string]: `${tx}px`,
                ['--ty' as string]: `${ty}px`,
              }}
            >
              <path
                d="M -28,0 Q -8,-22 24,0 Q -8,22 -28,0 Z"
                fill="#1e1b4b"
                stroke="#818cf8"
                strokeWidth="4"
              />
              <circle cx="4" cy="0" r="9" fill="#a855f7" opacity="0.9" />
              <circle cx="7" cy="0" r="4" fill="#e0e7ff" />
            </g>
            <g transform={`translate(${tx}, ${ty})`}>
              <circle r="68" fill="#1e1b4b" opacity="0.58" className="vfx-impact-burst" />
              <circle r="54" fill="none" stroke="#818cf8" strokeWidth="6" strokeDasharray="18 10" className="vfx-impact-ring" />
              <circle r="34" fill="none" stroke="#c084fc" strokeWidth="4" className="vfx-impact-ring" />
            </g>
          </g>
        )}

        {/* 10. BUFF (Support / Heal / Stat Boost Aura Pillar) */}
        {active.vfx === 'buff' && (
          <g filter="url(#vfxGlow)" transform={`translate(${tx}, ${ty})`}>
            <ellipse rx="64" ry="20" cy="36" fill="none" stroke={light} strokeWidth="6" className="vfx-buff-rise" />
            <ellipse rx="52" ry="16" cy="10" fill="none" stroke="#ffffff" strokeWidth="4" className="vfx-buff-rise" />
            {[-38, -14, 14, 38].map((ox, i) => (
              <circle
                key={i}
                cx={ox}
                cy={24 - i * 10}
                r="6"
                fill={light}
                className="vfx-buff-rise"
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
};
