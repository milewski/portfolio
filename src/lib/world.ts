import type { Story } from '../data/stories';

export const WORLD_VERSION = 3;
export const WORLD_STORAGE_KEY = 'milewski-portfolio-world-v3';
export const WORLD_WIDTH = 5120;
export const WORLD_HEIGHT = 3520;
export const MIN_HOTSPOT_WORLD_SIZE = 158;

export interface StoryHotspot {
  storyId: string;
  shape: 'rect' | 'ellipse';
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WorldLayer {
  id: string;
  asset: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hotspots: StoryHotspot[];
}

export interface WorldLayout {
  version: 3;
  canvas: { width: 5120; height: 3520 };
  entry: {
    desktop: { x: number; y: number; zoom: number };
    mobile: { x: number; y: number; zoom: number };
  };
  layers: WorldLayer[];
}

export interface WorldAsset {
  url: string;
  width: number;
  height: number;
}

export type WorldAssetMap = Readonly<Record<string, WorldAsset>>;

export interface PortfolioCanvasProps {
  stories: Story[];
  layout: WorldLayout;
  assets: WorldAssetMap;
}

interface WorldBox {
  layerId: string;
  storyId: string;
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

function isEntry(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const { x, y, zoom } = value;
  return isFiniteNumber(x)
    && x >= 0
    && x <= WORLD_WIDTH
    && isFiniteNumber(y)
    && y >= 0
    && y <= WORLD_HEIGHT
    && isFiniteNumber(zoom)
    && zoom > 0
    && zoom <= 2;
}

function intersects(a: WorldBox, b: WorldBox): boolean {
  return a.left < b.right
    && a.right > b.left
    && a.top < b.bottom
    && a.bottom > b.top;
}

export function isWorldLayout(
  value: unknown,
  stories: readonly Story[],
  assets: WorldAssetMap,
): value is WorldLayout {
  if (!isRecord(value) || value.version !== WORLD_VERSION) return false;
  if (!isRecord(value.canvas)
    || value.canvas.width !== WORLD_WIDTH
    || value.canvas.height !== WORLD_HEIGHT) return false;
  if (!isRecord(value.entry)
    || !isEntry(value.entry.desktop)
    || !isEntry(value.entry.mobile)) return false;
  if (!Array.isArray(value.layers)) return false;

  const storyIds = new Set<string>();
  for (const story of stories) {
    if (!story || typeof story.id !== 'string' || story.id.length === 0 || storyIds.has(story.id)) return false;
    storyIds.add(story.id);
  }

  const assetKeys = Object.keys(assets);
  if (assetKeys.length === 0) return false;
  for (const key of assetKeys) {
    const asset = assets[key];
    if (!asset
      || typeof asset.url !== 'string'
      || asset.url.length === 0
      || !isFiniteNumber(asset.width)
      || asset.width <= 0
      || !isFiniteNumber(asset.height)
      || asset.height <= 0) return false;
  }

  const layerIds = new Set<string>();
  const referencedAssets = new Set<string>();
  const hotspotStoryIds = new Set<string>();
  const hotspotBoxes: WorldBox[] = [];

  for (const candidate of value.layers) {
    if (!isRecord(candidate)
      || typeof candidate.id !== 'string'
      || candidate.id.length === 0
      || layerIds.has(candidate.id)
      || typeof candidate.asset !== 'string'
      || !assets[candidate.asset]
      || !isFiniteNumber(candidate.x)
      || !isFiniteNumber(candidate.y)
      || !isFiniteNumber(candidate.width)
      || !isFiniteNumber(candidate.height)
      || candidate.x < 0
      || candidate.y < 0
      || candidate.width <= 0
      || candidate.height <= 0
      || candidate.x + candidate.width > WORLD_WIDTH
      || candidate.y + candidate.height > WORLD_HEIGHT
      || !Array.isArray(candidate.hotspots)) return false;

    const sourceAsset = assets[candidate.asset];
    const renderedAspect = candidate.width / candidate.height;
    const sourceAspect = sourceAsset.width / sourceAsset.height;
    if (Math.abs(renderedAspect - sourceAspect) > 0.005) return false;

    layerIds.add(candidate.id);
    referencedAssets.add(candidate.asset);

    for (const hotspot of candidate.hotspots) {
      if (!isRecord(hotspot)
        || typeof hotspot.storyId !== 'string'
        || !storyIds.has(hotspot.storyId)
        || hotspotStoryIds.has(hotspot.storyId)
        || (hotspot.shape !== 'rect' && hotspot.shape !== 'ellipse')
        || !isFiniteNumber(hotspot.x)
        || !isFiniteNumber(hotspot.y)
        || !isFiniteNumber(hotspot.width)
        || !isFiniteNumber(hotspot.height)
        || hotspot.x < 0
        || hotspot.y < 0
        || hotspot.width <= 0
        || hotspot.height <= 0
        || hotspot.x + hotspot.width > 100
        || hotspot.y + hotspot.height > 100) return false;

      const renderedWidth = candidate.width * hotspot.width / 100;
      const renderedHeight = candidate.height * hotspot.height / 100;
      if (renderedWidth < MIN_HOTSPOT_WORLD_SIZE || renderedHeight < MIN_HOTSPOT_WORLD_SIZE) return false;

      hotspotStoryIds.add(hotspot.storyId);
      hotspotBoxes.push({
        layerId: candidate.id,
        storyId: hotspot.storyId,
        left: candidate.x + candidate.width * hotspot.x / 100,
        top: candidate.y + candidate.height * hotspot.y / 100,
        right: candidate.x + candidate.width * (hotspot.x + hotspot.width) / 100,
        bottom: candidate.y + candidate.height * (hotspot.y + hotspot.height) / 100,
      });
    }
  }

  if (referencedAssets.size !== assetKeys.length
    || assetKeys.some((key) => !referencedAssets.has(key))
    || hotspotStoryIds.size !== storyIds.size
    || [...storyIds].some((storyId) => !hotspotStoryIds.has(storyId))) return false;

  for (let index = 0; index < hotspotBoxes.length; index += 1) {
    const first = hotspotBoxes[index];
    for (let otherIndex = index + 1; otherIndex < hotspotBoxes.length; otherIndex += 1) {
      const second = hotspotBoxes[otherIndex];
      if (first.layerId !== second.layerId && intersects(first, second)) return false;
    }
  }

  return true;
}
