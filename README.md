# Cleany · Alidomia

[Current store candidate and publisher checklist](publication.md). The public downloads below are earlier builds.

## Download 0.2.1

- [Cleany Preview for Android](https://github.com/rusbogdan/cleany/raw/refs/heads/main/downloads/cleany-v0.2.1-debug.apk) (15 MiB). This test APK runs offline.
- [Browser ZIP](https://github.com/rusbogdan/cleany/raw/refs/heads/main/downloads/cleany-v0.2.1-web.zip) or [single HTML file](https://raw.githubusercontent.com/rusbogdan/cleany/main/downloads/cleany-v0.2.1-web.html). Extract the ZIP or save the HTML, then open the file in your browser.
- [Phone testing guide](WEB-DOWNLOAD.md) · [SHA-256 checksums](downloads/SHA256SUMS)

## Explore Alidomia

**0.2.1** is a free, offline cleaning and restoration game set in [Puzzley’s Alidomia](https://github.com/rusbogdan/puzzley/blob/main/docs/alidomia.md). Tap the house to explore all 122 jobs. Each of the 12 worlds has two rooms and eight objects, alongside the two original starter rooms. All are available immediately. Each completed job earns a permanent star.

Drag a tool from the tray or pick one and swipe over the mess. Tap the lamp for a hint. Progress saves locally. The gear opens language, audio and restart controls. The 0.3.0 candidate supports 31 languages and a System setting.

![Moon Palace on a wide screen](docs/moon-palace.jpg)

The 48 tools include 24 magical and 24 everyday implements. Four tools are available per job. Clear debris, lather the stains, scrub away foam and finish by repairing the material. The finishing tasks include mending fabric, restoring paint, sealing cracks, smoothing dents and polishing surfaces. The jobs use the same touch-and-drag controls.

![Aru inspects the damage in Sunrise House](docs/aru.jpg)

![Nox and the night globe](docs/night-globe.jpg)

The eight returning friends use the eyes, colors, markings and accessories from Puzzley’s vector drawings. [Cleany’s character source](art/friends.js) changes the poses and adds lenses, buckets, cloths and celebration stars. The original two rooms keep their painted character art.

![Bip helps with an apple barrel](docs/apple-barrel.jpg)

![Azura inspects a toy sheep in Cube Valley](docs/block-sheep.jpg)

## Starter rooms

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
npm run export
node tests/game.cjs --export
node tests/campaign.cjs --webkit --export
```

The WebP room plates, objects and tool icons are in [web/art](web/art). The built-in image generator produced the [original](art/README.md) and [expansion](art/expansion.md) sheets. [The catalogue](web/book.js) lists the world, companion, finishing task and tool selection. The character sources adapt the cast and unicorn drawings from Puzzley.

After changing the drawings in [art](art), rerun `npm run bake` to rebuild sprites, characters, thumbnails, softened room backgrounds and occupancy masks. [The layout code](web/layout.js) positions dirt on the furniture. [The object baker](scripts/objects.cjs) samples each silhouette to position the damage on solid parts. Keep cell layout and scene order stable when migrating saves. [Nunito](web/OFL.txt) is bundled under the SIL Open Font License.

### Android

Use Python 3.10+, JDK 17 on PATH, Android SDK 36 with build tools 36.0.0, and a local [bundletool](https://github.com/google/bundletool/releases) JAR. Set `ANDROID_SDK_ROOT` and `BUNDLETOOL_JAR`. Alternatively set `ANDROID_BUILD_TOOLS` and `ANDROID_PLATFORM_JAR` explicitly. Build from the project root.

```sh
python android/build.py --preview
python android/build.py
```

- `out/cleany-preview.apk` installs as `com.rusbogdan.cleany.preview` with a local test signature. Keep the ignored test key to update this preview.
- `out/cleany-play-unsigned.aab` uses `com.rusbogdan.cleany` and version code 4. Validate the package name and version before signing with the publisher’s upload key.

The shell targets API 36 with an API 21 install floor and requires a Chromium-based WebView 88 or newer. It requests landscape and allows either landscape direction. Browser layouts support portrait as well. There are no requested Android permissions, network services, accounts, ads, analytics or in-app purchases. The game stores room progress, sound settings and language in local storage.

### Rendering and verification

The room, masks and particles use a single 1536 × 1024 coordinate system. The game fits all active areas between controls and fills unused space with a soft extension of the artwork. Wide phones put tools along the right edge.

Run `npm run test:layout` or `node tests/layout.cjs out/Cleany.html` after export. The tests check the occupied cells of every job and rotate a starter room, a companion room and a workbench through 67 viewport sizes in Chromium and WebKit. Six additional high-density cases simulate cutouts and system bars.

Static plates sit underneath small Canvas 2D patches. Cleaning changes only the touched patches. A separate effects canvas draws particles under gravity and stops when the last effect ends. At four logical processors or fewer, or up to 4 GiB of reported device memory, effects use a maximum width of 896 pixels and 80 active particles instead of 1728 pixels and 210. Reduced motion limits particles to 22. Two original scores combine bass, broken chords and melody. The Web Audio mixer reduces voices on constrained devices, synthesizes the tools live and suspends in the background.

The campaign test opens all 122 jobs via the picker, sends synthetic pointer strokes through all four tools and verifies 122 saved stars after reload. It checks unique particle images and runs with two reported cores. Separate Chromium and WebKit touch tests use browser input to check both starter rooms, wet-patch restoration, dragging from the tray, tool order, switching, replay, language, sound and offline loading. The audio test renders two 12-second mixes and compares all 48 tool outputs with music disabled and the same noise seed.

The Android 14 emulator ran the expanded preview, opened Moon Palace and cleared debris from the night globe. An early 0.1 prototype hit an unresponsive-app warning during emulator startup. Cold starts remain slow on the emulator. Before publishing, profile cold start, audio, sustained swiping, frame times and memory on older physical phones. Verify the store listing, rights, privacy and audience settings, then sign and test the distribution bundle. No Play submission is included.
