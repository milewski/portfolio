import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { stories } from '../src/data/stories';
import {
  WORLD_HEIGHT,
  WORLD_VERSION,
  isWorldLayout,
  type WorldAssetMap,
  type WorldLayout,
} from '../src/lib/world';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const productionLayout = JSON.parse(
  await readFile(path.join(root, 'src/data/world-layout.json'), 'utf8'),
) as WorldLayout;
const assetKeys = [...new Set(productionLayout.layers.map((layer) => layer.asset))];
const assets = Object.fromEntries(
  await Promise.all(assetKeys.map(async (asset) => {
    const metadata = await sharp(path.join(root, 'images/world', `${asset}.png`)).metadata();
    assert.ok(metadata.width && metadata.height, `${asset} must expose source dimensions`);
    return [asset, { url: `/${asset}.webp`, width: metadata.width, height: metadata.height }];
  })),
) satisfies WorldAssetMap;

test('accepts the production version-three world', () => {
  assert.equal(productionLayout.version, WORLD_VERSION);
  assert.equal(isWorldLayout(productionLayout, stories, assets), true);
});

test('rejects incompatible versions and invalid entry cameras', () => {
  const previousVersion = { ...structuredClone(productionLayout), version: 2 };
  assert.equal(isWorldLayout(previousVersion, stories, assets), false);

  const invalidEntry = structuredClone(productionLayout);
  invalidEntry.entry.mobile.y = WORLD_HEIGHT + 1;
  assert.equal(isWorldLayout(invalidEntry, stories, assets), false);
});

test('rejects cross-layer hotspot intersections', () => {
  const overlapping = structuredClone(productionLayout);
  const cloud = overlapping.layers.find((layer) => layer.id === 'district-cloud');
  const ai = overlapping.layers.find((layer) => layer.id === 'district-ai');
  assert.ok(cloud && ai);
  ai.x = cloud.x;
  ai.y = cloud.y;
  assert.equal(isWorldLayout(overlapping, stories, assets), false);
});

test('rejects distorted layers and undersized hotspots', () => {
  const distorted = structuredClone(productionLayout);
  distorted.layers[0].width += 40;
  assert.equal(isWorldLayout(distorted, stories, assets), false);

  const undersized = structuredClone(productionLayout);
  const interactive = undersized.layers.find((layer) => layer.hotspots.length > 0);
  assert.ok(interactive);
  interactive.hotspots[0].width = 1;
  assert.equal(isWorldLayout(undersized, stories, assets), false);
});

test('rejects incomplete story or asset inventories', () => {
  assert.equal(isWorldLayout(productionLayout, stories.slice(1), assets), false);
  assert.equal(isWorldLayout(productionLayout, stories, {
    ...assets,
    unreferenced: { url: '/unreferenced.webp', width: 64, height: 64 },
  }), false);
});
