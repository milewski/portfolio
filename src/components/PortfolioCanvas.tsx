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
import projectLayoutData from '../data/placements.json';
import type { Technology } from '../data/technologies';
import {
  DEFAULT_CANVAS_HEIGHT,
  DEFAULT_CANVAS_WIDTH,
  isLayoutFile,
  LAYOUT_VERSION,
  packTechnologies,
  type LayoutFile,
  type Placement,
} from '../lib/packing';

const STORAGE_KEY = 'milewski-portfolio-layout-v2';
const DRAG_THRESHOLD = 5;
const DETAIL_DURATION = 420;
const FOCUS_DURATION = 560;
const DETAIL_MAX_ARTWORK_SCALE = 1.14;
const DESKTOP_PANEL_LEFT_RATIO = 0.43;
const MOBILE_PANEL_TOP_RATIO = 0.46;
const PAN_STEP = 72;
const MIN_CANVAS_ZOOM = 0.4;
const MAX_CANVAS_ZOOM = 2;
const CANVAS_ZOOM_STEP = 0.1;
const CONTACT_EMAIL = 'rafael.milewski@gmail.com';
const GITHUB_AVATAR_URL = 'https://avatars.githubusercontent.com/u/2874967?v=4';

interface PanPosition {
  x: number;
  y: number;
}

interface DragGesture {
  pointerId: number;
  mode: 'pan' | 'artwork';
  technologyId?: string;
  startClientX: number;
  startClientY: number;
  lastClientX: number;
  lastClientY: number;
  lastTime: number;
  startPan: PanPosition;
  startPlacement?: Placement;
  targetCenter?: PanPosition;
  moved: boolean;
  velocityX: number;
  velocityY: number;
}

interface TechnologyDetailProps {
  technology: Technology;
  visible: boolean;
  onClose: () => void;
}

interface PortfolioIntroductionProps {
  visible: boolean;
  onDismiss: () => void;
  onOpenChat: () => void;
}

interface PortfolioCanvasProps {
  technologies: Technology[];
}
interface TechnologyArtworkProps {
  technology: Technology;
  lazy?: boolean;
}

function TechnologyArtwork({ technology, lazy = false }: TechnologyArtworkProps) {
  const loading = lazy ? 'lazy' : undefined;

  if (technology.artworkFrames === 1) {
    return (
      <img
        src={technology.image}
        alt=""
        draggable={false}
        loading={loading}
        decoding="async"
      />
    );
  }

  return (
    <>
      <img
        className="technology-artwork__sprite-frame technology-artwork__sprite-frame--inactive"
        src={technology.image}
        alt=""
        draggable={false}
        loading={loading}
        decoding="async"
      />
      <img
        className="technology-artwork__sprite-frame technology-artwork__sprite-frame--active"
        src={technology.image}
        alt=""
        aria-hidden="true"
        draggable={false}
        loading={loading}
        decoding="async"
      />
    </>
  );
}


function modulo(value: number, modulus: number): number {
  return ((value % modulus) + modulus) % modulus;
}

function getDetailArtworkScale(
  placement: Placement | undefined,
  viewport: { width: number; height: number },
  canvasZoom: number,
): number {
  if (!placement) return DETAIL_MAX_ARTWORK_SCALE / canvasZoom;

  const isMobile = viewport.width <= 720;
  const maxWidth = isMobile
    ? viewport.width - 16
    : viewport.width * DESKTOP_PANEL_LEFT_RATIO - 52;
  const maxHeight = isMobile
    ? viewport.height * MOBILE_PANEL_TOP_RATIO - 24
    : viewport.height - 48;
  return Math.min(
    DETAIL_MAX_ARTWORK_SCALE / canvasZoom,
    Math.max(1, maxWidth) / (placement.width * canvasZoom),
    Math.max(1, maxHeight) / (placement.height * canvasZoom),
  );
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
    initialFocusRef.current?.focus({ preventScroll: true });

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
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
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
  onOpenChat,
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
          <p className="portfolio-intro__eyebrow">Full-stack engineer · Tech lead</p>
          <h2 id="portfolio-intro-title">I build software from the interface to the machine.</h2>
          <p className="portfolio-intro__summary" id="portfolio-intro-summary">
            I’m Rafael Milewski, a full-stack engineer and tech lead based in China for more than
            a decade. I build production software mainly with PHP and Rust, while exploring
            embedded systems and applied AI.
          </p>
          <div className="portfolio-intro__details">
            <section>
              <p>About this portfolio</p>
              <p>
                Each illustration represents a technology in my work. Choose one to see what I
                use it for, how I use it, and where it matters.
              </p>
            </section>
            <section>
              <p>Contact</p>
              <p>
                Open live chat to message me, or use the visible email option there to contact
                me directly.
              </p>
            </section>
          </div>
          <div className="portfolio-intro__actions">
            <button className="is-primary" ref={continueRef} type="button" onClick={onDismiss}>
              <span>View technologies</span>
              <span aria-hidden="true">→</span>
            </button>
            <a href="https://github.com/milewski" target="_blank" rel="noreferrer">
              <GithubIcon />
              <span>GitHub profile</span>
              <span aria-hidden="true">↗</span>
            </a>
            <button type="button" onClick={onOpenChat}>
              <span className="live-chat-dot" aria-hidden="true" />
              <span>Live chat</span>
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}

