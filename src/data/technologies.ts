
export interface TechnologyLink {
  label: string;
  href: string;
}
export interface TechnologyMedia {
  src: string;
  alt: string;
  caption?: string;
  href?: string;
}
export interface TechnologyArtwork {
  src: string;
  frames: 1 | 2;
}



export interface Technology {
  id: string;
  title: string;
  category: string;
  summary: string;
  where: string;
  how: string;
  note: string;
  links: TechnologyLink[];
  media: TechnologyMedia[];
  image: string;
  artworkFrames: 1 | 2;
  artWidth: number;
  order: number;
}

type TechnologyCopy = Omit<Technology, 'id' | 'image' | 'artworkFrames' | 'links' | 'media'> & {
  links?: TechnologyLink[];
  media?: TechnologyMedia[];
};

const copy: Record<string, TechnologyCopy> = {
  android: {
    title: 'Android',
    category: 'Mobile engineering',
    summary: 'I build Android workflows that stay dependable across devices and interrupted sessions.',
    where: 'Mobile products, device integrations, and field tools.',
    how: 'Lifecycle, offline behavior, and input ergonomics are product decisions from the start.',
    note: 'The best mobile interface makes recovery feel immediate and unsurprising.',
    artWidth: 286,
    order: 10,
  },
  carb: {
    title: 'Rust',
    category: 'Systems engineering',
    summary: 'I use Rust for focused tools where predictable performance and explicit control matter.',
    where: 'Command-line tools, infrastructure, and performance-sensitive components.',
    how: 'Small interfaces, deliberate allocations, and types that rule out invalid states.',
    note: 'Ownership clarifies the design long before it optimizes the code.',
    artWidth: 342,
    order: 20,
  },
  duolingo: {
    title: 'Duolingo',
    category: 'Product practice',
    summary: 'A reference for making difficult repetition feel clear, playful, and approachable.',
    where: 'Onboarding, progression, feedback loops, and learning interfaces.',
    how: 'I study how motion, character, and pacing reinforce comprehension.',
    note: 'Every interaction should explain the next action and reward useful progress.',
    artWidth: 302,
    order: 70,
  },
  franken: {
    title: 'FrankenPHP',
    category: 'Production runtime',
    summary: 'I use FrankenPHP to make PHP deployments smaller and easier to operate.',
    where: 'Laravel applications, API stacks, workers, and containerized deployments.',
    how: 'I treat the runtime and application as one observable unit.',
    note: 'Fewer layers make failures and deployment changes easier to reason about.',
    artWidth: 276,
    order: 40,
  },
  git: {
    title: 'Git',
    category: 'Engineering workflow',
    summary: 'I use Git as the decision record behind the work, not just storage.',
    where: 'Every experiment, focused fix, feature, release, and recovery.',
    how: 'Narrow commits, complete migrations, and history that preserves intent.',
    note: 'Readable history lowers the cost of debugging and review.',
    artWidth: 304,
    order: 30,
  },
  ollama: {
    title: 'Ollama',
    category: 'Local AI systems',
    summary: 'I use Ollama to test model-backed workflows locally before choosing an architecture.',
    where: 'Agent experiments, model comparison, retrieval, and private-data workflows.',
    how: 'The model stays replaceable; tools, context, and evaluation remain visible.',
    note: 'Local runs make failure faster to inspect and easier to understand.',
    artWidth: 326,
    order: 50,
  },
  'ollama-2': {
    title: 'Local AI workflows',
    category: 'Applied AI',
    summary: 'My AI work focuses on the complete workflow around a model.',
    where: 'Tool-using agents, retrieval, structured generation, and evaluation loops.',
    how: 'I preserve source context and measure observable outcomes.',
    note: 'A reliable AI feature is a constrained system, not a prompt.',
    artWidth: 356,
    order: 60,
  },
  php: {
    title: 'PHP',
    category: 'Backend engineering',
    summary: 'I use PHP to turn product requirements into maintainable systems without ceremony.',
    where: 'Laravel APIs, CMS platforms, integrations, queues, and long-lived products.',
    how: 'Typed data, explicit contracts, repository boundaries, and behavioral tests.',
    note: 'Direct code keeps delivery fast without making the contract vague.',
    artWidth: 244,
    order: 0,
  },
};

function humanize(id: string): string {
  return id
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function createTechnologies(artworkSources: Record<string, TechnologyArtwork>): Technology[] {
  return Object.entries(artworkSources)
    .map(([id, artwork], index) => {
      const known = copy[id];

      return {
        id,
        title: known?.title ?? humanize(id),
        category: known?.category ?? 'Technology',
        summary: known?.summary ?? 'This technology is part of my working collection.',
        where: known?.where ?? 'Projects and experiments where this tool has a clear, practical responsibility.',
        how: known?.how ?? 'I keep its role explicit and document the decisions that make it useful in the wider system.',
        note: known?.note ?? 'A practical tool with a clear role in the wider system.',
        links: known?.links ?? [],
        media: known?.media ?? [],
        image: artwork.src,
        artworkFrames: artwork.frames,
        artWidth: known?.artWidth ?? 300,
        order: known?.order ?? 1000 + index,
      };
    })
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}
