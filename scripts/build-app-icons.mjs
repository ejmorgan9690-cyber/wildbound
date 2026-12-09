import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ICONS_DIR = path.resolve('public/icons');
fs.mkdirSync(ICONS_DIR, { recursive: true });

// Build a crisp 512x512 Wildbound emblem icon (cosmic Solara medallion + Blazeling + Aether Prism glow)
const bgSvg = Buffer.from(`
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#1e3a5f"/>
      <stop offset="55%" stop-color="#0f1d30"/>
      <stop offset="100%" stop-color="#080e17"/>
    </radialGradient>
    <linearGradient id="ring" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="50%" stop-color="#f97316"/>
      <stop offset="100%" stop-color="#38bdf8"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="45%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" rx="108" fill="url(#bg)"/>
  <circle cx="256" cy="256" r="210" fill="url(#glow)"/>
  <polygon points="256,40 444,148 444,364 256,472 68,364 68,148" fill="none" stroke="url(#ring)" stroke-width="14" stroke-linejoin="round" opacity="0.9"/>
  <polygon points="256,64 422,160 422,352 256,448 90,352 90,160" fill="none" stroke="#7dd3fc" stroke-width="3" opacity="0.45"/>
</svg>
`);

const heroSprite = await sharp(path.resolve('public/sprites/blazeling.png'))
  .resize(340, 340, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();

const master512 = await sharp(bgSvg)
  .composite([{ input: heroSprite, left: 86, top: 86 }])
  .png()
  .toBuffer();

await sharp(master512).toFile(path.join(ICONS_DIR, 'icon-512.png'));
await sharp(master512).resize(192, 192).png().toFile(path.join(ICONS_DIR, 'icon-192.png'));
console.log('Generated PWA icons in public/icons/');

// Also update Android mipmap launcher icons if android/ has been scaffolded
const androidRes = path.resolve('android/app/src/main/res');
if (fs.existsSync(androidRes)) {
  const densities = [
    ['mipmap-mdpi', 48],
    ['mipmap-hdpi', 72],
    ['mipmap-xhdpi', 96],
    ['mipmap-xxhdpi', 144],
    ['mipmap-xxxhdpi', 192],
  ];
  for (const [folder, px] of densities) {
    const dir = path.join(androidRes, folder);
    if (!fs.existsSync(dir)) continue;
    const resized = await sharp(master512).resize(px, px).png().toBuffer();
    await sharp(resized).toFile(path.join(dir, 'ic_launcher.png'));
    await sharp(resized).toFile(path.join(dir, 'ic_launcher_round.png'));
    await sharp(resized).toFile(path.join(dir, 'ic_launcher_foreground.png'));
  }
  console.log('Updated Android mipmap launcher icons!');
}
