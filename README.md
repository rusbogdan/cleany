# Cleany · Alidomia

**0.1.0** is a free, offline cleaning game set in [Puzzley’s Alidomia](https://github.com/rusbogdan/puzzley/blob/main/docs/alidomia.md). Drag a tool from the tray or pick one and swipe over the mess. Tap the lamp for a hint and the house to switch rooms. Progress in each room saves locally. The gear opens language, audio and restart controls. English and Romanian are included.

![Bambus and his treasure chest in Verdis](docs/bambus.jpg)

Bambus tracked mud into his treehouse. Catch dusty little visitors, spray bubbly potion on the paw prints, scrub the foam and use a wand to uncover the golden leaves.

![Bip and the model sailboat in Tarsa](docs/tarsa.jpg)

Bip is preparing a model boat for launch. Use the hand broom, spray, sponge and scraper to clean the workshop, strip paint and remove rust.

## Play and build

Open [web/index.html](web/index.html) locally with the rest of the web directory beside it. The game has no runtime dependencies. To make a single offline file for sharing, run `npm run export` and open `out/Cleany.html`.

Use Node 22.14 or compatible for the development commands below. The artwork and generated masks are already included.

```sh
npm ci
npx playwright install chromium webkit
npm test
node tests/audio.cjs
npm run export
node tests/game.cjs --export
```

The room plates and tool icons are WebP files in [web/art](web/art). See [art notes and generation prompts](art/README.md). [art/paint.js](art/paint.js) draws the dirt, webs, paw prints, dust creatures, foam bubbles and particle sprites. After changing those drawings or coordinates, use `npm run bake` to recreate the sprite sheet and occupancy masks. Keep cell layout changes in mind when migrating saves. [Nunito](web/OFL.txt) is bundled under the SIL Open Font License.

### Android

Use Python 3.10+, JDK 17 on PATH, Android SDK 36 with build tools 36.0.0, and a local [bundletool](https://github.com/google/bundletool/releases) JAR. Set `ANDROID_SDK_ROOT` and `BUNDLETOOL_JAR`. Alternatively set `ANDROID_BUILD_TOOLS` and `ANDROID_PLATFORM_JAR` explicitly. Build from the project root.

```sh
python android/build.py --preview
python android/build.py
```

- `out/cleany-preview.apk` installs as `com.rusbogdan.cleany.preview` with a local test signature. Keep the ignored test key to update this preview.
- `out/cleany-play-unsigned.aab` uses `com.rusbogdan.cleany` and version code 1. Validate the package name and version before signing with the publisher’s upload key.

The shell targets API 36 with an API 21 install floor and requires a Chromium-based WebView 88 or newer. It requests landscape and allows either landscape direction. Browser layouts support portrait as well. There are no requested Android permissions, network services, accounts, ads, analytics or in-app purchases. The game stores room progress, sound settings and language in local storage.

### Rendering and verification

Static plates sit underneath small Canvas 2D patches. Cleaning changes only the touched patches. A separate effects canvas draws particles under gravity and stops when the last effect ends. At four logical processors or fewer, or up to 4 GiB of reported device memory, effects use a maximum width of 896 pixels and 80 active particles instead of 1728 pixels and 210. Reduced motion limits particles to 22. Two original scores combine bass, broken chords and melody. The Web Audio mixer reduces voices on constrained devices, synthesizes the tools live and suspends in the background.

Chromium and WebKit tests cover both finishes, wet-patch restoration, dragging from the tray, tool order, room switching, replay, language, sound controls and offline loading. WebKit runs with two reported cores. Audio tests render 12 seconds per room, including the tools and completion notes, into `out/room0.wav` and `out/room1.wav`.

The Android 14 emulator ran the preview, switched rooms, removed paint by touch and restored the scrape on relaunch. An earlier build hit an unresponsive-app warning during emulator startup. Pre-rendering the art and masks reduced the work on launch. Cold starts still showed dropped frames on the emulator. Before publishing, profile cold start, audio, sustained swiping, frame times and memory on older physical phones. Verify store listing, rights, privacy and audience settings, then sign and test the distribution bundle. No Play submission is included.
