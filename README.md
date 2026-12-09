# Wildbound — Chronicles of Solara

An original 2D monster-taming RPG built with **React 19 + TypeScript + Phaser 3 + Tailwind CSS v4 + Capacitor (Android)**.

## Features
- **120 Original Anime Wildkins** across **8 Solara Biomes** (14 explorable maps) and **6 Mythic Guardians**
- **13 Elemental Types** (Fire, Water, Grass, Electric, Wind, Earth, Ice, Poison, Metal, Shadow, Aether, Fighting, Normal)
- **3-Stage Evolutions & Cinematic Evolution Sequence** with Before → After stat gains and cancel support
- **Interactive 4-Move Learning, Replacement & Move Relearner**
- **Animated Elemental Move VFX** across all battle move types
- **Hexagonal Aether Prisms** capture system & **Field Codex**
- **Cross-Platform Controls:** Keyboard (`WASD`/Arrows), Old School RuneScape-style **Click/Tap-to-Move & Click-to-Interact**, and Mobile Virtual Thumbpad D-Pad
- **Desktop Web, Phone Fullscreen PWA, and Native Android (`android/`)** from a single codebase

## Development
```bash
npm install
npm run dev
```

## Production Build & Android Sync
```bash
npm run typecheck
npm run build
npx cap sync android
```
