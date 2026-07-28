import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import { RELATIONSHIP_LABELS, type Story } from '../data/stories';
import {
  WORLD_HEIGHT,
  WORLD_STORAGE_KEY,
  WORLD_VERSION,
  WORLD_WIDTH,
  isWorldLayout,
  type PortfolioCanvasProps,
  type WorldLayer,
  type WorldLayout,
} from '../lib/world';

const FINE_DRAG_THRESHOLD = 5;
const COARSE_DRAG_THRESHOLD = 10;
const DETAIL_DURATION = 420;
const FOCUS_DURATION = 560;
const DESKTOP_PANEL_LEFT_RATIO = 0.43;
const MOBILE_PANEL_TOP_RATIO = 0.46;
const PAN_STEP = 72;
const MAX_CANVAS_ZOOM = 2;
const CANVAS_ZOOM_STEP = 0.1;
const CONTACT_EMAIL = 'rafael.milewski@gmail.com';
const GITHUB_PROFILE_URL = 'https://github.com/milewski';
const GITHUB_AVATAR_URL = 'https://avatars.githubusercontent.com/u/2874967?v=4';

interface PanPosition {
  x: number;
  y: number;
}

interface DragGesture {
  pointerId: number;
  mode: 'pan' | 'layer';
  layerId?: string;
  storyId?: string;
  startClientX: number;
  startClientY: number;
  lastClientX: number;
  lastClientY: number;
  lastTime: number;
  startPan: PanPosition;
  startLayer?: WorldLayer;
  targetCenter?: PanPosition;
  moved: boolean;
  velocityX: number;
  velocityY: number;
  threshold: number;
}

interface StoryDetailProps {
  story: Story;
  visible: boolean;
  onClose: () => void;
}

interface PortfolioIntroductionProps {
  visible: boolean;
  onDismiss: () => void;
  onOpenContact: () => void;
}

interface ContactDialogProps {
  visible: boolean;
  onClose: () => void;
}

function modulo(value: number, modulus: number): number {
  return ((value % modulus) + modulus) % modulus;
}

function minimumCanvasZoom(viewport: { width: number; height: number }): number {
  return Math.min(
    MAX_CANVAS_ZOOM,
    Math.max(0.28, viewport.width / WORLD_WIDTH, viewport.height / WORLD_HEIGHT),
  );
}

function usesSideDetail(viewport: { width: number; height: number }): boolean {
  return viewport.width > 720 || (viewport.height <= 480 && viewport.width > viewport.height);
}

function criticalAssetKeys(layout: WorldLayout): Set<string> {
  const configurations = [
    { viewport: { width: 1440, height: 900 }, entry: layout.entry.desktop },
    { viewport: { width: 390, height: 844 }, entry: layout.entry.mobile },
  ];
  const keys = new Set<string>();

  for (const { viewport, entry } of configurations) {
    const halfWidth = viewport.width / entry.zoom / 2 + 200;
    const halfHeight = viewport.height / entry.zoom / 2 + 200;
    const left = entry.x - halfWidth;
    const right = entry.x + halfWidth;
    const top = entry.y - halfHeight;
    const bottom = entry.y + halfHeight;
    for (const layer of layout.layers) {
      if (layer.x < right
        && layer.x + layer.width > left
        && layer.y < bottom
        && layer.y + layer.height > top) {
        keys.add(layer.asset);
      }
    }
  }

  return keys;
}

