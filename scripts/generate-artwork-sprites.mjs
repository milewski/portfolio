import { mkdir, readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const imagesDirectory = path.join(projectRoot, 'images');
const outputDirectory = path.join(projectRoot, 'src/generated/artwork');
const variantPattern = /^(.*)-(white|color)\.png$/i;
const webpOptions = {
  quality: 90,
  alphaQuality: 100,
  effort: 6,
  smartSubsample: true,
};

const files = (await readdir(imagesDirectory)).filter((file) => file.endsWith('.png'));
const variants = new Map();

for (const file of files) {
  const match = file.match(variantPattern);
  if (!match) continue;

  const [, id, variant] = match;
  const pair = variants.get(id) ?? {};
  pair[variant.toLowerCase()] = path.join(imagesDirectory, file);
  variants.set(id, pair);
}

for (const [id, pair] of variants) {
  if (!pair.white || !pair.color) {
    throw new Error(`Artwork "${id}" needs matching -white.png and -color.png files.`);
  }
}

const standardFiles = files.filter((file) => {
  if (variantPattern.test(file)) return false;
  return !variants.has(file.replace(/\.png$/i, ''));
});

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });

await Promise.all([
  ...standardFiles.map(async (file) => {
    const id = file.replace(/\.png$/i, '');
    await sharp(path.join(imagesDirectory, file))
      .webp(webpOptions)
      .toFile(path.join(outputDirectory, `${id}.webp`));
  }),
  ...Array.from(variants, async ([id, pair]) => {
    const [whiteMetadata, colorMetadata] = await Promise.all([
      sharp(pair.white).metadata(),
      sharp(pair.color).metadata(),
    ]);
    const { width, height } = whiteMetadata;

    if (!width || !height || colorMetadata.width !== width || colorMetadata.height !== height) {
      throw new Error(`Artwork "${id}" variants must have identical pixel dimensions.`);
    }

    await sharp({
      create: {
        width: width * 2,
        height,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([
        { input: pair.white, left: 0, top: 0 },
        { input: pair.color, left: width, top: 0 },
      ])
      .webp(webpOptions)
      .toFile(path.join(outputDirectory, `${id}--dual.webp`));
  }),
]);

console.log(`Generated ${standardFiles.length} standard artworks and ${variants.size} dual-state sprite${variants.size === 1 ? '' : 's'}.`);
