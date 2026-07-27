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

async function findPngFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const discovered = await Promise.all(entries.map(async (entry) => {
    if (entry.isDirectory()) {
      const nestedDirectory = path.join(directory, entry.name);
      const nestedFiles = await findPngFiles(nestedDirectory);
      return nestedFiles.map((file) => path.join(entry.name, file));
    }

    return entry.isFile() && /\.png$/i.test(entry.name) ? [entry.name] : [];
  }));

  return discovered.flat().sort((left, right) => left.localeCompare(right));
}

const files = await findPngFiles(imagesDirectory);
const variants = new Map();

for (const file of files) {
  const directory = path.dirname(file);
  const match = path.basename(file).match(variantPattern);
  if (!match) continue;

  const [, id, variant] = match;
  const key = path.join(directory, id);
  const pair = variants.get(key) ?? { id, directory };
  const variantName = variant.toLowerCase();
  if (pair[variantName]) {
    throw new Error(`Artwork "${key}" has more than one -${variantName}.png file.`);
  }
  pair[variantName] = path.join(imagesDirectory, file);
  variants.set(key, pair);
}

for (const [key, pair] of variants) {
  if (!pair.white || !pair.color) {
    throw new Error(`Artwork "${key}" needs matching -white.png and -color.png files.`);
  }
}

const standardArtwork = files.flatMap((file) => {
  const basename = path.basename(file);
  if (variantPattern.test(basename)) return [];

  const directory = path.dirname(file);
  const id = basename.replace(/\.png$/i, '');
  if (variants.has(path.join(directory, id))) return [];

  return [{
    id,
    source: path.join(imagesDirectory, file),
    output: path.join(directory, `${id}.webp`),
    location: file,
  }];
});
const dualArtwork = Array.from(variants.values(), (pair) => ({
  ...pair,
  output: path.join(pair.directory, `${pair.id}--dual.webp`),
  location: path.join(pair.directory, `${pair.id}-{white,color}.png`),
}));
const registeredIds = new Map();

for (const artwork of [...standardArtwork, ...dualArtwork]) {
  const existing = registeredIds.get(artwork.id);
  if (existing) {
    throw new Error(
      `Artwork id "${artwork.id}" is duplicated by "${existing}" and "${artwork.location}". Rename one file so every portfolio entry has a unique name.`,
    );
  }
  registeredIds.set(artwork.id, artwork.location);
}

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });

await Promise.all([
  ...standardArtwork.map(async (artwork) => {
    const destination = path.join(outputDirectory, artwork.output);
    await mkdir(path.dirname(destination), { recursive: true });
    await sharp(artwork.source)
      .webp(webpOptions)
      .toFile(destination);
  }),
  ...dualArtwork.map(async (artwork) => {
    const [whiteMetadata, colorMetadata] = await Promise.all([
      sharp(artwork.white).metadata(),
      sharp(artwork.color).metadata(),
    ]);
    const { width, height } = whiteMetadata;

    if (!width || !height || colorMetadata.width !== width || colorMetadata.height !== height) {
      throw new Error(`Artwork "${path.join(artwork.directory, artwork.id)}" variants must have identical pixel dimensions.`);
    }

    const destination = path.join(outputDirectory, artwork.output);
    await mkdir(path.dirname(destination), { recursive: true });
    await sharp({
      create: {
        width: width * 2,
        height,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([
        { input: artwork.white, left: 0, top: 0 },
        { input: artwork.color, left: width, top: 0 },
      ])
      .webp(webpOptions)
      .toFile(destination);
  }),
]);

console.log(`Generated ${standardArtwork.length} standard artworks and ${dualArtwork.length} dual-state sprite${dualArtwork.length === 1 ? '' : 's'} from ${files.length} recursively discovered PNG files.`);
