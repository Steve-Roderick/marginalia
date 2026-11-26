# Marginalia

*A pocket anthology of unreliable history.*

**Live:** [marginalia-sz8.pages.dev](https://marginalia-sz8.pages.dev/)

Museum placards are written to sound neutral, final, and bloodless. Physical artifacts rarely are. **Marginalia** is a mobile-first literary web anthology of **12 artifacts across 3 Volumes**, built to be read on a phone in three quiet minutes—on the train, in bed, or shared unspoiled into a group chat or classroom.

---

## The Reading Experience

Every artifact unfolds as a single vertical scroll beneath a sticky darkroom vitrine (`#0D0D0C`):

1. **I. The Blind Look** — Opens unspoiled in darkness with no title, date, or museum label—just one prompt inviting you to look before being told what to think.
2. **II. The Close Read** — Translated inscriptions and physical details synced to GPU-accelerated camera keyframes (`translate3d` + `scale`). Tap vermilion-underlined phrases to expand inline margin notes.
3. **III. The Unreliable Label** — The official museum catalog entry in cold monospace, paired with a single thumb toggle that strikes through institutional euphemisms in red editorial ink to reveal the human story underneath.
4. **IV. The Echo** — The camera pulls back to the whole object beside a paired public-domain poem, a lingering thought, a **Share Blind Look** action, and a fine-press colophon.

At any point, tap **Inspect** to unlock full-screen pinch-zoom and free panning.

---

## The Anthology (3 Volumes · 12 Readings)

### Volume I — *Small Vanities & Sharp Tongues*
1. **The Complaint Tablet to Ea-nasir** (`1953,0411.71`) · *c. 1750 BC, Ur* — paired with Shelley’s *Ozymandias*
2. **John Dee’s Obsidian Mirror** (`1966,1001.1`) · *Aztec Mexico → Elizabethan London* — paired with Marlowe’s *Doctor Faustus*
3. **The Hoxne Pepper Pot** (`1994,0408.33`) · *Late 4th century AD, Roman Britain* — paired with Martial’s *Epigrams*
4. **The Vindolanda Birthday Invitation** (`1986,1001.64`) · *c. AD 100, Hadrian’s Wall* — paired with Sappho’s *Fragment 147*

### Volume II — *Stolen Gods & Borrowed Empires*
5. **The Rosetta Stone** (`1802,0709.1`) · *196 BC, Egypt* — paired with Horace’s *Odes III.30*
6. **The Lewis Berserker** (`1831,1101.78`) · *c. AD 1150–1200, Norway → Isle of Lewis* — paired with *Hávamál*
7. **The Cyrus Cylinder** (`1880,0617.1941`) · *539 BC, Babylon* — paired with Emily Dickinson’s *Fame is a fickle food*
8. **Hoa Hakananai’a** (`1869,1005.1`) · *c. AD 1000–1200, Rapa Nui* — paired with Tennyson’s *Ulysses*

### Volume III — *Frail Ink & Stubborn Matter*
9. **The Flood Tablet (Gilgamesh XI)** (`K.3375`) · *7th century BC, Nineveh* — paired with Byron’s *Darkness*
10. **The Sutton Hoo Helmet** (`1939,1010.93`) · *Early 7th century AD, Suffolk* — paired with *Beowulf*
11. **The Portland Vase** (`1945,0927.1`) · *AD 1–25, Rome* — paired with Keats’s *Ode on a Grecian Urn*
12. **The Mechanical Galleon** (`1866,1030.1`) · *c. 1585, Augsburg* — paired with Marvell’s *To His Coy Mistress*

---

## Architecture

- **Static & Zero-Backend:** Built with [Astro](https://astro.build/) (`output: 'static'`), compiling plain YAML dossiers into pre-rendered HTML with **~2.6 kB gzipped** vanilla TypeScript for the camera engine, pinch-zoom Inspect mode, inline marginalia, and label redactions.
- **Git-Native Content:** Each reading lives in `/content/artifacts/<slug>.yaml` with self-hosted high-resolution WebP imagery in `/public/artifacts/<slug>.webp`.
- **Offline-Ready:** Includes a lightweight Service Worker (`/public/sw.js`) and Web App Manifest (`/public/manifest.webmanifest`) so all 12 readings work offline on mobile connections.
- **Edge Hosting:** Deployed as static output (`dist/`) to Cloudflare Pages via Wrangler.

---

## Local Development

```bash
npm install
npm run dev        # Start local dev server
npm run check      # TypeScript & Astro diagnostics
npm run build      # Build static site to dist/
npm run preview    # Preview production build locally
```

### Deploying to Cloudflare Pages

```bash
npm run build
wrangler pages deploy dist --project-name marginalia --branch trunk
```

---

## Licensing & Attribution

- **Code:** MIT License (see [LICENSE](./LICENSE)).
- **Editorial Dossiers & Museum-Derived Content:** [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) to remain strictly non-commercial and compliant with British Museum object data terms (*Object data © The Trustees of the British Museum*).
- **Photography:** Individually credited in each dossier and colophon under Creative Commons or Public Domain licenses.
