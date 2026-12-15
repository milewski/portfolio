# Lantern Post

[Play Lantern Post](https://milewski-lantern-post.rafael250098.chatgpt.site) · [Village guide and controls](lantern-post/README.md) · [Blender models](lantern-post/README.md#work-in-blender) · [Films and artwork](lantern-post/README.md#finished-media)

![Lantern Post, a workshop village on two sides of a canal](lantern-post/lantern-post-banner.png)

Follow Composer and FrankenPHP across the bridge. The conductor leaps onto the organ bench, plays a duet with the green elephant and jumps back into the saddle. Above the canal, Duo circles the clock tower while Ferris fits an ESP32 to a freshly printed drone. The Three.js village runs offline.

At the west quay, Unsloth types the code that becomes Moby’s cargo. Slip an extra letter into the editor and watch the right paw reach for Backspace. Keep typing to see how long Unsloth stays patient.

[![Unsloth types, throws both paws up, then fixes the code](lantern-post/unsloth.webp)](lantern-post/README.md#hands-off)

[Hands Off!](lantern-post/README.md#hands-off) · [Edit the desk in Blender](lantern-post/unsloth.blend) · [Animated GLB](lantern-post/unsloth.glb) · [12-second film with sound](lantern-post/lantern-post-typing.mp4)

At the far end of the canal, the red bridge opens onto Digital Haven. Look through the arch to see a tram weaving between the towers. Follow Moby across the threshold as six code crates rise from the deck and race towards the exchange.

![Moby and Traefik approach the glowing arch beneath the bridge](lantern-post/portraits/81-night-ferry.png)

[Digital Haven](lantern-post/README.md#digital-haven) · [Edit the harbour in Blender](lantern-post/digital-haven.blend) · [Animated GLB](lantern-post/digital-haven.glb) · [Night Ferry, 28 seconds](lantern-post/lantern-post-haven.mp4)

![Composer conducts a parade on FrankenPHP above the harbour](lantern-post/composer-frankenphp-parade.png)

[The Brass Parade](lantern-post/README.md#the-brass-parade) · [Blender project](lantern-post/composer-frankenphp.blend) · [Animated GLB](lantern-post/composer-frankenphp.glb) · [48-second film](lantern-post/lantern-post-march.mp4) · [Study album](lantern-post/march-studies/)

### Take the controls

[Walk the promenade](https://milewski-lantern-post.rafael250098.chatgpt.site/?walk) · [Fly through a portal](https://milewski-lantern-post.rafael250098.chatgpt.site/?gate=west) · [Visit the design studio](https://milewski-lantern-post.rafael250098.chatgpt.site/?view=36) · [Launch the rocket](https://milewski-lantern-post.rafael250098.chatgpt.site/?toy=rocket)

Choose a build at the Snapmaker U1, follow RabbitMQ to Ferris’s electronics bench and take the controls. In orbit, survey seven ports or press **R** to splash down in the village. The lake slowly fills back up around the stranded boats.

### Local preview

Use Node.js and Git LFS. From the root of the `lantern-post` branch, you only need the standalone HTML file to explore the village.

```sh
git lfs install --local
git lfs pull --include="lantern-post/lantern-post.html"
node lantern-post/web/local.mjs 4788
```

[Type with Unsloth](http://localhost:4788/?view=18&type) or [inspect the split keyboard](http://localhost:4788/?view=9). At either desk view, press **Enter** to type and **Esc** to release the keyboard. **I** brings you back to the desk from the village.

[Catch the ferry](http://localhost:4788/?view=32&t=36.5), [look inside Digital Haven](http://localhost:4788/?view=32&inside&t=20) or [watch the return](http://localhost:4788/?view=33&t=41.1). Use the bracket keys to switch arches. Click the city to lean in and press **Escape** to step back.

Open [the village](http://localhost:4788/), [ride with Composer](http://localhost:4788/?view=8&t=15.4), [fly with Duo](http://localhost:4788/?view=29&t=4.7), [find the post office stickers](http://localhost:4788/?photo=69) or [watch the PHP balloon concert](http://localhost:4788/?view=24&t=20.6). Click Composer or FrankenPHP or press **8** to follow the parade. Press **Y** to fly with Duo and **Home** to return. Press **S** for sound and **D** for the inspector. `npm run lantern-post` starts the same loopback server. The viewer needs no npm packages.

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
