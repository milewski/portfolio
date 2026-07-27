import type { Technology } from '../data/technologies';

export const DEFAULT_CANVAS_WIDTH = 1920;
export const DEFAULT_CANVAS_HEIGHT = 1360;
export const LAYOUT_VERSION = 2;

const MASK_GRID_SIZE = 8;
const SILHOUETTE_GAP = 1;
const ALPHA_THRESHOLD = 24;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const RANDOM_MIN_MOVE = 48;

export interface Placement {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  clipPath?: string;
}

export interface LayoutFile {
  version: number;
  canvas: {
    width: number;
    height: number;
  };
  placements: Placement[];
}

interface PackOptions {
  randomize?: boolean;
}
interface Point {
  x: number;
  y: number;
}


interface Silhouette {
  id: string;
  width: number;
  height: number;
  maskWidth: number;
  maskHeight: number;
  mask: Uint8Array;
  visibleCells: number;
  clipPath: string;
}

function modulo(value: number, modulus: number): number {
  return ((value % modulus) + modulus) % modulus;
}

function shuffleInPlace<T>(values: T[]): void {
  for (let index = values.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    const value = values[index];
    values[index] = values[target];
    values[target] = value;
  }
}


function isSilhouetteClipPath(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('polygon(') && value.endsWith(')');
}

function loadImage(src: string): Promise<HTMLImageElement> {
  const { promise, resolve, reject } = Promise.withResolvers<HTMLImageElement>();
  const image = new Image();
  image.decoding = 'async';
  image.onload = () => resolve(image);
  image.onerror = () => reject(new Error(`Could not read artwork: ${src}`));
  image.src = src;

  return promise;
}

function createClipPath(mask: Uint8Array, width: number, height: number): string {
  const points: Point[] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!mask[y * width + x]) continue;
      const isBoundary = x === 0
        || y === 0
        || x === width - 1
        || y === height - 1
        || !mask[y * width + x - 1]
        || !mask[y * width + x + 1]
        || !mask[(y - 1) * width + x]
        || !mask[(y + 1) * width + x];
      if (isBoundary) points.push({ x: x + 0.5, y: y + 0.5 });
    }
  }

  if (points.length < 3) return 'inset(0)';
  points.sort((a, b) => a.x - b.x || a.y - b.y);

  const lower: Point[] = [];
  for (const point of points) {
    while (lower.length >= 2) {
      const a = lower[lower.length - 2];
      const b = lower[lower.length - 1];
      const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
      if (cross > 0) break;
      lower.pop();
    }
    lower.push(point);
  }

  const upper: Point[] = [];
  for (let index = points.length - 1; index >= 0; index -= 1) {
    const point = points[index];
    while (upper.length >= 2) {
      const a = upper[upper.length - 2];
      const b = upper[upper.length - 1];
      const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
      if (cross > 0) break;
      upper.pop();
    }
    upper.push(point);
  }

  const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
  const center = hull.reduce(
    (total, point) => ({ x: total.x + point.x / hull.length, y: total.y + point.y / hull.length }),
    { x: 0, y: 0 },
  );
  const polygon = hull.map((point) => {
    const expandedX = Math.min(width, Math.max(0, center.x + (point.x - center.x) * 1.06));
    const expandedY = Math.min(height, Math.max(0, center.y + (point.y - center.y) * 1.06));
    return `${((expandedX / width) * 100).toFixed(1)}% ${((expandedY / height) * 100).toFixed(1)}%`;
  });

  return `polygon(${polygon.join(', ')})`;
}

async function createSilhouette(technology: Technology, width: number): Promise<Silhouette> {
  const image = await loadImage(technology.image);
  const frameWidth = image.naturalWidth / technology.artworkFrames;
  const height = Math.round(width * (image.naturalHeight / frameWidth));
  const maskWidth = Math.max(1, Math.ceil(width / MASK_GRID_SIZE));
  const maskHeight = Math.max(1, Math.ceil(height / MASK_GRID_SIZE));
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });

  if (!context) {
    throw new Error('This browser cannot inspect image silhouettes.');
  }

  canvas.width = maskWidth;
  canvas.height = maskHeight;
  context.clearRect(0, 0, maskWidth, maskHeight);
  context.drawImage(image, 0, 0, frameWidth, image.naturalHeight, 0, 0, maskWidth, maskHeight);

  const pixels = context.getImageData(0, 0, maskWidth, maskHeight).data;
  const mask = new Uint8Array(maskWidth * maskHeight);
  let visibleCells = 0;

  for (let index = 0; index < mask.length; index += 1) {
    if (pixels[index * 4 + 3] >= ALPHA_THRESHOLD) {
      mask[index] = 1;
      visibleCells += 1;
    }
  }
  const clipPath = createClipPath(mask, maskWidth, maskHeight);

  return {
    id: technology.id,
    width,
    height,
    maskWidth,
    maskHeight,
    mask,
    visibleCells,
    clipPath,
  };
}

