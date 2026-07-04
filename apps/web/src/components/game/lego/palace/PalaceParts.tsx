/**
 * Ariel Palace — SVG part graphics (presentational, pure).
 *
 * Hand-authored storybook parts ported 1:1 from the approved art prototype.
 * Each part is drawn at fixed art-directed coordinates so the pieces
 * interlock into one coherent palace (no grid, no gaps).
 */

import { PalacePartId } from './palacePlan';

export const PALACE_VIEWBOX = '0 0 1000 820';

/** Tight bounding box of a part in palace SVG coordinates. */
export interface PartBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Minimal bounds map for the L1 hero parts only, derived directly from the
 * SVG coordinates below. Used for tray-thumbnail cropping and socket
 * centres/hit-zones. Intentionally not expanded beyond L1 in this slice.
 */
export const PALACE_PART_BOUNDS: Partial<Record<PalacePartId, PartBounds>> = {
  // clamshell path spans x 278→722, y ~620→714.
  clamshell: { x: 278, y: 618, w: 444, h: 100 },
  // body rect x360 y398 w280 h316 + gold cap x350 y392 w300 h20 → union.
  body: { x: 350, y: 392, w: 300, h: 322 },
};

/** Socket centre (in SVG coords) for a part, or null when no bounds are defined. */
export function partSocketCenter(id: PalacePartId): { cx: number; cy: number } | null {
  const b = PALACE_PART_BOUNDS[id];
  return b ? { cx: b.x + b.w / 2, cy: b.y + b.h / 2 } : null;
}

/** `viewBox` string cropped to a part's bounds (with a little padding) for thumbnails. */
export function partCropViewBox(id: PalacePartId, pad = 12): string | null {
  const b = PALACE_PART_BOUNDS[id];
  if (!b) return null;
  return `${b.x - pad} ${b.y - pad} ${b.w + pad * 2} ${b.h + pad * 2}`;
}

/** Gradients and filters shared by the scene and every part. */
export function PalaceDefs() {
  return (
    <defs>
      <linearGradient id="pp-water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bff0f2" /><stop offset="0.35" stopColor="#4fc2d0" />
        <stop offset="0.72" stopColor="#1f8ba0" /><stop offset="1" stopColor="#0c5f72" />
      </linearGradient>
      <linearGradient id="pp-ray" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.26" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="pp-sand" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f3e3ad" /><stop offset="1" stopColor="#d8bd80" />
      </linearGradient>
      <linearGradient id="pp-body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fdf7ec" /><stop offset="1" stopColor="#efe0c9" />
      </linearGradient>
      <linearGradient id="pp-bodyShade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#e7d5ba" /><stop offset="1" stopColor="#d9c39f" />
      </linearGradient>
      <radialGradient id="pp-domeAqua" cx="0.35" cy="0.3" r="0.85">
        <stop offset="0" stopColor="#eafcff" /><stop offset="0.5" stopColor="#8fe0ea" /><stop offset="1" stopColor="#3fa7bd" />
      </radialGradient>
      <radialGradient id="pp-domeLav" cx="0.35" cy="0.3" r="0.85">
        <stop offset="0" stopColor="#f6efff" /><stop offset="0.5" stopColor="#c7aef0" /><stop offset="1" stopColor="#8f6fca" />
      </radialGradient>
      <radialGradient id="pp-domePearl" cx="0.35" cy="0.28" r="0.9">
        <stop offset="0" stopColor="#ffffff" /><stop offset="0.55" stopColor="#ffe9f2" /><stop offset="1" stopColor="#e6b9cf" />
      </radialGradient>
      <linearGradient id="pp-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe49b" /><stop offset="0.5" stopColor="#f2c14e" /><stop offset="1" stopColor="#cf9126" />
      </linearGradient>
      <linearGradient id="pp-shell" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff2f7" /><stop offset="0.55" stopColor="#ffd9e6" /><stop offset="1" stopColor="#e39cbb" />
      </linearGradient>
      <linearGradient id="pp-shellInner" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#ffe6ef" />
      </linearGradient>
      <radialGradient id="pp-window" cx="0.5" cy="0.35" r="0.8">
        <stop offset="0" stopColor="#fff4cf" /><stop offset="1" stopColor="#f4b64e" />
      </radialGradient>
      <linearGradient id="pp-door" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7ad0dd" /><stop offset="1" stopColor="#37a3b8" />
      </linearGradient>
      <linearGradient id="pp-tail" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#63d69b" /><stop offset="1" stopColor="#2c9c6b" />
      </linearGradient>
      <filter id="pp-soft" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#063c48" floodOpacity="0.26" />
      </filter>
      <filter id="pp-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#ffdf8f" floodOpacity="0.9" />
      </filter>
    </defs>
  );
}

