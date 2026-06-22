/**
 * useModuleTelemetry — Telemetry hook for modules.
 *
 * Provides a simple `track(eventName, payload)` function that:
 *   - Validates the event is in the module's allowlist
 *   - Strips PII from payloads
 *   - Batches events for efficient transmission
 *   - Queues offline if network unavailable
 *
 * @example
 * function MyGame() {
 *   const telemetry = useModuleTelemetry('my-module', ['my-module:hint_used']);
 *
 *   const handleHint = () => {
 *     telemetry.track('my-module:hint_used', { questionId, hintType: 'visual' });
 *   };
 * }
 */

import { useCallback, useRef } from 'react';
import { useService } from '@/hooks/useService';
import { TOKENS } from '@/tokens';
import type { IEventBusPort } from '@pequemente/shared/ports/IEventBusPort';
import { isEventAllowed, stripPII, PLATFORM_EVENTS } from '../TelemetryRuntime';

export interface UseModuleTelemetryReturn {
  /** Track a custom event. Validates against allowlist. */
  track: (eventName: string, payload?: Record<string, unknown>) => void;
  /** Track a standard platform event. Always allowed. */
  trackPlatform: (eventName: string, payload?: Record<string, unknown>) => void;
  /** Mark session start time (for duration calculations). */
  markStart: () => void;
  /** Get elapsed time since markStart (ms). */
  getElapsed: () => number;
}

export function useModuleTelemetry(
  moduleId: string,
  allowedEvents: readonly string[] = [],
): UseModuleTelemetryReturn {
  const eventBus = useService<IEventBusPort>(TOKENS.EventBus);
  const startTimeRef = useRef<number>(0);

  const track = useCallback((eventName: string, payload: Record<string, unknown> = {}) => {
    if (!isEventAllowed(eventName, allowedEvents)) {
      console.warn(`[Telemetry:${moduleId}] Event "${eventName}" not in allowlist`);
      return;
    }

    eventBus.publish(eventName, {
      ...stripPII(payload),
      moduleId,
      timestamp: Date.now(),
    });
  }, [eventBus, moduleId, allowedEvents]);

  const trackPlatform = useCallback((eventName: string, payload: Record<string, unknown> = {}) => {
    eventBus.publish(eventName, {
      ...stripPII(payload),
      moduleId,
      timestamp: Date.now(),
    });
  }, [eventBus, moduleId]);

  const markStart = useCallback(() => {
    startTimeRef.current = Date.now();
  }, []);

  const getElapsed = useCallback((): number => {
    if (startTimeRef.current === 0) return 0;
    return Date.now() - startTimeRef.current;
  }, []);

  return { track, trackPlatform, markStart, getElapsed };
}
