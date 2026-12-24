import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SCALE = 0.25;
const CORNER_SIZE = 32;
const EDGE_MARGIN = 48;
const ALPHA_THRESHOLD = 0;
const CONNECTOR_RADIUS_WORLD = 24;
const DISTRICT_SOCKETS = [
  [4, 72],
  [96, 72],
  [50, 6],
  [50, 94],
];
const MAGENTA_KEY_FILES = new Set([
  'world-style-key.png',
  'ai-model-lab.png',
  'duolingo-traveler.png',
  'electronics-bench.png',
  'esp32-robot.png',
  'frontend-studio.png',
  'js-runtime-factory.png',
  'mobile-comms-kiosk.png',
  'places-language-garden.png',
  'trees-crates.png',
]);


function parseArguments(argv) {
  const result = {};
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (!argument.startsWith('--')) throw new Error(`Unknown argument: ${argument}`);
    const key = argument.slice(2);
    const value = argv[index + 1];
    if (!value || value.startsWith('--')) throw new Error(`Missing value for --${key}`);
    result[key] = value;
    index += 1;
  }
  return result;
}

function expectedDimensions(assetKey) {
  if (assetKey.startsWith('heroes/') || assetKey === 'decor/trees-crates') return [1024, 1024];
  if (assetKey === 'decor/back-clouds' || assetKey === 'decor/foreground-clutter') return [1536, 512];
  return [1536, 1024];
}

function isResidualKey(r, g, b, keyColor) {
  return keyColor === 'magenta'
    ? r >= 245 && g <= 20 && b >= 245
    : g >= 245 && r <= 20 && b <= 20;
}

function keyColorFor(file) {
  return MAGENTA_KEY_FILES.has(path.basename(file)) ? 'magenta' : 'green';
}

function assertTransparentCorners(data, width, height, channels, file) {
  const starts = [
    [0, 0],
    [width - CORNER_SIZE, 0],
    [0, height - CORNER_SIZE],
    [width - CORNER_SIZE, height - CORNER_SIZE],
  ];
  for (const [startX, startY] of starts) {
    for (let y = startY; y < startY + CORNER_SIZE; y += 1) {
      for (let x = startX; x < startX + CORNER_SIZE; x += 1) {
        if (data[(y * width + x) * channels + 3] !== 0) {
          throw new Error(`${file}: all four ${CORNER_SIZE}x${CORNER_SIZE} corner blocks must have alpha 0.`);
        }
      }
    }
  }
}

async function auditFile(file, expectedWidth, expectedHeight) {
  const image = sharp(file, { failOn: 'error' });
  const metadata = await image.metadata();
  if (metadata.format !== 'png' || metadata.width !== expectedWidth || metadata.height !== expectedHeight) {
    throw new Error(`${file}: expected PNG ${expectedWidth}x${expectedHeight}, received ${metadata.format ?? 'unknown'} ${metadata.width ?? '?'}x${metadata.height ?? '?'}.`);
  }
  if (!metadata.hasAlpha || metadata.channels !== 4) {
    throw new Error(`${file}: expected an RGBA PNG with four channels.`);
  }

  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  assertTransparentCorners(data, info.width, info.height, info.channels, file);
  const keyColor = keyColorFor(file);

  let minX = info.width;
  let minY = info.height;
  let maxX = -1;
  let maxY = -1;
  let partialAlpha = 0;
  let residualKey = 0;

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const offset = (y * info.width + x) * info.channels;
      const alpha = data[offset + 3];
      if (alpha > ALPHA_THRESHOLD) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
      if (alpha > 0 && alpha < 255) {
        partialAlpha += 1;
        if (isResidualKey(data[offset], data[offset + 1], data[offset + 2], keyColor)) residualKey += 1;
      }
    }
  }

  if (maxX < 0) throw new Error(`${file}: image contains no nontransparent pixels.`);
  if (minX < EDGE_MARGIN || minY < EDGE_MARGIN || maxX >= info.width - EDGE_MARGIN || maxY >= info.height - EDGE_MARGIN) {
    throw new Error(`${file}: nontransparent pixels must stay at least ${EDGE_MARGIN}px from every edge; bounds are ${minX},${minY}–${maxX},${maxY}.`);
  }
  const residualRatio = partialAlpha === 0 ? 0 : residualKey / partialAlpha;
  if (residualRatio >= 0.001) {
    throw new Error(`${file}: residual chroma-key pixels are ${(residualRatio * 100).toFixed(4)}% of partially transparent pixels.`);
  }

  const alpha = Buffer.allocUnsafe(info.width * info.height);
  for (let index = 0; index < alpha.length; index += 1) {
    alpha[index] = data[index * info.channels + 3];
  }

  return {
    width: info.width,
    height: info.height,
    alpha,
  };
}