/** Static underwater backdrop (water, light rays, sand, seaweed, ambient bubbles). */
export function PalaceScene() {
  return (
    <g aria-hidden="true">
      <rect width="1000" height="820" fill="url(#pp-water)" />
      <g opacity="0.9">
        <polygon points="180,0 320,0 250,520 150,520" fill="url(#pp-ray)" />
        <polygon points="470,0 560,0 540,560 430,560" fill="url(#pp-ray)" />
        <polygon points="720,0 860,0 820,500 690,500" fill="url(#pp-ray)" />
      </g>
      <g fill="#ffffff">
        <circle cx="120" cy="180" r="7" opacity="0.32" /><circle cx="150" cy="150" r="4" opacity="0.28" />
        <circle cx="880" cy="120" r="9" opacity="0.3" /><circle cx="905" cy="90" r="5" opacity="0.26" />
        <circle cx="820" cy="240" r="5" opacity="0.28" /><circle cx="70" cy="360" r="6" opacity="0.26" />
      </g>
      <path d="M0 720 Q 500 640 1000 720 L 1000 820 L 0 820 Z" fill="url(#pp-sand)" />
      <path d="M0 730 Q 500 660 1000 730 L 1000 745 Q 500 678 0 748 Z" fill="#ffffff" opacity="0.16" />
      <g strokeLinecap="round" fill="none" opacity="0.85">
        <path d="M232 720 C 212 660, 258 640, 238 585 C 223 545, 253 520, 243 486" stroke="#2f9e6a" strokeWidth="14" />
        <path d="M260 720 C 278 665, 243 645, 266 596" stroke="#3bb277" strokeWidth="10" />
        <path d="M778 720 C 802 660, 752 640, 780 585 C 802 545, 767 520, 784 486" stroke="#2f9e6a" strokeWidth="14" />
        <path d="M750 720 C 730 665, 767 645, 744 596" stroke="#3bb277" strokeWidth="10" />
      </g>
    </g>
  );
}

/** Bubbles that rise during the final reveal. */
export function RisingBubbles() {
  return (
    <g fill="#ffffff" aria-hidden="true">
      <circle cx="430" cy="640" r="7" opacity="0.5" /><circle cx="470" cy="670" r="5" opacity="0.4" />
      <circle cx="540" cy="650" r="8" opacity="0.5" /><circle cx="575" cy="675" r="4" opacity="0.4" />
    </g>
  );
}

function Window({ d, lit }: { d: string; lit: boolean }) {
  return <path className="palace-window" d={d} fill={lit ? 'url(#pp-window)' : '#2c5866'} filter={lit ? 'url(#pp-glow)' : undefined} />;
}

