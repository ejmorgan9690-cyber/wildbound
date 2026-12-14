import React from 'react';
import type { ItemDef } from '../shared/types';

/**
 * Rich, custom-illustrated RPG item icon rendered in a subtle framed inventory slot.
 * Replaces plain colored dots with recognizable fantasy RPG artwork for every item category.
 */
export const ItemIcon: React.FC<{ item: ItemDef; size?: 'sm' | 'md' }> = ({ item, size = 'md' }) => {
  const dim = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const c = item.iconColor || '#38bdf8';
  const id = item.id;

  const renderSvg = () => {
    // 1. Tonics, Salves, Elixirs, Revival Dew (corked glass potion flasks)
    if (item.category === 'medicine') {
      if (id.includes('salve') || id.includes('antidote')) {
        // Apothecary jar
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <rect x="11" y="6" width="14" height="4.5" rx="1.5" fill="#b45309" stroke="#451a03" strokeWidth="1.2" />
            <rect x="8.5" y="10.5" width="19" height="19" rx="5" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
            <rect x="10.5" y="16" width="15" height="11.5" rx="3.2" fill={c} opacity="0.92" />
            <path d="M12.5 13.5v11" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="21" cy="21" r="1.7" fill="#ffffff" fillOpacity="0.5" />
          </svg>
        );
      }
      if (id.includes('revival') || id.includes('dew')) {
        // Starlight golden teardrop phial
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <path d="M18 5 C18 5 28 16 28 22.5 A10 10 0 0 1 8 22.5 C8 16 18 5 18 5 Z" fill={c} stroke="#fef9c3" strokeWidth="1.4" />
            <path d="M18 11 L19.6 16 L24.5 17.5 L19.6 19 L18 24 L16.4 19 L11.5 17.5 L16.4 16 Z" fill="#ffffff" opacity="0.88" />
          </svg>
        );
      }
      // Classic corked glass tonic flask
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <rect x="14.5" y="4.5" width="7" height="4" rx="1" fill="#d97706" stroke="#78350f" strokeWidth="1.1" />
          <rect x="13.5" y="8.5" width="9" height="3.5" rx="1" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
          <path d="M14 12 L9 21.5 A8.5 8.5 0 0 0 16.5 31.5 L19.5 31.5 A8.5 8.5 0 0 0 27 21.5 L22 12 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
          <path d="M11 21 L25 21 A6.8 6.8 0 0 1 19.2 29.8 L16.8 29.8 A6.8 6.8 0 0 1 11 21 Z" fill={c} />
          <ellipse cx="18" cy="21" rx="6.6" ry="1.8" fill="#ffffff" fillOpacity="0.35" />
          <path d="M13 18 L11.5 23.5" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    }

    // 2. Capture Prisms / Aether Cores (faceted glowing crystal orb in brass/gold ring)
    if (item.category === 'core') {
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <circle cx="18" cy="18" r="11.5" fill="#0f172a" stroke={c} strokeWidth="2" />
          <polygon points="18,8 25.5,14.5 23,25 13,25 10.5,14.5" fill={c} fillOpacity="0.88" stroke="#ffffff" strokeWidth="1" />
          <polygon points="18,8 23,16 18,21 13,16" fill="#ffffff" fillOpacity="0.4" />
          <circle cx="18" cy="18" r="3" fill="#ffffff" fillOpacity="0.92" />
          <ellipse cx="18" cy="18" rx="13" ry="4.5" fill="none" stroke="#fde68a" strokeWidth="1.2" transform="rotate(-24 18 18)" />
        </svg>
      );
    }

    // 3. Elemental Evolution Shards (tall glowing crystal spire)
    if (item.category === 'shard') {
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <polygon points="18,4 26,15 22,31 14,31 10,15" fill={c} stroke="#ffffff" strokeWidth="1.2" />
          <polygon points="18,4 22,15 18,31 14,15" fill="#ffffff" fillOpacity="0.32" />
          <polygon points="18,7 20.5,14 18,18 15.5,14" fill="#ffffff" fillOpacity="0.65" />
          <circle cx="10" cy="10" r="1.4" fill="#fef08a" />
          <circle cx="27" cy="22" r="1.2" fill="#fef08a" />
        </svg>
      );
    }

    // 4. Orchard Fruits (distinct illustrated fruits!)
    if (item.category === 'fruit') {
      if (id.includes('starfruit')) {
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <polygon
              points="18,5 21.8,13.2 30.8,14.2 24,20.2 25.8,29.2 18,24.6 10.2,29.2 12,20.2 5.2,14.2 14.2,13.2"
              fill={c}
              stroke="#fef08a"
              strokeWidth="1.4"
            />
            <circle cx="16" cy="15" r="2.2" fill="#ffffff" fillOpacity="0.55" />
          </svg>
        );
      }
      if (id.includes('pear')) {
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <path d="M18 6 C18 6 19.5 9 18.5 11" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
            <ellipse cx="22.5" cy="9" rx="3.5" ry="1.8" fill="#4ade80" transform="rotate(-22 22.5 9)" />
            <path d="M18 10 C21.5 10 22.5 15 24.5 19.5 C26.5 24.5 23.8 30.5 18 30.5 C12.2 30.5 9.5 24.5 11.5 19.5 C13.5 15 14.5 10 18 10 Z" fill={c} stroke="#fef3c7" strokeWidth="1.2" />
            <path d="M14.5 20 C14 23 15 26 16.5 27" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );
      }
      // Sunapple, Blossom Peach, Twilight Sunfig
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <path d="M18 7 C18.5 9 18.5 11 18 12.5" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="22.8" cy="9.5" rx="4" ry="2" fill="#22c55e" transform="rotate(-24 22.8 9.5)" />
          <path
            d="M18 12 C12.5 10.5 8 15 8.5 21.5 C9 27.5 13.5 31 18 29.8 C22.5 31 27 27.5 27.5 21.5 C28 15 23.5 10.5 18 12 Z"
            fill={c}
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="1.1"
          />
          <ellipse cx="14" cy="17.5" rx="2.4" ry="3.8" fill="#ffffff" fillOpacity="0.42" transform="rotate(-18 14 17.5)" />
        </svg>
      );
    }

    // 5. Wild Battle Mushrooms (detailed spotted woodland cap + stem)
    if (item.category === 'mushroom') {
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <path d="M14.5 20 L13.5 29.5 C13.5 31 22.5 31 22.5 29.5 L21.5 20 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="1.2" />
          <path d="M6.5 20.5 C6.5 11.5 12 7.5 18 7.5 C24 7.5 29.5 11.5 29.5 20.5 C29.5 22.2 6.5 22.2 6.5 20.5 Z" fill={c} stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.2" />
          <circle cx="13.5" cy="14" r="2.2" fill="#ffffff" fillOpacity="0.82" />
          <circle cx="22" cy="13" r="1.8" fill="#ffffff" fillOpacity="0.82" />
          <circle cx="18.5" cy="17.5" r="1.5" fill="#ffffff" fillOpacity="0.72" />
        </svg>
      );
    }

    // 6. Tools (Fishing Rod, Iron Pickaxe, Shovel)
    if (item.category === 'tool') {
      if (id.includes('pickaxe')) {
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <line x1="9" y1="29" x2="23" y2="14" stroke="#b45309" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M12 10 C18 7 25 10 29 18 L25.5 20 C22.5 14.5 18 12.5 13 13.5 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
          </svg>
        );
      }
      if (id.includes('shovel')) {
        return (
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <line x1="25" y1="9" x2="14" y2="21" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
            <path d="M23 6 L29 12" stroke="#92400e" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M14 19 L18 23 L11 30 C9 30 7 28 7 26 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
          </svg>
        );
      }
      // Fishing Rod
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <path d="M7 29 Q15 16 27 7" fill="none" stroke="#d97706" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M27 7 Q28 16 26 24" fill="none" stroke="#bae6fd" strokeWidth="1.2" />
          <circle cx="26" cy="25.5" r="2.6" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
          <circle cx="12" cy="24" r="2.2" fill="#94a3b8" stroke="#334155" strokeWidth="1" />
        </svg>
      );
    }

    // 7. Fishing Bait (tackle jar / glowing lure)
    if (item.category === 'bait') {
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <ellipse cx="18" cy="19" rx="9" ry="6" fill={c} stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1.2" />
          <polygon points="26,19 31,14.5 31,23.5" fill={c} stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1" />
          <circle cx="13.5" cy="17.8" r="1.6" fill="#0f172a" />
          <circle cx="13" cy="17.3" r="0.6" fill="#ffffff" />
        </svg>
      );
    }

    // 8. Mined Ores & Minerals (faceted metallic rock chunk)
    if (item.category === 'ore') {
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <polygon points="8,24 11,12 20,8 28,15 26,26 15,29" fill="#475569" stroke="#94a3b8" strokeWidth="1.2" />
          <polygon points="13,15 19,12 23,18 17,22" fill={c} />
          <polygon points="19,21 25,19 24,25 18,26" fill={c} opacity="0.8" />
          <circle cx="16" cy="14" r="1.4" fill="#ffffff" fillOpacity="0.8" />
        </svg>
      );
    }

    // Default glowing artifact gem
    return (
      <svg viewBox="0 0 36 36" className="w-full h-full">
        <polygon points="18,6 28,18 18,30 8,18" fill={c} stroke="#ffffff" strokeWidth="1.3" />
        <polygon points="18,9 24,18 18,22 12,18" fill="#ffffff" fillOpacity="0.4" />
      </svg>
    );
  };

  return (
    <div
      className={`${dim} rounded-xl bg-slate-950/90 border border-slate-700/80 p-1 flex items-center justify-center shrink-0 shadow-inner`}
      style={{ boxShadow: `inset 0 0 12px ${c}26` }}
    >
      {renderSvg()}
    </div>
  );
};
