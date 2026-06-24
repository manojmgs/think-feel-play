import { useCallback, useEffect, useState } from 'react';

/**
 * Platform PWA install-prompt store + hook.
 *
 * Captures the browser's `beforeinstallprompt` event at module load (so it is
 * not missed before React mounts) and exposes a shame-free, parent-facing
 * install affordance. No analytics, no nagging — the button simply renders when
 * the platform reports the app is installable.
 */

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: readonly string[];
  prompt: () => Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const INSTALL_AVAILABLE = 'pm:install-available';
const INSTALL_DONE = 'pm:install-done';

let deferredPrompt: BeforeInstallPromptEvent | null = null;

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    window.dispatchEvent(new Event(INSTALL_AVAILABLE));
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    window.dispatchEvent(new Event(INSTALL_DONE));
  });
}

export type InstallOutcome = 'accepted' | 'dismissed' | 'unavailable';

export interface InstallPrompt {
  readonly canInstall: boolean;
  readonly promptInstall: () => Promise<InstallOutcome>;
}

export function useInstallPrompt(): InstallPrompt {
  const [canInstall, setCanInstall] = useState<boolean>(deferredPrompt !== null);

  useEffect(() => {
    const onAvailable = (): void => setCanInstall(true);
    const onDone = (): void => setCanInstall(false);
    window.addEventListener(INSTALL_AVAILABLE, onAvailable);
    window.addEventListener(INSTALL_DONE, onDone);
    return () => {
      window.removeEventListener(INSTALL_AVAILABLE, onAvailable);
      window.removeEventListener(INSTALL_DONE, onDone);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<InstallOutcome> => {
    if (!deferredPrompt) return 'unavailable';
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    setCanInstall(false);
    return choice.outcome;
  }, []);

  return { canInstall, promptInstall };
}
