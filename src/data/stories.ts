export type Relationship = 'core' | 'production' | 'project' | 'exploring' | 'personal';

export const RELATIONSHIP_LABELS = {
  core: 'Core stack',
  production: 'Production use',
  project: 'Project experience',
  exploring: 'Exploring',
  personal: 'Personal interest',
} as const satisfies Record<Relationship, string>;

export interface StoryLink {
  label: string;
  href: string;
}

export interface StoryMedia {
  src: string;
  alt: string;
  caption?: string;
  href?: string;
}

export interface Story {
  id: string;
  title: string;
  category: string;
  relationship: Relationship;
  summary: string;
  where: string;
  how: string;
  note: string;
  links: StoryLink[];
  media: StoryMedia[];
}

export const stories = [
  {
    "id": "traefik",
    "title": "Traefik",
    "category": "Infrastructure",
    "relationship": "production",
    "summary": "I use Traefik to route containerized Laravel services through a reproducible local infrastructure setup.",
    "where": "I document it publicly in my Laravel Traefik FrankenPHP boilerplate repository.",
    "how": "I configure Traefik alongside Docker Compose, FrankenPHP, and Caddy in the boilerplate.",
    "note": "This reflects public repository evidence, not broader production claims.",
    "links": [
      {
        "label": "Laravel Traefik FrankenPHP boilerplate",
        "href": "https://github.com/milewski/laravel-traefik-franken-boilerplate"
      }
    ],
    "media": []
  },
  {
    "id": "docker",
    "title": "Docker",
    "category": "Infrastructure",
    "relationship": "production",
    "summary": "I use Docker to package the application services demonstrated in my Laravel infrastructure boilerplate.",
    "where": "I document Docker publicly in the Laravel Traefik FrankenPHP boilerplate repository.",
    "how": "I combine Docker with Compose, Traefik, FrankenPHP, and Caddy for the documented setup.",
    "note": "The public boilerplate is the evidence for this tooling.",
    "links": [
      {
        "label": "Laravel Traefik FrankenPHP boilerplate",
        "href": "https://github.com/milewski/laravel-traefik-franken-boilerplate"
      }
    ],
    "media": []
  },
  {
    "id": "docker-compose",
    "title": "Docker Compose",
    "category": "Infrastructure",
    "relationship": "production",
    "summary": "I use Docker Compose to define and coordinate reproducible multi-container application environments.",
    "where": "I document Compose publicly in both the Laravel boilerplate and DearBook repositories.",
    "how": "I use Compose to organize services across the documented Laravel and DearBook setups.",
    "note": "Both linked repositories provide direct public evidence.",
    "links": [
      {
        "label": "Laravel Traefik FrankenPHP boilerplate",
        "href": "https://github.com/milewski/laravel-traefik-franken-boilerplate"
      },
      {
        "label": "DearBook challenge",
        "href": "https://github.com/milewski/dearbook-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "docker-swarm",
    "title": "Docker Swarm",
    "category": "Infrastructure",
    "relationship": "production",
    "summary": "I use Docker Swarm as the orchestration approach documented for the DearBook project.",
    "where": "I document the Swarm setup publicly in the DearBook challenge repository.",
    "how": "I pair Swarm with Docker Compose definitions in the documented DearBook infrastructure.",
    "note": "The DearBook repository is the public evidence boundary.",
    "links": [
      {
        "label": "DearBook challenge",
        "href": "https://github.com/milewski/dearbook-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "frankenphp",
    "title": "FrankenPHP",
    "category": "Infrastructure",
    "relationship": "production",
    "summary": "I use FrankenPHP within a containerized Laravel stack documented as a reusable boilerplate.",
    "where": "I document FrankenPHP publicly in my Laravel Traefik FrankenPHP boilerplate repository.",
    "how": "I integrate FrankenPHP with Docker, Compose, Traefik, and Caddy in that setup.",
    "note": "This entry stays within the linked boilerplate evidence.",
    "links": [
      {
        "label": "Laravel Traefik FrankenPHP boilerplate",
        "href": "https://github.com/milewski/laravel-traefik-franken-boilerplate"
      }
    ],
    "media": []
  },
  {
    "id": "caddy",
    "title": "Caddy",
    "category": "Infrastructure",
    "relationship": "production",
    "summary": "I use Caddy within the documented FrankenPHP and Laravel container infrastructure setup.",
    "where": "I document Caddy publicly in the Laravel Traefik FrankenPHP boilerplate repository.",
    "how": "I configure Caddy alongside FrankenPHP, Docker Compose, and Traefik in the boilerplate.",
    "note": "The linked repository directly supports this entry.",
    "links": [
      {
        "label": "Laravel Traefik FrankenPHP boilerplate",
        "href": "https://github.com/milewski/laravel-traefik-franken-boilerplate"
      }
    ],
    "media": []
  },
  {
    "id": "nginx",
    "title": "NGINX",
    "category": "Infrastructure",
    "relationship": "project",
    "summary": "I have used NGINX in project experiments and past server tooling contexts.",
    "where": "I place it within my project infrastructure history, without a linked public case study.",
    "how": "I used it as web-server tooling while exploring application and server configurations.",
    "note": "This is past tooling context, not a public case study.",
    "links": [],
    "media": []
  },
  {
    "id": "servers",
    "title": "Servers",
    "category": "Infrastructure",
    "relationship": "project",
    "summary": "I include servers as project infrastructure context from past tooling and configuration experiments.",
    "where": "I place them within my project history without claiming a documented public implementation.",
    "how": "I explored server configurations as part of broader application infrastructure experimentation.",
    "note": "No public server case study is asserted here.",
    "links": [],
    "media": []
  },
  {
    "id": "synology-nas",
    "title": "Synology NAS",
    "category": "Infrastructure",
    "relationship": "personal",
    "summary": "I include a four-bay Synology NAS within my personal infrastructure context.",
    "where": "I place it in my personal world, without presenting a linked public case study.",
    "how": "I frame the NAS as personal infrastructure rather than documented public project work.",
    "note": "This is personal-world context, not evidence of ownership.",
    "links": [],
    "media": []
  },
  {
    "id": "php",
    "title": "PHP",
    "category": "Backend engineering",
    "relationship": "core",
    "summary": "I use PHP as the foundation for my modern backend engineering work.",
    "where": "I apply it across DearBook and my current Superwire Laravel codebase.",
    "how": "I write typed, framework-oriented application code with clear domain boundaries and maintainable conventions.",
    "note": "My public repositories demonstrate PHP through active Laravel applications.",
    "links": [
      {
        "label": "DearBook challenge",
        "href": "https://github.com/milewski/dearbook-challenge"
      },
      {
        "label": "Superwire Laravel",
        "href": "https://github.com/milewski/superwire-laravel"
      }
    ],
    "media": []
  },
  {
    "id": "laravel",
    "title": "Laravel",
    "category": "Backend engineering",
    "relationship": "production",
    "summary": "I build backend applications with Laravel, emphasizing clear structure, queues, and maintainability.",
    "where": "DearBook uses Laravel 11, while Superwire Laravel reflects my current framework work.",
    "how": "I organize application logic around Laravel conventions, services, jobs, queues, and framework tooling.",
    "note": "DearBook and Superwire provide direct public Laravel evidence.",
    "links": [
      {
        "label": "DearBook challenge",
        "href": "https://github.com/milewski/dearbook-challenge"
      },
      {
        "label": "Superwire Laravel",
        "href": "https://github.com/milewski/superwire-laravel"
      }
    ],
    "media": []
  },
  {
    "id": "laravel-nova",
    "title": "Laravel Nova",
    "category": "Backend engineering",
    "relationship": "production",
    "summary": "I contribute to Laravel Nova tooling through attributed work in publicly available dcasia packages.",
    "where": "My attributed contributions appear in Nova FilePond, Collapsible Resource Manager, and Conditional Container.",
    "how": "I improve reusable Nova package behavior within established repositories and their existing conventions.",
    "note": "These links document attributed contributions, not repository ownership.",
    "links": [
      {
        "label": "Nova FilePond",
        "href": "https://github.com/dcasia/nova-filepond"
      },
      {
        "label": "Collapsible Resource Manager",
        "href": "https://github.com/dcasia/collapsible-resource-manager"
      },
      {
        "label": "Conditional Container",
        "href": "https://github.com/dcasia/conditional-container"
      }
    ],
    "media": []
  },
  {
    "id": "filament",
    "title": "Filament",
    "category": "Backend engineering",
    "relationship": "project",
    "summary": "I have explored Filament as personal backend tooling for administration interfaces and experiments.",
    "where": "It belongs to my personal-world context rather than a documented public case study.",
    "how": "I evaluate its resource patterns, forms, tables, and developer experience through experiments.",
    "note": "No specific public Filament implementation is claimed here.",
    "links": [],
    "media": []
  },
  {
    "id": "composer",
    "title": "Composer",
    "category": "Backend engineering",
    "relationship": "project",
    "summary": "I use Composer to manage PHP dependencies and framework tooling in Laravel projects.",
    "where": "DearBook provides public evidence through its Laravel 11 application and Composer configuration.",
    "how": "I keep dependency definitions explicit and use Composer within conventional PHP application workflows.",
    "note": "The DearBook repository is the specific public evidence.",
    "links": [
      {
        "label": "DearBook challenge",
        "href": "https://github.com/milewski/dearbook-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "redis",
    "title": "Redis",
    "category": "Backend engineering",
    "relationship": "project",
    "summary": "I keep Redis in my personal backend tooling context for cache and queue experiments.",
    "where": "It reflects past tooling and experiments, without a specific public implementation to cite.",
    "how": "I explore common caching, transient data, and queue patterns in personal technical work.",
    "note": "No public Redis case study is represented here.",
    "links": [],
    "media": []
  },
  {
    "id": "mysql",
    "title": "MySQL",
    "category": "Backend engineering",
    "relationship": "project",
    "summary": "I keep MySQL in my personal backend context for relational data experiments and past tooling.",
    "where": "It represents personal-world stack context rather than a publicly evidenced project case study.",
    "how": "I use experiments to consider schema design, queries, migrations, and application integration.",
    "note": "No public MySQL case study is represented here.",
    "links": [],
    "media": []
  },
  {
    "id": "postgresql",
    "title": "PostgreSQL",
    "category": "Backend engineering",
    "relationship": "project",
    "summary": "I keep PostgreSQL in my personal backend context for relational experiments and past tooling.",
    "where": "It remains personal-world stack context without a specific publicly evidenced implementation.",
    "how": "I explore schema design, migrations, querying, and application integration through personal experiments.",
    "note": "No public PostgreSQL case study is represented here.",
    "links": [],
    "media": []
  },
  {
    "id": "horizon",
    "title": "Laravel Horizon",
    "category": "Backend engineering",
    "relationship": "project",
    "summary": "I use Laravel Horizon to support queue visibility and worker configuration in DearBook.",
    "where": "DearBook publicly documents Horizon alongside Laravel 11 and its queue-based application architecture.",
    "how": "I configure queued work within Laravel and use Horizon for operational queue oversight.",
    "note": "DearBook is the linked public evidence for this tooling.",
    "links": [
      {
        "label": "DearBook challenge",
        "href": "https://github.com/milewski/dearbook-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "javascript",
    "title": "JavaScript",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I’ve used JavaScript across past tooling experiments and personal web projects.",
    "where": "It sits in my broader frontend context, without a dedicated public case study.",
    "how": "I explore browser APIs, interface behavior, and lightweight scripting in personal work.",
    "note": "I present this as profile context, not a separately evidenced public implementation.",
    "links": [],
    "media": []
  },
  {
    "id": "typescript",
    "title": "TypeScript",
    "category": "Frontend and JavaScript",
    "relationship": "production",
    "summary": "I use TypeScript to add explicit contracts and safer maintenance to JavaScript projects.",
    "where": "I use it across cross-os, cross-port-killer, DearBook, and EchoSense.",
    "how": "I model inputs, configuration, and application data with checked interfaces and types.",
    "note": "I ground this production relationship in the linked public repositories.",
    "links": [
      {
        "label": "cross-os",
        "href": "https://github.com/milewski/cross-os"
      },
      {
        "label": "cross-port-killer",
        "href": "https://github.com/milewski/cross-port-killer"
      },
      {
        "label": "DearBook",
        "href": "https://github.com/milewski/dearbook-challenge"
      },
      {
        "label": "EchoSense",
        "href": "https://github.com/milewski/echosense-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "nodejs",
    "title": "Node.js",
    "category": "Frontend and JavaScript",
    "relationship": "production",
    "summary": "I use Node.js for command-line utilities, package tooling, and JavaScript build workflows.",
    "where": "I use it in cross-os, cross-port-killer, and older npm and Webpack tooling.",
    "how": "I build scripts around process execution, platform handling, configuration, and package workflows.",
    "note": "I ground this production relationship in these linked utility repositories.",
    "links": [
      {
        "label": "cross-os",
        "href": "https://github.com/milewski/cross-os"
      },
      {
        "label": "cross-port-killer",
        "href": "https://github.com/milewski/cross-port-killer"
      },
      {
        "label": "generator-exporter",
        "href": "https://github.com/milewski/generator-exporter"
      }
    ],
    "media": []
  },
  {
    "id": "npm",
    "title": "npm",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I’ve built and maintained npm-oriented tooling for reusable JavaScript development workflows.",
    "where": "I document that package ecosystem context through cross-platform utilities and generator-exporter.",
    "how": "I structure packages, scripts, dependencies, and release metadata for practical reuse.",
    "note": "I link the public repositories that establish this npm project context.",
    "links": [
      {
        "label": "cross-os",
        "href": "https://github.com/milewski/cross-os"
      },
      {
        "label": "cross-port-killer",
        "href": "https://github.com/milewski/cross-port-killer"
      },
      {
        "label": "generator-exporter",
        "href": "https://github.com/milewski/generator-exporter"
      }
    ],
    "media": []
  },
  {
    "id": "yarn",
    "title": "Yarn",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I’ve used Yarn during past package-management experiments in my personal tooling context.",
    "where": "I place it in my historical JavaScript workflow, without a dedicated public case study.",
    "how": "I compared dependency installation, lockfiles, and script execution across personal experiments.",
    "note": "I list this as profile context rather than linked repository evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "bun",
    "title": "Bun",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I’ve explored Bun through personal runtime and package-tooling experiments.",
    "where": "I keep it within my personal JavaScript context, without a public case study.",
    "how": "I tested runtime commands, dependency workflows, and lightweight project setup in experiments.",
    "note": "I list this as exploratory profile context without repository evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "vite",
    "title": "Vite",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I’ve used Vite in past personal frontend tooling and setup experiments.",
    "where": "I include it in my personal build-tool context, without a dedicated public case study.",
    "how": "I explored development-server setup, module handling, and production build configuration.",
    "note": "I present this as profile-declared tooling context, not public implementation evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "react",
    "title": "React",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I use React for component-based interface experiments and modern application prototypes.",
    "where": "I demonstrate it publicly through the React 19 implementation in the Superwire playground.",
    "how": "I compose interactive views from components, state, and focused rendering boundaries.",
    "note": "I ground this relationship specifically in the linked playground repository.",
    "links": [
      {
        "label": "Superwire",
        "href": "https://github.com/milewski/superwire"
      }
    ],
    "media": []
  },
  {
    "id": "nextjs",
    "title": "Next.js",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I’ve explored Next.js through past personal application-routing and rendering experiments.",
    "where": "I keep it in my broader React tooling context, without a public case study.",
    "how": "I experimented with routes, layouts, rendering choices, and project configuration personally.",
    "note": "I list this as profile context rather than repository-backed evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "svelte",
    "title": "Svelte",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I’ve explored Svelte through past personal component and interface experiments.",
    "where": "I include it in my frontend framework context, without a dedicated public case study.",
    "how": "I tested component structure, reactive state, and concise interface composition personally.",
    "note": "I present this as profile-declared context without public implementation evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "sass",
    "title": "Sass",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I’ve used Sass in past personal styling and stylesheet-organization experiments.",
    "where": "I place it within my historical CSS tooling context, without a public case study.",
    "how": "I explored variables, nesting, partials, and reusable styling structure in personal work.",
    "note": "I list this as past tooling context without linked repository evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "tailwind",
    "title": "Tailwind CSS",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I’ve explored Tailwind CSS in personal interface styling and utility-system experiments.",
    "where": "I include it in my personal CSS workflow context, without a public case study.",
    "how": "I tested utility composition, responsive variants, and consistent design constraints personally.",
    "note": "I present this as profile context rather than public implementation evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "threejs",
    "title": "Three.js",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I’ve explored Three.js through personal 3D web experiments and visual prototypes.",
    "where": "I keep it within my creative frontend context, without a dedicated public case study.",
    "how": "I experimented with scenes, cameras, geometry, materials, and browser rendering personally.",
    "note": "I list this as exploratory profile context without repository evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "pixijs",
    "title": "PixiJS",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I’ve explored PixiJS through personal 2D rendering and interaction experiments.",
    "where": "I include it in my creative JavaScript context, without a public case study.",
    "how": "I tested sprites, scene organization, animation loops, and pointer interaction personally.",
    "note": "I present this as personal-world context without linked implementation evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "vue",
    "title": "Vue.js",
    "category": "Frontend and JavaScript",
    "relationship": "project",
    "summary": "I use Vue to build component-driven interfaces with TypeScript-backed application structure.",
    "where": "I demonstrate my Vue and TypeScript work publicly through DearBook and EchoSense.",
    "how": "I organize views, reusable components, reactive state, and typed application data.",
    "note": "I ground this project relationship in the two linked public repositories.",
    "links": [
      {
        "label": "DearBook",
        "href": "https://github.com/milewski/dearbook-challenge"
      },
      {
        "label": "EchoSense",
        "href": "https://github.com/milewski/echosense-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "rust",
    "title": "Rust",
    "category": "Rust and systems",
    "relationship": "core",
    "summary": "I began learning Rust during the COVID era through systems-oriented experiments and public repositories.",
    "where": "I use it across embedded sensing, developer tools, creative coding, and technical experiments.",
    "how": "I learn by building focused repositories, testing ideas, and refining implementations through iteration.",
    "note": "My Rust story reflects ongoing learning, not a claimed proficiency level.",
    "links": [
      {
        "label": "sensors-esp",
        "href": "https://github.com/milewski/sensors-esp"
      },
      {
        "label": "EchoSense",
        "href": "https://github.com/milewski/echosense-challenge"
      },
      {
        "label": "Conduit",
        "href": "https://github.com/milewski/conduit-challenge"
      },
      {
        "label": "Comfy Builder",
        "href": "https://github.com/milewski/comfy-builder"
      },
      {
        "label": "Superwire",
        "href": "https://github.com/milewski/superwire"
      },
      {
        "label": "Imaginarium",
        "href": "https://github.com/milewski/imaginarium-challange"
      },
      {
        "label": "puzzle-solver",
        "href": "https://github.com/milewski/puzzle-solver"
      }
    ],
    "media": []
  },
  {
    "id": "ferris",
    "title": "Ferris",
    "category": "Rust and systems",
    "relationship": "project",
    "summary": "I keep Ferris as a friendly symbol of my Rust learning journey.",
    "where": "It belongs in my personal Rust world rather than a public case study.",
    "how": "I use the mascot as context for curiosity, experimentation, and continued learning.",
    "note": "This is personal context, not evidence of project ownership.",
    "links": [],
    "media": []
  },
  {
    "id": "cargo",
    "title": "Cargo",
    "category": "Rust and systems",
    "relationship": "project",
    "summary": "I use Cargo as supporting tooling across my public Rust experiments and repositories.",
    "where": "It appears in the development context surrounding several systems, embedded, and creative projects.",
    "how": "I use its standard project workflows while building and iterating on Rust code.",
    "note": "Cargo is supporting tooling, not a standalone public case study.",
    "links": [
      {
        "label": "sensors-esp",
        "href": "https://github.com/milewski/sensors-esp"
      },
      {
        "label": "EchoSense",
        "href": "https://github.com/milewski/echosense-challenge"
      },
      {
        "label": "Conduit",
        "href": "https://github.com/milewski/conduit-challenge"
      },
      {
        "label": "Comfy Builder",
        "href": "https://github.com/milewski/comfy-builder"
      },
      {
        "label": "Superwire",
        "href": "https://github.com/milewski/superwire"
      },
      {
        "label": "Imaginarium",
        "href": "https://github.com/milewski/imaginarium-challange"
      }
    ],
    "media": []
  },
  {
    "id": "tauri",
    "title": "Tauri",
    "category": "Rust and systems",
    "relationship": "project",
    "summary": "I have explored Tauri as past desktop tooling within my broader Rust experimentation.",
    "where": "It sits in my personal tooling history without a corresponding public repository case study.",
    "how": "I tested its desktop application model while exploring Rust-connected interface development.",
    "note": "This records past experimentation only; no public Tauri case study is claimed.",
    "links": [],
    "media": []
  },
  {
    "id": "webassembly",
    "title": "WebAssembly",
    "category": "Rust and systems",
    "relationship": "project",
    "summary": "I use WebAssembly in Imaginarium alongside Bevy for a creative technical experiment.",
    "where": "Imaginarium provides the public repository context for this WebAssembly work.",
    "how": "I connect Rust and Bevy code to a WebAssembly target within the project.",
    "note": "The repository is the available evidence for this project context.",
    "links": [
      {
        "label": "Imaginarium",
        "href": "https://github.com/milewski/imaginarium-challange"
      }
    ],
    "media": []
  },
  {
    "id": "bevy",
    "title": "Bevy",
    "category": "Rust and systems",
    "relationship": "project",
    "summary": "I use Bevy in Imaginarium, combining Rust with a creative interactive experiment.",
    "where": "The Imaginarium repository is the public context for my Bevy-related project work.",
    "how": "I structure the experiment around Bevy while also targeting WebAssembly.",
    "note": "Claims are limited to what the public repository supports.",
    "links": [
      {
        "label": "Imaginarium",
        "href": "https://github.com/milewski/imaginarium-challange"
      }
    ],
    "media": []
  },
  {
    "id": "cuda",
    "title": "CUDA",
    "category": "Rust and systems",
    "relationship": "project",
    "summary": "I use CUDA in puzzle-solver for a focused systems and parallel-computing experiment.",
    "where": "The puzzle-solver repository provides the public context for this CUDA project.",
    "how": "I explore GPU-oriented computation through the implementation documented in that repository.",
    "note": "I make no broader performance or proficiency claims.",
    "links": [
      {
        "label": "puzzle-solver",
        "href": "https://github.com/milewski/puzzle-solver"
      }
    ],
    "media": []
  },
  {
    "id": "aliyun",
    "title": "Aliyun",
    "category": "Cloud and operations",
    "relationship": "production",
    "summary": "I use Aliyun as the target platform for a public Terraform infrastructure project.",
    "where": "I apply it in Imaginarium, where Terraform provisions AliCloud infrastructure from versioned configuration.",
    "how": "I define cloud resources through Terraform without claiming unsupported operational outcomes or expertise.",
    "note": "I only claim the infrastructure visible in the public repository.",
    "links": [
      {
        "label": "Imaginarium challenge",
        "href": "https://github.com/milewski/imaginarium-challange"
      }
    ],
    "media": []
  },
  {
    "id": "aws",
    "title": "AWS",
    "category": "Cloud and operations",
    "relationship": "project",
    "summary": "I include AWS as profile-declared tooling from my past personal technical context.",
    "where": "I have no linked public case study demonstrating a specific AWS implementation.",
    "how": "I frame AWS as past tooling without claiming unverified scope, outcomes, or proficiency.",
    "note": "I keep this profile statement separate from my documented public projects.",
    "links": [],
    "media": []
  },
  {
    "id": "terraform",
    "title": "Terraform",
    "category": "Cloud and operations",
    "relationship": "production",
    "summary": "I use Terraform to express reproducible cloud infrastructure in two public repository projects.",
    "where": "I use it in Imaginarium for AliCloud and DearBook for Vultr deployment infrastructure.",
    "how": "I keep infrastructure definitions versioned alongside project code and documented deployment instructions.",
    "note": "I limit these claims to configuration and documentation visible publicly.",
    "links": [
      {
        "label": "Imaginarium challenge",
        "href": "https://github.com/milewski/imaginarium-challange"
      },
      {
        "label": "DearBook challenge",
        "href": "https://github.com/milewski/dearbook-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "grafana",
    "title": "Grafana",
    "category": "Cloud and operations",
    "relationship": "project",
    "summary": "I include Grafana as past personal tooling and experimentation, not a public case study.",
    "where": "I have no linked repository that documents my specific Grafana setup or usage.",
    "how": "I describe it conservatively without implying production ownership, measured outcomes, or verified proficiency.",
    "note": "I present this only as personal-world tooling context.",
    "links": [],
    "media": []
  },
  {
    "id": "vultr",
    "title": "Vultr",
    "category": "Cloud and operations",
    "relationship": "project",
    "summary": "I use Vultr as the documented deployment target for the public DearBook project.",
    "where": "I apply it in DearBook, where Terraform provisions infrastructure and deployment steps are documented.",
    "how": "I connect versioned Terraform configuration with the repository's documented deployment process for Vultr.",
    "note": "I claim only what the public DearBook repository demonstrates.",
    "links": [
      {
        "label": "DearBook challenge",
        "href": "https://github.com/milewski/dearbook-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "ansible",
    "title": "Ansible",
    "category": "Cloud and operations",
    "relationship": "project",
    "summary": "I include Ansible as profile-declared tooling from my past personal technical context.",
    "where": "I have no linked public case study showing a specific Ansible automation workflow.",
    "how": "I frame Ansible as past tooling without inventing deployments, outcomes, ownership, or proficiency.",
    "note": "I keep this claim intentionally separate from public project evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "github-actions",
    "title": "GitHub Actions",
    "category": "Cloud and operations",
    "relationship": "project",
    "summary": "I use GitHub Actions across many repositories for versioned repository automation workflows.",
    "where": "I apply it across public projects, including Imaginarium, DearBook, and cross-platform experimentation.",
    "how": "I keep workflow definitions beside project code so automation remains inspectable and reproducible.",
    "note": "I limit claims to workflows visible in public repositories.",
    "links": [
      {
        "label": "Imaginarium challenge",
        "href": "https://github.com/milewski/imaginarium-challange"
      },
      {
        "label": "DearBook challenge",
        "href": "https://github.com/milewski/dearbook-challenge"
      },
      {
        "label": "Cross OS",
        "href": "https://github.com/milewski/cross-os"
      }
    ],
    "media": []
  },
  {
    "id": "ollama",
    "title": "Ollama",
    "category": "Local and applied AI",
    "relationship": "project",
    "summary": "I use Ollama directly in DearBook for local language-model workflows.",
    "where": "In DearBook, my public repository for an AI-assisted book workflow.",
    "how": "I connect DearBook's application flow to Ollama as its local model runtime.",
    "note": "This is documented public project usage, not a training claim.",
    "links": [
      {
        "label": "DearBook",
        "href": "https://github.com/milewski/dearbook-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "lm-studio",
    "title": "LM Studio",
    "category": "Local and applied AI",
    "relationship": "project",
    "summary": "I used LM Studio in past local-model tooling and experiments.",
    "where": "In my personal local AI workflow, without a public case study attached.",
    "how": "I explored desktop model serving and compared its workflow with other local runtimes.",
    "note": "Past tooling context only; I claim no documented production deployment.",
    "links": [],
    "media": []
  },
  {
    "id": "hugging-face",
    "title": "Hugging Face",
    "category": "Local and applied AI",
    "relationship": "project",
    "summary": "I use Hugging Face assets directly within DearBook's public AI workflow.",
    "where": "In DearBook, where repository assets support the project's applied AI components.",
    "how": "I integrate available Hugging Face assets rather than claiming model training or authorship.",
    "note": "The public evidence supports asset use, not model creation.",
    "links": [
      {
        "label": "DearBook",
        "href": "https://github.com/milewski/dearbook-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "qwen",
    "title": "Qwen",
    "category": "Local and applied AI",
    "relationship": "exploring",
    "summary": "I explored Qwen through past local-model experiments in my personal tooling context.",
    "where": "In personal AI experiments, without a linked public implementation or case study.",
    "how": "I compared Qwen's role conceptually within local inference and model-selection workflows.",
    "note": "Exploratory context only; I claim no training or deployment.",
    "links": [],
    "media": []
  },
  {
    "id": "z-image",
    "title": "Z-Image",
    "category": "Local and applied AI",
    "relationship": "exploring",
    "summary": "I explored Z-Image in past personal experiments around local image-generation tooling.",
    "where": "In my personal-world AI context, without a public project demonstrating its use.",
    "how": "I examined how Z-Image could fit image generation and node-based experimentation workflows.",
    "note": "Past experimentation only, with no public case study claimed.",
    "links": [],
    "media": []
  },
  {
    "id": "glm",
    "title": "GLM",
    "category": "Local and applied AI",
    "relationship": "exploring",
    "summary": "I explored GLM through past personal experiments with local language-model tooling.",
    "where": "In my personal AI context, without a linked public implementation or case study.",
    "how": "I considered GLM within local inference comparisons and broader model-selection experiments.",
    "note": "Exploratory context only; I claim no training or deployment.",
    "links": [],
    "media": []
  },
  {
    "id": "comfyui",
    "title": "ComfyUI",
    "category": "Local and applied AI",
    "relationship": "project",
    "summary": "I use ComfyUI directly in DearBook and build public tooling around its workflows.",
    "where": "Across DearBook, Comfy Builder, and my public ComfyUI Rusty Nodes repository.",
    "how": "I connect node-based generation workflows with reusable builders, integrations, and custom Rust-backed nodes.",
    "note": "These repositories document applied tooling, not model training.",
    "links": [
      {
        "label": "DearBook",
        "href": "https://github.com/milewski/dearbook-challenge"
      },
      {
        "label": "Comfy Builder",
        "href": "https://github.com/milewski/comfy-builder"
      },
      {
        "label": "ComfyUI Rusty Nodes",
        "href": "https://github.com/milewski/comfyui-rusty-nodes"
      }
    ],
    "media": []
  },
  {
    "id": "rtx-5090",
    "title": "RTX 5090",
    "category": "Local and applied AI",
    "relationship": "project",
    "summary": "I considered RTX 5090 capabilities in personal AI tooling research.",
    "where": "In my personal-world hardware context, not as a documented build or owned device.",
    "how": "I evaluated its relevance for local inference and image workflows at a conceptual level.",
    "note": "Context only; I do not claim hardware ownership.",
    "links": [],
    "media": []
  },
  {
    "id": "candle",
    "title": "Candle",
    "category": "Local and applied AI",
    "relationship": "project",
    "summary": "I list Candle as part of my profile-declared Rust AI project context.",
    "where": "In my Rust-oriented AI tooling profile, without a linked Candle case study.",
    "how": "I have considered Candle for native inference experiments alongside broader public AI tooling.",
    "note": "Profile-declared context only; no specific implementation is publicly evidenced.",
    "links": [],
    "media": []
  },
  {
    "id": "burn",
    "title": "Burn",
    "category": "Local and applied AI",
    "relationship": "project",
    "summary": "I list Burn as part of my profile-declared Rust AI project context.",
    "where": "In my Rust-oriented AI tooling profile, without a linked Burn case study.",
    "how": "I have considered Burn for Rust-native model experimentation within my broader tooling interests.",
    "note": "Profile-declared context only; no specific implementation is publicly evidenced.",
    "links": [],
    "media": []
  },
  {
    "id": "esp32",
    "title": "ESP32",
    "category": "Embedded and hardware",
    "relationship": "project",
    "summary": "I build sensor and motor-control experiments around ESP32 and ESP32-S3 microcontrollers.",
    "where": "I use ESP32 boards in sensors-esp, EchoSense, and personal electronics projects.",
    "how": "I work with connected sensors, embedded peripherals, and small hardware prototypes.",
    "note": "My public examples are experiments, not claims of commercial deployment.",
    "links": [
      {
        "label": "sensors-esp",
        "href": "https://github.com/milewski/sensors-esp"
      },
      {
        "label": "EchoSense",
        "href": "https://github.com/milewski/echosense-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "espressif",
    "title": "Espressif",
    "category": "Embedded and hardware",
    "relationship": "project",
    "summary": "I use Espressif microcontrollers as a practical platform for personal embedded experiments.",
    "where": "I apply them in public ESP32 and ESP32-S3 sensor projects.",
    "how": "I combine Espressif hardware with ESP-IDF, drivers, sensors, and iterative prototyping.",
    "note": "My evidence comes from public repositories and personal project context.",
    "links": [
      {
        "label": "sensors-esp",
        "href": "https://github.com/milewski/sensors-esp"
      },
      {
        "label": "EchoSense",
        "href": "https://github.com/milewski/echosense-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "electronics",
    "title": "Electronics",
    "category": "Embedded and hardware",
    "relationship": "project",
    "summary": "I learned electronics to build toys with my children and collect breakout boards.",
    "where": "I explore sensors, motor drivers, and breadboard-scale ideas through personal projects.",
    "how": "I connect breakout boards, read datasheets, and write focused device drivers.",
    "note": "My electronics practice is personal, practical, and grounded in experiments.",
    "links": [
      {
        "label": "sensors-esp",
        "href": "https://github.com/milewski/sensors-esp"
      },
      {
        "label": "EchoSense",
        "href": "https://github.com/milewski/echosense-challenge"
      },
      {
        "label": "BMP180 driver",
        "href": "https://github.com/milewski/bmp180-driver"
      },
      {
        "label": "DRV8833 driver",
        "href": "https://github.com/milewski/drv8833-driver"
      },
      {
        "label": "sensors-rs",
        "href": "https://github.com/milewski/sensors-rs"
      }
    ],
    "media": []
  },
  {
    "id": "raspberry-pi",
    "title": "Raspberry Pi",
    "category": "Embedded and hardware",
    "relationship": "project",
    "summary": "I use Raspberry Pi in my personal hardware and computing toolkit.",
    "where": "I keep it in my personal-world context for experiments and prototyping.",
    "how": "I treat Raspberry Pi as past tooling and an experimental platform.",
    "note": "I do not present a public Raspberry Pi case study.",
    "links": [],
    "media": []
  },
  {
    "id": "hardware",
    "title": "Hardware",
    "category": "Embedded and hardware",
    "relationship": "project",
    "summary": "I build personal hardware experiments involving sensors, motors, microcontrollers, and breakout boards.",
    "where": "I document this work through ESP32, STM32, sensor, and driver repositories.",
    "how": "I prototype circuits, connect peripherals, and develop software close to devices.",
    "note": "My hardware work reflects personal projects and hands-on experimentation.",
    "links": [
      {
        "label": "sensors-esp",
        "href": "https://github.com/milewski/sensors-esp"
      },
      {
        "label": "EchoSense",
        "href": "https://github.com/milewski/echosense-challenge"
      },
      {
        "label": "BMP180 driver",
        "href": "https://github.com/milewski/bmp180-driver"
      },
      {
        "label": "DRV8833 driver",
        "href": "https://github.com/milewski/drv8833-driver"
      },
      {
        "label": "sensors-rs",
        "href": "https://github.com/milewski/sensors-rs"
      }
    ],
    "media": []
  },
  {
    "id": "esp-idf",
    "title": "ESP-IDF",
    "category": "Embedded and hardware",
    "relationship": "project",
    "summary": "I use ESP-IDF to develop personal ESP32 and ESP32-S3 sensor projects.",
    "where": "I apply it publicly in sensors-esp and EchoSense embedded code.",
    "how": "I configure peripherals, integrate sensors, and structure firmware around Espressif devices.",
    "note": "My examples demonstrate project usage without asserting broader production experience.",
    "links": [
      {
        "label": "sensors-esp",
        "href": "https://github.com/milewski/sensors-esp"
      },
      {
        "label": "EchoSense",
        "href": "https://github.com/milewski/echosense-challenge"
      }
    ],
    "media": []
  },
  {
    "id": "apio",
    "title": "Apio",
    "category": "Embedded and hardware",
    "relationship": "project",
    "summary": "I have used Apio as tooling for personal hardware experiments.",
    "where": "I place it in my past experimental workflow rather than a public case study.",
    "how": "I used it to explore approachable command-line workflows for programmable hardware.",
    "note": "No allowed public repository directly documents my Apio work.",
    "links": [],
    "media": []
  },
  {
    "id": "stm32",
    "title": "STM32",
    "category": "Embedded and hardware",
    "relationship": "project",
    "summary": "I develop embedded sensor experiments on STM32 microcontrollers using Rust.",
    "where": "I demonstrate this work publicly in the sensors-rs repository.",
    "how": "I integrate sensors and low-level interfaces within a small embedded codebase.",
    "note": "My evidence is limited to the linked personal project.",
    "links": [
      {
        "label": "sensors-rs",
        "href": "https://github.com/milewski/sensors-rs"
      }
    ],
    "media": []
  },
  {
    "id": "verilog-fpga",
    "title": "Verilog and FPGA",
    "category": "Embedded and hardware",
    "relationship": "exploring",
    "summary": "I am learning Verilog and FPGA development through personal experiments.",
    "where": "I keep this work in an exploratory personal context without a public case study.",
    "how": "I study hardware description concepts and experiment with programmable logic workflows.",
    "note": "I am explicitly exploring this area, not claiming proficiency.",
    "links": [],
    "media": []
  },
  {
    "id": "android",
    "title": "Android",
    "category": "Mobile and communication",
    "relationship": "project",
    "summary": "I tested a Flutter and Dart BLE controller on Android within the public sensors-esp project.",
    "where": "I point to sensors-esp, where the Android-tested controller appears alongside embedded hardware code.",
    "how": "I used Flutter and Dart for BLE control, without claiming native Android or Kotlin work.",
    "note": "I present Android testing, not native Android development.",
    "links": [
      {
        "label": "sensors-esp",
        "href": "https://github.com/milewski/sensors-esp"
      }
    ],
    "media": []
  },
  {
    "id": "dart",
    "title": "Dart",
    "category": "Mobile and communication",
    "relationship": "project",
    "summary": "I used Dart in a Flutter BLE controller tested on Android.",
    "where": "I point to the public sensors-esp repository for this mobile controller work.",
    "how": "I applied Dart to BLE controller behavior within the Flutter application.",
    "note": "I use the repository as the only public evidence.",
    "links": [
      {
        "label": "sensors-esp",
        "href": "https://github.com/milewski/sensors-esp"
      }
    ],
    "media": []
  },
  {
    "id": "flutter",
    "title": "Flutter",
    "category": "Mobile and communication",
    "relationship": "project",
    "summary": "I used Flutter to create a BLE controller tested on Android for sensors-esp.",
    "where": "I point to sensors-esp, where the Flutter controller appears within the broader project.",
    "how": "I implemented the mobile-facing BLE controls in Flutter, using Dart for application code.",
    "note": "I demonstrate Flutter work, not native Android development.",
    "links": [
      {
        "label": "sensors-esp",
        "href": "https://github.com/milewski/sensors-esp"
      }
    ],
    "media": []
  },
  {
    "id": "telegram",
    "title": "Telegram",
    "category": "Mobile and communication",
    "relationship": "project",
    "summary": "I have used Telegram in past tooling experiments and personal communication contexts.",
    "where": "I place it in my personal-world toolkit, without a linked public portfolio case study.",
    "how": "I explored Telegram as a communication tool without claiming bot, client, or private work.",
    "note": "I provide no contact handle or public implementation.",
    "links": [],
    "media": []
  },
  {
    "id": "discord",
    "title": "Discord",
    "category": "Mobile and communication",
    "relationship": "project",
    "summary": "I have used Discord in past tooling experiments and personal communication contexts.",
    "where": "I place it in my personal-world toolkit, not as a documented public case study.",
    "how": "I explored Discord for communication without claiming bot development, clients, or private implementations.",
    "note": "I provide no contact handle or public implementation.",
    "links": [],
    "media": []
  },
  {
    "id": "imac",
    "title": "iMac",
    "category": "Workstation and tools",
    "relationship": "personal",
    "summary": "I include iMac in the past tooling context surrounding my personal computing interests.",
    "where": "I place it in my personal-world archive, not as a public case study.",
    "how": "I describe it only as past context, without claiming ownership, outcomes, or professional use.",
    "note": "Past tooling context; no public case study is claimed.",
    "links": [],
    "media": []
  },
  {
    "id": "ultrawide-monitor",
    "title": "Ultrawide Monitor",
    "category": "Workstation and tools",
    "relationship": "personal",
    "summary": "I include ultrawide monitors as past personal tooling context for expansive desktop workspace experiments.",
    "where": "I place this in my personal-world archive rather than presenting a public hardware case study.",
    "how": "I frame the setup as an experiment, without asserting ownership, performance results, or professional use.",
    "note": "Past hardware context; no public case study is claimed.",
    "links": [],
    "media": []
  },
  {
    "id": "zsa-moonlander",
    "title": "ZSA Moonlander",
    "category": "Workstation and tools",
    "relationship": "personal",
    "summary": "I explored the ZSA Moonlander within my personal interest in alternative keyboard layouts and ergonomics.",
    "where": "I connect it to QWERTY and Colemak exploration, not to a published project.",
    "how": "I treat the keyboard as experimental context without claiming ownership, mastery, or measured outcomes.",
    "note": "Layout exploration only; no public case study accompanies it.",
    "links": [],
    "media": []
  },
  {
    "id": "mechanical-keyboards",
    "title": "Mechanical Keyboards",
    "category": "Workstation and tools",
    "relationship": "personal",
    "summary": "I explore mechanical keyboards through the personal context of QWERTY and Colemak layout choices.",
    "where": "I place them among my personal tooling experiments rather than documented professional work.",
    "how": "I compare layout ideas conceptually, without claiming specific hardware ownership or productivity outcomes.",
    "note": "Personal layout context; no hardware ownership details are asserted.",
    "links": [],
    "media": []
  },
  {
    "id": "mx-master",
    "title": "MX Master",
    "category": "Workstation and tools",
    "relationship": "personal",
    "summary": "I include MX Master as past personal tooling context around pointing-device and workflow experiments.",
    "where": "I place it in my personal-world archive rather than presenting a public hardware case study.",
    "how": "I describe it as experimental context without claiming ownership, performance benefits, or professional use.",
    "note": "Past tooling experiment; no public case study is available.",
    "links": [],
    "media": []
  },
  {
    "id": "proart-pc-case",
    "title": "ProArt PC Case",
    "category": "Workstation and tools",
    "relationship": "personal",
    "summary": "I include the ProArt PC Case as past personal context around desktop hardware experiments.",
    "where": "I place it in my personal-world archive, not within a documented build case study.",
    "how": "I frame it as hardware exploration without claiming ownership, specifications, performance, or outcomes.",
    "note": "Personal hardware context only; no public build is documented.",
    "links": [],
    "media": []
  },
  {
    "id": "windows",
    "title": "Windows",
    "category": "Workstation and tools",
    "relationship": "personal",
    "summary": "I use Windows on weekends as part of my personal, multi-platform computing routine.",
    "where": "It sits in my weekend context, separate from macOS at work and NixOS at home.",
    "how": "I present that routine plainly, without inferring projects, proficiency, or specific Windows hardware.",
    "note": "Weekend operating-system context, not a public case study.",
    "links": [],
    "media": []
  },
  {
    "id": "linux",
    "title": "Linux",
    "category": "Workstation and tools",
    "relationship": "personal",
    "summary": "I explore Linux through personal configuration work, with NixOS providing the publicly supported example.",
    "where": "I place Linux in my broader home-computing context, anchored only by my public NixOS configuration.",
    "how": "I avoid general proficiency claims and reference NixOS configuration as the concrete public evidence.",
    "note": "Broader Linux context is evidenced only through NixOS configuration.",
    "links": [],
    "media": []
  },
  {
    "id": "macos",
    "title": "macOS",
    "category": "Workstation and tools",
    "relationship": "personal",
    "summary": "I use macOS in my work context as part of my stated operating-system routine.",
    "where": "It represents my work setting, alongside NixOS at home and Windows on weekends.",
    "how": "I describe only the platform context, without naming employers, clients, projects, or outcomes.",
    "note": "Work context only; no employment details are asserted.",
    "links": [],
    "media": []
  },
  {
    "id": "nixos",
    "title": "NixOS",
    "category": "Workstation and tools",
    "relationship": "personal",
    "summary": "I use NixOS at home and maintain publicly visible configuration work in a repository.",
    "where": "It anchors my home computing context and provides the clearest public evidence in this group.",
    "how": "I document configuration choices in the public repository without extending them into unsupported proficiency claims.",
    "note": "Public configuration exists; private setup details remain unstated.",
    "links": [
      {
        "label": "NixOS configuration",
        "href": "https://github.com/milewski/nixos"
      }
    ],
    "media": []
  },
  {
    "id": "phpstorm-rustrover",
    "title": "PhpStorm and RustRover",
    "category": "Workstation and tools",
    "relationship": "project",
    "summary": "I include PhpStorm and RustRover as past project-tooling experiments, not as published case studies.",
    "where": "I place them in project context while avoiding claims about clients, employment, or private work.",
    "how": "I frame both IDEs as prior experiments without asserting ownership, proficiency, outcomes, or current usage.",
    "note": "Past IDE experiments only; no public project evidence is claimed.",
    "links": [],
    "media": []
  },
  {
    "id": "zed",
    "title": "Zed",
    "category": "Workstation and tools",
    "relationship": "project",
    "summary": "I include Zed as a project-tooling experiment rather than a publicly documented case study.",
    "where": "I place it in project context without connecting it to clients, employment, or private work.",
    "how": "I describe exploratory use only, without asserting ownership, proficiency, outcomes, or current adoption.",
    "note": "Experimental project context only; no public evidence is claimed.",
    "links": [],
    "media": []
  },
  {
    "id": "photoshop",
    "title": "Photoshop",
    "category": "Design and creative tools",
    "relationship": "project",
    "summary": "I automated Photoshop asset exports through generator-exporter for repeatable command-line and CI workflows.",
    "where": "I used Photoshop in the public generator-exporter project, connecting document assets to automated build environments.",
    "how": "I built tooling that invokes Photoshop asset generation and export tasks from command-line and CI processes.",
    "note": "This public repository directly supports my Photoshop project relationship.",
    "links": [
      {
        "label": "generator-exporter on GitHub",
        "href": "https://github.com/milewski/generator-exporter"
      }
    ],
    "media": []
  },
  {
    "id": "illustrator",
    "title": "Illustrator",
    "category": "Design and creative tools",
    "relationship": "project",
    "summary": "I include Illustrator as past creative tooling in my personal portfolio context, without a public case study.",
    "where": "I encountered Illustrator through past tooling or experiments, not through a documented public client engagement.",
    "how": "I treated Illustrator as exploratory personal-world tooling; I am not claiming a public project outcome.",
    "note": "This entry reflects profile-declared context, not transferable repository evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "after-effects",
    "title": "After Effects",
    "category": "Design and creative tools",
    "relationship": "project",
    "summary": "I include After Effects as past motion tooling in my personal context, without a public case study.",
    "where": "I encountered After Effects through past tooling or experiments, not through a documented public engagement.",
    "how": "I treated After Effects as exploratory personal-world tooling, without claiming published work or measurable outcomes.",
    "note": "This entry reflects profile-declared context, not transferable repository evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "indesign",
    "title": "InDesign",
    "category": "Design and creative tools",
    "relationship": "project",
    "summary": "I include InDesign as past layout tooling in my personal portfolio context, without a public case study.",
    "where": "I encountered InDesign through past tooling or experiments, not through a documented public client engagement.",
    "how": "I treated InDesign as exploratory personal-world tooling, without claiming public deliverables or professional proficiency.",
    "note": "This entry reflects profile-declared context, not transferable repository evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "figma",
    "title": "Figma",
    "category": "Design and creative tools",
    "relationship": "project",
    "summary": "I include Figma as past interface tooling in my personal portfolio context, without a public case study.",
    "where": "I encountered Figma through past tooling or experiments, not through a documented public client engagement.",
    "how": "I treated Figma as exploratory personal-world tooling, without claiming shipped interfaces or measurable outcomes.",
    "note": "This entry reflects profile-declared context, not transferable repository evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "sketch",
    "title": "Sketch",
    "category": "Design and creative tools",
    "relationship": "project",
    "summary": "I include Sketch as past interface tooling in my personal portfolio context, without a public case study.",
    "where": "I encountered Sketch through past tooling or experiments, not through a documented public client engagement.",
    "how": "I treated Sketch as exploratory personal-world tooling, without claiming shipped products or professional proficiency.",
    "note": "This entry reflects profile-declared context, not transferable repository evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "cinema4d",
    "title": "Cinema 4D",
    "category": "Design and creative tools",
    "relationship": "project",
    "summary": "I include Cinema 4D as past three-dimensional tooling in my personal context, without a public case study.",
    "where": "I encountered Cinema 4D through past tooling or experiments, not through a documented public engagement.",
    "how": "I treated Cinema 4D as exploratory personal-world tooling, without claiming published renders or professional proficiency.",
    "note": "This entry reflects profile-declared context, not transferable repository evidence.",
    "links": [],
    "media": []
  },
  {
    "id": "bitcoin",
    "title": "Bitcoin",
    "category": "Places and interests",
    "relationship": "project",
    "summary": "I explored Bitcoin through puzzle-solver, a public repository focused specifically on solving Bitcoin puzzles.",
    "where": "I keep the work in a public GitHub repository rather than presenting it as client work.",
    "how": "I used the project as a past technical experiment centered on Bitcoin puzzle-solving tooling.",
    "note": "I make no claims about clients, outcomes, or ongoing development.",
    "links": [
      {
        "label": "puzzle-solver on GitHub",
        "href": "https://github.com/milewski/puzzle-solver"
      }
    ],
    "media": []
  },
  {
    "id": "solana",
    "title": "Solana",
    "category": "Places and interests",
    "relationship": "project",
    "summary": "I explored Solana through awesome-solana-ai-projects, a curated public list connecting Solana and artificial intelligence projects.",
    "where": "I reference the work through its public GitHub repository, not as a client case study.",
    "how": "I used the repository as a curation experiment for discovering Solana projects involving artificial intelligence.",
    "note": "I present it as a curated list, not delivered work.",
    "links": [
      {
        "label": "awesome-solana-ai-projects on GitHub",
        "href": "https://github.com/milewski/awesome-solana-ai-projects"
      }
    ],
    "media": []
  },
  {
    "id": "china",
    "title": "China",
    "category": "Places and interests",
    "relationship": "personal",
    "summary": "I have lived in China for over a decade, making it central to my personal context.",
    "where": "I connect this story to my long-term life in China, not to a specific client engagement.",
    "how": "I share it as lived personal context without inventing private details, dates, or professional outcomes.",
    "note": "I keep private experiences outside this public portfolio snapshot.",
    "links": [
      {
        "label": "Rafael's GitHub profile",
        "href": "https://github.com/milewski"
      }
    ],
    "media": []
  },
  {
    "id": "brazil",
    "title": "Brazil",
    "category": "Places and interests",
    "relationship": "personal",
    "summary": "I am Brazilian, and Brazil remains a foundational part of my personal background and perspective.",
    "where": "I include Brazil here as personal background rather than a travel story or professional case study.",
    "how": "I present this connection plainly, without adding unverified details about location, ancestry, or work.",
    "note": "My public GitHub profile supports this personal context.",
    "links": [
      {
        "label": "Rafael's GitHub profile",
        "href": "https://github.com/milewski"
      }
    ],
    "media": []
  },
  {
    "id": "poland",
    "title": "Poland",
    "category": "Places and interests",
    "relationship": "personal",
    "summary": "I keep Poland in my personal world as an owner-requested place of interest.",
    "where": "I include it here as personal context, not as a documented travel or ancestry story.",
    "how": "I approach the subject through private curiosity without claiming visits, heritage, or public work.",
    "note": "I have no public case study to attach here.",
    "links": [],
    "media": []
  },
  {
    "id": "duolingo",
    "title": "Duolingo",
    "category": "Places and interests",
    "relationship": "personal",
    "summary": "I include Duolingo as a personal interest, without claiming a particular language level.",
    "where": "I place it in my personal world, not within a published product or client case study.",
    "how": "I treat it as personal learning context without asserting proficiency, streaks, or specific languages.",
    "note": "I have no public case study for this interest.",
    "links": [],
    "media": []
  },
  {
    "id": "kung-fu",
    "title": "Kung Fu",
    "category": "Places and interests",
    "relationship": "personal",
    "summary": "I include kung fu as a personal interest, without claiming rank, lineage, or formal achievement.",
    "where": "I place it in my personal world rather than a documented professional or public project.",
    "how": "I keep the context intentionally limited, avoiding claims about schools, training history, or rank.",
    "note": "I have no public case study to attach here.",
    "links": [],
    "media": []
  },
  {
    "id": "nintendo-switch",
    "title": "Nintendo Switch",
    "category": "Gaming history",
    "relationship": "personal",
    "summary": "I place Nintendo Switch within my personal history of changing console formats and play contexts.",
    "where": "I reference it in my personal gaming history, not as a public case study.",
    "how": "I use it as personal-world context when reflecting on portable and television-based gaming.",
    "note": "This is personal context, with no ownership claims.",
    "links": [],
    "media": []
  },
  {
    "id": "nintendo-64",
    "title": "Nintendo 64",
    "category": "Gaming history",
    "relationship": "personal",
    "summary": "I include Nintendo 64 as a personal reference point in the evolution of home console gaming.",
    "where": "I reference it in my personal gaming history, not as a public case study.",
    "how": "I frame it as personal-world context for thinking about controllers, multiplayer spaces, and three-dimensional play.",
    "note": "This is personal context, with no ownership claims.",
    "links": [],
    "media": []
  },
  {
    "id": "game-boy",
    "title": "Game Boy",
    "category": "Gaming history",
    "relationship": "personal",
    "summary": "I include Game Boy in my personal gaming history as an influential handheld format.",
    "where": "I reference it in my personal gaming history, not as a public case study.",
    "how": "I use it as personal-world context for reflecting on portable play, constraints, and compact hardware.",
    "note": "This is personal context, with no ownership claims.",
    "links": [],
    "media": []
  },
  {
    "id": "game-boy-advance",
    "title": "Game Boy Advance",
    "category": "Gaming history",
    "relationship": "personal",
    "summary": "I place Game Boy Advance in my personal history of evolving handheld gaming formats.",
    "where": "I reference it in my personal gaming history, not as a public case study.",
    "how": "I frame it as personal-world context for considering handheld iteration, portability, and visual change.",
    "note": "This is personal context, with no ownership claims.",
    "links": [],
    "media": []
  },
  {
    "id": "mega-drive",
    "title": "Mega Drive",
    "category": "Gaming history",
    "relationship": "personal",
    "summary": "I include Mega Drive as personal context for the history of cartridge-based home consoles.",
    "where": "I reference it in my personal gaming history, not as a public case study.",
    "how": "I use it as personal-world context when reflecting on console identity and cartridge-era design.",
    "note": "This is personal context, with no ownership claims.",
    "links": [],
    "media": []
  }
] satisfies Story[];