/** Renders the graphic for a single palace part. `lit` glows the windows at reveal. */
export function PalacePartGraphic({ id, lit = false }: { id: PalacePartId; lit?: boolean }) {
  switch (id) {
    case 'clamshell':
      return (
        <g filter="url(#pp-soft)">
          <path d="M278 714 C 300 638 342 638 362 700 C 382 628 420 628 442 696 C 462 620 538 620 558 696 C 580 628 618 628 638 700 C 658 638 700 638 722 714 Z" fill="url(#pp-shell)" />
          <path d="M320 706 C 360 636 500 628 500 700 C 500 628 640 636 680 706 Z" fill="url(#pp-shellInner)" opacity="0.75" />
          <g stroke="#e39cbb" strokeWidth="3.5" opacity="0.6" fill="none">
            <path d="M500 704 L 500 636" /><path d="M500 704 L 442 648" /><path d="M500 704 L 372 664" />
            <path d="M500 704 L 558 648" /><path d="M500 704 L 628 664" />
          </g>
          <path d="M278 714 C 300 638 342 638 362 700 C 382 628 420 628 442 696 C 462 620 538 620 558 696 C 580 628 618 628 638 700 C 658 638 700 638 722 714" fill="none" stroke="#ffffff" strokeWidth="4" opacity="0.5" />
        </g>
      );
    case 'body':
      return (
        <g filter="url(#pp-soft)">
          <rect x="360" y="398" width="280" height="316" rx="14" fill="url(#pp-body)" />
          <path d="M640 412 l 26 20 v 268 q 0 14 -14 14 l -12 0 Z" fill="url(#pp-bodyShade)" />
          <rect x="350" y="392" width="300" height="20" rx="8" fill="url(#pp-gold)" />
          <Window d="M388 500 a 22 22 0 0 1 44 0 L 432 556 L 388 556 Z" lit={lit} />
          <Window d="M568 500 a 22 22 0 0 1 44 0 L 612 556 L 568 556 Z" lit={lit} />
        </g>
      );
    case 'left-tower':
      return (
        <g filter="url(#pp-soft)">
          <rect x="306" y="470" width="84" height="244" rx="12" fill="url(#pp-body)" />
          <Window d="M330 548 a 15 15 0 0 1 30 0 L 360 590 L 330 590 Z" lit={lit} />
        </g>
      );
    case 'right-tower':
      return (
        <g filter="url(#pp-soft)">
          <rect x="610" y="470" width="84" height="244" rx="12" fill="url(#pp-body)" />
          <Window d="M640 548 a 15 15 0 0 1 30 0 L 670 590 L 640 590 Z" lit={lit} />
        </g>
      );
    case 'center-tower':
      return (
        <g filter="url(#pp-soft)">
          <rect x="446" y="300" width="108" height="104" rx="10" fill="url(#pp-body)" />
          <path d="M554 310 l 20 16 v 68 q 0 10 -10 10 l -10 0 Z" fill="url(#pp-bodyShade)" />
          <Window d="M474 330 a 26 26 0 0 1 52 0 L 526 388 L 474 388 Z" lit={lit} />
        </g>
      );
    case 'door':
      return (
        <g filter="url(#pp-soft)">
          <path d="M452 714 L 452 560 a 48 48 0 0 1 96 0 L 548 714 Z" fill="url(#pp-gold)" />
          <path d="M462 714 L 462 566 a 38 38 0 0 1 76 0 L 538 714 Z" fill="url(#pp-door)" />
          <line x1="500" y1="540" x2="500" y2="714" stroke="#2b8598" strokeWidth="3" opacity="0.6" />
          <circle cx="486" cy="640" r="4" fill="#ffe49b" /><circle cx="514" cy="640" r="4" fill="#ffe49b" />
        </g>
      );
    case 'coral':
      return (
        <g filter="url(#pp-soft)">
          <path d="M300 712 c -6 -40 -34 -40 -30 -70 c 3 -22 26 -18 26 -40 c 0 22 24 18 26 40 c 4 30 -20 30 -22 70 Z" fill="#ff8f66" />
          <path d="M700 712 c -6 -44 -36 -40 -30 -74 c 4 -22 28 -18 28 -42 c 0 24 24 18 26 42 c 4 34 -18 30 -20 74 Z" fill="#ff6f9c" />
          <rect x="410" y="700" width="26" height="20" rx="4" fill="#7fd8ea" transform="rotate(-8 423 710)" />
          <rect x="560" y="702" width="22" height="18" rx="4" fill="#7fb6ff" transform="rotate(6 571 711)" />
        </g>
      );
    case 'left-dome':
      return (
        <g filter="url(#pp-soft)">
          <path d="M300 472 a 48 48 0 0 1 96 0 Z" fill="url(#pp-domeLav)" />
          <ellipse cx="330" cy="446" rx="14" ry="9" fill="#ffffff" opacity="0.55" />
          <polygon points="348,392 334,472 362,472" fill="url(#pp-gold)" />
          <circle cx="348" cy="392" r="6" fill="#ffe49b" stroke="#cf9126" strokeWidth="2" />
        </g>
      );
    case 'right-dome':
      return (
        <g filter="url(#pp-soft)">
          <path d="M604 472 a 48 48 0 0 1 96 0 Z" fill="url(#pp-domePearl)" />
          <ellipse cx="634" cy="446" rx="14" ry="9" fill="#ffffff" opacity="0.6" />
          <polygon points="652,392 638,472 666,472" fill="url(#pp-gold)" />
          <circle cx="652" cy="392" r="6" fill="#ffe49b" stroke="#cf9126" strokeWidth="2" />
        </g>
      );
    case 'center-dome':
      return (
        <g filter="url(#pp-soft)">
          <path d="M436 302 a 64 64 0 0 1 128 0 Z" fill="url(#pp-domeAqua)" />
          <ellipse cx="470" cy="266" rx="20" ry="12" fill="#ffffff" opacity="0.6" />
          <ellipse cx="500" cy="302" rx="66" ry="8" fill="#2f8fa6" opacity="0.4" />
        </g>
      );
    case 'spire':
      return (
        <g filter="url(#pp-soft)">
          <polygon points="500,150 480,240 520,240" fill="url(#pp-gold)" />
          <circle cx="500" cy="150" r="7" fill="#ffe49b" stroke="#cf9126" strokeWidth="2" />
          <rect x="497" y="112" width="6" height="42" rx="3" fill="#b5762a" />
          <path className="palace-flag" d="M503 116 L 560 130 L 503 146 Z" fill="#f76ba0" />
        </g>
      );
    case 'friends':
      return (
        <g>
          <g transform="translate(500 360)">
            <ellipse cx="0" cy="0" rx="26" ry="19" fill="#ffd23e" />
            <path d="M-24 0 l -16 -12 l 0 24 Z" fill="#4db4e8" />
            <path d="M0 -18 l -8 -12 l 16 0 Z" fill="#4db4e8" />
            <path d="M-6 -6 h 26 v 14 h -26 Z" fill="#4db4e8" opacity="0.85" />
            <circle cx="12" cy="-4" r="5" fill="#ffffff" /><circle cx="13" cy="-4" r="2.6" fill="#173a4a" />
            <path d="M17 6 q 6 4 12 0" stroke="#c98a10" strokeWidth="2.5" fill="none" />
          </g>
          <g transform="translate(792 548)" filter="url(#pp-soft)">
            <path d="M2 44 C -34 66 -30 122 8 130 C -20 152 30 174 46 140 C 70 152 82 108 44 98 C 66 78 44 46 2 44 Z" fill="url(#pp-tail)" />
            <path d="M42 130 C 76 122 98 150 82 174 C 66 152 46 158 46 140 Z" fill="#3bb277" />
            <path d="M-2 8 C -20 16 -18 48 8 54 C 30 48 28 16 8 8 Z" fill="#f6cba6" />
            <path d="M-14 22 a 12 10 0 0 1 22 0 Z" fill="#8f6fca" />
            <path d="M4 22 a 12 10 0 0 1 22 0 Z" fill="#8f6fca" />
            <circle cx="6" cy="-14" r="16" fill="#f7d3b0" />
            <path d="M-12 -22 C -24 -46 16 -54 26 -26 C 34 -4 22 26 14 14 C 22 -12 6 -30 -6 -18 C -16 -6 -16 10 -20 -2 C -24 -16 -18 -16 -12 -22 Z" fill="#e2452f" />
            <circle cx="1" cy="-15" r="1.8" fill="#2a2a2a" /><circle cx="11" cy="-15" r="1.8" fill="#2a2a2a" />
            <path d="M2 -8 q 4 3 8 0" stroke="#c76b52" strokeWidth="1.6" fill="none" />
          </g>
          <g transform="translate(258 704)">
            <ellipse cx="0" cy="0" rx="24" ry="16" fill="#e34b3b" />
            <path d="M-22 -4 q -14 -12 -22 -2 q 10 2 12 10" fill="#e34b3b" />
            <path d="M22 -4 q 14 -12 22 -2 q -10 2 -12 10" fill="#e34b3b" />
            <circle cx="-8" cy="-12" r="6" fill="#ffffff" /><circle cx="10" cy="-12" r="6" fill="#ffffff" />
            <circle cx="-8" cy="-11" r="3" fill="#1e1e1e" /><circle cx="10" cy="-11" r="3" fill="#1e1e1e" />
            <path d="M-10 6 q 10 8 20 0" stroke="#8f2418" strokeWidth="3" fill="none" />
          </g>
        </g>
      );
    default:
      return null;
  }
}
