import sharp from 'sharp';

const bgPath =
  'C:/Users/ejmor/.gemini/antigravity/brain/d174c857-9f03-487f-92a8-913010e7abb5/rpg_title_landscape_1796848854464.jpg';

async function prep(file, size, flipX = false, brightness = 0.88, saturation = 0.94) {
  let p = sharp(file).ensureAlpha();
  if (flipX) p = p.flop();
  return p
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .modulate({ brightness, saturation })
    .png()
    .toBuffer();
}

function makeShadow(w, h, opacity = 0.56) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <defs>
        <radialGradient id="g">
          <stop offset="0%" stop-color="#071016" stop-opacity="${opacity}"/>
          <stop offset="100%" stop-color="#071016" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}" fill="url(#g)"/>
    </svg>`,
  );
}

async function main() {
  const meta = await sharp(bgPath).metadata();
  const W = meta.width;
  const H = meta.height;

  const vSize = Math.round(W * 0.21);
  const auraDim = Math.round(vSize * 1.28);
  const vAura = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${auraDim}" height="${auraDim}">
      <defs>
        <radialGradient id="a">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34"/>
          <stop offset="55%" stop-color="#f59e0b" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="${auraDim / 2}" cy="${auraDim / 2}" r="${auraDim * 0.48}" fill="url(#a)"/>
    </svg>`,
  );

  const sSize = Math.round(W * 0.13);
  const vortexia = await prep('public/sprites/vortexia.png', vSize, true, 0.96, 1.0);
  const blazeling = await prep('public/sprites/blazeling.png', sSize, false, 0.85, 0.96);
  const finspark = await prep('public/sprites/finspark.png', Math.round(sSize * 0.96), true, 0.85, 0.94);
  const bramblet = await prep('public/sprites/bramblet.png', Math.round(sSize * 1.04), true, 0.84, 0.92);

  const vLeft = Math.round(W * 0.055);
  const vTop = Math.round(H * 0.04);
  const bLeft = Math.round(W * 0.065);
  const bTop = Math.round(H * 0.64);
  const fLeft = Math.round(W * 0.33);
  const fTop = Math.round(H * 0.65);
  const gLeft = Math.round(W * 0.425);
  const gTop = Math.round(H * 0.695);

  await sharp(bgPath)
    .composite([
      {
        input: vAura,
        left: Math.max(0, vLeft - Math.round((auraDim - vSize) / 2)),
        top: Math.max(0, vTop - Math.round((auraDim - vSize) / 2)),
      },
      { input: vortexia, left: vLeft, top: vTop },
      {
        input: makeShadow(Math.round(sSize * 0.85), Math.round(sSize * 0.24)),
        left: bLeft + Math.round(sSize * 0.08),
        top: bTop + Math.round(sSize * 0.82),
      },
      { input: blazeling, left: bLeft, top: bTop },
      {
        input: makeShadow(Math.round(sSize * 0.8), Math.round(sSize * 0.22)),
        left: fLeft + Math.round(sSize * 0.08),
        top: fTop + Math.round(sSize * 0.79),
      },
      { input: finspark, left: fLeft, top: fTop },
      {
        input: makeShadow(Math.round(sSize * 0.85), Math.round(sSize * 0.22)),
        left: gLeft + Math.round(sSize * 0.1),
        top: gTop + Math.round(sSize * 0.85),
      },
      { input: bramblet, left: gLeft, top: gTop },
    ])
    .jpeg({ quality: 92 })
    .toFile('public/sprites/title-keyart.jpg');

  console.log(`Composited accurate title-keyart.jpg (${W}x${H})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