interface ChatMessage {
  id: string;
  role: 'system' | 'visitor';
  text: string;
}

interface ContactConsoleProps {
  visible: boolean;
  onClose: () => void;
}

function ContactConsole({ visible, onClose }: ContactConsoleProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const nextMessageIdRef = useRef(1);
  const [draft, setDraft] = useState('');
  const [emailCopyStatus, setEmailCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'relay-preview',
      role: 'system',
      text: 'Telegram relay preview. Messages stay in this browser until the backend is connected.',
    },
  ]);
  useModalFocus(visible, onClose, dialogRef, inputRef);

  useEffect(() => {
    if (!visible || !logRef.current) return;
    logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, visible]);

  const sendMessage = () => {
    const text = draft.trim();
    if (!text) return;

    const messageId = nextMessageIdRef.current;
    nextMessageIdRef.current += 1;
    setMessages((current) => [
      ...current,
      { id: `visitor-${messageId}`, role: 'visitor', text },
      {
        id: `system-${messageId}`,
        role: 'system',
        text: 'Preview queued. Telegram delivery is not connected yet, so this message remains in your browser.',
      },
    ]);
    setDraft('');
  };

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
      className={`contact-console${visible ? ' is-visible' : ''}`}
      aria-hidden={!visible}
      onClick={onClose}
    >
      <article
        className="contact-console__panel"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-console-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="contact-console__toolbar">
          <div className="contact-console__window-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="contact-console__tabs">
            <strong id="contact-console-title">Console</strong>
            <span>Telegram relay</span>
          </div>
          <div className="contact-console__status">
            <span aria-hidden="true" />
            Mock
          </div>
          <button className="contact-console__close" type="button" onClick={onClose} aria-label="Close live chat">
            <span className="field-dialog__close-mark" aria-hidden="true" />
          </button>
        </div>
        <div className="contact-console__email">
          <div>
            <small>Email Rafael directly</small>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>
          <button type="button" onClick={() => void copyEmail()} aria-live="polite">
            {emailCopyStatus === 'copied'
              ? 'Copied'
              : emailCopyStatus === 'failed' ? 'Copy failed' : 'Copy email'}
          </button>
        </div>
        <div className="contact-console__log" ref={logRef} role="log" aria-live="polite">
          {messages.map((message) => (
            <div className={`contact-console__message is-${message.role}`} key={message.id}>
              <span aria-hidden="true">{message.role === 'visitor' ? '›' : '●'}</span>
              <div>
                <small>{message.role === 'visitor' ? 'You' : 'Relay'}</small>
                <p>{message.text}</p>
              </div>
            </div>
          ))}
        </div>
        <form className="contact-console__composer" onSubmit={(event) => {
          event.preventDefault();
          sendMessage();
        }}>
          <span aria-hidden="true">›</span>
          <input
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label="Message for Rafael"
            placeholder="Type a message for Rafael…"
            autoComplete="off"
          />
          <button type="submit" disabled={!draft.trim()}>Send</button>
        </form>
        <p className="contact-console__disclaimer">
          UI preview · no message leaves this browser
        </p>
      </article>
    </section>
  );
}

