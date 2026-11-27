import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export interface CameraKeyframe {
  x: number;
  y: number;
  scale: number;
}

export interface HighlightNote {
  phrase: string;
  note: string;
}

export interface CloseReadBeat {
  id: string;
  label: string;
  camera: CameraKeyframe;
  text: string;
  highlights: HighlightNote[];
}

export interface LabelRedaction {
  match: string;
  truth: string;
}

export interface ArtifactDossier {
  id: string;
  volume: number;
  volume_title: string;
  volume_total: number;
  order: number;
  bm_registration: string;
  bm_number?: string;
  title: string;
  date_display: string;
  origin: string;
  dimensions?: string;
  license: string;
  media: {
    src: string;
    width: number;
    height: number;
    alt: string;
    photo_credit: string;
    object_credit: string;
  };
  blind_look: {
    prompt: string;
    camera: CameraKeyframe;
  };
  close_read: {
    source_language: string;
    translator: string;
    beats: CloseReadBeat[];
  };
  unreliable_label: {
    camera: CameraKeyframe;
    official_text: string;
    redactions: LabelRedaction[];
  };
  echo: {
    camera: CameraKeyframe;
    work_title: string;
    author: string;
    year?: string;
    lines: string[];
    commentary: string;
    archival_footnote: string;
  };
}

const ARTIFACTS_DIR = path.resolve(process.cwd(), 'content/artifacts');

export function getAllArtifacts(): ArtifactDossier[] {
  if (!fs.existsSync(ARTIFACTS_DIR)) return [];
  const files = fs
    .readdirSync(ARTIFACTS_DIR)
    .filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'));

  const dossiers = files.map((file) => {
    const raw = fs.readFileSync(path.join(ARTIFACTS_DIR, file), 'utf-8');
    return yaml.load(raw) as ArtifactDossier;
  });

  return dossiers.sort((a, b) => a.volume - b.volume || a.order - b.order);
}

export function getArtifactBySlug(slug: string): ArtifactDossier | undefined {
  return getAllArtifacts().find((a) => a.id === slug);
}

export interface VolumeGroup {
  number: number;
  roman: string;
  title: string;
  epigraph: string;
  artifacts: ArtifactDossier[];
}

const VOLUME_EPIGRAPHS: Record<number, string> = {
  1: 'Customer rage, borrowed magic, dinner-table vanity, and a birthday invite at the edge of empire.',
  2: 'Tax receipts mistaken for epics, carved fury shrunk to a chessboard, and four tons of basalt far from home.',
  3: 'Broken clay that shook Victorian faith, five hundred iron splinters, two hundred glass shards, and brass cannons on a banquet table.',
  4: 'Lead curses tossed into hot springs, clay demon traps buried under doorways, and stoneware hearth bottles sealed with iron pins.',
  5: 'Shipwrecked bronze gears, a palm-sized Babylonian world map, an undeciphered Minoan spiral, and knotted Andean ledgers.',
  6: 'A nineteenth-century German crystal skull, a stained orangutan jaw, a pawned royal reliquary, and dried-ray sea monsters.',
};

export function getVolumes(): VolumeGroup[] {
  const all = getAllArtifacts();
  const map = new Map<number, VolumeGroup>();

  for (const artifact of all) {
    let group = map.get(artifact.volume);
    if (!group) {
      group = {
        number: artifact.volume,
        roman: formatRoman(artifact.volume),
        title: artifact.volume_title,
        epigraph: VOLUME_EPIGRAPHS[artifact.volume] ?? '',
        artifacts: [],
      };
      map.set(artifact.volume, group);
    }
    group.artifacts.push(artifact);
  }

  return Array.from(map.values()).sort((a, b) => a.number - b.number);
}

export function getAdjacentArtifacts(slug: string): {
  prev?: ArtifactDossier;
  next?: ArtifactDossier;
} {
  const all = getAllArtifacts();
  const idx = all.findIndex((a) => a.id === slug);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? all[idx - 1] : undefined,
    next: idx < all.length - 1 ? all[idx + 1] : undefined,
  };
}

export interface TextSegment {
  type: 'text' | 'highlight';
  content: string;
  highlightIndex?: number;
  note?: string;
}

/**
 * Splits a passage into plain text and underlined highlight segments in order of appearance.
 */
export function segmentHighlightedText(
  text: string,
  highlights: HighlightNote[],
): TextSegment[] {
  type Match = {
    start: number;
    end: number;
    index: number;
    phrase: string;
    note: string;
  };

  const matches: Match[] = [];
  highlights.forEach((h, index) => {
    const start = text.indexOf(h.phrase);
    if (start !== -1) {
      matches.push({
        start,
        end: start + h.phrase.length,
        index,
        phrase: h.phrase,
        note: h.note,
      });
    }
  });

  matches.sort((a, b) => a.start - b.start);

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const m of matches) {
    if (m.start < cursor) continue; // skip overlapping matches
    if (m.start > cursor) {
      segments.push({ type: 'text', content: text.slice(cursor, m.start) });
    }
    segments.push({
      type: 'highlight',
      content: m.phrase,
      highlightIndex: m.index,
      note: m.note,
    });
    cursor = m.end;
  }

  if (cursor < text.length) {
    segments.push({ type: 'text', content: text.slice(cursor) });
  }

  return segments;
}

export interface LabelSegment {
  type: 'text' | 'redaction';
  content: string;
  truth?: string;
  index?: number;
}

/**
 * Splits official catalog text into static segments and redactable euphemisms.
 */
export function segmentOfficialLabel(
  officialText: string,
  redactions: LabelRedaction[],
): LabelSegment[] {
  type Match = {
    start: number;
    end: number;
    index: number;
    match: string;
    truth: string;
  };

  const matches: Match[] = [];
  redactions.forEach((r, index) => {
    const start = officialText.indexOf(r.match);
    if (start !== -1) {
      matches.push({
        start,
        end: start + r.match.length,
        index,
        match: r.match,
        truth: r.truth,
      });
    }
  });

  matches.sort((a, b) => a.start - b.start);

  const segments: LabelSegment[] = [];
  let cursor = 0;

  for (const m of matches) {
    if (m.start < cursor) continue;
    if (m.start > cursor) {
      segments.push({ type: 'text', content: officialText.slice(cursor, m.start) });
    }
    segments.push({
      type: 'redaction',
      content: m.match,
      truth: m.truth,
      index: m.index,
    });
    cursor = m.end;
  }

  if (cursor < officialText.length) {
    segments.push({ type: 'text', content: officialText.slice(cursor) });
  }

  return segments;
}

export function formatRoman(n: number): string {
  const numerals: [number, string][] = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let rem = n;
  let out = '';
  for (const [val, sym] of numerals) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out || String(n);
}

export function padTwo(n: number): string {
  return String(n).padStart(2, '0');
}
