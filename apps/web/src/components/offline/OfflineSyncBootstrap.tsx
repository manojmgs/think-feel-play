/**
 * OfflineSyncBootstrap — mounts once to start the background SyncEngine.
 *
 * Renders nothing; purely side-effects.
 * Mount this inside <ServiceProvider> so useService resolves correctly.
 */

import { useEffect } from 'react';
import { useOptionalService } from '@/hooks/useService';
import { TOKENS } from '@/tokens';
import type { ISyncEngine } from '@pequemente/shared/ports/ISyncEngine';

export function OfflineSyncBootstrap(): null {
  const syncEngine = useOptionalService<ISyncEngine>(TOKENS.SyncEngine);

  useEffect(() => {
    if (!syncEngine) return;
    syncEngine.start();
    return () => syncEngine.stop();
  }, [syncEngine]);

  return null;
}