function TechnologyDetail({ technology, visible, onClose }: TechnologyDetailProps) {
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
        aria-labelledby="technology-detail-title"
        aria-describedby="technology-detail-summary"
        onClick={(event) => event.stopPropagation()}
      >
        <DialogTopline
          eyebrow="Experience note"
          label={technology.category}
          closeLabel={`Close ${technology.title} note`}
          onClose={onClose}
          closeRef={closeRef}
        />

        <div className="technology-detail__copy">
          <p className="technology-detail__eyebrow">How this fits into my work</p>
          <h2 id="technology-detail-title">{technology.title}</h2>
          <p className="technology-detail__summary" id="technology-detail-summary">{technology.summary}</p>

          <div className="technology-detail__experience">
            <section>
              <p>Where I use it</p>
              <p>{technology.where}</p>
            </section>
            <section>
              <p>How I use it</p>
              <p>{technology.how}</p>
            </section>
          </div>

          <p className="technology-detail__note">{technology.note}</p>

          {technology.media.length > 0 && (
            <section className="technology-detail__media" aria-label={`${technology.title} project media`}>
              {technology.media.map((media) => (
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

          {technology.links.length > 0 && (
            <nav className="technology-detail__links" aria-label={`${technology.title} selected work`}>
              {technology.links.map((link) => (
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

export default function PortfolioCanvas({ technologies }: PortfolioCanvasProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const gestureRef = useRef<DragGesture | null>(null);
  const panRef = useRef<PanPosition>({ x: 0, y: 0 });
  const layoutRef = useRef<LayoutFile | null>(null);
  const canvasZoomRef = useRef(1);
  const inertiaFrameRef = useRef<number | null>(null);
  const detailTimerRef = useRef<number | null>(null);
  const focusFrameRef = useRef<number | null>(null);
  const suppressClickRef = useRef(false);
  const reducedMotionRef = useRef(false);

  const [layout, setLayout] = useState<LayoutFile | null>(null);
  const [canvasZoom, setCanvasZoom] = useState(1);
  const [viewport, setViewport] = useState({ width: 1440, height: 900 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [isFocusing, setIsFocusing] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  const [debugSelectionId, setDebugSelectionId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPacking, setIsPacking] = useState(true);
  const [introDismissed, setIntroDismissed] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const technologyById = useMemo(
    () => new Map(technologies.map((technology) => [technology.id, technology])),
    [technologies],
  );

  const applyPan = useCallback((next: PanPosition) => {
    panRef.current = next;
    if (!worldRef.current || !layoutRef.current) return;

    const zoom = canvasZoomRef.current;
    const width = layoutRef.current.canvas.width * zoom;
    const height = layoutRef.current.canvas.height * zoom;
    const offsetX = modulo(next.x, width) - width;
    const offsetY = modulo(next.y, height) - height;
    worldRef.current.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${zoom})`;
  }, []);

  const updateCanvasZoom = useCallback((requestedZoom: number, anchor?: PanPosition) => {
    const nextZoom = Math.round(
      Math.min(MAX_CANVAS_ZOOM, Math.max(MIN_CANVAS_ZOOM, requestedZoom)) * 1000,
    ) / 1000;
    const currentZoom = canvasZoomRef.current;
    if (nextZoom === currentZoom) return;

    const pivot = anchor ?? {
      x: (viewportRef.current?.clientWidth ?? window.innerWidth) / 2,
      y: (viewportRef.current?.clientHeight ?? window.innerHeight) / 2,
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

  const commitLayout = useCallback((next: LayoutFile, persist = false) => {
    layoutRef.current = next;
    setLayout(next);
    applyPan(panRef.current);
    if (persist) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, [applyPan]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => {
      reducedMotionRef.current = mediaQuery.matches;
    };
    updateMotionPreference();
    mediaQuery.addEventListener('change', updateMotionPreference);

    const updateViewport = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    updateViewport();
    window.addEventListener('resize', updateViewport, { passive: true });

    return () => {
      mediaQuery.removeEventListener('change', updateMotionPreference);
      window.removeEventListener('resize', updateViewport);
    };
  }, []);

  useEffect(() => {
    let active = true;
    let importedLayout: LayoutFile | undefined = isLayoutFile(projectLayoutData)
      ? projectLayoutData
      : undefined;
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored) {
      try {
        const parsed: unknown = JSON.parse(stored);
        if (isLayoutFile(parsed)) importedLayout = parsed;
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    packTechnologies(technologies, importedLayout)
      .then((packed) => {
        if (!active) return;
        commitLayout(packed);
        setIsPacking(false);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(reason instanceof Error ? reason.message : 'The canvas could not be assembled.');
        setIsPacking(false);
      });

    return () => {
      active = false;
    };
  }, [commitLayout, technologies]);

  useEffect(() => {
    if (layout) applyPan(panRef.current);
  }, [applyPan, layout]);

  useEffect(() => () => {
    if (inertiaFrameRef.current !== null) cancelAnimationFrame(inertiaFrameRef.current);
    if (focusFrameRef.current !== null) cancelAnimationFrame(focusFrameRef.current);
    if (detailTimerRef.current !== null) window.clearTimeout(detailTimerRef.current);
  }, []);

  const tileCoordinates = useMemo(() => {
    if (!layout) return [];
    const columnCount = Math.ceil(viewport.width / (layout.canvas.width * canvasZoom)) + 1;
    const rowCount = Math.ceil(viewport.height / (layout.canvas.height * canvasZoom)) + 1;
    const coordinates: Array<{ column: number; row: number }> = [];

    for (let row = 0; row < rowCount; row += 1) {
      for (let column = 0; column < columnCount; column += 1) {
        coordinates.push({ column, row });
      }
    }

    return coordinates;
  }, [canvasZoom, layout, viewport]);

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
        return;
      }

      focusFrameRef.current = null;
      onComplete();
    };
    focusFrameRef.current = requestAnimationFrame(animate);
  }, [applyPan, stopFocusAnimation]);

  const openTechnology = useCallback((technologyId: string, targetCenter?: PanPosition) => {
    if (debugMode || suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    stopInertia();
    stopFocusAnimation();
    let origin = targetCenter;
    if (!origin) {
      const candidates = Array.from(
        document.querySelectorAll<HTMLElement>(`[data-technology-id="${CSS.escape(technologyId)}"]`),
      );
      const viewportCenter = { x: viewport.width / 2, y: viewport.height / 2 };
      const closest = candidates
        .map((element) => element.getBoundingClientRect())
        .filter((rect) => rect.right > 0 && rect.bottom > 0 && rect.left < viewport.width && rect.top < viewport.height)
        .sort((a, b) => {
          const aDistance = Math.hypot(a.left + a.width / 2 - viewportCenter.x, a.top + a.height / 2 - viewportCenter.y);
          const bDistance = Math.hypot(b.left + b.width / 2 - viewportCenter.x, b.top + b.height / 2 - viewportCenter.y);
          return aDistance - bDistance;
        })[0];
      if (closest) origin = { x: closest.left + closest.width / 2, y: closest.top + closest.height / 2 };
    }

    const placement = layoutRef.current?.placements.find((candidate) => candidate.id === technologyId);
    const worldZoom = canvasZoomRef.current;
    const artworkScale = getDetailArtworkScale(placement, viewport, worldZoom);
    const visualWidth = (placement?.width ?? 0) * artworkScale * worldZoom;
    const visualHeight = (placement?.height ?? 0) * artworkScale * worldZoom;
    let focusX = viewport.width * 0.28;
    let focusY = viewport.height / 2;

    if (viewport.width <= 720) {
      const panelTop = viewport.height * MOBILE_PANEL_TOP_RATIO;
      focusX = viewport.width / 2;
      focusY = Math.max(
        visualHeight / 2 + 8,
        Math.min(viewport.height * 0.23, panelTop - visualHeight / 2 - 16),
      );
    } else {
      const panelLeft = viewport.width * DESKTOP_PANEL_LEFT_RATIO;
      focusX = Math.max(
        visualWidth / 2 + 24,
        Math.min(focusX, panelLeft - visualWidth / 2 - 28),
      );
    }

    if (detailTimerRef.current !== null) window.clearTimeout(detailTimerRef.current);
    const focusTarget = origin
      ? {
          x: panRef.current.x + focusX - origin.x,
          y: panRef.current.y + focusY - origin.y,
        }
      : null;
    setSelectedId(technologyId);
    setDetailVisible(false);
    setIsFocusing(true);
    requestAnimationFrame(() => {
      const completeFocus = () => {
        setIsFocusing(false);
        setDetailVisible(true);
      };

      if (!focusTarget) {
        completeFocus();
        return;
      }

      animateFocusPan(focusTarget, completeFocus);
    });
  }, [animateFocusPan, debugMode, stopFocusAnimation, stopInertia, viewport]);

  const beginGesture = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !layout) return;
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-technology-id]') : null;
    const technologyId = target?.dataset.technologyId;
    const placement = technologyId
      ? layout.placements.find((candidate) => candidate.id === technologyId)
      : undefined;
    const targetRect = target?.getBoundingClientRect();

    stopInertia();
    if (debugMode && technologyId) setDebugSelectionId(technologyId);
    suppressClickRef.current = false;
    viewportRef.current?.setPointerCapture(event.pointerId);
    gestureRef.current = {
      pointerId: event.pointerId,
      mode: debugMode && placement ? 'artwork' : 'pan',
      technologyId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      lastClientX: event.clientX,
      lastClientY: event.clientY,
      lastTime: performance.now(),
      startPan: { ...panRef.current },
      startPlacement: placement ? { ...placement } : undefined,
      targetCenter: targetRect
        ? { x: targetRect.left + targetRect.width / 2, y: targetRect.top + targetRect.height / 2 }
        : undefined,
      moved: false,
      velocityX: 0,
      velocityY: 0,
    };
    setIsDragging(true);
  };

  const moveGesture = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId || !layoutRef.current) return;

    const deltaX = event.clientX - gesture.startClientX;
    const deltaY = event.clientY - gesture.startClientY;
    const distance = Math.hypot(deltaX, deltaY);
    if (distance > DRAG_THRESHOLD) {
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

    if (!gesture.technologyId || !gesture.startPlacement) return;
    const currentLayout = layoutRef.current;
    const nextPlacement = {
      ...gesture.startPlacement,
      x: modulo(gesture.startPlacement.x + deltaX / canvasZoomRef.current, currentLayout.canvas.width),
      y: modulo(gesture.startPlacement.y + deltaY / canvasZoomRef.current, currentLayout.canvas.height),
    };
    const nextLayout = {
      ...currentLayout,
      placements: currentLayout.placements.map((candidate) =>
        candidate.id === gesture.technologyId ? nextPlacement : candidate,
      ),
    };
    commitLayout(nextLayout);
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

    if (gesture.mode === 'artwork' && layoutRef.current) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(layoutRef.current));
      setNotice('Position saved in this browser');
      window.setTimeout(() => setNotice(null), 1800);
      return;
    }
    if (!gesture.moved && gesture.technologyId) {
      const targetCenter = gesture.targetCenter
        ? {
            x: gesture.targetCenter.x + event.clientX - gesture.startClientX,
            y: gesture.targetCenter.y + event.clientY - gesture.startClientY,
          }
        : undefined;
      openTechnology(gesture.technologyId, targetCenter);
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


  const closeTechnology = useCallback(() => {
    stopFocusAnimation();
    setDetailVisible(false);
    setIsFocusing(false);
    if (detailTimerRef.current !== null) window.clearTimeout(detailTimerRef.current);
    detailTimerRef.current = window.setTimeout(() => {
      setSelectedId(null);
      detailTimerRef.current = null;
    }, reducedMotionRef.current ? 0 : DETAIL_DURATION);
  }, [stopFocusAnimation]);

  const dismissIntroduction = useCallback(() => setIntroDismissed(true), []);
  const showIntroduction = useCallback(() => {
    setChatOpen(false);
    setIntroDismissed(false);
  }, []);
  const openChat = useCallback(() => {
    setIntroDismissed(true);
    setChatOpen(true);
  }, []);
  const closeChat = useCallback(() => setChatOpen(false), []);

  const centerTechnology = (placement: Placement) => {
    if (!layoutRef.current) return;
    const zoom = canvasZoomRef.current;
    applyPan({
      x: viewport.width / 2 - (placement.x + placement.width / 2) * zoom,
      y: viewport.height / 2 - (placement.y + placement.height / 2) * zoom,
    });
  };

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (!introDismissed || chatOpen) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'q') {
        event.preventDefault();
        stopFocusAnimation();
        setDebugMode((current) => !current);
        setDebugSelectionId(null);
        setSelectedId(null);
        setDetailVisible(false);
        setIsFocusing(false);
        setNotice((current) => current ?? 'Layout editor toggled');
        window.setTimeout(() => setNotice(null), 1600);
        return;
      }

      if (selectedId || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLAnchorElement) {
        return;
      }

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
  }, [applyPan, chatOpen, introDismissed, selectedId, stopFocusAnimation, stopInertia]);

  const autoPack = async () => {
    setIsPacking(true);
    setError(null);
    try {
      const packed = await packTechnologies(technologies, layoutRef.current ?? undefined, { randomize: true });
      commitLayout(packed, true);
      setDebugSelectionId(null);
      setNotice('New scale and arrangement suggested');
      window.setTimeout(() => setNotice(null), 1800);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Automatic packing failed.');
    } finally {
      setIsPacking(false);
    }
  };

  const resizeSelectedArtwork = (percentage: number) => {
    const currentLayout = layoutRef.current;
    if (!currentLayout || !debugSelectionId) return;
    const technology = technologyById.get(debugSelectionId);
    const placement = currentLayout.placements.find((candidate) => candidate.id === debugSelectionId);
    if (!technology || !placement) return;

    const clampedPercentage = Math.min(220, Math.max(40, Math.round(percentage)));
    const width = Math.round(technology.artWidth * clampedPercentage / 100);
    const height = Math.round(width * placement.height / placement.width);
    const centerX = placement.x + placement.width / 2;
    const centerY = placement.y + placement.height / 2;
    const resized = {
      ...placement,
      x: modulo(centerX - width / 2, currentLayout.canvas.width),
      y: modulo(centerY - height / 2, currentLayout.canvas.height),
      width,
      height,
    };
    commitLayout({
      ...currentLayout,
      placements: currentLayout.placements.map((candidate) =>
        candidate.id === debugSelectionId ? resized : candidate,
      ),
    }, true);
  };

  const resizeCanvasField = (percentage: number) => {
    const currentLayout = layoutRef.current;
    if (!currentLayout) return;

    const clampedPercentage = Math.min(250, Math.max(70, Math.round(percentage)));
    const width = Math.round(DEFAULT_CANVAS_WIDTH * clampedPercentage / 100);
    const height = Math.round(DEFAULT_CANVAS_HEIGHT * clampedPercentage / 100);
    if (width === currentLayout.canvas.width && height === currentLayout.canvas.height) return;

    commitLayout({
      ...currentLayout,
      canvas: { width, height },
      placements: currentLayout.placements.map((placement) => ({
        ...placement,
        x: modulo(placement.x, width),
        y: modulo(placement.y, height),
      })),
    }, true);
  };

  const moveSelectedArtwork = (target: 'back' | 'front') => {
    const currentLayout = layoutRef.current;
    if (!currentLayout || !debugSelectionId) return;

    const currentIndex = currentLayout.placements.findIndex(
      (placement) => placement.id === debugSelectionId,
    );
    const targetIndex = target === 'back' ? 0 : currentLayout.placements.length - 1;
    if (currentIndex < 0 || currentIndex === targetIndex) return;

    const placements = [...currentLayout.placements];
    const [selectedPlacement] = placements.splice(currentIndex, 1);
    if (target === 'back') placements.unshift(selectedPlacement);
    else placements.push(selectedPlacement);
    commitLayout({ ...currentLayout, placements }, true);
  };

  const exportLayout = () => {
    if (!layoutRef.current) return;
    const output: LayoutFile = {
      version: LAYOUT_VERSION,
      canvas: layoutRef.current.canvas,
      placements: layoutRef.current.placements.map(({ id, x, y, width, height, clipPath }) => ({
        id,
        x: Math.round(x),
        y: Math.round(y),
        width: Math.round(width),
        height: Math.round(height),
        clipPath,
      })),
    };
    const blob = new Blob([`${JSON.stringify(output, null, 2)}\n`], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const download = document.createElement('a');
    download.href = url;
    download.download = 'placements.json';
    download.click();
    URL.revokeObjectURL(url);
    setNotice('placements.json exported');
    window.setTimeout(() => setNotice(null), 1800);
  };

  const importLayout = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setIsPacking(true);
    setError(null);
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isLayoutFile(parsed)) throw new Error('That file is not a version 1 placement export.');
      const packed = await packTechnologies(technologies, parsed);
      commitLayout(packed, true);
      setNotice('Placement file imported');
      window.setTimeout(() => setNotice(null), 1800);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The placement file could not be imported.');
    } finally {
      setIsPacking(false);
    }
  };

  const selectedTechnology = selectedId ? technologyById.get(selectedId) : undefined;
  const selectedPlacement = selectedId
    ? layout?.placements.find((placement) => placement.id === selectedId)
    : undefined;
  const selectedArtworkScale = getDetailArtworkScale(selectedPlacement, viewport, canvasZoom);
  const focusCopyCoordinates = useMemo(() => {
    if (!selectedPlacement) return [];
    const topRow = tileCoordinates
      .filter(({ row }) => row === 0)
      .map(({ column }) => ({ column, row: -1 }));
    const leftColumn = tileCoordinates
      .filter(({ column }) => column === 0)
      .map(({ row }) => ({ column: -1, row }));
    return [{ column: -1, row: -1 }, ...topRow, ...leftColumn];
  }, [selectedPlacement, tileCoordinates]);
  const debugTechnology = debugSelectionId ? technologyById.get(debugSelectionId) : undefined;
  const debugPlacement = debugSelectionId
    ? layout?.placements.find((placement) => placement.id === debugSelectionId)
    : undefined;
  const debugScalePercentage = debugTechnology && debugPlacement
    ? Math.round(debugPlacement.width / debugTechnology.artWidth * 100)
    : 100;
  const debugCanvasScalePercentage = layout
    ? Math.round(layout.canvas.width / DEFAULT_CANVAS_WIDTH * 100)
    : 100;
  const debugLayerIndex = debugPlacement
    ? layout?.placements.findIndex((placement) => placement.id === debugPlacement.id) ?? -1
    : -1;

  const handleCanvasWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    if (event.deltaY === 0) return;

    event.preventDefault();
    if (debugMode && debugSelectionId && !event.ctrlKey) {
      resizeSelectedArtwork(debugScalePercentage + (event.deltaY < 0 ? 5 : -5));
      return;
    }

    updateCanvasZoom(
      canvasZoomRef.current * Math.exp(-event.deltaY * 0.0015),
      { x: event.clientX, y: event.clientY },
    );
  };

  return (
    <main
      className={`portfolio-shell${!introDismissed ? ' is-intro-open' : ''}${chatOpen ? ' is-chat-open' : ''}${debugMode ? ' is-debugging' : ''}${isDragging ? ' is-dragging' : ''}${isFocusing ? ' is-focusing' : ''}${detailVisible ? ' is-detail-open' : ''}`}
      style={{ '--selected-artwork-scale': selectedArtworkScale } as CSSProperties}
    >
      <header className="canvas-header">
        <div className="canvas-header__identity">
          <span className="canvas-header__mark" aria-hidden="true">M</span>
          <div>
            <p><strong>Rafael Milewski</strong><span> · working index</span></p>
            <h1>Technology field notes</h1>
          </div>
        </div>
        <div className="canvas-header__status" aria-label={`${technologies.length} entries in an infinite canvas`}>
          <span>{String(technologies.length).padStart(2, '0')} entries</span>
          <span>Infinite field</span>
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
        aria-label="Infinite technology canvas. Drag to explore or use the arrow keys."
      >
        {layout && (
          <div className="canvas-world" ref={worldRef}>
            {tileCoordinates.map(({ column, row }) => (
              <div
                className="canvas-tile"
                key={`${column}:${row}`}
                style={{
                  width: layout.canvas.width,
                  height: layout.canvas.height,
                  left: column * layout.canvas.width,
                  top: row * layout.canvas.height,
                }}
                aria-hidden={column !== 0 || row !== 0 ? true : undefined}
              >
                {layout.placements.map((placement, layerIndex) => {
                  const technology = technologyById.get(placement.id);
                  if (!technology) return null;
                  const keyboardCopy = column === 0 && row === 0;

                  return (
                    <button
                      className={`technology-artwork${placement.id === selectedId ? ' is-selected' : ''}${placement.id === debugSelectionId ? ' is-debug-selected' : ''}`}
                      key={placement.id}
                      type="button"
                      data-technology-id={placement.id}
                      aria-label={`Open ${technology.title} field note`}
                      tabIndex={keyboardCopy ? 0 : -1}
                      onFocus={keyboardCopy ? (event) => {
                        if (event.currentTarget.matches(':focus-visible')) centerTechnology(placement);
                      } : undefined}
                      onClick={(event) => {
                        if (event.detail === 0) openTechnology(placement.id);
                      }}
                      style={{
                        left: placement.x,
                        top: placement.y,
                        width: placement.width,
                        height: placement.height,
                        clipPath: placement.clipPath,
                        '--artwork-layer': layerIndex + 1,
                      } as CSSProperties}
                    >
                      <TechnologyArtwork technology={technology} lazy />
                    </button>
                  );
                })}
              </div>
            ))}
            {selectedPlacement && selectedTechnology && focusCopyCoordinates.map(({ column, row }) => (
              <div
                className="technology-artwork technology-artwork--focus-copy is-selected"
                key={`focus:${column}:${row}`}
                data-technology-id={selectedPlacement.id}
                aria-hidden="true"
                style={{
                  left: selectedPlacement.x + column * layout.canvas.width,
                  top: selectedPlacement.y + row * layout.canvas.height,
                  width: selectedPlacement.width,
                  height: selectedPlacement.height,
                  clipPath: selectedPlacement.clipPath,
                }}
              >
                <TechnologyArtwork technology={selectedTechnology} />
              </div>
            ))}
          </div>
        )}


        <div className="canvas-crosshair" aria-hidden="true"><span /><span /></div>
      </div>

      <nav className="canvas-zoom" aria-label="Canvas zoom">
        <button
          type="button"
          onClick={() => updateCanvasZoom(canvasZoom - CANVAS_ZOOM_STEP)}
          disabled={canvasZoom <= MIN_CANVAS_ZOOM}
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
        <p><span className="canvas-footer__desktop">Drag to roam · Scroll to zoom · Arrow keys to move · </span>Tap a mark to read</p>
        <p>Ctrl + Q <span>layout editor</span></p>
      </footer>

      <nav className="canvas-actions" aria-label="Portfolio">
        <button type="button" onClick={showIntroduction}>About</button>
        <a href="https://github.com/milewski" target="_blank" rel="noreferrer">
          <GithubIcon />
          <span>GitHub</span>
        </a>
        <button className="is-live" type="button" onClick={openChat}>
          <span className="live-chat-dot" aria-hidden="true" />
          <span>Live chat</span>
        </button>
      </nav>

      <PortfolioIntroduction
        visible={!introDismissed}
        onDismiss={dismissIntroduction}
        onOpenChat={openChat}
      />
      <ContactConsole visible={chatOpen} onClose={closeChat} />

      {debugMode && (
        <aside className="debug-panel" aria-label="Layout editor">
          <div className="debug-panel__heading">
            <div>
              <span className="debug-panel__pulse" />
              <p>Layout editor</p>
            </div>
            <button type="button" onClick={() => {
              setDebugMode(false);
              setDebugSelectionId(null);
            }} aria-label="Close layout editor">×</button>
          </div>
          <p className="debug-panel__instructions">The blue line marks the repeating seam. Auto pack keeps the collection compact while varying its arrangement. Select artwork to drag it, scroll or use the slider to resize it, reorder it, or export the result to <code>src/data/placements.json</code>.</p>
          {layout && (
            <div className="debug-panel__canvas">
              <div className="debug-panel__selection-heading">
                <span>Canvas</span>
                <strong>{layout.canvas.width} × {layout.canvas.height}</strong>
                <output>{debugCanvasScalePercentage}%</output>
              </div>
              <div className="debug-panel__resize">
                <button
                  type="button"
                  onClick={() => resizeCanvasField(debugCanvasScalePercentage - 5)}
                  aria-label="Make the repeating canvas smaller"
                >−</button>
                <input
                  type="range"
                  min="70"
                  max="250"
                  step="1"
                  value={debugCanvasScalePercentage}
                  onChange={(event) => resizeCanvasField(Number(event.target.value))}
                  aria-label="Resize the repeating canvas"
                />
                <button
                  type="button"
                  onClick={() => resizeCanvasField(debugCanvasScalePercentage + 5)}
                  aria-label="Make the repeating canvas larger"
                >+</button>
              </div>
            </div>
          )}
          {debugTechnology && debugPlacement ? (
            <div className="debug-panel__selection">
              <div className="debug-panel__selection-heading">
                <span>Selected</span>
                <strong>{debugTechnology.title}</strong>
                <output>{debugScalePercentage}%</output>
              </div>
              <div className="debug-panel__resize">
                <button
                  type="button"
                  onClick={() => resizeSelectedArtwork(debugScalePercentage - 5)}
                  aria-label={`Make ${debugTechnology.title} smaller`}
                >−</button>
                <input
                  type="range"
                  min="40"
                  max="220"
                  step="1"
                  value={debugScalePercentage}
                  onChange={(event) => resizeSelectedArtwork(Number(event.target.value))}
                  aria-label={`Resize ${debugTechnology.title}`}
                />
                <button
                  type="button"
                  onClick={() => resizeSelectedArtwork(debugScalePercentage + 5)}
                  aria-label={`Make ${debugTechnology.title} larger`}
                >+</button>
              </div>
              <div className="debug-panel__layers">
                <button
                  type="button"
                  onClick={() => moveSelectedArtwork('back')}
                  disabled={debugLayerIndex <= 0}
                >Send to back</button>
                <output>Layer {debugLayerIndex + 1} / {layout?.placements.length ?? 0}</output>
                <button
                  type="button"
                  onClick={() => moveSelectedArtwork('front')}
                  disabled={debugLayerIndex >= (layout?.placements.length ?? 0) - 1}
                >Bring to front</button>
              </div>
            </div>
          ) : (
            <p className="debug-panel__empty">Select an artwork to move or resize it.</p>
          )}
          <div className="debug-panel__actions">
            <button type="button" onClick={autoPack} disabled={isPacking}>Auto pack</button>
            <button type="button" onClick={exportLayout} disabled={!layout}>Export JSON</button>
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isPacking}>Import JSON</button>
          </div>
          <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={importLayout} hidden />
          <p className="debug-panel__meta">Alpha-edge collision · randomized packing · v{LAYOUT_VERSION}</p>
        </aside>
      )}

      {(isPacking || error) && (
        <div className={`canvas-loader${error ? ' has-error' : ''}`} role="status">
          <span aria-hidden="true" />
          <p>{error ?? 'Reading artwork silhouettes'}</p>
          {error && <button type="button" onClick={autoPack}>Try again</button>}
        </div>
      )}

      {notice && <div className="canvas-notice" role="status">{notice}</div>}

      {selectedTechnology && (
        <TechnologyDetail technology={selectedTechnology} visible={detailVisible} onClose={closeTechnology} />
      )}
    </main>
  );
}
