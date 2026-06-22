/**
 * ThinkFeelGame — thin façade that delegates orchestration to `ThinkFeelGameView`.
 */

import { ThinkFeelGameView } from './ThinkFeelGameView';

export default function ThinkFeelGame() {
  return <ThinkFeelGameView />;
}