function getCanvasSize(silhouettes: Silhouette[], imported?: LayoutFile): LayoutFile['canvas'] {
  if (imported?.placements.length && imported.canvas.width > 0 && imported.canvas.height > 0) {
    return {
      width: Math.round(imported.canvas.width),
      height: Math.round(imported.canvas.height),
    };
  }

  const visibleArea = silhouettes.reduce(
    (total, silhouette) => total + silhouette.visibleCells * MASK_GRID_SIZE * MASK_GRID_SIZE,
    0,
  );
  const targetArea = visibleArea / 0.34;
  const width = Math.max(DEFAULT_CANVAS_WIDTH, Math.ceil(Math.sqrt(targetArea * 1.42) / 40) * 40);
  const height = Math.max(DEFAULT_CANVAS_HEIGHT, Math.ceil((width / 1.42) / 40) * 40);

  return { width, height };
}

function markSilhouette(
  blocked: Uint8Array,
  columns: number,
  rows: number,
  silhouette: Silhouette,
  x: number,
  y: number,
): void {
  for (let maskY = 0; maskY < silhouette.maskHeight; maskY += 1) {
    for (let maskX = 0; maskX < silhouette.maskWidth; maskX += 1) {
      if (!silhouette.mask[maskY * silhouette.maskWidth + maskX]) continue;

      for (let gapY = -SILHOUETTE_GAP; gapY <= SILHOUETTE_GAP; gapY += 1) {
        for (let gapX = -SILHOUETTE_GAP; gapX <= SILHOUETTE_GAP; gapX += 1) {
          const worldX = modulo(x + maskX + gapX, columns);
          const worldY = modulo(y + maskY + gapY, rows);
          blocked[worldY * columns + worldX] = 1;
        }
      }
    }
  }
}

function canPlaceSilhouette(
  blocked: Uint8Array,
  columns: number,
  rows: number,
  silhouette: Silhouette,
  x: number,
  y: number,
): boolean {
  for (let maskY = 0; maskY < silhouette.maskHeight; maskY += 1) {
    for (let maskX = 0; maskX < silhouette.maskWidth; maskX += 1) {
      if (!silhouette.mask[maskY * silhouette.maskWidth + maskX]) continue;

      const worldX = modulo(x + maskX, columns);
      const worldY = modulo(y + maskY, rows);
      if (blocked[worldY * columns + worldX]) return false;
    }
  }

  return true;
}

function tryPack(
  silhouettes: Silhouette[],
  fixedPlacements: Placement[],
  canvas: LayoutFile['canvas'],
  previousPlacements?: ReadonlyMap<string, Placement>,
  randomize = false,
): Placement[] | null {
  const columns = Math.ceil(canvas.width / MASK_GRID_SIZE);
  const rows = Math.ceil(canvas.height / MASK_GRID_SIZE);
  const blocked = new Uint8Array(columns * rows);
  const silhouetteById = new Map(silhouettes.map((silhouette) => [silhouette.id, silhouette]));
  const placements = new Map<string, Placement>();

  for (const placement of fixedPlacements) {
    const silhouette = silhouetteById.get(placement.id);
    if (!silhouette) continue;

    const normalized = {
      ...placement,
      x: modulo(placement.x, canvas.width),
      y: modulo(placement.y, canvas.height),
      width: silhouette.width,
      height: silhouette.height,
      clipPath: silhouette.clipPath,
    };
    placements.set(placement.id, normalized);
    markSilhouette(
      blocked,
      columns,
      rows,
      silhouette,
      Math.round(normalized.x / MASK_GRID_SIZE),
      Math.round(normalized.y / MASK_GRID_SIZE),
    );
  }

  const unpacked = silhouettes.filter((silhouette) => !placements.has(silhouette.id));
  if (randomize) {
    shuffleInPlace(unpacked);
  } else {
    unpacked.sort((a, b) => b.visibleCells - a.visibleCells || a.id.localeCompare(b.id));
  }

  for (const silhouette of unpacked) {
    const centerX = Math.round(columns / 2 - silhouette.maskWidth / 2);
    const centerY = Math.round(rows / 2 - silhouette.maskHeight / 2);
    const angleOffset = randomize ? Math.random() * Math.PI * 2 : 0;
    const previousPlacement = randomize ? previousPlacements?.get(silhouette.id) : undefined;
    const attempts = Math.max(columns * rows * 2, 12000);
    let location: { x: number; y: number } | null = null;

    for (let attempt = 0; attempt < attempts; attempt += 1) {
      const radius = attempt === 0 ? 0 : 1.8 * Math.sqrt(attempt);
      const angle = angleOffset + attempt * GOLDEN_ANGLE;
      const x = Math.round(centerX + Math.cos(angle) * radius);
      const y = Math.round(centerY + Math.sin(angle) * radius);

      if (previousPlacement) {
        const candidateX = modulo(x * MASK_GRID_SIZE, canvas.width);
        const candidateY = modulo(y * MASK_GRID_SIZE, canvas.height);
        const previousX = modulo(previousPlacement.x, canvas.width);
        const previousY = modulo(previousPlacement.y, canvas.height);
        const directX = Math.abs(candidateX - previousX);
        const directY = Math.abs(candidateY - previousY);
        const distanceX = Math.min(directX, canvas.width - directX);
        const distanceY = Math.min(directY, canvas.height - directY);
        if (Math.hypot(distanceX, distanceY) < RANDOM_MIN_MOVE) continue;
      }

      if (canPlaceSilhouette(blocked, columns, rows, silhouette, x, y)) {
        location = { x, y };
        break;
      }
    }

    if (!location) return null;

    const placement = {
      id: silhouette.id,
      x: modulo(location.x * MASK_GRID_SIZE, canvas.width),
      y: modulo(location.y * MASK_GRID_SIZE, canvas.height),
      width: silhouette.width,
      height: silhouette.height,
      clipPath: silhouette.clipPath,
    };
    placements.set(silhouette.id, placement);
    markSilhouette(blocked, columns, rows, silhouette, location.x, location.y);
  }

  const orderedIds = new Set(fixedPlacements.map((placement) => placement.id));
  if (previousPlacements) {
    for (const id of previousPlacements.keys()) {
      if (silhouetteById.has(id)) orderedIds.add(id);
    }
  }
  for (const silhouette of silhouettes) orderedIds.add(silhouette.id);
  return Array.from(orderedIds)
    .map((id) => placements.get(id))
    .filter((placement): placement is Placement => Boolean(placement));
}

