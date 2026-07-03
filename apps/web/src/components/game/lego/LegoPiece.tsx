import React, { memo } from 'react';
import type { BlockType } from '@/data/legoContent';

/**
 * LegoPiece — stylized 2.5D brick renderer.
 *
 * Replaces flat emoji tiles with studded, bevelled LEGO-style bricks so pieces
 * visually STACK into architecture instead of reading as stickers on a grid.
 * Pure SVG (offline-safe, reduced-motion-safe, no new deps). A cohesive
 * pearl/coral/aqua/gold/stone palette unifies the whole palace instead of the
 * clashing per-block gradients. The block's emoji is kept as a faint motif so
 * the piece stays recognisable to young children.
 */

interface Palette {
  base: string;
  light: string; // top highlight / gradient top
  dark: string; // bottom shade / gradient bottom
  stud: string; // stud body
  studTop: string; // stud highlight
}

const AQUA: Palette = { base: '#3fb6c9', light: '#8fe4ef', dark: '#22808f', stud: '#54c6d6', studTop: '#b6eef4' };
const CORAL: Palette = { base: '#ff86b8', light: '#ffb9d7', dark: '#e0578f', stud: '#ff9cc6', studTop: '#ffd2e6' };
const PEARL: Palette = { base: '#f6d9a6', light: '#fff1d4', dark: '#e0b56e', stud: '#ffe3af', studTop: '#fff6e2' };
const GOLD: Palette = { base: '#f4c034', light: '#ffe37a', dark: '#d69a12', stud: '#ffd24d', studTop: '#fff0b0' };
const STONE: Palette = { base: '#8fa0ad', light: '#c3cfd8', dark: '#66757f', stud: '#a3b2bd', studTop: '#d9e2e8' };
const TEAL: Palette = { base: '#2f9fae', light: '#6fd3df', dark: '#1c6f7b', stud: '#48b7c4', studTop: '#a5e8ef' };
const WOOD: Palette = { base: '#b07a4a', light: '#d7a877', dark: '#8a5a32', stud: '#c48f5e', studTop: '#e4c19b' };
const BUBBLE: Palette = { base: '#ffffff', light: '#ffffff', dark: '#e7f4ff', stud: '#ffffff', studTop: '#ffffff' };

const PALETTE_BY_TYPE: Partial<Record<BlockType, Palette>> = {
  foundation: PEARL,
  'shell-base': PEARL,
  wall: AQUA,
  'shell-wall': AQUA,
  column: CORAL,
  'coral-column': CORAL,
  grotto: STONE,
  arch: GOLD,
  'golden-arch': GOLD,
  door: TEAL,
  balcony: GOLD,
  roof: PEARL,
  'dome-roof': PEARL,
  tower: GOLD,
  'tower-spire': GOLD,
  boat: WOOD,
  key: GOLD,
  character: BUBBLE,
  decoration: BUBBLE,
};

export interface LegoPieceProps {
  type: BlockType;
  widthUnits: number;
  heightUnits: number;
  pxWidth: number;
  pxHeight: number;
  emoji?: string;
  className?: string;
}

/** Characters/friends sit on a round pearl bubble instead of a brick. */
function isFigure(type: BlockType): boolean {
  return type === 'character' || type === 'decoration';
}

const LegoPiece = memo(function LegoPiece({
  type,
  widthUnits,
  heightUnits,
  pxWidth,
  pxHeight,
  emoji,
  className,
}: LegoPieceProps) {
  const p = PALETTE_BY_TYPE[type] ?? AQUA;
  const w = Math.max(1, pxWidth);
  const h = Math.max(1, pxHeight);
  const uid = React.useId();
  const bodyGrad = `body-${uid}`;
  const studGrad = `stud-${uid}`;

  // Figures: pearl bubble + big emoji.
  if (isFigure(type)) {
    const r = Math.min(w, h) / 2 - 1;
    return (
      <svg
        className={className}
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={bodyGrad} cx="38%" cy="32%" r="75%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="70%" stopColor="#eaf6ff" />
            <stop offset="100%" stopColor="#cfe7f7" />
          </radialGradient>
        </defs>
        <circle cx={w / 2} cy={h / 2} r={r} fill={`url(#${bodyGrad})`} stroke="#ffffff" strokeWidth={Math.max(1, r * 0.06)} />
        <ellipse cx={w * 0.38} cy={h * 0.3} rx={r * 0.42} ry={r * 0.26} fill="#ffffff" opacity={0.55} />
        {emoji ? (
          <text
            x={w / 2}
            y={h / 2}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={r * 1.05}
          >
            {emoji}
          </text>
        ) : null}
      </svg>
    );
  }

  // Structural brick: studs on top + bevelled body.
  const studs = Math.max(1, Math.round(widthUnits || 1));
  const rows = Math.max(1, Math.round(heightUnits || 1));
  const studH = Math.min(h * 0.28, w / studs * 0.5);
  const studRx = (w / studs) * 0.26;
  const studRy = studRx * 0.62;
  const bodyY = studH * 0.7;
  const bodyH = h - bodyY - 1;
  const radius = Math.min(w, h) * 0.14;
  const emojiSize = Math.min(w / studs, bodyH) * (rows > 1 ? 0.42 : 0.5);

  const studCenters: number[] = [];
  for (let i = 0; i < studs; i++) studCenters.push((i + 0.5) * (w / studs));

  return (
    <svg
      className={className}
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-hidden="true"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={bodyGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.light} />
          <stop offset="45%" stopColor={p.base} />
          <stop offset="100%" stopColor={p.dark} />
        </linearGradient>
        <linearGradient id={studGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.studTop} />
          <stop offset="100%" stopColor={p.stud} />
        </linearGradient>
      </defs>

      {/* Studs on top */}
      {studCenters.map((cx, i) => (
        <g key={i}>
          <ellipse cx={cx} cy={bodyY} rx={studRx} ry={studRy} fill={p.dark} opacity={0.5} />
          <ellipse cx={cx} cy={bodyY - studH * 0.32} rx={studRx} ry={studRy} fill={`url(#${studGrad})`} />
          <ellipse cx={cx} cy={bodyY - studH * 0.42} rx={studRx * 0.55} ry={studRy * 0.5} fill={p.studTop} opacity={0.8} />
        </g>
      ))}

      {/* Brick body */}
      <rect x={1} y={bodyY} width={w - 2} height={bodyH} rx={radius} fill={`url(#${bodyGrad})`} />
      {/* Top highlight edge */}
      <rect x={1} y={bodyY} width={w - 2} height={Math.max(2, bodyH * 0.16)} rx={radius} fill="#ffffff" opacity={0.28} />
      {/* Bottom grounded shade */}
      <rect x={1} y={bodyY + bodyH - Math.max(2, bodyH * 0.14)} width={w - 2} height={Math.max(2, bodyH * 0.14)} rx={radius} fill={p.dark} opacity={0.35} />

      {/* Faint emoji motif for recognisability */}
      {emoji ? (
        <text
          x={w / 2}
          y={bodyY + bodyH / 2 + emojiSize * 0.05}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={emojiSize}
          opacity={0.9}
        >
          {emoji}
        </text>
      ) : null}
    </svg>
  );
});

export default LegoPiece;