function useModalFocus<T extends HTMLElement>(
  visible: boolean,
  onClose: () => void,
  dialogRef: RefObject<HTMLElement | null>,
  initialFocusRef: RefObject<T | null>,
) {
  useEffect(() => {
    if (!visible) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const focusFrame = requestAnimationFrame(() => {
      initialFocusRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>('button, a[href], input, textarea, select, [tabindex]:not([tabindex="-1"])'),
      ).filter((element) => !element.hasAttribute('disabled'));
      const first = focusable[0];
      const last = focusable.at(-1);

      if (!first || !last) return;
      if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [dialogRef, initialFocusRef, onClose, visible]);
}

function GithubIcon() {
  return (
    <svg className="github-icon" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.6-.18-3.28-.8-3.28-3.56 0-.88.31-1.6.82-2.16-.08-.2-.36-1.02.08-2.13 0 0 .67-.21 2.2.82A7.66 7.66 0 0 1 8 4.58c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.11.16 1.93.08 2.13.51.56.82 1.28.82 2.16 0 2.77-1.69 3.38-3.3 3.56.29.25.54.74.54 1.5 0 1.08-.01 1.95-.01 2.22 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

interface DialogToplineProps {
  eyebrow: string;
  label: string;
  closeLabel: string;
  onClose: () => void;
  closeRef?: RefObject<HTMLButtonElement | null>;
  avatarSrc?: string;
  avatarAlt?: string;
}

function DialogTopline({
  eyebrow,
  label,
  closeLabel,
  onClose,
  closeRef,
  avatarSrc,
  avatarAlt,
}: DialogToplineProps) {
  return (
    <div className="field-dialog__topline">
      <div className={`field-dialog__identity${avatarSrc ? ' has-photo' : ''}`}>
        {avatarSrc && (
          <img
            className="field-dialog__portrait"
            src={avatarSrc}
            alt={avatarAlt}
            width="112"
            height="112"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        )}
        <p>
          <span>{eyebrow}</span>
          <strong>{label}</strong>
        </p>
      </div>
      <button
        className="field-dialog__close"
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
      >
        <span className="field-dialog__close-mark" aria-hidden="true" />
      </button>
    </div>
  );
}

function PortfolioIntroduction({
  visible,
  onDismiss,
  onOpenContact,
}: PortfolioIntroductionProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  useModalFocus(visible, onDismiss, dialogRef, continueRef);

  return (
    <section
      className={`portfolio-intro${visible ? ' is-visible' : ''}`}
      aria-hidden={!visible}
      onClick={onDismiss}
    >
      <article
        className="field-dialog__panel portfolio-intro__panel"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="portfolio-intro-title"
        aria-describedby="portfolio-intro-summary"
        onClick={(event) => event.stopPropagation()}
      >
        <DialogTopline
          eyebrow="About"
          label="Rafael Milewski"
          closeLabel="Close introduction"
          onClose={onDismiss}
          avatarSrc={GITHUB_AVATAR_URL}
          avatarAlt="Rafael Milewski"
        />
        <div className="portfolio-intro__copy">
          <p className="portfolio-intro__eyebrow">
            Full-stack engineer · Tech Director · Open-source builder
          </p>
          <h2 id="portfolio-intro-title">I build software from the interface to the machine.</h2>
          <p className="portfolio-intro__summary" id="portfolio-intro-summary">
            I’m Rafael Milewski, a full-stack engineer and Tech Director based in China for more
            than a decade. My primary work is in PHP and Rust, alongside open-source software,
            embedded systems, and applied AI.
          </p>
          <div className="portfolio-intro__details">
            <section>
              <p>About this portfolio</p>
              <p>
                Explore a tiny world of software, infrastructure, hardware, design, and personal
                interests. Tap illustrated objects to open field notes.
              </p>
            </section>
            <section>
              <p>Contact</p>
              <p>
                Email is the direct contact route. My GitHub profile links to the public work
                represented throughout this world.
              </p>
            </section>
          </div>
          <div className="portfolio-intro__actions">
            <button className="is-primary" ref={continueRef} type="button" onClick={onDismiss}>
              <span>View my tech stack</span>
              <span aria-hidden="true">→</span>
            </button>
            <a href={GITHUB_PROFILE_URL} target="_blank" rel="noreferrer">
              <GithubIcon />
              <span>GitHub profile</span>
              <span aria-hidden="true">↗</span>
            </a>
            <button type="button" onClick={onOpenContact}>
              <span>Contact</span>
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}

function ContactDialog({ visible, onClose }: ContactDialogProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLButtonElement>(null);
  const [emailCopyStatus, setEmailCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  useModalFocus(visible, onClose, dialogRef, copyRef);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setEmailCopyStatus('copied');
    } catch {
      setEmailCopyStatus('failed');
    }
    window.setTimeout(() => setEmailCopyStatus('idle'), 1800);
  };

  return (
    <section
      className={`contact-dialog${visible ? ' is-visible' : ''}`}
      aria-hidden={!visible}
      onClick={onClose}
    >
      <article
        className="field-dialog__panel contact-dialog__panel"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-dialog-title"
        aria-describedby="contact-dialog-summary"
        onClick={(event) => event.stopPropagation()}
      >
        <DialogTopline
          eyebrow="Contact"
          label="Rafael Milewski"
          closeLabel="Close contact dialog"
          onClose={onClose}
        />
        <div className="contact-dialog__copy">
          <p className="contact-dialog__eyebrow">Direct contact</p>
          <h2 id="contact-dialog-title">Get in touch</h2>
          <p className="contact-dialog__summary" id="contact-dialog-summary">
            Email me directly, or visit GitHub for repositories and current open-source work.
          </p>
          <div className="contact-dialog__options">
            <a className="contact-dialog__option" href={`mailto:${CONTACT_EMAIL}`}>
              <span className="contact-dialog__option-mark" aria-hidden="true">@</span>
              <p>
                <strong>Email Rafael</strong>
                <span>{CONTACT_EMAIL}</span>
              </p>
              <span aria-hidden="true">↗</span>
            </a>
            <button
              className="contact-dialog__option"
              ref={copyRef}
              type="button"
              onClick={() => void copyEmail()}
              aria-live="polite"
            >
              <span className="contact-dialog__option-mark" aria-hidden="true">⧉</span>
              <p>
                <strong>
                  {emailCopyStatus === 'copied'
                    ? 'Copied'
                    : emailCopyStatus === 'failed' ? 'Copy failed' : 'Copy email'}
                </strong>
                <span>Place the address on your clipboard</span>
              </p>
              <span aria-hidden="true">+</span>
            </button>
            <a
              className="contact-dialog__option"
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noreferrer"
            >
              <span className="contact-dialog__option-mark" aria-hidden="true">
                <GithubIcon />
              </span>
              <p>
                <strong>GitHub profile</strong>
                <span>Repositories and current open-source work</span>
              </p>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </article>
    </section>
  );
}

function StoryDetail({ story, visible, onClose }: StoryDetailProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useModalFocus(visible, onClose, dialogRef, closeRef);

  return (
    <section
      className={`technology-detail${visible ? ' is-visible' : ''}`}
      aria-hidden={!visible}
      onClick={onClose}
    >
      <article
        className="field-dialog__panel technology-detail__panel"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-detail-title"
        aria-describedby="story-detail-summary"
        onClick={(event) => event.stopPropagation()}
      >
        <DialogTopline
          eyebrow="Field note"
          label={story.category}
          closeLabel={`Close ${story.title} field note`}
          onClose={onClose}
          closeRef={closeRef}
        />

        <div className="technology-detail__copy">
          <p className="technology-detail__eyebrow">
            {RELATIONSHIP_LABELS[story.relationship]}
          </p>
          <h2 id="story-detail-title">{story.title}</h2>
          <p className="technology-detail__summary" id="story-detail-summary">{story.summary}</p>

          <div className="technology-detail__experience">
            <section>
              <p>Where I use it</p>
              <p>{story.where}</p>
            </section>
            <section>
              <p>How I use it</p>
              <p>{story.how}</p>
            </section>
          </div>

          <p className="technology-detail__note">{story.note}</p>

          {story.media.length > 0 && (
            <section className="technology-detail__media" aria-label={`${story.title} project media`}>
              {story.media.map((media) => (
                <figure key={`${media.src}:${media.caption ?? media.alt}`}>
                  {media.href ? (
                    <a href={media.href} target="_blank" rel="noreferrer">
                      <img src={media.src} alt={media.alt} loading="lazy" decoding="async" />
                    </a>
                  ) : (
                    <img src={media.src} alt={media.alt} loading="lazy" decoding="async" />
                  )}
                  {media.caption && <figcaption>{media.caption}</figcaption>}
                </figure>
              ))}
            </section>
          )}

          {story.links.length > 0 && (
            <nav className="technology-detail__links" aria-label={`${story.title} selected work`}>
              {story.links.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                  {link.label}<span aria-hidden="true">↗</span>
                </a>
              ))}
            </nav>
          )}
        </div>
      </article>
    </section>
  );
}

export default function PortfolioCanvas({
  stories,
  layout: productionLayout,
  assets,
}: PortfolioCanvasProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const gestureRef = useRef<DragGesture | null>(null);
  const panRef = useRef<PanPosition>({ x: 0, y: 0 });
  const layoutRef = useRef<WorldLayout>(productionLayout);
  const canvasZoomRef = useRef(1);
  const inertiaFrameRef = useRef<number | null>(null);
  const detailTimerRef = useRef<number | null>(null);
  const focusFrameRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const suppressClickRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const entryInitializedRef = useRef(false);

  const [layout, setLayout] = useState<WorldLayout>(productionLayout);
  const [layoutReady, setLayoutReady] = useState(false);
  const [viewportMeasured, setViewportMeasured] = useState(false);
  const [canvasZoom, setCanvasZoom] = useState(1);
  const [viewport, setViewport] = useState({ width: 1440, height: 900 });
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [isFocusing, setIsFocusing] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  const [debugLayerId, setDebugLayerId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [introDismissed, setIntroDismissed] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [worldStarted, setWorldStarted] = useState(false);
  const [revealHotspots, setRevealHotspots] = useState(false);
  const [hasOpenedStory, setHasOpenedStory] = useState(false);
  const [coarsePointer, setCoarsePointer] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [criticalLoad, setCriticalLoad] = useState<{
    status: 'idle' | 'loading' | 'ready' | 'error';
    assetKey?: string;
  }>({ status: 'idle' });

  const storyById = useMemo(
    () => new Map(stories.map((story) => [story.id, story])),
    [stories],
  );
  const criticalAssetKeySet = useMemo(
    () => criticalAssetKeys(productionLayout),
    [productionLayout],
  );
  const hotspotEntries = useMemo(
    () => layout.layers.flatMap((layer) => layer.hotspots.map((hotspot) => ({
      layer,
      hotspot,
      left: layer.x + layer.width * hotspot.x / 100,
      top: layer.y + layer.height * hotspot.y / 100,
      width: layer.width * hotspot.width / 100,
      height: layer.height * hotspot.height / 100,
    }))),
    [layout],
  );
  const selectedStory = selectedStoryId ? storyById.get(selectedStoryId) : undefined;
  const debugLayer = debugLayerId
    ? layout.layers.find((layer) => layer.id === debugLayerId)
    : undefined;
  const debugLayerIndex = debugLayer
    ? layout.layers.findIndex((layer) => layer.id === debugLayer.id)
    : -1;
  const debugAsset = debugLayer ? assets[debugLayer.asset] : undefined;
  const debugScalePercentage = debugLayer && debugAsset
    ? Math.round(debugLayer.width / debugAsset.width * 100)
    : 100;
  const debugMinimumScale = debugLayer && debugAsset
    ? Math.ceil(Math.max(
        10,
        ...debugLayer.hotspots.flatMap((hotspot) => [
          100 * 158 / (debugAsset.width * hotspot.width / 100),
          100 * 158 / (debugAsset.height * hotspot.height / 100),
        ]),
      ))
    : 10;
  const minCanvasZoom = minimumCanvasZoom(viewport);
  const tileCoordinates = [
    { column: 0, row: 0 },
    { column: 1, row: 0 },
    { column: 0, row: 1 },
    { column: 1, row: 1 },
  ] as const;

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 2200);
  }, []);

  const applyPan = useCallback((next: PanPosition) => {
    panRef.current = next;
    if (!worldRef.current) return;

    const zoom = canvasZoomRef.current;
    const width = WORLD_WIDTH * zoom;
    const height = WORLD_HEIGHT * zoom;
    const offsetX = modulo(next.x, width) - width;
    const offsetY = modulo(next.y, height) - height;
    worldRef.current.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${zoom})`;
  }, []);

  const updateCanvasZoom = useCallback((requestedZoom: number, anchor?: PanPosition) => {
    const currentViewport = {
      width: viewportRef.current?.clientWidth ?? window.innerWidth,
      height: viewportRef.current?.clientHeight ?? window.innerHeight,
    };
    const nextZoom = Math.round(
      Math.min(
        MAX_CANVAS_ZOOM,
        Math.max(minimumCanvasZoom(currentViewport), requestedZoom),
      ) * 1000,
    ) / 1000;
    const currentZoom = canvasZoomRef.current;
    if (nextZoom === currentZoom) return;

    const pivot = anchor ?? {
      x: currentViewport.width / 2,
      y: currentViewport.height / 2,
    };
    const ratio = nextZoom / currentZoom;
    const currentPan = panRef.current;
    canvasZoomRef.current = nextZoom;
    setCanvasZoom(nextZoom);
    applyPan({
      x: pivot.x - (pivot.x - currentPan.x) * ratio,
      y: pivot.y - (pivot.y - currentPan.y) * ratio,
    });
  }, [applyPan]);

  const commitLayout = useCallback((next: WorldLayout, persist = false) => {
    layoutRef.current = next;
    setLayout(next);
    applyPan(panRef.current);
    if (persist) localStorage.setItem(WORLD_STORAGE_KEY, JSON.stringify(next));
  }, [applyPan]);

  const stopInertia = useCallback(() => {
    if (inertiaFrameRef.current === null) return;
    cancelAnimationFrame(inertiaFrameRef.current);
    inertiaFrameRef.current = null;
  }, []);

  const stopFocusAnimation = useCallback(() => {
    if (focusFrameRef.current === null) return;
    cancelAnimationFrame(focusFrameRef.current);
    focusFrameRef.current = null;
  }, []);

  const animateFocusPan = useCallback((target: PanPosition, onComplete: () => void) => {
    stopFocusAnimation();
    if (reducedMotionRef.current) {
      applyPan(target);
      onComplete();
      return;
    }

    const start = { ...panRef.current };
    let startedAt: number | null = null;
    const animate = (time: number) => {
      if (startedAt === null) startedAt = time;
      const progress = Math.min((time - startedAt) / FOCUS_DURATION, 1);
      const eased = 1 - (1 - progress) ** 3;
      applyPan({
        x: start.x + (target.x - start.x) * eased,
        y: start.y + (target.y - start.y) * eased,
      });

      if (progress < 1) {
        focusFrameRef.current = requestAnimationFrame(animate);
      } else {
        focusFrameRef.current = null;
        onComplete();
      }
    };
    focusFrameRef.current = requestAnimationFrame(animate);
  }, [applyPan, stopFocusAnimation]);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(pointer: coarse)');
    const updateEnvironment = () => {
      reducedMotionRef.current = motionQuery.matches;
      setCoarsePointer(pointerQuery.matches);
      setViewport({ width: window.innerWidth, height: window.innerHeight });
      setViewportMeasured(true);
    };
    updateEnvironment();
    motionQuery.addEventListener('change', updateEnvironment);
    pointerQuery.addEventListener('change', updateEnvironment);
    window.addEventListener('resize', updateEnvironment, { passive: true });

    return () => {
      motionQuery.removeEventListener('change', updateEnvironment);
      pointerQuery.removeEventListener('change', updateEnvironment);
      window.removeEventListener('resize', updateEnvironment);
    };
  }, []);

  useEffect(() => {
    let next = productionLayout;
    const stored = localStorage.getItem(WORLD_STORAGE_KEY);
    if (stored) {
      try {
        const parsed: unknown = JSON.parse(stored);
        if (isWorldLayout(parsed, stories, assets)) {
          next = parsed;
        } else {
          localStorage.removeItem(WORLD_STORAGE_KEY);
        }
      } catch {
        localStorage.removeItem(WORLD_STORAGE_KEY);
      }
    }
    commitLayout(next);
    setLayoutReady(true);
  }, [assets, commitLayout, productionLayout, stories]);

  useEffect(() => {
    if (!worldStarted || !layoutReady || !viewportMeasured) return;
    if (!entryInitializedRef.current) {
      const entry = viewport.width <= 720 ? layout.entry.mobile : layout.entry.desktop;
      const zoom = Math.min(
        MAX_CANVAS_ZOOM,
        Math.max(minimumCanvasZoom(viewport), entry.zoom),
      );
      canvasZoomRef.current = zoom;
      setCanvasZoom(zoom);
      applyPan({
        x: viewport.width / 2 - entry.x * zoom,
        y: viewport.height / 2 - entry.y * zoom,
      });
      entryInitializedRef.current = true;
      return;
    }

    if (canvasZoomRef.current < minimumCanvasZoom(viewport)) {
      updateCanvasZoom(minimumCanvasZoom(viewport));
    } else {
      applyPan(panRef.current);
    }
  }, [applyPan, layout.entry, layoutReady, updateCanvasZoom, viewport, viewportMeasured, worldStarted]);

  useEffect(() => {
    if (!worldStarted) return;
    let cancelled = false;
    setCriticalLoad({ status: 'loading' });

    const decodeAsset = async (assetKey: string) => {
      const image = new Image();
      image.src = assets[assetKey].url;
      try {
        await image.decode();
      } catch {
        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve();
          image.onerror = () => reject(new Error(assetKey));
          if (image.complete && image.naturalWidth > 0) resolve();
        });
      }
    };

    Promise.all([...criticalAssetKeySet].map(async (assetKey) => {
      try {
        await decodeAsset(assetKey);
      } catch {
        throw new Error(assetKey);
      }
    })).then(() => {
      if (!cancelled) setCriticalLoad({ status: 'ready' });
    }).catch((reason: unknown) => {
      if (!cancelled) {
        setCriticalLoad({
          status: 'error',
          assetKey: reason instanceof Error ? reason.message : 'unknown asset',
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [assets, criticalAssetKeySet, worldStarted]);

  useEffect(() => () => {
    if (inertiaFrameRef.current !== null) cancelAnimationFrame(inertiaFrameRef.current);
    if (focusFrameRef.current !== null) cancelAnimationFrame(focusFrameRef.current);
    if (detailTimerRef.current !== null) window.clearTimeout(detailTimerRef.current);
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
  }, []);

  const openStory = useCallback((storyId: string, targetCenter?: PanPosition) => {
    if (debugMode || suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    const entry = hotspotEntries.find(({ hotspot }) => hotspot.storyId === storyId);
    if (!entry) return;

    stopInertia();
    stopFocusAnimation();
    let origin = targetCenter;
    if (!origin) {
      const candidates = Array.from(
        document.querySelectorAll<HTMLElement>(`[data-story-id="${CSS.escape(storyId)}"]`),
      );
      const closest = candidates
        .map((element) => element.getBoundingClientRect())
        .filter((rect) => rect.right > 0
          && rect.bottom > 0
          && rect.left < viewport.width
          && rect.top < viewport.height)
        .sort((first, second) => {
          const firstDistance = Math.hypot(
            first.left + first.width / 2 - viewport.width / 2,
            first.top + first.height / 2 - viewport.height / 2,
          );
          const secondDistance = Math.hypot(
            second.left + second.width / 2 - viewport.width / 2,
            second.top + second.height / 2 - viewport.height / 2,
          );
          return firstDistance - secondDistance;
        })[0];
      if (closest) {
        origin = {
          x: closest.left + closest.width / 2,
          y: closest.top + closest.height / 2,
        };
      }
    }

    const zoom = canvasZoomRef.current;
    const boxWidth = entry.width * zoom;
    const boxHeight = entry.height * zoom;
    const sideDetail = usesSideDetail(viewport);
    const unobscured = sideDetail
      ? { left: 0, top: 0, right: viewport.width * DESKTOP_PANEL_LEFT_RATIO, bottom: viewport.height }
      : { left: 0, top: 0, right: viewport.width, bottom: viewport.height * MOBILE_PANEL_TOP_RATIO };
    const desiredX = sideDetail ? viewport.width * 0.215 : viewport.width / 2;
    const desiredY = sideDetail ? viewport.height / 2 : viewport.height * 0.23;
    const minimumX = unobscured.left + 16 + boxWidth / 2;
    const maximumX = unobscured.right - 16 - boxWidth / 2;
    const minimumY = unobscured.top + 16 + boxHeight / 2;
    const maximumY = unobscured.bottom - 16 - boxHeight / 2;
    const focusX = minimumX <= maximumX
      ? Math.min(maximumX, Math.max(minimumX, desiredX))
      : (unobscured.left + unobscured.right) / 2;
    const focusY = minimumY <= maximumY
      ? Math.min(maximumY, Math.max(minimumY, desiredY))
      : (unobscured.top + unobscured.bottom) / 2;
    const focusTarget = origin
      ? {
          x: panRef.current.x + focusX - origin.x,
          y: panRef.current.y + focusY - origin.y,
        }
      : null;

    if (detailTimerRef.current !== null) window.clearTimeout(detailTimerRef.current);
    setHasOpenedStory(true);
    setSelectedStoryId(storyId);
    setDetailVisible(false);
    setIsFocusing(true);
    requestAnimationFrame(() => {
      const completeFocus = () => {
        setIsFocusing(false);
        setDetailVisible(true);
      };
      if (focusTarget) animateFocusPan(focusTarget, completeFocus);
      else completeFocus();
    });
  }, [
    animateFocusPan,
    debugMode,
    hotspotEntries,
    stopFocusAnimation,
    stopInertia,
    viewport,
  ]);

  const closeStory = useCallback(() => {
    stopFocusAnimation();
    setDetailVisible(false);
    setIsFocusing(false);
    if (detailTimerRef.current !== null) window.clearTimeout(detailTimerRef.current);
    detailTimerRef.current = window.setTimeout(() => {
      setSelectedStoryId(null);
      detailTimerRef.current = null;
    }, reducedMotionRef.current ? 0 : DETAIL_DURATION);
  }, [stopFocusAnimation]);

  const beginGesture = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const element = event.target instanceof Element ? event.target : null;
    const storyTarget = element?.closest<HTMLElement>('[data-story-id]');
    const debugTarget = debugMode
      ? element?.closest<HTMLElement>('[data-debug-layer-id]')
      : null;
    const storyId = storyTarget?.dataset.storyId;
    const layerId = storyTarget?.dataset.layerId ?? debugTarget?.dataset.debugLayerId;
    const startLayer = layerId
      ? layoutRef.current.layers.find((layer) => layer.id === layerId)
      : undefined;
    const targetRect = storyTarget?.getBoundingClientRect();

    stopInertia();
    if (debugMode && layerId) setDebugLayerId(layerId);
    suppressClickRef.current = false;
    viewportRef.current?.setPointerCapture(event.pointerId);
    gestureRef.current = {
      pointerId: event.pointerId,
      mode: debugMode && startLayer ? 'layer' : 'pan',
      layerId,
      storyId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      lastClientX: event.clientX,
      lastClientY: event.clientY,
      lastTime: performance.now(),
      startPan: { ...panRef.current },
      startLayer: startLayer ? { ...startLayer } : undefined,
      targetCenter: targetRect
        ? { x: targetRect.left + targetRect.width / 2, y: targetRect.top + targetRect.height / 2 }
        : undefined,
      moved: false,
      velocityX: 0,
      velocityY: 0,
      threshold: event.pointerType === 'touch' || event.pointerType === 'pen'
        ? COARSE_DRAG_THRESHOLD
        : FINE_DRAG_THRESHOLD,
    };
    setIsDragging(true);
  };

  const moveGesture = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - gesture.startClientX;
    const deltaY = event.clientY - gesture.startClientY;
    if (Math.hypot(deltaX, deltaY) > gesture.threshold) {
      gesture.moved = true;
      suppressClickRef.current = true;
    }

    const now = performance.now();
    const elapsed = Math.max(now - gesture.lastTime, 1);
    gesture.velocityX = (event.clientX - gesture.lastClientX) / elapsed;
    gesture.velocityY = (event.clientY - gesture.lastClientY) / elapsed;
    gesture.lastClientX = event.clientX;
    gesture.lastClientY = event.clientY;
    gesture.lastTime = now;

    if (gesture.mode === 'pan') {
      applyPan({
        x: gesture.startPan.x + deltaX,
        y: gesture.startPan.y + deltaY,
      });
      return;
    }

    if (!gesture.layerId || !gesture.startLayer) return;
    const movedLayer = {
      ...gesture.startLayer,
      x: Math.min(
        WORLD_WIDTH - gesture.startLayer.width,
        Math.max(0, gesture.startLayer.x + deltaX / canvasZoomRef.current),
      ),
      y: Math.min(
        WORLD_HEIGHT - gesture.startLayer.height,
        Math.max(0, gesture.startLayer.y + deltaY / canvasZoomRef.current),
      ),
    };
    commitLayout({
      ...layoutRef.current,
      layers: layoutRef.current.layers.map((layer) =>
        layer.id === gesture.layerId ? movedLayer : layer),
    });
  };

  const endGesture = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    if (viewportRef.current?.hasPointerCapture(event.pointerId)) {
      viewportRef.current.releasePointerCapture(event.pointerId);
    }
    gestureRef.current = null;
    setIsDragging(false);

    if (event.type === 'pointercancel') {
      suppressClickRef.current = true;
      return;
    }
    if (gesture.mode === 'layer') {
      localStorage.setItem(WORLD_STORAGE_KEY, JSON.stringify(layoutRef.current));
      showNotice('Layer position saved in this browser');
      return;
    }
    if (!gesture.moved && gesture.storyId) {
      const targetCenter = gesture.targetCenter
        ? {
            x: gesture.targetCenter.x + event.clientX - gesture.startClientX,
            y: gesture.targetCenter.y + event.clientY - gesture.startClientY,
          }
        : undefined;
      openStory(gesture.storyId, targetCenter);
      return;
    }

    const speed = Math.hypot(gesture.velocityX, gesture.velocityY);
    if (!gesture.moved || reducedMotionRef.current || speed < 0.08) return;
    let velocityX = gesture.velocityX;
    let velocityY = gesture.velocityY;
    let previousTime = performance.now();
    const glide = (time: number) => {
      const elapsed = Math.min(time - previousTime, 32);
      previousTime = time;
      applyPan({
        x: panRef.current.x + velocityX * elapsed,
        y: panRef.current.y + velocityY * elapsed,
      });
      const friction = Math.pow(0.91, elapsed / 16.67);
      velocityX *= friction;
      velocityY *= friction;
      if (Math.hypot(velocityX, velocityY) > 0.012) {
        inertiaFrameRef.current = requestAnimationFrame(glide);
      } else {
        inertiaFrameRef.current = null;
      }
    };
    inertiaFrameRef.current = requestAnimationFrame(glide);
  };

  const startWorld = useCallback(() => {
    setWorldStarted(true);
    setIntroDismissed(true);
  }, []);
  const showIntroduction = useCallback(() => {
    setContactOpen(false);
    setIntroDismissed(false);
  }, []);
  const openContact = useCallback(() => {
    setWorldStarted(true);
    setIntroDismissed(true);
    setContactOpen(true);
  }, []);
  const closeContact = useCallback(() => setContactOpen(false), []);

  const centerHotspot = (storyId: string) => {
    const entry = hotspotEntries.find(({ hotspot }) => hotspot.storyId === storyId);
    if (!entry) return;
    const zoom = canvasZoomRef.current;
    applyPan({
      x: viewport.width / 2 - (entry.left + entry.width / 2) * zoom,
      y: viewport.height / 2 - (entry.top + entry.height / 2) * zoom,
    });
  };

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (!introDismissed || contactOpen) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'q') {
        event.preventDefault();
        stopFocusAnimation();
        setDebugMode((current) => !current);
        setDebugLayerId(null);
        setSelectedStoryId(null);
        setDetailVisible(false);
        setIsFocusing(false);
        showNotice('Layout editor toggled');
        return;
      }

      if (selectedStoryId || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLInputElement
        || target instanceof HTMLTextAreaElement
        || target instanceof HTMLSelectElement
        || target instanceof HTMLAnchorElement) return;
      const movement: Record<string, PanPosition> = {
        ArrowLeft: { x: PAN_STEP, y: 0 },
        ArrowRight: { x: -PAN_STEP, y: 0 },
        ArrowUp: { x: 0, y: PAN_STEP },
        ArrowDown: { x: 0, y: -PAN_STEP },
      };
      const delta = movement[event.key];
      if (!delta) return;
      event.preventDefault();
      stopInertia();
      applyPan({ x: panRef.current.x + delta.x, y: panRef.current.y + delta.y });
    };

    document.addEventListener('keydown', handleShortcut, true);
    return () => document.removeEventListener('keydown', handleShortcut, true);
  }, [
    applyPan,
    contactOpen,
    introDismissed,
    selectedStoryId,
    showNotice,
    stopFocusAnimation,
    stopInertia,
  ]);

  const resizeSelectedLayer = (requestedPercentage: number) => {
    const current = layoutRef.current;
    const selected = current.layers.find((layer) => layer.id === debugLayerId);
    if (!selected) return;
    const source = assets[selected.asset];
    const minimum = Math.ceil(Math.max(
      10,
      ...selected.hotspots.flatMap((hotspot) => [
        100 * 158 / (source.width * hotspot.width / 100),
        100 * 158 / (source.height * hotspot.height / 100),
      ]),
    ));
    const percentage = Math.min(160, Math.max(minimum, Math.round(requestedPercentage)));
    let width = source.width * percentage / 100;
    let height = source.height * percentage / 100;
    const fitScale = Math.min(1, WORLD_WIDTH / width, WORLD_HEIGHT / height);
    width *= fitScale;
    height *= fitScale;
    const centerX = selected.x + selected.width / 2;
    const centerY = selected.y + selected.height / 2;
    const resized = {
      ...selected,
      x: Math.min(WORLD_WIDTH - width, Math.max(0, centerX - width / 2)),
      y: Math.min(WORLD_HEIGHT - height, Math.max(0, centerY - height / 2)),
      width,
      height,
    };
    commitLayout({
      ...current,
      layers: current.layers.map((layer) => layer.id === selected.id ? resized : layer),
    }, true);
  };

  const moveSelectedLayer = (target: 'back' | 'front') => {
    const current = layoutRef.current;
    if (!debugLayerId) return;
    const currentIndex = current.layers.findIndex((layer) => layer.id === debugLayerId);
    const targetIndex = target === 'back' ? 0 : current.layers.length - 1;
    if (currentIndex < 0 || currentIndex === targetIndex) return;
    const layers = [...current.layers];
    const [selected] = layers.splice(currentIndex, 1);
    if (target === 'back') layers.unshift(selected);
    else layers.push(selected);
    commitLayout({ ...current, layers }, true);
  };

  const exportLayout = () => {
    const blob = new Blob([`${JSON.stringify(layoutRef.current, null, 2)}\n`], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const download = document.createElement('a');
    download.href = url;
    download.download = 'world-layout.json';
    download.click();
    URL.revokeObjectURL(url);
    showNotice('world-layout.json exported');
  };

  const importLayout = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setEditorError(null);
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isWorldLayout(parsed, stories, assets)) {
        throw new Error('That file is not a version 3 world layout.');
      }
      commitLayout(parsed, true);
      setDebugLayerId(null);
      showNotice('world-layout.json imported');
    } catch (reason) {
      setEditorError(
        reason instanceof SyntaxError
          ? 'The world layout file could not be read.'
          : reason instanceof Error ? reason.message : 'That file is not a version 3 world layout.',
      );
    }
  };

  const handleCanvasWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    if (event.deltaY === 0) return;
    event.preventDefault();
    if (debugMode && debugLayerId && !event.ctrlKey) {
      resizeSelectedLayer(debugScalePercentage + (event.deltaY < 0 ? 5 : -5));
      return;
    }
    updateCanvasZoom(
      canvasZoomRef.current * Math.exp(-event.deltaY * 0.0015),
      { x: event.clientX, y: event.clientY },
    );
  };

  const laterAssetError = (layer: WorldLayer) => {
    if (!criticalAssetKeySet.has(layer.asset)) {
      showNotice(`Artwork for ${layer.id} could not be loaded.`);
    }
  };
  const criticalErrorLayer = criticalLoad.assetKey
    ? layout.layers.find((layer) => layer.asset === criticalLoad.assetKey)?.id
      ?? criticalLoad.assetKey
    : undefined;
  const showAutomaticMarkers = coarsePointer && !hasOpenedStory && !revealHotspots;

  return (
    <main
      className={`portfolio-shell${!introDismissed ? ' is-intro-open' : ''}${contactOpen ? ' is-contact-open' : ''}${debugMode ? ' is-debugging' : ''}${isDragging ? ' is-dragging' : ''}${isFocusing ? ' is-focusing' : ''}${detailVisible ? ' is-detail-open' : ''}${revealHotspots ? ' is-revealing-hotspots' : ''}${showAutomaticMarkers ? ' has-automatic-markers' : ''}${usesSideDetail(viewport) ? ' uses-side-detail' : ''}`}
      style={{ '--inverse-canvas-zoom': 1 / canvasZoom } as CSSProperties}
    >
      <header className="canvas-header">
        <div className="canvas-header__identity">
          <span className="canvas-header__mark" aria-hidden="true">M</span>
          <div>
            <p><strong>Rafael Milewski</strong><span> · working index</span></p>
            <h1>Tiny world field notes</h1>
          </div>
        </div>
        <div className="canvas-header__status" aria-label={`${stories.length} field notes in an infinite world`}>
          <span>{stories.length} field notes</span>
          <span>Infinite world</span>
        </div>
      </header>

      <div
        className="canvas-viewport"
        ref={viewportRef}
        onPointerDown={beginGesture}
        onPointerMove={moveGesture}
        onPointerUp={endGesture}
        onPointerCancel={endGesture}
        onWheel={handleCanvasWheel}
        aria-label="Infinite isometric tiny world. Drag to explore or use the arrow keys."
      >
        {worldStarted && layoutReady && (
          <div className="canvas-world" ref={worldRef}>
            {tileCoordinates.map(({ column, row }) => {
              const keyboardCopy = column === 0 && row === 0;
              return (
                <div
                  className="canvas-tile"
                  key={`${column}:${row}`}
                  style={{
                    width: WORLD_WIDTH,
                    height: WORLD_HEIGHT,
                    left: column * WORLD_WIDTH,
                    top: row * WORLD_HEIGHT,
                  }}
                  aria-hidden={keyboardCopy ? undefined : true}
                >
                  <div className="world-image-plane" aria-hidden="true">
                    {layout.layers.map((layer, layerIndex) => (
                      <div
                        className={`world-layer${layer.id === debugLayerId ? ' is-debug-selected' : ''}`}
                        data-layer-id={layer.id}
                        key={layer.id}
                        style={{
                          left: layer.x,
                          top: layer.y,
                          width: layer.width,
                          height: layer.height,
                          '--world-layer-index': layerIndex + 1,
                        } as CSSProperties}
                      >
                        <img
                          src={assets[layer.asset].url}
                          alt=""
                          draggable={false}
                          loading={criticalAssetKeySet.has(layer.asset) ? 'eager' : 'lazy'}
                          decoding="async"
                          onError={() => laterAssetError(layer)}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="world-hotspot-plane">
                    {debugMode && layout.layers.map((layer) => (
                      <div
                        className="debug-layer-hitbox"
                        data-debug-layer-id={layer.id}
                        key={`debug:${layer.id}`}
                        style={{
                          left: layer.x,
                          top: layer.y,
                          width: layer.width,
                          height: layer.height,
                        }}
                      />
                    ))}
                    {hotspotEntries.map(({ layer, hotspot, left, top, width, height }) => {
                      const story = storyById.get(hotspot.storyId);
                      if (!story) return null;
                      return (
                        <button
                          className={`story-hotspot is-${hotspot.shape}${hotspot.storyId === selectedStoryId ? ' is-selected' : ''}${layer.id === debugLayerId ? ' is-debug-selected' : ''}`}
                          key={`${layer.id}:${hotspot.storyId}`}
                          type="button"
                          data-layer-id={layer.id}
                          data-story-id={hotspot.storyId}
                          aria-label={`Open ${story.title} field note`}
                          tabIndex={keyboardCopy ? 0 : -1}
                          onFocus={keyboardCopy ? (event) => {
                            if (event.currentTarget.matches(':focus-visible')) {
                              centerHotspot(hotspot.storyId);
                            }
                          } : undefined}
                          onClick={(event) => {
                            if (event.detail === 0) openStory(hotspot.storyId);
                          }}
                          style={{ left, top, width, height }}
                        >
                          <span className="story-hotspot__ring" aria-hidden="true" />
                          <span className="story-hotspot__marker" aria-hidden="true" />
                          <span className="story-hotspot__tooltip">{story.title}</span>
                          {debugMode && (
                            <span className="hotspot-subject-box">
                              <span>{story.title}</span>
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button
        className="canvas-reveal"
        type="button"
        onClick={() => setRevealHotspots((current) => !current)}
        aria-pressed={revealHotspots}
      >
        {revealHotspots ? 'Hide field notes' : 'Reveal field notes'}
      </button>

      <nav className="canvas-zoom" aria-label="Canvas zoom">
        <button
          type="button"
          onClick={() => updateCanvasZoom(canvasZoom - CANVAS_ZOOM_STEP)}
          disabled={canvasZoom <= minCanvasZoom}
          aria-label="Zoom canvas out"
        >−</button>
        <output aria-label={`Canvas zoom ${Math.round(canvasZoom * 100)} percent`}>
          {Math.round(canvasZoom * 100)}%
        </output>
        <button
          type="button"
          onClick={() => updateCanvasZoom(canvasZoom + CANVAS_ZOOM_STEP)}
          disabled={canvasZoom >= MAX_CANVAS_ZOOM}
          aria-label="Zoom canvas in"
        >+</button>
      </nav>

      <footer className="canvas-footer">
        <p>Drag to explore · Tap objects to read their stories</p>
        <p>Ctrl + Q <span>layout editor</span></p>
      </footer>

      <nav className="canvas-actions" aria-label="Portfolio">
        <button type="button" onClick={showIntroduction}>About</button>
        <a href={GITHUB_PROFILE_URL} target="_blank" rel="noreferrer">
          <GithubIcon />
          <span>GitHub</span>
        </a>
        <button type="button" onClick={openContact}>Contact</button>
      </nav>

      <PortfolioIntroduction
        visible={!introDismissed}
        onDismiss={startWorld}
        onOpenContact={openContact}
      />
      <ContactDialog visible={contactOpen} onClose={closeContact} />

      {debugMode && (
        <aside className="debug-panel" aria-label="Layout editor">
          <div className="debug-panel__heading">
            <div>
              <span className="debug-panel__pulse" />
              <p>World layout editor</p>
            </div>
            <button type="button" onClick={() => {
              setDebugMode(false);
              setDebugLayerId(null);
            }} aria-label="Close layout editor">×</button>
          </div>
          <p className="debug-panel__instructions">
            Fixed 5120 × 3520 field. Select a layer, drag it in the world, resize at its source
            aspect ratio, reorder it, or export the complete <code>world-layout.json</code>.
            Hotspot and subject boxes remain attached to their layer.
          </p>
          <label className="debug-panel__layer-picker">
            <span>Layer</span>
            <select
              value={debugLayerId ?? ''}
              onChange={(event) => setDebugLayerId(event.target.value || null)}
            >
              <option value="">Select a layer</option>
              {layout.layers.map((layer) => (
                <option key={layer.id} value={layer.id}>{layer.id} · {layer.asset}</option>
              ))}
            </select>
          </label>
          {debugLayer && debugAsset ? (
            <div className="debug-panel__selection">
              <div className="debug-panel__selection-heading">
                <span>Selected</span>
                <strong>{debugLayer.id}</strong>
                <output>{debugScalePercentage}%</output>
              </div>
              <p className="debug-panel__dimensions">
                {Math.round(debugLayer.x)}, {Math.round(debugLayer.y)} ·{' '}
                {Math.round(debugLayer.width)} × {Math.round(debugLayer.height)}
              </p>
              <div className="debug-panel__resize">
                <button
                  type="button"
                  onClick={() => resizeSelectedLayer(debugScalePercentage - 5)}
                  aria-label={`Make ${debugLayer.id} smaller`}
                >−</button>
                <input
                  type="range"
                  min={debugMinimumScale}
                  max="160"
                  step="1"
                  value={Math.max(debugMinimumScale, debugScalePercentage)}
                  onChange={(event) => resizeSelectedLayer(Number(event.target.value))}
                  aria-label={`Resize ${debugLayer.id}`}
                />
                <button
                  type="button"
                  onClick={() => resizeSelectedLayer(debugScalePercentage + 5)}
                  aria-label={`Make ${debugLayer.id} larger`}
                >+</button>
              </div>
              <div className="debug-panel__layers">
                <button
                  type="button"
                  onClick={() => moveSelectedLayer('back')}
                  disabled={debugLayerIndex <= 0}
                >Send to back</button>
                <output>Layer {debugLayerIndex + 1} / {layout.layers.length}</output>
                <button
                  type="button"
                  onClick={() => moveSelectedLayer('front')}
                  disabled={debugLayerIndex >= layout.layers.length - 1}
                >Bring to front</button>
              </div>
            </div>
          ) : (
            <p className="debug-panel__empty">Select a layer to move, resize, or reorder it.</p>
          )}
          <div className="debug-panel__actions">
            <button type="button" onClick={exportLayout}>Export JSON</button>
            <button type="button" onClick={() => fileInputRef.current?.click()}>Import JSON</button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={importLayout}
            hidden
          />
          {editorError && <p className="debug-panel__error" role="alert">{editorError}</p>}
          <p className="debug-panel__meta">
            Fixed field · aspect-locked layers · v{WORLD_VERSION}
          </p>
        </aside>
      )}

      {worldStarted && (criticalLoad.status === 'loading' || criticalLoad.status === 'error') && (
        <div
          className={`canvas-loader${criticalLoad.status === 'error' ? ' has-error' : ''}`}
          role={criticalLoad.status === 'error' ? 'alert' : 'status'}
        >
          <span aria-hidden="true" />
          <p>
            {criticalLoad.status === 'error'
              ? `Critical artwork failed to load: ${criticalErrorLayer}`
              : 'Loading the entry districts'}
          </p>
          {criticalLoad.status === 'error' && (
            <button type="button" onClick={() => window.location.reload()}>Reload</button>
          )}
        </div>
      )}

      {notice && <div className="canvas-notice" role="status">{notice}</div>}

      {selectedStory && (
        <StoryDetail story={selectedStory} visible={detailVisible} onClose={closeStory} />
      )}
    </main>
  );
}
