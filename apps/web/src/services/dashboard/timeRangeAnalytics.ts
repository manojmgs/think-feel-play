export type TimeRangeId = 'week' | 'month' | 'year';

export interface DatedScoreLike {
  date: string; // ISO
  score?: number;
  skillsPracticed?: string[];
}

export interface RangeHighlights {
  range: TimeRangeId;
  label: string;
  sessionCount: number;
  sessionDelta: number; // vs previous same-length range
  avgScore: number;
  skillsCount: number;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function clampToNonNegative(n: number): number {
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function getRangeWindow(range: TimeRangeId, now: Date): { start: Date; prevStart: Date; prevEnd: Date } {
  const end = startOfDay(now);

  if (range === 'week') {
    const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
    const prevEnd = start;
    const prevStart = new Date(prevEnd.getTime() - 7 * 24 * 60 * 60 * 1000);
    return { start, prevStart, prevEnd };
  }

  if (range === 'month') {
    const start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
    const prevEnd = start;
    const prevStart = new Date(prevEnd.getTime() - 30 * 24 * 60 * 60 * 1000);
    return { start, prevStart, prevEnd };
  }

  // year
  const start = new Date(end.getTime() - 365 * 24 * 60 * 60 * 1000);
  const prevEnd = start;
  const prevStart = new Date(prevEnd.getTime() - 365 * 24 * 60 * 60 * 1000);
  return { start, prevStart, prevEnd };
}

export function computeRangeHighlights(range: TimeRangeId, sessions: DatedScoreLike[], now: Date = new Date()): RangeHighlights {
  const { start, prevStart, prevEnd } = getRangeWindow(range, now);

  const inRange = sessions.filter(s => {
    const t = new Date(s.date).getTime();
    return t >= start.getTime() && t <= now.getTime();
  });

  const inPrev = sessions.filter(s => {
    const t = new Date(s.date).getTime();
    return t >= prevStart.getTime() && t < prevEnd.getTime();
  });

  const sessionCount = inRange.length;
  const sessionDelta = sessionCount - inPrev.length;

  const totalScore = inRange.reduce((acc, s) => acc + (Number.isFinite(s.score) ? (s.score as number) : 0), 0);
  const avgScore = sessionCount > 0 ? Math.round(totalScore / sessionCount) : 0;

  const skills = new Set<string>();
  inRange.forEach(s => (s.skillsPracticed || []).forEach(k => skills.add(k)));

  const label = range === 'week' ? "This Week" : range === 'month' ? 'This Month' : 'This Year';

  return {
    range,
    label,
    sessionCount: clampToNonNegative(sessionCount),
    sessionDelta,
    avgScore: clampToNonNegative(avgScore),
    skillsCount: clampToNonNegative(skills.size),
  };
}
