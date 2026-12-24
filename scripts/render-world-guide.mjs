import { mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SCALE = 0.25;
const ROOT = process.cwd();
const layout = JSON.parse(await readFile(path.join(ROOT, 'src/data/world-layout.json'), 'utf8'));
const width = Math.round(layout.canvas.width * SCALE);
const height = Math.round(layout.canvas.height * SCALE);
const composites = [];

for (const layer of layout.layers) {
  const source = path.join(ROOT, 'images/world', `${layer.asset}.png`);
  if (!existsSync(source)) continue;

  const input = await sharp(source)
    .resize(Math.round(layer.width * SCALE), Math.round(layer.height * SCALE), { fit: 'fill' })
    .png()
    .toBuffer();

  composites.push({
    input,
    left: Math.round(layer.x * SCALE),
    top: Math.round(layer.y * SCALE),
  });
}

await mkdir(path.join(ROOT, 'tmp'), { recursive: true });
await sharp({
  create: {
    width,
    height,
    channels: 4,
    background: { r: 191, g: 233, b: 245, alpha: 1 },
  },
})
  .composite(composites)
  .png()
  .toFile(path.join(ROOT, 'tmp/world-placement-guide.png'));

console.log(`Wrote tmp/world-placement-guide.png with ${composites.length} available layers.`);