export async function packTechnologies(
  technologies: Technology[],
  imported?: LayoutFile,
  options: PackOptions = {},
): Promise<LayoutFile> {
  const technologyIds = new Set(technologies.map((technology) => technology.id));
  const importedById = new Map(imported?.placements.map((placement) => [placement.id, placement]) ?? []);
  const completePreset = imported && technologies.every((technology) => {
    const placement = importedById.get(technology.id);
    return placement && isSilhouetteClipPath(placement.clipPath);
  });

  if (completePreset && !options.randomize) {
    return {
      version: LAYOUT_VERSION,
      canvas: imported.canvas,
      placements: imported.placements
        .filter((placement) => technologyIds.has(placement.id))
        .map((placement) => ({
          ...placement,
          x: modulo(placement.x, imported.canvas.width),
          y: modulo(placement.y, imported.canvas.height),
        })),
    };
  }
  const silhouettes = await Promise.all(
    technologies.map((technology) => {
      const width = importedById.get(technology.id)?.width ?? technology.artWidth;
      return createSilhouette(technology, width);
    }),
  );
  const fixedPlacements = options.randomize
    ? []
    : imported?.placements.filter((placement) => technologyIds.has(placement.id)) ?? [];
  let canvas = getCanvasSize(silhouettes, imported);

  for (let expansion = 0; expansion < 5; expansion += 1) {
    const placements = tryPack(silhouettes, fixedPlacements, canvas, importedById, options.randomize);
    if (placements) {
      return {
        version: LAYOUT_VERSION,
        canvas,
        placements,
      };
    }

    canvas = {
      width: Math.ceil((canvas.width * 1.18) / 40) * 40,
      height: Math.ceil((canvas.height * 1.18) / 40) * 40,
    };
  }

  throw new Error('The artwork collection needs a larger packing canvas.');
}

export function isLayoutFile(value: unknown): value is LayoutFile {
  if (!value || typeof value !== 'object') return false;

  const candidate = value as Partial<LayoutFile>;
  if (candidate.version !== LAYOUT_VERSION || !candidate.canvas || !Array.isArray(candidate.placements)) {
    return false;
  }

  if (
    !Number.isFinite(candidate.canvas.width)
    || !Number.isFinite(candidate.canvas.height)
    || candidate.canvas.width <= 0
    || candidate.canvas.height <= 0
  ) {
    return false;
  }

  return candidate.placements.every((placement) =>
    typeof placement?.id === 'string'
    && Number.isFinite(placement.x)
    && Number.isFinite(placement.y)
    && Number.isFinite(placement.width)
    && placement.width > 0
    && Number.isFinite(placement.height)
    && placement.height > 0
    && (placement.clipPath === undefined || isSilhouetteClipPath(placement.clipPath)),
  );
}
