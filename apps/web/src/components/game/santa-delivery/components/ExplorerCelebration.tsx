/**
 * ExplorerCelebration — pure celebration block for Explorer tier (ages 3-5).
 *
 * Per ARCHITECT.md: no metrics, no timer, no coaching hints, no "wrong".
 * "Confetti always, no wrong moves ☺️"
 *
 * Extracted from SantaWinScreen.tsx to keep that file under 150 LOC.
 *
 * @see SantaWinScreen.tsx
 */

interface ExplorerCelebrationProps {
  readonly totalHouses: number;
  readonly t: (key: string) => string;
}

/** Emoji-heavy, metric-free celebration for ages 3-5. */
export function ExplorerCelebration({ totalHouses, t }: ExplorerCelebrationProps) {
  return (
    <>
      <h1 className="text-3xl font-black mb-4 text-green-600">
        🎄 Santa Visited Everyone! 🎄
      </h1>
      <p className="text-xl text-gray-600 mb-6">
        🎅 Great exploring! Santa is so happy! 🎁
      </p>

      <div className="bg-gradient-to-br from-green-100 to-yellow-100 rounded-2xl p-8 mb-6 border-4 border-yellow-300">
        <div className="text-6xl mb-4 animate-bounce">🎉</div>
        <p className="text-2xl font-black text-green-700">
          {t('game.congratulations') || 'You did it!'}
        </p>
        <p className="text-lg text-green-600 mt-2">
          All {totalHouses} houses are happy! 🏠
        </p>
      </div>
    </>
  );
}

