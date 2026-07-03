import React, { useMemo } from 'react';

/**
 * ClamshellFrame — decorative pearlescent scallop shell rendered *behind* the
 * building grid so the palace reads as Ariel's iconic LEGO Royal Clamshell:
 * the build rises out of an open shell cradle. Pure SVG, no external assets
 * (offline-first), non-interactive (pointer-events: none) and static so it
 * respects prefers-reduced-motion by default.
 */

interface ClamshellFrameProps {
  /** Width of the grid in pixels; the shell is sized relative to this. */
  width: number;
  /** Height of the grid in pixels; the shell is sized relative to this. */
  height: number;
}

const RIB_COUNT = 13;
const VIEW_W = 200;
const VIEW_H = 240;

/** Builds the radial rib wedge paths for the upper fan of the scallop. */
function useRibs(): { path: string; light: boolean }[] {
  return useMemo(() => {
    const hingeX = VIEW_W / 2;
    const hingeY = 196; // pivot near the base so the fan opens upward
    const radius = 176;
    const startAngle = 200; // degrees (upper-left)
    const endAngle = 340; // degrees (upper-right)
    const span = (endAngle - startAngle) / RIB_COUNT;

    return Array.from({ length: RIB_COUNT }).map((_, i) => {
      const a0 = ((startAngle + i * span) * Math.PI) / 180;
      const a1 = ((startAngle + (i + 1) * span) * Math.PI) / 180;
      const x0 = hingeX + radius * Math.cos(a0);
      const y0 = hingeY + radius * Math.sin(a0);
      const x1 = hingeX + radius * Math.cos(a1);
      const y1 = hingeY + radius * Math.sin(a1);
      // A rounded bump on the outer edge gives the classic scallop silhouette.
      const path = `M ${hingeX} ${hingeY} L ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${((x0 + x1) / 2).toFixed(1)} ${(Math.min(y0, y1) - 10).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
      return { path, light: i % 2 === 0 };
    });
  }, []);
}

export function ClamshellFrame({ width, height }: ClamshellFrameProps) {
  const ribs = useRibs();

  // Oversize the shell so its scalloped edges peek out around the grid.
  const frameWidth = width * 1.32;
  const frameHeight = height * 1.28;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2"
      style={{ width: frameWidth, height: frameHeight }}
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="clamshell-pearl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff1f8" />
            <stop offset="55%" stopColor="#ffd9ec" />
            <stop offset="100%" stopColor="#f4a9cf" />
          </linearGradient>
          <linearGradient id="clamshell-pearl-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#ffe7f3" />
          </linearGradient>
          <radialGradient id="clamshell-glow" cx="50%" cy="88%" r="60%">
            <stop offset="0%" stopColor="#fff6fb" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffd9ec" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Upper scallop fan */}
        <g opacity="0.85">
          {ribs.map((rib, i) => (
            <path
              key={i}
              d={rib.path}
              fill={rib.light ? 'url(#clamshell-pearl-light)' : 'url(#clamshell-pearl)'}
              stroke="#e79cc4"
              strokeWidth="0.6"
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Lower shell cradle that holds the palace base */}
        <path
          d="M 26 196 Q 100 250 174 196 Q 168 214 100 224 Q 32 214 26 196 Z"
          fill="url(#clamshell-pearl)"
          stroke="#e79cc4"
          strokeWidth="1"
          strokeLinejoin="round"
          opacity="0.92"
        />
        {/* Hinge pearl */}
        <circle cx="100" cy="200" r="7" fill="url(#clamshell-pearl-light)" stroke="#e79cc4" strokeWidth="0.8" />
        <circle cx="100" cy="200" r="2.4" fill="#fff" opacity="0.9" />

        {/* Soft under-glow */}
        <ellipse cx="100" cy="210" rx="86" ry="30" fill="url(#clamshell-glow)" />
      </svg>
    </div>
  );
}

export default ClamshellFrame;
