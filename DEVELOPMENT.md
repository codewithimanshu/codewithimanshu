# The Build Room

Open [index.html](./index.html) in a modern browser. The checked-in bundle, fonts and art work locally. Keep the cookbook directory beside this directory to run the laptop exercise offline.

## Rebuild

Use Node.js 22 or newer and npm. Run these from a fresh checkout of the profile.

```sh
npm ci
npm run build
node write-readme.mjs
```

The build bundles `src/room.js` into `assets/room.js`. For catalog changes, edit `projects.js` once and regenerate the README. Keep project slugs stable. The featured exercise uses `coding-agent-cookbook`. The roadmap includes entries marked `planned`.

The GitHub profile shows a linked picture. Render fresh daylight and night previews from the room when its artwork changes. Store them as `assets/hero.png` and `assets/hero-night.png`. Preserve the project list and contact links in text so they stay accessible without 3D.

## Review before release

- Open the profile and the local room in light and dark mode. Inspect the two cover images and their destination.
- Test the room at phone and laptop widths. Try dragging, rotation, reset, zoom and lighting. Open each hotspot and check keyboard navigation and reduced motion.
- Follow the laptop to the cookbook. In that checkout, run `npm ci`, `npx playwright install chromium` and `npm test`. Compare the starter and solution on three phone widths and desktop.
- Check the planned projects have accurate statuses. Check the four social destinations and confirm the release account is `codewithimanshu`.

## Link the public versions

By default the generator uses a local room link and labels the exercise as a pilot. A repository file view on GitHub displays HTML source. Enable the room link only once the interactive site loads for a signed-out visitor.

| Verified destination | Flag for `node write-readme.mjs` |
| --- | --- |
| `https://codewithimanshu.github.io/codewithimanshu/` | `--live-room` |
| `https://github.com/codewithimanshu/coding-agent-cookbook/tree/main/debugging/mobile-signup` | `--live-cookbook` |

Pass both flags together when both destinations are live. Repeat the desired flags on each run. Review the README diff and the live links in the room separately. The generator writes a local file only.

## Bundled credits

- [Three.js](./assets/Three-LICENSE.txt) · MIT
- [Manrope](./assets/Manrope-LICENSE.txt) and [IBM Plex Mono](./assets/IBM-Plex-Mono-LICENSE.txt) · SIL Open Font License 1.1

## Check and regenerate

Run `npx playwright install chromium` once, then `npm test` to check the local room. When the cookbook checkout is beside this directory, the test also follows the link into the first lesson. After rebuilding the JavaScript, `npm run covers` renders the room in both lighting modes in Chromium and encodes its camera movement as short WebP loops. The profile has still PNGs for reduced motion and draws on those same local 3D assets for the fallback in browsers without WebGL. Screenshots and intermediate frames stay in the ignored output directory.

Keep the full-screen experience usable with no login, no remote fonts and no external scripts. Run the test in the actual release environment before enabling either live link.

Run `npm run tour` to test the full guided scroll locally with the cookbook next to this checkout. Set `TOUR_URL=https://codewithimanshu.github.io/codewithimanshu/` to test the published site.
