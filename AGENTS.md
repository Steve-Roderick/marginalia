# AGENTS.md

Guidance for AI coding agents working on **Marginalia**.

## Project Philosophy

Read `VISION.md` before making structural or design changes. Keep these principles strict:

- **Phone-First, Thumb-Driven:** Design for vertical mobile glass first; adapt gracefully to desktop (`>= 960px` split vitrine + narrow reading column). Never rely on hover-only interactions.
- **Restraint Over Engagement:** Zero accounts, zero analytics/trackers, zero ads, zero quizzes, zero gamification.
- **Factual Fidelity, No Embellishment:** Stick strictly to verified historical, archaeological, and textual facts. Never invent details, dramatize unproven motivations, or present speculation as fact.
- **Zero Backend, Minimal Client JS:** Keep all content compiled at build time via Astro static output. Avoid adding heavy JS frameworks or third-party viewer bundles (e.g., no OpenSeadragon).
- **Palette & Typography:**
  - Obsidian canvas: `#0D0D0C`
  - Archival bone ink: `#EFEAE0`
  - Single accent ink (vermilion): `#C84B31` — reserved strictly for marginalia underlines, redaction ink, and active focal cues.
  - Serif (`Newsreader`) for translated voices/editorial prose, Monospace (`IBM Plex Mono`) for museum catalog records, Sans (`Inter`) for quiet chrome.

---

## Repository Map

- `VISION.md` — Product, editorial, and visual specification.
- `content/artifacts/*.yaml` — Git-native artifact dossiers (source of truth for all 12 readings).
- `public/artifacts/*.webp` — Pre-optimized, self-hosted artifact photographs.
- `public/sw.js` & `public/manifest.webmanifest` — Offline Service Worker and PWA manifest.
- `public/favicon.svg`, `public/apple-touch-icon.png`, `public/icon-*.png` — Site & iOS home-screen icons.
- `src/lib/artifacts.ts` — Typed YAML loader, volume grouping, adjacent navigation, and substring segmenters for highlights and label redactions.
- `src/components/ArtifactReader.astro` — The four-beat reading experience and sticky vitrine markup.
- `src/scripts/vitrine.ts` — Scroll-synced camera choreography, multi-touch pinch-zoom/pan Inspect mode, inline marginalia toggles, redaction toggle, haptics, and Share Blind Look.
- `src/styles/global.css` — All design tokens and mobile/desktop styles.
- `src/pages/index.astro` — Multi-volume anthology cover and table of contents.
- `src/pages/artifacts/[slug].astro` — Static route generator for each artifact reading.

---

## Authoring or Editing an Artifact Dossier

Each file in `content/artifacts/<slug>.yaml` must conform to `ArtifactDossier` in `src/lib/artifacts.ts`:

1. **Factual Accuracy & No Embellishment:**
   - Stick strictly to verifiable historical, archaeological, and museum-documented facts.
   - Do not embellish, invent biographical/sensory details, or state conjecture as established fact; when scholarly interpretation is uncertain, state that uncertainty plainly.
   - Verify dates, provenance, materials, translations, and literary quotations against authoritative sources before writing or editing.
2. **Camera Coordinates (`x`, `y`, `scale`):**
   - `x` and `y` are normalized `[0.0, 1.0]` coordinates relative to the artifact image (`0.5, 0.5` is dead center).
   - `scale` is `1.0` for full-object framing (Blind Look & Echo) and typically `2.2–2.8` for Close Read details.
   - Always inspect the actual WebP image before choosing coordinates.
3. **Exact Substring Matching:**
   - Every `close_read.beats[].highlights[].phrase` must appear verbatim inside its beat's `text`.
   - Every `unreliable_label.redactions[].match` must appear verbatim inside `unreliable_label.official_text`.
4. **Media & Licensing:**
   - Use only verified Creative Commons or Public Domain photography (e.g., Wikimedia Commons).
   - Convert images to optimized WebP in `public/artifacts/<slug>.webp` and record exact pixel `width` and `height` in the YAML `media` block.
   - Populate both `media.photo_credit` and `media.object_credit`.
   - Paired literary excerpts in `echo` must be public domain.
5. **Offline Service Worker:**
   - When adding/removing artifacts or static assets, update `PRECACHE_URLS` and bump `CACHE_NAME` in `public/sw.js`.

---

## Verification & Deployment

Before committing or deploying:

```bash
npm run check   # Must pass with 0 errors and 0 warnings
npm run build   # Must generate static output in dist/
```

To deploy to Cloudflare Pages:

```bash
wrangler pages deploy dist --project-name marginalia --branch trunk
```
