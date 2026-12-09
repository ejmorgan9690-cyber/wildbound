import type { ElementType } from './types';

export interface ElementMeta {
  id: ElementType;
  color: string;
  bg: string;
  border: string;
  text: string;
}

export const ELEMENT_META: Record<ElementType, ElementMeta> = {
  Fire:     { id: 'Fire',     color: '#f97316', bg: '#7c2d12', border: '#fb923c', text: '#ffedd5' },
  Water:    { id: 'Water',    color: '#0ea5e9', bg: '#0c4a6e', border: '#38bdf8', text: '#e0f2fe' },
  Grass:    { id: 'Grass',    color: '#22c55e', bg: '#14532d', border: '#4ade80', text: '#dcfce7' },
  Electric: { id: 'Electric', color: '#eab308', bg: '#713f12', border: '#facc15', text: '#fef9c3' },
  Wind:     { id: 'Wind',     color: '#38bdf8', bg: '#1e3a5f', border: '#7dd3fc', text: '#e0f2fe' },
  Earth:    { id: 'Earth',    color: '#b45309', bg: '#451a03', border: '#d97706', text: '#fef3c7' },
  Ice:      { id: 'Ice',      color: '#67e8f9', bg: '#164e63', border: '#a5f3fc', text: '#ecfeff' },
  Poison:   { id: 'Poison',   color: '#a855f7', bg: '#3b0764', border: '#c084fc', text: '#f3e8ff' },
  Metal:    { id: 'Metal',    color: '#94a3b8', bg: '#334155', border: '#cbd5e1', text: '#f1f5f9' },
  Shadow:   { id: 'Shadow',   color: '#6366f1', bg: '#1e1b4b', border: '#818cf8', text: '#e0e7ff' },
  Aether:   { id: 'Aether',   color: '#ec4899', bg: '#500724', border: '#f472b6', text: '#fce7f3' },
  Fighting: { id: 'Fighting', color: '#ef4444', bg: '#7f1d1d', border: '#f87171', text: '#fee2e2' },
  Normal:   { id: 'Normal',   color: '#a8a29e', bg: '#44403c', border: '#d6d3d1', text: '#f5f5f4' },
};

const SUPER_EFFECTIVE: Partial<Record<ElementType, ElementType[]>> = {
  Fire:     ['Grass', 'Ice', 'Metal'],
  Water:    ['Fire', 'Earth', 'Metal'],
  Grass:    ['Water', 'Earth', 'Fighting'],
  Electric: ['Water', 'Wind', 'Metal'],
  Wind:     ['Grass', 'Fighting', 'Poison'],
  Earth:    ['Fire', 'Electric', 'Poison', 'Metal'],
  Ice:      ['Grass', 'Wind', 'Earth'],
  Poison:   ['Grass', 'Water', 'Aether'],
  Metal:    ['Ice', 'Earth', 'Aether'],
  Shadow:   ['Aether', 'Shadow'],
  Aether:   ['Fighting', 'Poison', 'Shadow'],
  Fighting: ['Metal', 'Ice', 'Shadow'],
};

const RESISTED: Partial<Record<ElementType, ElementType[]>> = {
  Fire:     ['Fire', 'Water', 'Earth'],
  Water:    ['Water', 'Grass'],
  Grass:    ['Fire', 'Grass', 'Wind', 'Poison', 'Metal'],
  Electric: ['Electric', 'Grass', 'Earth'],
  Wind:     ['Electric', 'Metal', 'Earth'],
  Earth:    ['Grass', 'Wind'],
  Ice:      ['Fire', 'Water', 'Ice', 'Metal'],
  Poison:   ['Poison', 'Earth', 'Metal'],
  Metal:    ['Fire', 'Water', 'Electric', 'Metal'],
  Shadow:   ['Fighting'],
  Aether:   ['Metal', 'Aether'],
  Fighting: ['Wind', 'Aether', 'Poison'],
  Normal:   ['Metal'],
};

export function getTypeEffectiveness(
  attackElement: ElementType,
  defenderElements: ElementType[],
): number {
  let mult = 1;
  const strong = SUPER_EFFECTIVE[attackElement] ?? [];
  const weak = RESISTED[attackElement] ?? [];
  for (const def of defenderElements) {
    if (strong.includes(def)) mult *= 2;
    else if (weak.includes(def)) mult *= 0.5;
  }
  return mult;
}
