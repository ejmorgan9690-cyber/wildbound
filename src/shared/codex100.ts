import { SPECIES_LIST } from './species';
import type { ElementType } from './types';

export interface CodexBlueprintEntry {
  dexNumber: number;
  id: string;
  name: string;
  elements: ElementType[];
  zone: string;
}

export const CODEX_100: CodexBlueprintEntry[] = SPECIES_LIST.map((sp) => ({
  dexNumber: sp.dexNumber,
  id: sp.id,
  name: sp.name,
  elements: sp.elements,
  zone: sp.habitat,
}));