async function renderedAlpha(file, width, height) {
  return sharp(file)
    .extractChannel('alpha')
    .resize(width, height, { fit: 'fill', kernel: sharp.kernel.lanczos3 })
    .raw()
    .toBuffer();
}

async function buildWorldMask(layout, layerFilter) {
  const width = Math.round(layout.canvas.width * SCALE);
  const height = Math.round(layout.canvas.height * SCALE);
  const mask = Buffer.alloc(width * height);

  for (let index = 0; index < layout.layers.length; index += 1) {
    const layer = layout.layers[index];
    if (!layerFilter(layer, index)) continue;
    const renderedWidth = Math.round(layer.width * SCALE);
    const renderedHeight = Math.round(layer.height * SCALE);
    const alpha = await renderedAlpha(
      path.join(ROOT, 'images/world', `${layer.asset}.png`),
      renderedWidth,
      renderedHeight,
    );
    const left = Math.round(layer.x * SCALE);
    const top = Math.round(layer.y * SCALE);
    for (let y = 0; y < renderedHeight; y += 1) {
      const worldOffset = (top + y) * width + left;
      const sourceOffset = y * renderedWidth;
      for (let x = 0; x < renderedWidth; x += 1) {
        const alphaValue = alpha[sourceOffset + x];
        if (alphaValue > mask[worldOffset + x]) mask[worldOffset + x] = alphaValue;
      }
    }
  }
  return { mask, width, height };
}

function coverage(mask) {
  let covered = 0;
  for (const alpha of mask) if (alpha > 0) covered += 1;
  return covered / mask.length;
}

function largestFieldRadius(mask, width, height) {
  const infinity = 1_000_000;
  const distances = new Int32Array(mask.length);
  for (let index = 0; index < mask.length; index += 1) distances[index] = mask[index] > 0 ? 0 : infinity;
  const at = (x, y) => ((y + height) % height) * width + ((x + width) % width);

  for (let pass = 0; pass < 4; pass += 1) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const index = at(x, y);
        distances[index] = Math.min(
          distances[index],
          distances[at(x - 1, y)] + 3,
          distances[at(x, y - 1)] + 3,
          distances[at(x - 1, y - 1)] + 4,
          distances[at(x + 1, y - 1)] + 4,
        );
      }
    }
    for (let y = height - 1; y >= 0; y -= 1) {
      for (let x = width - 1; x >= 0; x -= 1) {
        const index = at(x, y);
        distances[index] = Math.min(
          distances[index],
          distances[at(x + 1, y)] + 3,
          distances[at(x, y + 1)] + 3,
          distances[at(x + 1, y + 1)] + 4,
          distances[at(x - 1, y + 1)] + 4,
        );
      }
    }
  }

  let maximum = 0;
  for (const distance of distances) maximum = Math.max(maximum, distance);
  return maximum / 3 / SCALE;
}

function assertForegroundClear(layout, foregroundMask, maskWidth, maskHeight) {
  for (const layer of layout.layers) {
    for (const hotspot of layer.hotspots) {
      const leftWorld = layer.x + layer.width * hotspot.x / 100;
      const topWorld = layer.y + layer.height * hotspot.y / 100;
      const widthWorld = layer.width * hotspot.width / 100;
      const heightWorld = layer.height * hotspot.height / 100;
      const centerX = Math.min(maskWidth - 1, Math.floor((leftWorld + widthWorld / 2) * SCALE));
      const centerY = Math.min(maskHeight - 1, Math.floor((topWorld + heightWorld / 2) * SCALE));
      if (foregroundMask[centerY * maskWidth + centerX] > 0) {
        throw new Error(`Foreground decor covers the center of hotspot ${hotspot.storyId}.`);
      }

      const inset = CONNECTOR_RADIUS_WORLD * SCALE;
      const left = Math.ceil(leftWorld * SCALE + inset);
      const top = Math.ceil(topWorld * SCALE + inset);
      const right = Math.floor((leftWorld + widthWorld) * SCALE - inset);
      const bottom = Math.floor((topWorld + heightWorld) * SCALE - inset);
      let area = 0;
      let covered = 0;
      for (let y = top; y < bottom; y += 1) {
        for (let x = left; x < right; x += 1) {
          area += 1;
          if (foregroundMask[y * maskWidth + x] > 0) covered += 1;
        }
      }
      if (area > 0 && covered / area > 0.15) {
        throw new Error(`Foreground decor covers ${((covered / area) * 100).toFixed(2)}% of hotspot ${hotspot.storyId}.`);
      }
    }
  }
}

