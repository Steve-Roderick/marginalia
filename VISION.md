# MARGINALIA
*A pocket anthology of unreliable history.*

---

## 1. The Premise

Museum placards are written to sound neutral, final, and bloodless. Physical artifacts rarely are.

**Marginalia** is a mobile-first literary web anthology that treats museum artifacts as close-reading texts—exposing the gap between the clinical institutional catalog and the messy, human story underneath.

Rather than a searchable database of millions of sparse records, Marginalia is a curated collection of **12 artifacts across 3 Volumes**, designed to be read on a phone in **three quiet minutes**—on the train, in bed, or shared into a group chat or classroom.

### Editorial Principles
- **Phone-First, Thumb-Driven:** Designed for vertical glass, not desktop split-screens. No hover states, no fiddly pin-hunting, no clutter.
- **Restraint Over Engagement:** Zero accounts, zero ads, zero quizzes, zero streaks. High-craft typography paired with intimate visual inspection.
- **Zero Backend:** A pure static bundle deployed to the edge on Cloudflare Pages. Instant loads, offline-resilient, built to outlast trends.

---

## 2. The Reading Experience

Every artifact unfolds as a **single vertical scroll** divided into four beats.

The upper half of the screen is a **sticky darkroom vitrine** holding the artifact. As the reader scrolls through the text below, the camera smoothly glides, pans, and zooms to the exact millimeter of clay, ink, obsidian, or silver being discussed. At any point, the reader can tap **Inspect** to take over the camera and freely pinch-zoom the artifact.

```text
┌───────────────────────────┐
│  Volume I · 01/04    [🔍] │  ← Minimal chrome; tap 🔍 for free pinch-zoom
│                           │
│       ╭───────────╮       │
│       │  ARTIFACT │       │  ← Sticky Vitrine Stage (~45–50% viewport)
│       │  (guided  │       │    Smooth GPU pan & zoom driven by scroll
│       │  camera)  │       │
│       ╰───────────╯       │
│───────────────────────────│
│  II. THE CLOSE READ       │
│                           │
│  "What do you take me     │  ← Literary serif, generous leading
│   for, that you treat     │    Underlined phrases expand inline
│   somebody like me with   │    marginalia on tap
│   such contempt?"         │
│   ┌─────────────────────┐ │
│   │ ✎ Nanni pivots from │ │
│   │ polite trade speech │ │
│   │ to moral outrage.   │ │
│   └─────────────────────┘ │
└───────────────────────────┘
```

### The Four Beats

1. **Beat I — The Blind Look**
   The artifact opens full-bleed in darkness. No date, no title, no museum label. Just one provocative sentence inviting the reader to look before being told what to think:
   > *"Before you know when this was written: read the first two lines. Who is angry, and what broke the politeness?"*

2. **Beat II — The Close Read** *(Voice + Eye)*
   Two to three short passages of translated inscription or physical observation. As each passage enters focus, the camera glides to that exact detail on the object. Key phrases carry a subtle vermilion underline; tapping reveals a brief editorial margin note inline.

3. **Beat III — The Unreliable Label** *(The Spin)*
   The official museum catalog entry appears in cold monospace—dry, detached, bureaucratic. A single thumb toggle marks up the institutional record in red editorial ink: striking through euphemisms and revealing the human scandal, provenance irony, or archaeological twist underneath.

4. **Beat IV — The Echo** *(The Resonance)*
   The camera pulls back to the whole object in quiet darkness. Below it sits one paired public-domain poem or literary fragment (e.g., Shelley's *Ozymandias* beside Ea-nasir's clay tablet), followed by a single lingering thought—not a quiz, just something to carry into the day.

### Sharing & Classroom Use
At the close of each reading, a quiet **Share Blind Look** action copies a direct link to Beat I (or generates a vertical quote card). Friends, teachers, and students can drop an unspoiled artifact straight into a text thread or class channel without needing a separate "projection mode."

---

## 3. Visual & Typographic Direction

- **Vitrine Darkroom:** Deep obsidian canvas (`#0D0D0C`) so museum photography glows as if lit in a glass case, paired with warm archival bone (`#EFEAE0`) for body text.
- **One Accent Ink:** Editorial vermilion (`#C84B31`) reserved strictly for marginalia underlines, label redactions, and active focal cues.
- **Typographic Contrast:**
  - *Literary Serif* — translated voices, poems, and editorial prose.
  - *Cold Monospace* — official museum catalog entries and registration numbers.
  - *Quiet Sans* — minimal chrome, colophons, and metadata.
- **Tactile Transitions:** 60fps CSS/GPU transforms (`translate3d` + `scale`) synchronized with `IntersectionObserver` scroll beats.

---

## 4. Curatorial Scope (Volume I)

Each Volume gathers **3–4 high-contrast artifacts** around a shared literary tension.

