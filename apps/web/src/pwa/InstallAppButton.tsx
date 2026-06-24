import { useInstallPrompt } from './useInstallPrompt';

/**
 * InstallAppButton — parent-facing "Add to home screen" affordance.
 *
 * Renders nothing unless the platform reports the app is installable, so it is
 * safe to place on any non-child surface (e.g. the parent dashboard control
 * bar). Shame-free and pressure-free: one tap, dismissible by the OS dialog.
 */
export function InstallAppButton(): JSX.Element | null {
  const { canInstall, promptInstall } = useInstallPrompt();

  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={() => {
        void promptInstall();
      }}
      className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
    >
      📲 Install app
    </button>
  );
}