function assertDistrictSockets(layout, audited) {
  for (const layer of layout.layers) {
    if (!layer.asset.startsWith('districts/')) continue;
    const source = audited.get(layer.asset);
    for (const [socketX, socketY] of DISTRICT_SOCKETS) {
      const centerX = source.width * socketX / 100;
      const centerY = source.height * socketY / 100;
      const radiusX = CONNECTOR_RADIUS_WORLD * source.width / layer.width;
      const radiusY = CONNECTOR_RADIUS_WORLD * source.height / layer.height;
      let present = false;
      for (let y = Math.max(0, Math.floor(centerY - radiusY)); y <= Math.min(source.height - 1, Math.ceil(centerY + radiusY)) && !present; y += 1) {
        for (let x = Math.max(0, Math.floor(centerX - radiusX)); x <= Math.min(source.width - 1, Math.ceil(centerX + radiusX)); x += 1) {
          const normalized = ((x - centerX) / radiusX) ** 2 + ((y - centerY) / radiusY) ** 2;
          if (normalized <= 1 && source.alpha[y * source.width + x] > 0) {
            present = true;
            break;
          }
        }
      }
      if (!present) throw new Error(`${layer.asset}: no alpha within ${CONNECTOR_RADIUS_WORLD} world units of socket ${socketX}%,${socketY}%.`);
    }
  }
}

const args = parseArguments(process.argv.slice(2));
if (args.file) {
  const width = Number(args.width);
  const height = Number(args.height);
  if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
    throw new Error('Single-file mode requires positive integer --width and --height values.');
  }
  await auditFile(path.resolve(ROOT, args.file), width, height);
  console.log(`Asset audit passed: ${args.file} (${width}x${height}).`);
  process.exit(0);
}
if (Object.keys(args).length > 0) throw new Error('Use --file, --width, and --height together, or no arguments for the full manifest audit.');

const layout = JSON.parse(await readFile(path.join(ROOT, 'src/data/world-layout.json'), 'utf8'));
const assetKeys = [...new Set(layout.layers.map((layer) => layer.asset))];
if (assetKeys.length !== 29) throw new Error(`Expected exactly 29 unique manifest assets; received ${assetKeys.length}.`);

const audited = new Map();
for (const assetKey of assetKeys) {
  const dimensions = expectedDimensions(assetKey);
  const file = path.join(ROOT, 'images/world', `${assetKey}.png`);
  audited.set(assetKey, await auditFile(file, dimensions[0], dimensions[1]));
}

const interactive = await buildWorldMask(layout, (layer) => layer.hotspots.length > 0);
const interactiveCoverage = coverage(interactive.mask);
if (interactiveCoverage < 0.55) throw new Error(`Interactive alpha coverage is ${(interactiveCoverage * 100).toFixed(2)}%; expected at least 55%.`);

const nonCloud = await buildWorldMask(layout, (layer) => layer.asset !== 'decor/back-clouds');
const nonCloudCoverage = coverage(nonCloud.mask);
if (nonCloudCoverage < 0.70) throw new Error(`Non-cloud alpha coverage is ${(nonCloudCoverage * 100).toFixed(2)}%; expected at least 70%.`);
const fieldRadius = largestFieldRadius(nonCloud.mask, nonCloud.width, nonCloud.height);
if (fieldRadius > 320) throw new Error(`Largest field-only circle is ${fieldRadius.toFixed(1)} world units; expected at most 320.`);

const lastInteractiveIndex = layout.layers.reduce((last, layer, index) => layer.hotspots.length > 0 ? index : last, -1);
const foregroundDecor = await buildWorldMask(layout, (layer, index) => layer.asset.startsWith('decor/') && index > lastInteractiveIndex);
assertForegroundClear(layout, foregroundDecor.mask, foregroundDecor.width, foregroundDecor.height);
assertDistrictSockets(layout, audited);

console.log(`World asset audit passed: ${assetKeys.length} unique manifest assets; interactive coverage ${(interactiveCoverage * 100).toFixed(2)}%; non-cloud coverage ${(nonCloudCoverage * 100).toFixed(2)}%; largest field circle ${fieldRadius.toFixed(1)} world units.`);
