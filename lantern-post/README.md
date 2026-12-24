# Rafael Milewski Techstack

[Play in a browser](https://milewski.github.io/) · [Walk the promenade](https://milewski.github.io/?walk) · [Pilot a rocket](https://milewski.github.io/?toy=rocket) · [Fly inside a portal](https://milewski.github.io/?realm) · [Visit Design quay](https://milewski.github.io/?view=36)

[Download the standalone viewer](https://github.com/milewski/portfolio/releases/download/lantern-post-2026-12-24/lantern-post.html) · [Type with Unsloth](https://milewski.github.io/?view=18&type) · [Visit Digital Haven](https://milewski.github.io/?view=32&t=36.5) · [Join the parade](https://milewski.github.io/?view=8&t=15.4) · [Follow Duo](https://milewski.github.io/?view=29&t=4.7) · [Fly with PHP](https://milewski.github.io/?view=24&t=20.6) · [Ride with Octocat and Ollama](https://milewski.github.io/?view=22&t=2.6) · [Find the lost cargo](https://milewski.github.io/?view=28) · [Listen to the canal](https://milewski.github.io/?ambience) · [Watch the drone build](https://milewski.github.io/?build) · [Take the controls](https://milewski.github.io/?fly) · [Browse the portraits](portraits/index.html)

![Lantern Post at dusk](lantern-post-banner.png)

On the west quay, Unsloth types on a split Moonlander and the code on the curved LG display becomes cargo. On the east quay, a Snapmaker U1 prints a drone. RabbitMQ brings the new frame across the red bridge to Ferris, who solders and inspects an ESP32, seats the board and launches the aircraft. You can follow the delivery all the way to the landing pad.

## Routes to try

- [Walk as Mini Me](http://localhost:4788/?walk). Leave the bench with **WASD** or the arrow keys. **G** opens the walking routes, **Space** waves, **C** switches cameras and **H** walks back to the bench. Watch the Ele.me and Meituan riders cross the lifting promenade.
- [Visit the printer](http://localhost:4788/?view=21). The Snapmaker U1 parks one head and collects another from its four docks as the colour changes. Choose a [prototype car](http://localhost:4788/?toy=car), [toy ship](http://localhost:4788/?toy=ship) or [rocket](http://localhost:4788/?toy=rocket) to follow RabbitMQ to Ferris’s workbench. **Space** skips to the controls. **W/S** sets the throttle, **A/D** steers, **C** cycles views and **H** restarts the ride.
- [Go straight to orbit](http://localhost:4788/?toy=rocket&ride=1). Survey seven ports around the miniature planet. **G** follows the next beacon. Use **Q** to descend and **E** to climb. Press **R** or choose **Splash down** to return through the atmosphere. The village controls return as soon as the lake drains. The lake refills as you explore.
- [Fly through the west lock](http://localhost:4788/?gate=west) or [start in the digital city](http://localhost:4788/?realm). During drone flight, **G** guides you to the nearest gate or back to the village. **Esc** ends a walk or a ride.
- [Explore the east lock studio](http://localhost:4788/?view=36). Look for a Figma prototype lamp, a Photoshop instant camera, an Illustrator pen nib, an After Effects projector and an InDesign spread beside the 27-inch Intel Retina 5K iMac. The three MX Master mice are a 2S, a 3 and a 4. Across the canal, the [west quay PC](http://localhost:4788/?photo=96) puts the ROG Astral RTX 5090 and Crosshair X870E Extreme together at Unsloth’s desk.
- [Inspect the KiCad mill](http://localhost:4788/?photo=98) and [meet Traefik](http://localhost:4788/?photo=2). Press **Space** to resume a paused photograph.

## Preview on your computer

For a Git checkout, [download the standalone HTML](https://github.com/milewski/portfolio/releases/download/lantern-post-2026-12-24/lantern-post.html) and save it as `lantern-post/lantern-post.html`. Run `git lfs pull` from the repository root to get the other large assets. From this folder, `python source/build.py check-files` verifies the production files against [SHA256SUMS](SHA256SUMS) using Python 3.12. The project ZIP contains the original files and needs no Git tools.

Open the downloaded `lantern-post.html` directly in a browser with hardware-accelerated WebGL 2. The page includes the scene, shaders, controls, animation and sound. It works offline. Extract the archive before opening the galleries so the full-size images and scene links resolve.

To preview over HTTP, run `node web/local.mjs 4788` from the folder containing this file and visit [localhost](http://localhost:4788/). Serving the finished files requires Node only. The server listens on loopback and serves an explicit list of finished media. Stop it with **Ctrl+C** in the terminal that started it.

| Visit on localhost | What to try |
| --- | --- |
| [Hands Off!](http://localhost:4788/?view=18&type) · [Portrait](http://localhost:4788/?photo=7) | Tap a key, then hold one down. Watch the monitor while Unsloth undoes your changes. Press **Esc** to release the keyboard. |
| [Digital Haven](http://localhost:4788/?view=32&t=36.5) · [Inside the arch](http://localhost:4788/?view=32&inside&t=20) · [Homeward bound](http://localhost:4788/?view=33&t=41.1) | Click the city to look inside. Press **S** to hear the gates and **Escape** to return to the arch. |
| [Composer & FrankenPHP](http://localhost:4788/?view=8&t=15.4) · [Bridge portrait](http://localhost:4788/?photo=13) | Click either performer or press **8**. Listen for the trumpet answering the organ. |
| [Fly with Duo](http://localhost:4788/?view=29&t=4.7) · [Post office stickers](http://localhost:4788/?photo=69) | Click the green owl or press **Y**. Press **S** to hear Duo whistle. **Home** brings you back. |
| [PHP balloon concert](http://localhost:4788/?view=24&t=20.6) · [Five balloons](http://localhost:4788/?photo=64) | Hover over the individual marks, then press **Space** in the still view to rejoin the flight. |
| [Canal sounds](http://localhost:4788/?ambience) | Press **S** to unlock sound and **N** to open the mixer. Leave the town running to see the encounters. |
| [Lost cargo](http://localhost:4788/?view=28) · [After dark](http://localhost:4788/?view=28&dusk=1&t=3.164) | Follow the bubbles by the mill. Double-click the jQuery CRT, JavaScript manual or CorelDRAW floppy to inspect it. |
| [Leaping koi](http://localhost:4788/?view=25&t=0.1) · [Waterfall](http://localhost:4788/?view=26) · [Waterwheel](http://localhost:4788/?view=27) | Listen for the splash on re-entry, the fine spray at the falls and the paddles dipping into the mill race. |
| [Unsloth’s desk](http://localhost:4788/?view=18) · [Loading bay](http://localhost:4788/?view=19) · [Moby](http://localhost:4788/?view=4) | Watch the code, press, moving belt, crane and Traefik’s signals. |
| [RabbitMQ](http://localhost:4788/?view=23&t=5.6) · [GitHub & Ollama](http://localhost:4788/?view=22&t=2.6) · [The elePHPant](http://localhost:4788/?view=24&t=21) | Follow the couriers along the clockmaker’s lane, past the mill and over both crossings. |
| [Drone build](http://localhost:4788/?build) · [Handoff](http://localhost:4788/?build=22.61) · [Flight](http://localhost:4788/?fly) | Follow the frame through the workshop, then take over in midair. |
| [The Paper Mite](http://localhost:4788/?cve) · [Uncaught Exceptions](http://localhost:4788/?bugs) · [The Great Pull Request](http://localhost:4788/?kraken) | Play an encounter immediately. Choose sound or silent playback at the opening prompt. |

## Hands Off!

[Type with Unsloth](http://localhost:4788/?view=18&type) · [Watch the 12-second film](lantern-post-typing.mp4) · [Look down at the keys](http://localhost:4788/?view=9) · [Inspect the stool](http://localhost:4788/?x=-10.176&y=-3.342&z=1.646&distance=2.552&yaw=95&tilt=27&t=1.03&dusk=.236&seed=0&calm)

![Unsloth glances at the screen while the two paws type on the Moonlander](portraits/07-unsloth.png)

Watch the cursor on the LG display. The code keeps coming as the next crate rolls onto the belt. Tap a switch, or press **I** to visit the desk and **Enter** to type. One stray letter earns a puzzled glance. A second one brings out a warning claw. Five in quick succession send both paws into the air. Hold a key to give Unsloth more mistakes to fix. You can interrupt a correction, too.

**Esc** releases the keyboard. Turn on sound with **S** outside typing mode to hear the switches on each half of the board, the heavier Backspace and Unsloth’s grumbles. Guest input appears briefly on the monitor. Only the last 12 mistaken characters are kept in memory for the edit. The page never saves or transmits what you type. For a quiet stretch without encounters, use the [uninterrupted desk view](http://localhost:4788/?view=18&type&calm).

[Transparent loop, 480 × 400](unsloth.webp) · [960 × 800](unsloth-loop.webp) · [At work](unsloth.png) · [Puzzled](unsloth-puzzled.png) · [A warning](unsloth-warning.png) · [The outburst](unsloth-angry.png) · [3D portrait](http://localhost:4788/?photo=7)

### Editing the desk

Open [unsloth.blend](unsloth.blend) and jump between timeline markers. The first strip previews the regular shift. The three reactions each have a look, a six-strike Backspace loop and a rewrite. The [GLB](unsloth.glb) carries the same actions. The complete 48-second shift lives in [lantern-post.blend](lantern-post.blend).

- The [face](source/unsloth.py) includes the honey hood, cream cheeks, cocoa patches, green irises and moving lashes. The [seated pose](source/typist.py) shares an origin with the stool. The front of the cushion ends behind the knees. The boots sit on a brass-bound footboard.
- The [split board](source/keyboard.py) has 72 independent switches. [Finger targets](web/typing-score.js) drive [the arm poses](web/typing-pose.js) used to key the Blender actions. Each fingertip meets a moving key at the bottom of a stroke.
- The [visitor controller](web/typing-session.js) picks a reaction from the [saved takes](source/studio/typing.py). The [player](web/typing-live.js) blends back to the shift. The [editor](web/editor.js) and [positional sound](web/locations.js) follow the same contacts.
- After editing reaction keyframes in Blender, save the desk file and run `uv run --no-project --python 3.12 python source/build.py typing-export viewer`. Use `typing-stills typing-loop typing-film` to reprint the four transparent poses, the 6.4-second loop and the film. The [loop recorder](web/typing-loop.mjs) sends five keypresses to the same controller used in the village. Blender renders the resulting performance. The `typing` target recreates the desk file from the village model and will replace hand edits.
- For a change to the underlying character or furniture, edit the sources above and use the full rebuild described below. Run `node web/typing-check.mjs` for contacts and timing and `node web/typing-player.mjs` for touch and keyboard input. The `verify` target also checks the chair, legs and worktop in both the regular and reaction takes.

## Digital Haven

[Watch Night Ferry](lantern-post-haven.mp4) · [The east arch](portraits/79-digital-haven.png) · [Glass stream](portraits/80-glass-stream.png) · [Six receipts](portraits/82-six-receipts.png) · [The west arch](portraits/83-return-gate.png)

![Traefik guides Moby and six crates through a copper arch into Digital Haven](portraits/81-night-ferry.png)

Follow the canal past the printer to the arch under the red railings. From the quay you can see the elevated trams and the revolving exchange across a second stretch of water. Drag slowly to see the nearby lantern gardens slide across the distant skyline. Click the city or tap the arch to lean in. Press **Escape** or click the city again to step back.

[Catch the ferry](http://localhost:4788/?view=32&t=36.5) for a full crossing. Moby carries the actual order from Unsloth’s desk through the arch. The crates leave in pairs, bank around Traefik and head towards the rotating cube. Hover to read each language in flight. Listen for a separate note as each parcel arrives. [Watch the west lock](http://localhost:4788/?view=33&t=41.1) for the empty return. **4** follows Moby between the two quays. Use the two bracket keys to stay at a particular lock.

[Look inside](http://localhost:4788/?view=32&inside&t=20) to catch the two koi as they clear the water. The camera stays on the canal side of the threshold. The space beyond the gate changes perspective as you orbit or move closer. Sound follows the listener and the local lock. Press **S** to listen.

### Editing the harbour

The [Blender stage](digital-haven.blend) contains the brass and glasswork, gardens, rail lines, exchange, sky, koi and six timed cargo paths. Its local waterline is Z = 0 and the city extends along +Y from the threshold at Y = 0. The 48-second take runs at 30 fps. The [Cycles print](digital-haven.png) shows the harbour from its own camera. The village and its ferry stay in [the town master](lantern-post.blend). The interactive viewer brings the two stages together.

- [Stage construction](source/studio/haven.py) calls the [lock](source/studio/haven_gate.py), [city](source/studio/haven_city.py), [koi](source/studio/haven_koi.py) and [parcel animation](source/studio/haven_delivery.py). The [exporter](source/studio/haven_export.py) batches the static scenery, preserving animated objects and delivery marks in [digital-haven.glb](digital-haven.glb).
- [The two windows](web/haven.js) reuse this stage. [Camera projection](web/haven-window.js) crops each render to the visible part of the arch. [The shaders](web/haven-light.js) handle the sky, light, reflection and threshold. The [visitor camera](web/lock-camera.js) and the [film edit](web/night-ferry.js) have independent framing.
- To export hand edits, save the harbour in Blender and run `uv run --no-project --python 3.12 python source/build.py haven-export viewer`. The `haven` target rebuilds the stage from Python and replaces the saved model. Back up hand edits first. Use `haven-still` for the Cycles print and `haven-film` for the 28-second film and stereo mix.
- Run `node web/artwork.mjs portraits/79- portraits/80- portraits/81- portraits/82- portraits/83-` followed by `node web/gallery.mjs portraits` to update the five photographs. Run `node web/haven-check.mjs`, `node web/lock-camera-check.mjs`, `node web/haven-sound.mjs` and `node web/portal-check.mjs` for geometry, camera, sound and browser checks.

## The Brass Parade

[Join the walk](http://localhost:4788/?view=8&t=15.4) · [Watch the film](lantern-post-march.mp4) · [Browse 320 pictures](march-studies/index.html)

![Composer conducts from a leather saddle as FrankenPHP crosses the bridge above the harbour](composer-frankenphp-parade.png)

Click Composer, FrankenPHP or the **PHP 8** pendant, or press **8**. The camera follows a 48-second route across the red bridge and the stone arch. Composer salutes the stalls, jumps to the organ bench and calls to the blue elePHPant. Listen for the reply from the green elephant. Composer lands back in the saddle for the last crossing.

[The salute](http://localhost:4788/?photo=13) · [Pixel shades](http://localhost:4788/?photo=18) · [The medallion](http://localhost:4788/?photo=73) · [The downbeat](http://localhost:4788/?photo=74) · [Back to the saddle](http://localhost:4788/?photo=75) · [Raspberry Pi gramophone](http://localhost:4788/?photo=76) · [Reprise](http://localhost:4788/?photo=78)

Press **Space** to play from a portrait, drag to look around and press **8** to rejoin the moving camera. Press **S** to hear the trunk, moving chain, saddle and four footfalls. The **Village** slider controls the trumpet. **Footsteps** controls the leather, chain and steps.

### The pair on their own

![Composer conducts from the green elephant’s saddle](composer-frankenphp.webp)

[Blender source](composer-frankenphp.blend) · [Animated GLB](composer-frankenphp.glb) · [Transparent PNG](composer-frankenphp.png) · [720 px animation](composer-frankenphp-loop.webp) · [320 px animation](composer-frankenphp.webp) · [120 individual frames](march-studies/frames/)

[Banner, 2164 × 727](composer-frankenphp-parade.png) · [Banner, 4328 × 1454](composer-frankenphp-parade@2x.png) · [Storyboard](march-studies/street/)

Move **FrankenPHP • parade** to position both performers together. The independent loop has five strides over four seconds. Render frames 1–240 at 60 fps. Frame 241 matches the first pose. To package both models, the animations, transparent print and both banners, run `python source/build.py march-archive`.

## Air Mail

[Fly with Duo](http://localhost:4788/?view=29&t=4.7) · [Watch the film](lantern-post-duo.mp4) · [Hear the flight](lantern-post-duo.mp3) · [Browse the studies](duo-studies/index.html)

![Duo flying over the village clock](duolingo-flight.png)

Duo banks over the rooftops, crosses the clock tower and skims over the canal beside Moby. The camera stays level through the turns. Click the owl or press **Y** to join the flight, drag to look around or press **Home** to leave. In a still view, **Space** resumes the flight.

[Above the clock](http://localhost:4788/?photo=68) · [The blue schoolbag](http://localhost:4788/?photo=70) · [Hello, Moby](http://localhost:4788/?photo=71) · [A paper plane at dusk](http://localhost:4788/?photo=72)

Look for [拉斐尔](http://localhost:4788/?photo=69) on the plaster beside the blue post office doors facing the bridge. Each character has its own paper sticker and a strip of tape. All three stay on the wall as Duo flies by.

### The owl on its own

![Duo with a blue schoolbag, flapping and gliding](duolingo.webp)

[Editable Blender loop](duolingo.blend) · [Animated GLB](duolingo.glb) · [Transparent PNG, 2160 × 2160](duolingo.png) · [720 px WebP](duolingo-loop.webp) · [320 px WebP](duolingo.webp) · [Banner at double size](duolingo-flight@2x.png)

The short loop lasts four seconds. In Blender, render frames 1–240 at 60 fps. Frame 241 matches frame 1. The [study album](duo-studies/index.html) includes alternate angles, earlier models, street views and all [120 transparent frames](duo-studies/frames/) at 30 fps. Run `python source/build.py duo-archive` to pack the individual owl, loops and two banner sizes into `duolingo-assets.zip`.

## A Little Lift

[Follow the elePHPant in 3D](http://localhost:4788/?view=24&t=20.6) · [Watch the 20-second film](lantern-post-concert.mp4) · [Browse 343 renders and studies](balloon-studies/index.html)

![The PHP elephant holding Nova beneath five balloons above the canal](php-balloons-canal.png)

The blue elePHPant drifts past the organ on an independent 37-second flight. Watch the tip of its trunk as the Nova sphere slips, drops and shatters into 20 pieces. The balloons carry PHP back around for another attempt. Composer and FrankenPHP follow their own 48-second parade, so the two performances meet at different moments on each pass. Press **S** to hear the pipes, the strain on the cords and the splash.

Pause on [the five balloons](http://localhost:4788/?photo=64). Hover or tap each one. From the top left across the crown are **Laravel Horizon**, **Laravel** and **Filament**. The lower pair are **Laravel Telescope** and **Laravel Pulse**. The spiral ball is **Laravel Nova**. Press **Space** to resume the moving shot or drag to orbit.

[Full flight](http://localhost:4788/?photo=61) · [Brass catch](http://localhost:4788/?photo=62) · [Composer](http://localhost:4788/?photo=63) · [Trunk and ball](http://localhost:4788/?photo=65) · [Splash](http://localhost:4788/?photo=66) · [Dusk](http://localhost:4788/?photo=67)

### Separate artwork

- [Editable Blender loop](php-balloons.blend) · [Animated glTF](php-balloons.glb) · [Transparent portrait, 1800 × 2400](php-balloons.png)
- [Small WebP, 312 × 416](php-balloons.webp) · [Large WebP, 624 × 832](php-balloons-loop.webp) · [144 transparent frames](balloon-studies/frames/)
- [Canal banner, 2164 × 727](php-balloons-canal.png) · [Double size, 4328 × 1454](php-balloons-canal@2x.png) · [Open the studies on localhost](http://localhost:4788/balloon-studies/)

The separate animation loops every 4.8 seconds. To use it in a GitHub README, put the small WebP beside the Markdown file and add

```md
![The PHP elephant floating with five balloons and a Nova ball](php-balloons.webp)
```

Run `uv run --no-project --python 3.12 python source/build.py balloon-archive` to collect the seven finished assets in `php-balloons-assets.zip`. The [study folders](balloon-studies/) also keep earlier models, alternate lighting, banner crops and film contact sheets.

## Riding with Octocat

[Browse the 320 original renders and studies](rider-studies/index.html) · [Open the same gallery on localhost](http://localhost:4788/rider-studies/)

The [study folders](rider-studies/) keep the finished artwork, unused poses, lighting tests, banner alternatives, wave studies and all 144 transparent loop frames. Use **←** and **→** to step through a collection, or **Home** and **End** to jump. Select the half-circle to compare the transparent artwork against light and dark backgrounds. **Download** saves the individual original. Select the red bridge, wink, pendant or blanket and choose **Inspect in 3D** to jump to that exact frame in the village.

[Red bridge](http://localhost:4788/?photo=11) · [The wink](http://localhost:4788/?photo=60) · [Qwen pendant](http://localhost:4788/?photo=59) · [Hugging Face blanket](http://localhost:4788/?photo=34)

Open a photograph to start paused at that moment. Press **Space** or select Play to pull back into the moving shot. Drag to orbit, then choose **GitHub & Ollama** from the route menu to rejoin the walk. Hover over the rider, llama, blanket or necklace to identify it. The same links work offline by appending `?photo=11`, `?photo=60`, `?photo=59` or `?photo=34` to the HTML filename.

[Crossing paths, 2164 × 727](github-ollama-bridge.png) · [Double size, 4328 × 1454](github-ollama-bridge@2x.png)

In this alternate profile banner, Octocat and Ollama meet Composer and FrankenPHP on the red bridge. Run `node web/artwork.mjs github-ollama-bridge` to render both sizes from the current viewer.

[README animation, 416 × 416](github-ollama.webp) · [Large animation, 768 × 768](github-ollama-loop.webp) · [Transparent portrait, 2048 × 2048](github-ollama.png)

The two transparent WebPs show a 4.8-second greeting at 30 fps. To add the greeting to a GitHub profile, put `github-ollama.webp` next to the profile README and use

```md
![GitHub’s Octocat waving from Ollama’s saddle](github-ollama.webp)
```

[48-second walk](http://localhost:4788/?view=22&t=2.6) · [Animated Blender scene](github-ollama.blend) · [Animated GLB](github-ollama.glb)

Run `uv run --no-project --python 3.12 python source/build.py pair-archive` to bundle both Blender files, both GLBs, the two WebPs and the PNG in `github-ollama-assets.zip`. The seven files work independently of the village.

The pair trots in place in the separate files. The **Express • Ollama** parent moves both characters together. The 48-second loop keeps the wave, wink and tail curls. Timeline markers identify each gesture in Blender. In the full village, the parent travels the route and the four **Ollama • footing** pivots compensate for the bridge slopes.

## Sound

[Listen to the canal on its own](lantern-post-ambience.mp3) · [Loopable stereo WAV](studies/ambience-score.wav) · [144 individual effects](studies/audio/effects/)

The recording lasts 3 minutes and 12 seconds. It follows the river as dusk turns to night and the morning birds return. The eight-second crossfade joins the ends for continuous listening. In the interactive village the sounds respond to your camera and time of day.

A browser gesture unlocks Web Audio. Click the speaker, tap the village or press **S**. In flight, **S** moves backwards, so use the speaker. The small arrow by the speaker or **N** opens the mixer in both modes.

**Ambience only** keeps the river, fish, oars, leaves, reeds, waterwheel, wildlife and wind chimes. It silences footsteps, the workshop, drone and encounter scores. All three encounters still play on schedule. Switch ambience off during an encounter to hear its score at the current moment. Open `?ambience` to start with this mix.

**3D sound** starts enabled. Use headphones and orbit the waterwheel to hear it pass from one side to the other. Zoom in for a clearer sound, then listen from behind the tea room. The walls of the four main buildings soften sounds that pass through them. The closest sources use binaural rendering where available. Distant sources use directional stereo to keep the audio workload down. Uncheck **3D sound** to use stereo panning throughout.

The seven sliders control Volume, Water & fish, Wildlife, Footsteps, Village, Drone and Encounters. The browser remembers the levels and 3D preference locally when storage is available. Use **D** to check the active sources, binaural voices and audio dropouts. The last value is available in browsers that provide playback statistics. Mute, Ambience only and Pause work independently. A pause or hidden tab silences playback. Returning to a visible, playing scene restores the active mix.

Duo’s two-note calls follow the beak, and each downstroke stirs the air until the wings flatten into a glide. Adjust **Wildlife** to change their level. Both are audible in **Ambience only**. Try [the low pass](http://localhost:4788/?view=29&t=29.8) and listen as the owl approaches the wheel.

Try [following Ollama](http://localhost:4788/?view=22&t=5) or [the elePHPant](http://localhost:4788/?view=24&t=19.6). Footsteps change from the hollow sound of timber to a softer scrape on stone. The cart’s axles knock in sequence over the bridge joints. Each koi makes a small splash on takeoff and a deeper one on landing. The ripples stay where the fish touched the water as it swims away. Daylight brings birdsong. Night brings up the reeds and pond. The drone motors respond to acceleration, climb, bank and yaw. The onboard camera softens the motor noise, while the overhead view carries it farther.

## Explore

Drag to orbit, right-drag to pan, and scroll or pinch to zoom. You can circle the village through 360°. The camera stays above the water and allows a lower viewing angle as you zoom in. Press **Home** to return to the opening view.

Scroll over a detail to move towards its visible surface. Hover or tap a marked object to see its outline and name. Double-click to centre it or join a moving camera. Drag to release tracking. Click the Keychron keycaps to press them.

| Keys in town | View or action |
| --- | --- |
| **0** or **Home** or **H** | Return to the full village |
| **1** · **2** · **3** | Post office · Red bridge · Fish market |
| **4** · **5** · **6** or **M** | Follow Moby · Cable cars · Dispatch a paper letter and follow it |
| **7** · **8** · **9** | Beacon hill · FrankenPHP · Moonlander |
| **R** · **X** · **G** · **E** · **K** | Ferris · Test bench · ROG Astral RTX 5090 · Crosshair X870E Extreme · Keychron K8-J3 |
| **A** · **T** · **U** · **I** · **J** | Android · Crypto exchange · PyTorch · Unsloth · Loading bay |
| **Z** · **Q** | Clockmaker’s lane · Snapmaker U1 |
| **W** | Look down through the canal at the lost cargo |
| **Y** | Join Duo’s 48-second flight |
| `[` · `]` | Digital Haven · Return gate |
| **Enter** · **Escape** | At either arch, look inside · Step back |
| **Left** · **Right** | Cycle through 37 views, including both portals, the promenade, Mini Me and Design quay |
| **Enter** · **Esc** | Type at the Unsloth or Moonlander stop · Release the keyboard |
| **Space** · **L** | Pause or resume · Cycle dusk, night and day |
| **S** · **N** | Toggle sound · Sound settings |
| **C** · **B** · **O** | CVE · Coding bugs · Compose Kraken |
| **V** · **P** | Watch the drone build · Fly the drone |
| **D** · **F** | Scene inspector · Wireframe |

The inspector shows FPS, median and 95th-percentile frame timing, CPU and GPU timing when available, picking cost, draw calls, geometry counts, render scale, lens and focus. Adjust light, haze, water clarity, ink, glow, colour, focal plane, blur, field of view, pixel scale and playback speed. **Reset settings** restores the defaults.

### Beneath the canal

Press **W** to look into the shallows between the mill and the shipping channel. Two schools of minnows weave past a split crate. The old monitor still lights up at night. Hover over each find or tap it to see the name. Double-click for a close-up. Press **W** again to see all three. The boat and whale pass overhead, so a momentary occlusion is part of the scene.

Look straight down for a clear view. The reflection comes back as you tilt toward the opposite bank. The camera stays above the surface. Press **D** and move **Water clarity** from 0 to 1.5, or open the [clearer view](http://localhost:4788/?view=28&clarity=1.35). Zero hides the bed and its hover targets. The normal setting is 1.

[Lost cargo](portraits/index.html#53-lost-cargo) · [jQuery at night](portraits/54-jquery.png) · [JavaScript](portraits/55-javascript.png) · [CorelDRAW](portraits/56-coreldraw.png) · [Below the wheel](portraits/57-below-the-wheel.png)

### First Flight

Press **V** to start the 48-second build. Drag the timeline to a step or use the arrow keys. **Space** pauses the film. Press **P** or select **Fly** to take over. In the ordinary village, click Ferris, the ESP32 or the drone for a direct launch. The printed frame and board stay together from assembly through the landing.

| Flight control | Action |
| --- | --- |
| **W A S D** or arrows | Move relative to the drone |
| **Q** · **E** | Turn left · Turn right |
| **Space** or **R** · **Shift** or **X** | Rise · Descend |
| Hold **Z** | Make finer movements |
| **C** | Cycle chase, onboard and overhead cameras |
| Mouse wheel | Adjust flight zoom |
| **H** | Return to the west airmail depot, land and stow |
| **Esc** | Leave the build or flight and restore the preceding view |

Touch controls appear on small touchscreens. The flight controller samples a clearance map of the village. It can lift the aircraft automatically over rooflines, trees and moving machinery. The map intentionally leaves some clearance around structures.

### Encounters

1. **The Paper Mite** opens after 42 seconds. A CVE tears the village down the middle. A winged letter carries a patch across the gap.
2. **Uncaught Exceptions** follows after another 36 seconds of ordinary viewing. A null pointer, use-after-free and stack overflow disrupt the clock and streets. Couriers retreat into the buildings and lock the doors until a hotfix arrives.
3. **The Great Pull Request** waits at least 25 more seconds and for the loading window. The Compose Kraken grabs cargo, a cable car, the waterwheel and finally Moby. Watch for the water jet and the returning tram.

Each encounter plays automatically once per page visit. Direct shortcuts can replay it. Automatic starts wait for normal, visible, unpaused playback, a settled camera and closed route list and inspector. Paused or hidden time and time spent in the drone player do not advance the countdown. Reduced-motion preferences start the village paused and leave encounters available on demand. The independent `?calm` flag also leaves encounters on demand.

In an encounter, drag the timeline to seek, press **Space** to pause or use **Esc** to skip. The left and right arrows step by half a second during playback and by one frame while paused. Hold **Shift** for a whole second. The drone film uses the same seek increments.

### Cargo

Moby starts with an empty deck. The conveyor has three finished orders in the queue. Unsloth finishes the remaining ones as the crane loads the first batch. Each sailing carries six distinct language crates in shuffled order. The deck fills one slot at a time. During the Kraken interruption the whale escapes early. Boxes can be traced from the conveyor to the hook, the deck and the giant’s grip.

Use `?seed=0` to match the film and Blender manifest. Other nonzero integer seeds provide repeatable shuffled trips. `?t=18.6&view=2&paused` opens the red bridge at 18.6 seconds. `?kraken=9.154&t=3.26&paused` opens the cargo grab.

## Finished media

[Profile banner, 2164 × 727](lantern-post-banner.png) · [Double size, 4328 × 1454](lantern-post-banner@2x.png) · [Closer crop](lantern-post-banner-close.png) · [Full village](lantern-post.png) · [Ultrawide, 5120 × 1440](lantern-post-ultrawide.png) · [Transparent Kraken](compose-kraken.png)

All ten films are 1920 × 1080 at 60 frames per second with stereo sound. The 99 village photographs and 36 encounter stills are individual PNG files. In a gallery, select the picture to open the full resolution file, use the arrow keys to browse and select **Open in 3D** to return to that moment. **Film** opens the performance shown in each portrait. Composer, FrankenPHP and the bridge organ lead to *The Brass Parade*. The five harbour photographs open *Night Ferry*. The Unsloth and Moonlander portraits open *Hands Off!*. The drone build, the balloon flight and Duo have their own films.

| Film | Duration | Audio | Stills |
| --- | --- | --- | --- |
| [Hands Off!](lantern-post-typing.mp4) | 12 s | [Stereo](lantern-post-typing.mp3) · [PCM](studies/typing-score.wav) | [Unsloth](portraits/index.html#07-unsloth) |
| [The Brass Parade](lantern-post-march.mp4) | 48 s | [Stereo](lantern-post-march.mp3) · [PCM](studies/march-score.wav) | [Bridge salute](portraits/index.html#13-composer-and-php) |
| [Night Ferry](lantern-post-haven.mp4) | 28 s | [Stereo](lantern-post-haven.mp3) · [PCM](studies/haven-score.wav) | [Digital Haven](portraits/index.html#79-digital-haven) |
| [Six Boxes Before Dark](lantern-post.mp4) | 48 s | [Stereo](lantern-post.mp3) · [PCM](studies/town-score.wav) | [Village gallery](portraits/index.html) |
| [A Little Lift](lantern-post-concert.mp4) | 20 s | [Stereo](lantern-post-concert.mp3) · [PCM](studies/concert-score.wav) | [Tailwind](portraits/index.html#61-tailwind) |
| [Air Mail](lantern-post-duo.mp4) | 48 s | [Stereo](lantern-post-duo.mp3) · [PCM](studies/duo-score.wav) | [Duo](portraits/index.html#68-duolingo) |
| [First Flight](lantern-post-drone.mp4) | 48 s | [Stereo](lantern-post-drone.mp3) · [PCM](studies/drone-score.wav) | [Special pickup](portraits/index.html#41-special-pickup) |
| [The Paper Mite](lantern-post-cve.mp4) | 22.4 s | [Stereo](lantern-post-cve.mp3) · [PCM](studies/cve-score.wav) | [The rupture](incident-stills/index.html) |
| [Uncaught Exceptions](lantern-post-bugs.mp4) | 40 s | [Stereo](lantern-post-bugs.mp3) · [PCM](studies/bugs-score.wav) | [Coding bugs](bugs-stills/index.html) |
| [The Great Pull Request](lantern-post-kraken.mp4) | 24.8 s | [Stereo](lantern-post-kraken.mp3) · [PCM](studies/kraken-score.wav) | [The heist](kraken-stills/index.html) |

## Work in Blender

Start with [lantern-post.blend](lantern-post.blend). The camera opens on the profile banner. Scrub the markers for printer pickup, the handoff, the ESP32 fit check, takeoff and landing. **Quay postcard** uses the banner aspect ratio. Choose **Six boxes before dark**, **First flight**, **A little lift**, **Fly with Duo**, **Composer and FrankenPHP** or any of the three **Walk with** cameras and set the output to 1920 × 1080 to see the film framing. The five stereo mixes are packed in the Video Sequencer. Unmute only the matching channel. Channel 1 is the town, channel 2 is the drone, channel 3 is the concert, channel 4 follows Duo and channel 5 follows the parade. For the concert, set the playback range to frames **1201–2400**. The other four films run from frame 1 through 2880.

| Editable Blender file | Interchange copy | Contents |
| --- | --- | --- |
| [Hands Off!](unsloth.blend) | [GLB](unsloth.glb) | Unsloth, articulated paws and eyes, seated legs, stool, Moonlander, display and three reactions |
| [Digital Haven](digital-haven.blend) | [GLB](digital-haven.glb) | Canal gateway, twilight city, gardens, koi, transit and keyed cargo transfer |
| [Promenade](promenade.blend) | [GLB](promenade.glb) | Lifting spans, couriers, original crossing characters and the emergency route |
| [Mini Me](mini-me.blend) | [GLB](mini-me.glb) | The seated visitor and walking actions |
| [Print shop](print-shop.blend) | [GLB](print-shop.glb) | Remote control car, ship, rocket and bench assembly |
| [Orbit](orbit.blend) | [GLB](orbit.glb) | Miniature planet and survey flight |
| [Digital city](digital-realm.blend) | [GLB](digital-realm.glb) | The world beyond the canal portals |
| [Village](lantern-post.blend) | [GLB](lantern-post.glb) | Both quays, characters, electronics, freight run, sunken cargo, printer delivery and first flight |
| [The Brass Parade](composer-frankenphp.blend) | [GLB](composer-frankenphp.glb) | FrankenPHP and Composer, moving trunk, ears, saddle, chain, feet, bow and baton |
| [Air Mail](duolingo.blend) | [GLB](duolingo.glb) | One owl, deforming wings, blinking eyes, beak, feet and schoolbag with moving zip pulls |
| [A Little Lift](php-balloons.blend) | [GLB](php-balloons.glb) | Isolated elePHPant, Nova ball, five balloon envelopes, cords and brass ring |
| [GitHub & Ollama](github-ollama.blend) | [GLB](github-ollama.glb) | In-place walk, curved tail, leather saddle grips, embroidered blanket and pendant |
| [Seven strides](github-ollama-loop.blend) | [GLB](github-ollama-loop.glb) | Short greeting with a wave and wink, 288 frames at 60 fps. Frame 289 closes the loop. |
| [Paper Mite](paper-mite.blend) | [GLB](paper-mite.glb) | The isolated CVE character and its performance |
| [Compose Kraken](compose-kraken.blend) | [GLB](compose-kraken.glb) | Eight-arm rig, expressions, suckers and animated grips |
| [The Paper Mite](lantern-post-cve.blend) | [GLB](lantern-post-cve.glb) | Torn paper, rescue, patch and harbour |
| [Uncaught Exceptions](lantern-post-bugs.blend) | [GLB](lantern-post-bugs.glb) | Glitches, runners, shutters, locks and recovery |
| [The Great Pull Request](lantern-post-kraken.blend) | [GLB](lantern-post-kraken.glb) | Stage, cargo, whale, tram, mill and live harbour |

In the CVE and Kraken files, switch between the two scenes in Blender’s scene selector. Use **Render Image** from the paper stage for the assembled shot. The compositor maps the second scene’s moving harbour onto the torn sheets. For a quick viewport preview, the sheets use a still. Standard glTF readers get this printed still on the stage and the moving harbour in a separate scene. Blender’s compositor and the interactive viewer combine the two in motion.

### Where to edit

The Blender files contain editable models and animation. The Python sources build and bake those assets. Three.js handles player input, camera controls, sound, water, interactions and timing in the browser. [The audit report](studies/topology.json) covers the production and intermediate Blender files, including repeated meshes across editions.

- The [printer](source/u1.py) and [tool changes](web/u1.js) share the rack positions. See [the courier handoff](web/toys-delivery.js), [orbital flight](web/toys-orbit.js) and [the splash and recovery](web/toys-impact.js) for the interactive builds.
- The [workstation](source/workstation.py), [design tools](source/design_quay.py), [mice](source/mx_master.py) and [waterwheel](source/millrace.py) live in the village master.
- [Promenade traffic](web/promenade.js), [walking controls](web/walker.js) and [the drone gates](web/realm-port.js) coordinate movement between the different parts of town.
- [The balloon clock](web/tailwind.js) maps the saved performance onto the independent flight. [Camera blocking](source/dolly.py) defines the five follow cameras, including clearance over the promenade.
- Run `node web/pack.mjs final --trial` and then `node web/share.mjs studies/site-preview --trial --pages` to build the GitHub Pages edition in a fresh directory. Run `node web/share-check.mjs studies/site-preview --pages` to test it locally. The [GitHub Pages repository](https://github.com/milewski/milewski.github.io) serves these files from the root of its `main` branch with `.nojekyll`.


- The [model master](studies/studio/town.model.blend) contains editable meshes, curves, lettering, named pivots and paint. Keep the parent pivots and their `Part` numbers when changing a prop. Add new detail beneath the corresponding pivot. Use the `Paint` point colour attribute or the viewport material colour. The browser copy is triangulated on export. Fine lettering and small mechanical details also contain triangles in the source.
- The [Blender source](source/blender.py) builds the rest poses. [Workshop](source/avionics.py), [drone](source/copter.py), [streets](source/lanes.py), [waterfront](source/moby.py), [hardware](source/silicon.py) and [Kraken](source/maelstrom/) have separate source files. [Writeback](source/studio/writeback.py) reads the evaluated Blender meshes into the lighting and export pipeline.
- In Blender, select the **Lost cargo** camera and set the output to 1680 × 1120 for a close-up. The **Below the waterline** collection contains the **Beneath the canal** pivot. The [riverbed source](source/canal.py) places the sandbar, loose props, animated plants and fish. Edit the three labelled pivots separately. The book uses the full JavaScript name so the square JS logo stays unique to the freight run.
- [Riverbed lighting](web/riverbed.js) shades the submerged Blender meshes. [Water](web/pigment.js) combines their colour with the reflected village, foam and ripples. The same coordinates drive hover selection. The native file and GLB use a translucent water material. The live refraction and highlights run in the web viewer.
- The [FrankenPHP model](source/parade.py) and [conductor](source/maestro.py) share the **FrankenPHP • parade** parent. Adjust the four shape keys on the trunk mesh, or move **Composer • travelling seat** independently. The [route](web/procession.js) controls the turns, and [walk and conducting cues](web/march.js) control the feet, head, trunk, hands and leaps. [The standalone studio](source/studio/march_print.py) extracts the short loop from the village. Run `python source/build.py march` to regenerate it after editing the source take. Keep hand edits to the standalone file in a separate copy.
- [Duo’s Blender model](source/duo.py) includes the owl and a separate builder for the wall stickers. Select **Duo • wing -1** or **Duo • wing 1** and edit the shape keys on the child mesh. [The flight guide](web/duo.js) sets the route, whistles, wingbeats and glances before recording. The web viewer plays the exported Blender actions. The [flight camera](source/dolly.py) and [film](web/flyalong.mjs) share the same camera track. [The owl studio](source/studio/duo_print.py) makes a separate loop from the canal crossing. Run `python source/build.py duo` to rebuild it.
- The [elePHPant](source/elephant.py) and [balloons and organ](source/bunting.py) have their own Blender sources. The [performance](web/festival.js) sets the crossing, tail grip, individual strings, the landing and the water contact. The [score](web/nocturne.js) drives the organ valves and [dry sound recipes](source/sound/festival.py). The [camera edit](web/concert.mjs) defines eight shots. [The portrait studio](source/studio/balloon_print.py) produces the independent 4.8-second animation. Run `uv run --no-project --python 3.12 python source/build.py balloons` to render it again from the master.
- [Ollama and the saddle](source/saddle.py) and [Octocat](source/mona.py) use [subdivision cages](source/silhouette.py). Edit the coarse loops beneath the live subdivision modifiers. Select **Mona • tail · Skin** for the **Perk**, **Hook** and **Counterturn** shape keys. The [ride cues](web/saddle.js) set the stride, glances, ears, whiskers and hand gestures before the actions are recorded in Blender.
- The [portrait studio](source/studio/saddle_print.py) extracts the pair from the village, drops the travel and bridge offsets, and sets up the transparent render. Run `uv run --no-project --python 3.12 python source/build.py saddle` to replace the three separate exports from the master. Save any independent edits to the pair under another name first.
- The [riding list](web/rider-files.js), [balloon list](web/balloon-files.js), [owl list](web/duo-files.js) and [parade list](web/march-files.js) name each study. Run `node web/ride-studies.mjs` to regenerate the riding index and add `--balloons` for the concert, `--duo` for the owl or `--march` for the parade. With `--collect`, the script also adds missing originals from the working folder. It leaves previous prints intact. Use a new filename for an additional version.
- The [greeting studio](source/studio/ride_loop.py) makes a seamless take from two moments in the long walk. Run `uv run --no-project --python 3.12 python source/build.py greeting` to rebuild the short Blender file, GLB and both WebPs from `github-ollama.blend`. The two sizes share one set of [transparent frames](rider-studies/frames/).
- [Motion](source/studio/motion.py) and [cut](source/studio/cut.py) turn the timing and pose data into Blender actions. [Reel](source/studio/reel.py) reads the saved Blender keys into compact animation tracks for the browser. [Dolly](source/dolly.py) plans the courier cameras. [Theatre](source/studio/theatre.py) and [window](source/studio/window.py) assemble the two paper encounters.
- [Three.js playback](web/main.js) handles input, selection, camera control, playback, the shuffled cargo and manual flight. The browser draws water, atmospheric effects, depth of field and interactive highlights in real time. The controls, live mix and browser effects are specific to the web edition. The films use this same renderer.
- The [sound generator](source/sound/record.py) builds a bank of 144 dry sounds, including [the trumpet and saddle](source/sound/march.py), the [owl whistles and wing strokes](source/sound/feathers.py) and the [water and footstep effects](source/sound/quay.py). [CVE](source/foley.py), [exceptions](source/buzz.py) and [Kraken](source/ink_music.py) generate the encounter scores.
- [Listener and emitters](web/ear.js) locate sources in Blender space. [Contacts](web/contacts.js) detect feet, beaks, oars, fish and wheel movement on the evaluated animation. [Cues](web/locations.js) control timing, level and range. [Spatial playback](web/spatial.js), [mixing](web/dub.js) and [sound settings](web/sound-panel.js) control the live mix.
- [Stamp sound](web/stamp-sound.mjs) records the four 48-second camera mixes, the concert, the ferry crossing, the typing sequence and the longer stereo canal loop. To print just the canal recording from the saved assets, run `node web/stamp-sound.mjs ambience`.

<details>
<summary>Editing the small desk props</summary>

[The keeper’s watch](signal-watch.blend) has its own [animated GLB](signal-watch.glb). The closed cover shows the lighthouse. The letter carries a stamp of the red bridge. The hinges, spring and running hand have separate actions in [Blender](source/studio/watch.py). They stay muted in the full village so the 48-second film keeps the case closed.

Edit the standalone Blender file to change the watch. The case stores its position relative to the station. Frame 1 is closed, frame 96 is fully open and frame 396 starts the closing swing. The [exporter](source/studio/watch_export.py) groups the geometry by moving part and packs the print. The [viewer](web/watch.js) plays those same keys on demand.

Save a copy before running `watch`, which rebuilds the model from the script. It reuses the square PNG packed in the standalone file. To substitute a different print while rebuilding, pass `-- --image square.png` to the Blender script as shown in its opening comment. The print is recoverable from the Blender files, GLBs and standalone HTML. Use artwork intended for distribution.

After editing the standalone file, refresh the installed copy, the interchange files and the viewer.

```sh
uv run --no-project --python 3.12 python source/build.py watch-install viewer
node web/watch-fit.mjs
node web/watch-check.mjs
```

The first test checks moving clearances and the view to the inside of the cover. The second opens the case by pointer, touch and keyboard and compares the screen image with the packed print. Pass `--local` to test port 4788. The menu and portrait gallery keep the discovery out of sight.

</details>

### Audition individual sounds

The [effects folder](studies/audio/effects/) contains a separate 48 kHz mono WAV for each sound. These are dry sources. The live mixer adds distance, direction and reflections.

| Sound | Examples |
| --- | --- |
| Sunken cargo | [Monitor](studies/audio/effects/pearl0.wav) · [Crate](studies/audio/effects/pearl1.wav) · [Bottle](studies/audio/effects/pearl2.wav) · [Cable](studies/audio/effects/pearl3.wav) |
| Koi | [Takeoff](studies/audio/effects/leap0.wav) · [Landing](studies/audio/effects/plunge0.wav) · [Droplets](studies/audio/effects/drops3.wav) |
| Canal | [Brook](studies/audio/effects/brook.wav) · [Spray](studies/audio/effects/spray.wav) · [Oar](studies/audio/effects/scull1.wav) · [Dock](studies/audio/effects/dockwash0.wav) |
| Ollama | [Wood](studies/audio/effects/llamaBoard1.wav) · [Stone](studies/audio/effects/llamaStone1.wav) |
| elePHPant | [Wood](studies/audio/effects/phpBoard1.wav) · [Stone](studies/audio/effects/phpStone1.wav) |
| Organ | [Bourdon](studies/audio/effects/bourdon.wav) · [Flute](studies/audio/effects/flute.wav) · [Piccolo](studies/audio/effects/piccolo.wav) · [Escapement](studies/audio/effects/escapement.wav) |
| Balloons | [Latch](studies/audio/effects/shackle.wav) · [Silk](studies/audio/effects/taffeta.wav) · [Cord](studies/audio/effects/hemp.wav) |
| RabbitMQ | [Wheels](studies/audio/effects/cart.wav) · [Bridge joint](studies/audio/effects/joint0.wav) |
| Flight | [Left motor](studies/audio/effects/rotorL.wav) · [Right motor](studies/audio/effects/rotorR.wav) · [Wind](studies/audio/effects/wind.wav) |

Use `python source/sound/takes.py` to extract fresh WAVs from the bank and `python source/sound/takes.py --verify` to compare the existing files. Keep edited copies elsewhere. The sound generator replaces these files on each build.

### Rebuild from source

The [source directory](source/) and [web directory](web/) include the early Suzanne print, postal station and Kraken motion studies for reference. Follow the [build targets](source/build.py) for the current aircraft, electronics bench and eight-arm character.

Work in a copy. A full rebuild replaces generated models, animation masters, HTML and media. Save hand edits under a separate name before using the corresponding build target. The commands below run in PowerShell in the directory containing this guide.

The tested environment uses Blender 5.2.3, Node.js and npm, Chrome, uv with Python 3.12 and FFmpeg 9 with ffprobe and animated WebP decoding. The lettering uses Trebuchet MS Bold and Arial Black from the Windows fonts directory. Set `$env:BLENDER` or pass `--blender` to use another Blender executable. The setup target installs dependencies under `web/node_modules` and `studies/blender-deps`. Initial setup and uncached Python dependencies require network access. Viewing the finished page requires neither setup nor a network connection.

```powershell
uv run --no-project --python 3.12 python source/build.py setup
uv run --no-project --python 3.12 python source/build.py --dry-run full
uv run --no-project --python 3.12 python source/build.py full
```

[The build script](source/build.py) accepts multiple targets in order. `full` runs `audio models sea actions export viewer verify pictures films test-media`. For a browser-only edit using the included assets, run `node web/pack.mjs --trial` for a draft at `studies/working.html`, then `node web/pack.mjs final` for `lantern-post.html`. The server will serve the new page on refresh.

To edit the sound, start in [locations.js](web/locations.js) for timing, gain and range or [ear.js](web/ear.js) for the positions. Contact sounds stay where an impact occurred. Continuous sounds follow their parent objects. Rebuild the viewer with `node web/pack.mjs final`. If you changed a Python sound recipe, first run `uv run --no-project --python 3.12 --with-requirements source/requirements.txt python source/sound/record.py`. The [cue index](studies/audio/locations.json) gives the start and length in seconds and the loop flag for each sound in the [lossless bank](studies/audio/locations.wav).

To apply your own object animation to the local HTML, save the village master in Blender, then run the following commands. This preserves the edited keys. Rebuilding `actions` would replace them with the scripted take.

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe' --background lantern-post.blend --python-exit-code 1 --python source/studio/reel.py
node web/pack.mjs final
```

For geometry changes saved in `studies/studio/town.model.blend`, read the updated mesh and bake the light before rebuilding the scripted takes and exports.

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe' --background studies/studio/town.model.blend --python-exit-code 1 --python source/studio/writeback.py
uv run --no-project --python 3.12 --with-requirements source/requirements.txt python source/sun.py town final
uv run --no-project --python 3.12 python source/build.py actions export viewer
```

Packed scores and stage prints point to their copies under `studies/`. The desk miniature is embedded in its own Blender file and checked against the image buffer in its GLB. The [path check](source/studio/paths.py) runs after export. Use the `relink` target after rebuilding an individual master to update these paths. It checks the packed bytes against the originals, writes a temporary copy and reopens it before replacing the generated file. The [metadata pass](source/studio/blend_metadata.py) removes local folder names from the published Blender files. It checks the binary layout against the Blender 5.2 format before making a change.

The `verify` target checks Blender masters, GLBs, cargo, camera paths, flight and sound. `test-viewer` includes a real-time run of the automatic encounters with ambience selected. `contacts` checks moving geometry, handoffs and drone clearance. `pictures films` regenerates the galleries and movies after changing a take. `test-media` decodes all ten films to check for frozen or obstructed frames, stereo audio and duration. `archive` bundles the finished work, sources and intermediate masters and writes per-file SHA-256 checksums and a hash for the ZIP. `verify-archive` compares every archived file with the working copy and checks the hash.

Run `node web/verify-march.mjs` to compare the GLB and the transparent renders. `node web/march-check.mjs` checks foot motion, trumpet cues, saddle contact and the jumps to and from the organ. `node web/clearance.mjs 60 ears` tests every recorded ear reaction at every point of the walk. `node web/ride-studies-check.mjs --local --march` compares the 320 album files with their served copies.

Run `node web/verify-duo.mjs` to compare the glTF silhouette with the PNG and both WebP loops. `node web/duo-airspace.mjs` checks Duo against the paper plane, whale, pilot and cargo at independent starting times. Add `--guide` to check a proposed flight path before recording it. `node web/ride-studies-check.mjs --local --duo` checks the owl album offline and on localhost.

Run `node web/festival-check.mjs` to verify the elephant’s grip, the five cords, the Nova ball, the organ and the animation loop. `node web/concert-check.mjs` and `node web/opening-check.mjs` compare film frames against the saved camera paths. `node web/ride-studies-check.mjs --local --balloons` tests both the offline and served concert studies.

Run `node web/verify-saddle.mjs` to compare the isolated GLB with all 2,880 frames of the village animation and check the seven-stride loop. `node web/verify-greeting.mjs` decodes every frame of the four transparent WebPs and checks the margins, timing and loop seam. Run `node web/character-check.mjs --local` to test the ride, detail labels and resume control in the local viewer. `node web/ride-studies-check.mjs --local` checks the gallery, its camera links and the original files served on localhost.

To check the ride during a scare, run `node web/clearance.mjs 60 incident=0 live 'only=whiskers|cheeks'`. Replace 0 with a start time in seconds along the 48-second route. The live check blends the saved reactions onto that stride and tests the actual cheek, ear and whisker meshes. To see the same test for Traefik as the whale leaves fully loaded, use `node web/clearance.mjs 60 incident=35.5 live 'only=hoist|flukes|crane'`. Run `node web/clearance.mjs 120 bugs=5.108 lens full` to check foreground clearance along the escape camera path at six aspect ratios.

Run `node web/riverbed-check.mjs` to test the submerged objects, their close-ups and the water clarity control. Run `node web/clearance.mjs 60 only=shoal` to sweep the fish against the cargo and passing traffic.

Run `node web/orbit-check.mjs` to check the camera limits with mouse, wheel and touch gestures. Add `--trial` for the draft or `--local` to test the copy on port 4788.

To check the sound alone, run `node web/contact-sound.mjs` for animation contacts, wall filtering and 512 zoom positions. Run `node web/propagation-check.mjs` to check a single sound as the listener moves away and returns at three sample rates. The two browser checks use the standalone page by default. Run `node web/sound-check.mjs` for the controls, flight and encounters, and `node web/spatial-check.mjs` for channel levels, distance, zoom and follow cameras. Pass `--local` to either of these checks to test the copy served on port 4788.

Performance reports for the [village](studies/pacing.json), [CVE](studies/incident-pacing.json), [bugs](studies/bugs-pacing.json) and [Kraken](studies/kraken-pacing.json) include the browser’s GPU identification, render dimensions and measured frame times. These are measurements from the development machine. For a local measurement, run `node web/performance.mjs` and `node web/incident-performance.mjs --all` after setup. Use **D** in the interactive scene for live readings.

## Design references and credits

- The U1’s removable heads and cooling intakes follow Snapmaker’s [replacement guide](https://wiki.snapmaker.com/en/snapmaker_u1/troubleshooting/toolhead_replacement_guide) and [fan reference](https://wiki.snapmaker.com/en/snapmaker_u1/troubleshooting/part_cooling_fan_cannot_rotate).
- The design desk draws on the [Intel iMac specifications](https://support.apple.com/en-us/111913), Logitech’s [MX Master 2S](https://www.logitech.com/content/dam/logitech/en/sustainability/pdf/resources/sustainability-report2018-report-screen-single-page.pdf#page=39), [MX Master 3](https://www.logitech.com/content/dam/logitech/en/business/pdf/mx-master-3-for-business-data-sheet-w11.pdf) and [MX Master 4](https://www.logitech.com/content/dam/logitech/en/business/pdf/mx-master-4-business-datasheet.pdf), [Figma’s brand guide](https://www.figma.com/using-the-figma-brand/) and [Adobe’s Creative Cloud guide](https://www.adobe.com/cc-shared/assets/pdf/business/proedition/fy22q3-cc-stock-stock-xy-en-ccproeditionsolutionsguide.pdf#page=4).


- The green owl, blue schoolbag and the three separate Chinese stickers are based on the supplied Duolingo drawing. The stickers are on the post office wall.
- The elePHPant, the swirl and the five balloon emblems follow the supplied PHP drawing. The pink three-bar mark identifies Filament. The tea room has a Livewire sign and the Beacon Hill parcels carry Inertia and Symfony. These replace signs that would have repeated the balloon and Nova marks.
- The Octocat and Ollama pairing follows the supplied riding illustration. Its gold Qwen necklace and Hugging Face saddle patch are separate hover targets. Embroidered smile motifs surround one Hugging Face emblem. The east workshop sign now carries PyTorch.

The sculptures and animation interpret the supplied artwork and the projects' visual references. The technology names and marks belong to their respective owners.

- Moby and the loading crane draw on [Docker's Moby Dock](https://www.docker.com/blog/call-me-moby-dock/) and [container illustration](https://www.docker.com/app/uploads/2022/08/build-container-scaled.jpg).
- The pilot is a 3D adaptation of the [Traefik gopher](https://github.com/traefik/traefik#credits) by Peka, inspired by Takuya Ueda, under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The [original Go gopher](https://go.dev/blog/gopher) is by Renée French. The cargo uses the [Go wordmark](https://go.dev/blog/go-brand).
- The split keyboard follows [ZSA's Moonlander](https://www.zsa.io/moonlander) and its [printable drawing](https://www.zsa.io/1-1.pdf). The tan fur, eye markings and happy expression follow the supplied character drawings for [Unsloth](https://github.com/unslothai/unsloth/blob/main/images/unsloth%20logo%20black%20text.png).
- Composer rides FrankenPHP in the supplied illustration of the pair. The green elephant is based on the [FrankenPHP mascot](https://frankenphp.dev/img/dab.svg) by Laury Sorriaux. The parade and the pipe organ sequence were made for Lantern Post.
- The mechanical courier is built around the [RabbitMQ mark](https://www.rabbitmq.com/trademark-guidelines). The ledger carries the [SQLite feather](https://sqlite.org/talks/howitworks-20240624.pdf#page=1). The cable car carries [Slonik](https://wiki.postgresql.org/wiki/Logo).
- Other references include [Ferris](https://rustacean.net/) by Karen Rustad Tölva, [the Node.js rocket turtle](https://nodejs.org/en/about/branding) by Angela Angelini, [Tux](https://isc.tamu.edu/~lewing/linux/) by Larry Ewing using GIMP, [Mona](https://brand.github.com/graphic-elements/mascots) and [Composer](https://getcomposer.org/).
- [Simple Icons](https://simpleicons.org/) provided vector marks. [marks.json](source/marks.json) keeps the paths and per-mark source links.
- The workbench references the [ROG Astral RTX 5090](https://rog.asus.com/graphics-cards/graphics-cards/rog-astral/rog-astral-rtx5090-o32g-gaming/gallery/), [Keychron K8](https://www.keychron.com/products/keychron-k8-tenkeyless-wireless-mechanical-keyboard?variant=32018253054041), [LG UltraGear](https://www.lg.com/hk_en/monitors/gaming/38gn950-b/) and [Hugging Face](https://huggingface.co/brand). The equipment is scaled to the characters. The Crosshair X870E Extreme and the 38GN950 were chosen as visual references for the Extreme board and ultrawide display.