**Volume I — *Small Vanities & Sharp Tongues***
1. **The Complaint Tablet to Ea-nasir** (`1953,0411.71`) — *c. 1750 BC, Ur.* An ancient customer rage letter preserved inside the scammer's own house. Paired with Shelley's *Ozymandias*.
2. **John Dee's Obsidian Mirror** (`1966,1001.1`) — *Aztec Mexico → Elizabethan London.* A looted Mesoamerican ritual mirror repurposed as a Renaissance scrying glass.
3. **The Hoxne Pepper Pot** (`1994,0408.33`) — *4th century AD, Roman Britain.* A silver empress figurine hollowed out to shake luxury Indian spice onto dinner plates.
4. **The Vindolanda Birthday Invitation** (`1986,1001.64`) — *c. 100 AD, Hadrian's Wall.* The earliest known Latin writing by a woman—an intimate party invite at the cold edge of empire.

---

## 5. Lean Technical Architecture

For 12–15 handcrafted readings, editorial craft is the product. The engineering stays deliberately small, fast, and dependency-light.

### Stack
- **Frontend:** Static site built with **Astro** or **Vite** (minimal client JS).
- **Camera Engine:** Custom GPU-accelerated pan/zoom stage (`transform: translate3d() scale()`) keyed to scroll beats, with a lightweight touch pinch-zoom mode for free inspection. No heavy OpenSeadragon bundle.
- **Content:** Git-native YAML/JSON dossiers in `/content/artifacts/<slug>.yaml` + pre-optimized, self-hosted high-resolution WebP/AVIF imagery.
- **Drafting Helper (Optional CLI):** A manual local script (`scripts/draft.mjs`) to scaffold initial metadata from Wikidata, Wikipedia, or PoetryDB when starting a new artifact—never coupled to production builds.
- **Hosting:** **Cloudflare Pages** via Wrangler (`dist/` static output) with a lightweight Service Worker for offline reading on spotty mobile connections.

### Artifact Dossier Schema

```yaml
id: ea-nasir-tablet
volume: 1
order: 1
bm_registration: "1953,0411.71"
title: "The Complaint Tablet to Ea-nasir"
date_display: "c. 1750 BC"
origin: "Ur (Tell el-Muqayyar), Iraq"
license: "CC BY-NC-SA 4.0"

media:
  src: "/artifacts/ea-nasir-tablet.webp"
  width: 2400
  height: 3000
  alt: "Baked clay cuneiform tablet inscribed on both sides."

blind_look:
  prompt: "Before you know when this was written: read the first two lines. Who is angry, and what broke the politeness?"
  camera: { x: 0.5, y: 0.5, scale: 1.0 }

close_read:
  source_language: "Akkadian (Cuneiform)"
  translator: "A. Leo Oppenheim (1967)"
  beats:
    - id: "sarcastic-pivot"
      camera: { x: 0.42, y: 0.64, scale: 2.6 }
      text: "What do you take me for, that you treat somebody like me with such contempt?"
      highlights:
        - phrase: "somebody like me"
          note: "Nanni drops formal trade etiquette and claims moral rank before mentioning a single ingot of copper."

unreliable_label:
  camera: { x: 0.5, y: 0.45, scale: 1.3 }
  official_text: "Clay tablet; letter from Nanni to Ea-nasir complaining about copper quality. Purchased from Leonard Woolley excavation division, 1953."
  redactions:
    - match: "complaining about copper quality"
      truth: "Found inside Ea-nasir's own home alongside a stack of other unresolved customer complaints—turning a dry trade record into an ancient archive of unanswered rage."

echo:
  camera: { x: 0.5, y: 0.5, scale: 1.0 }
  work_title: "Ozymandias"
  author: "Percy Bysshe Shelley"
  lines:
    - "My name is Ozymandias, King of Kings;"
    - "Look on my Works, ye Mighty, and despair!"
  commentary: "Both texts pit permanent mediums—baked clay, carved stone—against fragile human ego."
  lingering_thought: "What trivial message of yours would embarrass you most if it survived four thousand years?"
```

---

## 6. Licensing & Colophon Guardrails

Every reading ends with a quiet, fine-press colophon honoring source terms:
- **Attribution:** `"Object data and photography © The Trustees of the British Museum (CC BY-NC-SA 4.0)."`
- **Non-Commercial:** Strictly ad-free, paywall-free, and unsponsored to remain fully compliant with British Museum `NC` terms.
- **ShareAlike:** Link to the open repository and JSON/YAML dossiers so readers and educators can remix freely under `CC BY-NC-SA 4.0`.

---

## 7. Execution Roadmap

### Phase 1 — The Vertical Slice (1 Artifact, Mobile-First)
Build the complete four-beat reading experience for **The Complaint Tablet to Ea-nasir** (`1953,0411.71`):
- Sticky vitrine stage with smooth scroll-driven camera keyframes
- Free pinch-zoom **Inspect** mode
- Tap-to-expand inline marginalia
- Interactive **Unreliable Label** redaction toggle
- Deploy to Cloudflare Pages and test on real phones

### Phase 2 — Volume I (4 Artifacts + Anthology Index)
- Author dossiers and high-res assets for John Dee's Mirror, the Hoxne Pepper Pot, and the Vindolanda Birthday Invitation
- Build the minimal Volume I cover/index and **Share Blind Look** flow
- Add offline Service Worker caching

### Phase 3 — Volumes II & III (12 Artifacts Total)
- Expand to 3 thematic Volumes (12 readings)
- Refine typography, subtle haptic/motion polish, and desktop graceful adaptation (centered narrow reading column beside the vitrine)
