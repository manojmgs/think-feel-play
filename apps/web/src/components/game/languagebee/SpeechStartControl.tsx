// @languagebee-mode
/**
 * Start control for on-device speaking practice (D12).
 * Shows a shame-free "not on this device yet" note when on-device speech-to-text
 * is unavailable — never falls back to cloud recognition.
 */
import { Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SpeechToTextAvailability } from '@pequemente/shared/ports/ISpeechToTextPort';
import { tUI } from './i18n/i18n';

interface SpeechStartControlProps {
  readonly availability: SpeechToTextAvailability | 'checking';
  readonly preparing: boolean;
  readonly uiLang: string;
  readonly onStart: () => void;
}

export function SpeechStartControl({ availability, preparing, uiLang, onStart }: SpeechStartControlProps) {
  if (availability === 'unavailable') {
    return (
      <p className="text-center text-base md:text-lg text-gray-600 p-4 bg-yellow-50 rounded-xl border-2 border-yellow-200">
        {tUI('speechNotOnDevice', uiLang)}
      </p>
    );
  }
  if (preparing) {
    return <p className="text-center text-lg text-gray-600 py-4">{tUI('speechPreparing', uiLang)}</p>;
  }
  return (
    <Button
      size="lg"
      onClick={onStart}
      disabled={availability === 'checking'}
      className="w-full bg-green-500 hover:bg-green-600 text-white py-8 text-xl"
    >
      <Mic className="w-6 h-6 mr-2" />
      Start Recording
    </Button>
  );
}
