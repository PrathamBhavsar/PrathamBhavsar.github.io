# PrathamBhavsar.github.io

Static portfolio. No build step — GitHub Pages serves the files as they are.

## Adding or editing a project

1. Add an entry to `projects.json`.
2. Write the case study at `content/<slug>.md` (`## heading`, paragraphs, `- bullets`, `**bold**`, `` `code` `` — that's the whole supported subset).
3. Record a demo, then: `./tools/make-gif.sh <slug> ~/path/to/recording.mov [start] [duration]`
   It writes `media/<slug>/demo.gif` + `poster.jpg` and prints the `media` block to paste back into `projects.json`.

`projects.json` is the only source of truth for cards, links and metadata. No code change needed.

## Look and feel

- Palette and motion live in `style.css` (CSS variables at the top; motion uses `steps()` on purpose).
- Pixel mascots are text grids in `sprites.js` (one per project slug, plus `monkey`). Add a project, add a 16x16 grid with its slug as the key.
- Icons are `icons.svg` (pixelarticons, MIT). To change the set: `./tools/build-icons.sh moon sun mail ...`
- Fonts are self-hosted in `fonts/` (Pixelify Sans and JetBrains Mono, both OFL).
- `terminal.js` is the in-page terminal (press `` ` ``). It reads `profile.json` and `projects.json`, so edit those, not the script.
- `profile.json` can carry a `"now": {"updated": "...", "text": "..."}` block; the home page shows it as a card when present.
- Konami code toggles arcade mode.
- The social card is `media/og.png`; favicon is the monkey sprite.

## Look and feel

- Palette and motion live in `style.css` (CSS variables at the top; motion uses `steps()` on purpose).
- Pixel mascots are text grids in `sprites.js`, one per project slug plus `monkey`. Add a project, add a 16x16 grid keyed by its slug.
- Icons are `icons.svg` (pixelarticons, MIT). Change the set with `./tools/build-icons.sh moon sun mail ...`
- Fonts are self-hosted in `fonts/` (Pixelify Sans and JetBrains Mono, both OFL).
- `terminal.js` is the in-page terminal (press the backtick key). It reads `profile.json` and `projects.json`, so edit those, not the script.
- `profile.json` can carry `"now": {"updated": "...", "text": "..."}`; the home page shows it as a card when present.
- The Konami code toggles arcade mode. The social card is `media/og.png`.

## Link policy

Three tiers, rendered from `links[].kind`:

| kind | badge | use for |
|---|---|---|
| `live` | green globe | a URL that is up right now |
| `source` | repo icon | a public GitHub repo |
| *(empty array)* | dashed lock | private or client work — the GIF is the proof |

`.github/workflows/linkcheck.yml` re-checks every URL in `projects.json` weekly and on push. A dead link fails the build.

## Local preview

```bash
python3 -m http.server 8899   # fetch() needs http://, file:// won't work
```
