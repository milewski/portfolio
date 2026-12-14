# Lantern Post

[Village guide and controls](lantern-post/README.md) · [Blender models](lantern-post/README.md#work-in-blender) · [Films and artwork](lantern-post/README.md#finished-media)

![Lantern Post, a workshop village on two sides of a canal](lantern-post/lantern-post-banner.png)

Follow Duo over the rooftops, see Ferris assemble a drone, ride with Octocat or watch Composer conduct a balloon flight. The Three.js village is self-contained and runs offline.

### Local preview

Use Node.js and Git LFS. From the root of the `lantern-post` branch, you only need the standalone HTML file to explore the village.

```sh
git lfs install --local
git lfs pull --include="lantern-post/lantern-post.html"
node lantern-post/web/local.mjs 4788
```

Open [the village](http://localhost:4788/), [fly with Duo](http://localhost:4788/?view=29&t=4.7), [find the post office stickers](http://localhost:4788/?photo=69) or [watch the PHP balloon concert](http://localhost:4788/?view=24&t=20.6). Click Duo or press **Y** to follow the owl and **Home** to return. Press **S** for sound and **D** for the inspector. `npm run lantern-post` starts the same loopback server. The viewer needs no npm packages.

For editing, run `git lfs pull` to get all the Blender sources, films, pictures and production assets. With [uv](https://docs.astral.sh/uv/) installed, run `npm run check:lantern-post` to verify every file against its release checksum. The Astro site and the village have separate builds and checks.

---

# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
