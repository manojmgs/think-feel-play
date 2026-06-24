import type { HomeHubLayoutProps } from '../HomeHubTypes';

/**
 * WorldHubLayout — V1 hub presentation (mobile-first, age-band aware).
 *
 * A clean, friendly card hub: each module is a "world" the child taps into.
 * Younger bands (≤7) get bigger tap targets + larger emoji and a 2-column grid;
 * older bands get a denser 3-column grid. Radius/motion come from the existing
 * theme token engine, so the age-band skin applies automatically.
 *
 * This is one strategy behind {@link HomeHub}. A future LivingMapLayout can
 * replace it without changing any data wiring (same {@link HomeHubLayoutProps}).
 */
export function WorldHubLayout({
  modules,
  childName,
  childAge,
  onSelect,
}: HomeHubLayoutProps): JSX.Element {
  const younger = childAge <= 7;
  const gridCols = younger ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3';
  const cardMinHeight = younger ? 'min-h-[150px]' : 'min-h-[124px]';
  const emojiSize = younger ? 'text-5xl' : 'text-4xl';

  return (
    <div
      className="min-h-screen w-full bg-[var(--color-bg,#ffffff)] px-4 pt-6"
      style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
    >
      <header className="mx-auto mb-6 max-w-lg text-center">
        <p className="text-sm font-medium text-[var(--color-text-secondary,#6b7280)]">
          Welcome back
        </p>
        <h1 className="pm-heading text-2xl sm:text-3xl">
          Hi {childName}! Pick your world
        </h1>
      </header>

      {modules.length === 0 ? (
        <p className="mx-auto max-w-lg text-center text-[var(--color-text-secondary,#6b7280)]">
          New worlds are on the way!
        </p>
      ) : (
        <ul className={`mx-auto grid ${gridCols} gap-4 max-w-lg list-none p-0`}>
          {modules.map((module) => (
            <li key={module.id}>
              <button
                type="button"
                onClick={() => onSelect(module.id)}
                aria-label={module.name}
                className={`
                  ${module.color} ${cardMinHeight}
                  relative flex w-full flex-col items-center justify-center gap-2
                  rounded-[var(--theme-border-radius,20px)] p-4 text-center text-white
                  shadow-md transition-transform duration-150 hover:shadow-lg active:scale-95
                `}
              >
                <span className={emojiSize} aria-hidden>
                  {module.emoji}
                </span>
                <span className="text-sm font-semibold leading-tight">
                  {module.name}
                </span>
                {module.companionName ? (
                  <span className="absolute right-2 top-2 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-medium">
                    {module.companionName}
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
