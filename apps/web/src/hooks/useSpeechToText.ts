/**
 * Hook: useSpeechToText
 *
 * Resolves the on-device speech-to-text port from DI. When no adapter is
 * registered (tests, SSR), returns an always-unavailable port so voice skills
 * degrade to "not yet assessed" instead of falling back to cloud recognition.
 */
import { useContext, useMemo } from 'react';
import { ServiceContext } from '@/hooks/useService';
import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';
import { TOKENS } from '@/tokens';
import type { ISpeechToTextPort } from '@pequemente/shared/ports/ISpeechToTextPort';

export const UNAVAILABLE_SPEECH_TO_TEXT: ISpeechToTextPort = {
  checkAvailability: async () => 'unavailable',
  prepare: async () => false,
  recognizeOnce: async () => ({ ok: false, code: 'unavailable' }),
  stop: () => {},
};

export function useSpeechToText(): ISpeechToTextPort {
  const container = useContext(ServiceContext) ?? ServiceContainer;
  return useMemo(() => {
    try {
      return container.resolve<ISpeechToTextPort>(TOKENS.SpeechToText);
    } catch {
      return UNAVAILABLE_SPEECH_TO_TEXT;
    }
  }, [container]);
}
