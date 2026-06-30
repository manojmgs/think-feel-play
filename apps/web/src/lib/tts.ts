// Utilities for robust Text-to-Speech across devices (iOS/Android/Windows)

// iOS/macOS expose many decorative "novelty" voices (and a few legacy low-quality
// ones) that sound robotic or comical. They must never be used for narration —
// picking the first available voice on iPhone frequently landed on one of these,
// which is why iPhone narration sounded broken.
const NOVELTY_VOICE_NAMES = [
  'albert', 'bad news', 'bahh', 'bells', 'boing', 'bubbles', 'cellos',
  'good news', 'jester', 'organ', 'superstar', 'trinoids', 'whisper',
  'wobble', 'zarvox', 'junior', 'ralph', 'fred', 'kathy', 'grandma',
  'grandpa', 'rocko', 'shelley', 'sandy', 'flo', 'eddy', 'deranged',
  'hysterical',
];

// Known high-quality, natural-sounding native voices per base language, in
// rough preference order. Used to deliberately pick a good voice instead of
// whatever the platform lists first.
const PREFERRED_VOICE_NAMES: Record<string, string[]> = {
  en: ['samantha', 'karen', 'aaron', 'siri', 'evan', 'allison', 'ava', 'susan', 'nicky', 'google us', 'google uk'],
  es: ['mónica', 'monica', 'paulina', 'juan', 'diego', 'marisol', 'google espa'],
  hi: ['lekha', 'rishi', 'kiran', 'google hindi'],
  fr: ['thomas', 'amélie', 'amelie', 'audrey', 'aurelie', 'google fran'],
  de: ['anna', 'petra', 'markus', 'google deutsch'],
  ar: ['maged', 'tarik', 'laila'],
};

const isNoveltyVoice = (v: SpeechSynthesisVoice): boolean => {
  const name = (v.name || '').toLowerCase();
  return NOVELTY_VOICE_NAMES.some(n => name.includes(n));
};

export const speakText = (
  text: string,
  languageCode: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void,
  rateOverride?: number
): void => {
  if (!('speechSynthesis' in window)) {
    console.warn('TTS not supported');
    return;
  }

  const synth = window.speechSynthesis;
  // Cancel any ongoing speech
  synth.cancel();

  // --- HELPERS ---
  // Normalize incoming language codes to a preferred locale and base language
  const normalizeLocale = (code: string) => {
    const mapping: Record<string, string> = {
      en: 'en-US',
      es: 'es-ES',
      hi: 'hi-IN',
      ar: 'ar-SA',
    };

    // If already a full locale like 'en-US' or 'es-ES', return as-is
    if (/^[a-z]{2}-[A-Z]{2}$/.test(code)) {
      const base = code.split('-')[0];
      return { locale: code, baseLang: base };
    }

    const lower = code.toLowerCase().slice(0, 2);
    const locale = mapping[lower] || `${lower}-${lower.toUpperCase()}`;
    return { locale, baseLang: lower };
  };

  // Remove emoji characters to avoid TTS reading emoji descriptions
  const removeEmojis = (input: string) => {
    try {
      // Broad unicode ranges commonly used by emoji
      return input.replace(/[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{1F1E6}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '').replace(/\s{2,}/g, ' ').trim();
    } catch (e) {
      // Fallback if the environment doesn't support unicode property escapes
      return input.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '').replace(/\s{2,}/g, ' ').trim();
    }
  };

  // Helper to detect iOS/iPhone
  const isIOS = () => {
    return /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
           (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  };

  // Helper to actually speak
  const doSpeak = (voices: SpeechSynthesisVoice[]) => {
    // Sanitize text
    const cleaned = removeEmojis(text || '');
    const utterance = new SpeechSynthesisUtterance(cleaned);

    // Optimize rate/pitch for mobile devices (especially iOS)
    const isiOS = isIOS();
    utterance.rate = rateOverride ?? (isiOS ? 0.85 : 0.9); // Slightly slower on iOS for clarity
    utterance.pitch = isiOS ? 1.0 : 1.1; // Natural pitch on iOS
    utterance.volume = 1.0;

    // Normalize requested locale
        // Read optional env override for English voice selection.
        // VITE_TTS_OVERRIDE_EN can be set to:
        // - a locale like 'es-ES' or 'es'  => treat as Spanish locale for English requests
        // - a voice-name substring (e.g. 'Monica' or 'Juan') => prefer voices whose name includes it
        let EN_OVERRIDE = '';
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const meta: any = import.meta;
          EN_OVERRIDE = (meta?.env?.VITE_TTS_OVERRIDE_EN || '').trim();
        } catch (e) {
          EN_OVERRIDE = '';
        }

        // Default normalized locale derived from requested language
        let { locale: normalizedLocale, baseLang } = normalizeLocale(languageCode || 'en');

        // If English requested and an override is present, adapt target locale/voice
        let voiceNamePreference: string | undefined;
        let usedOverride: string | undefined;
        if ((languageCode || '').toLowerCase().startsWith('en') && EN_OVERRIDE) {
          usedOverride = EN_OVERRIDE;
          // If override looks like a locale code (en-US, es-ES or 'es') use as locale
          if (/^[a-z]{2}-[A-Z]{2}$/.test(EN_OVERRIDE) || /^[a-z]{2}$/.test(EN_OVERRIDE)) {
            const ov = normalizeLocale(EN_OVERRIDE);
            normalizedLocale = ov.locale;
            baseLang = ov.baseLang;
          } else {
            // Not a locale: treat as voice name substring or simple language hint
            const lower = EN_OVERRIDE.toLowerCase();
            if (lower === 'spanish' || lower.startsWith('es')) {
              const ov = normalizeLocale('es');
              normalizedLocale = ov.locale;
              baseLang = ov.baseLang;
            } else {
              // Use as voice name substring preference
              voiceNamePreference = EN_OVERRIDE;
            }
          }
        }

    // --- ENHANCED VOICE SELECTION LOGIC ---
    let selectedVoice: SpeechSynthesisVoice | undefined;
    const prefersEnglish = (languageCode || '').toLowerCase().startsWith('en');

    // English requests should prefer a Hindi-accent voice when available,
    // but keep the utterance locale English so pronunciation stays in English.
    if (prefersEnglish) {
      const hindiAccentVoice = voices.find(v =>
        v.name && (
          v.name.includes('Lekha') ||
          v.name.includes('Rishi') ||
          v.name.includes('Hemant') ||
          v.name.includes('Kavya') ||
          v.name.includes('Ananya') ||
          v.name.toLowerCase().includes('hindi')
        )
      ) || voices.find(v => v.lang && v.lang.startsWith('hi') && v.localService)
        || voices.find(v => v.lang && v.lang.startsWith('hi'));

      if (hindiAccentVoice) {
        selectedVoice = hindiAccentVoice;
      }
    }


    // iOS-specific high-quality voice selection.
    // iOS lists novelty voices (Albert, Zarvox, Bubbles, ...) and several compact
    // robotic voices; picking the first match made narration sound horrible.
    // Rank deliberately: known-good named voice > enhanced/Siri/neural > exact
    // locale > any usable local voice. Novelty voices are always excluded.
    if (isiOS) {
      const localeVoices = voices.filter(v =>
        v.localService &&
        !isNoveltyVoice(v) &&
        (v.lang === normalizedLocale || v.lang.startsWith(baseLang))
      );

      if (localeVoices.length > 0) {
        const preferredNames = PREFERRED_VOICE_NAMES[baseLang] ?? [];
        const byPreferredName = localeVoices.find(v =>
          preferredNames.some(n => v.name.toLowerCase().includes(n))
        );
        const byEnhanced = localeVoices.find(v =>
          /siri|enhanced|premium|neural/i.test(v.name)
        );
        const byExactLocale = localeVoices.find(v => v.lang === normalizedLocale);
        selectedVoice = byPreferredName || byEnhanced || byExactLocale || localeVoices[0];
      }
    }

    // 1) Exact locale match
    if (!selectedVoice) {
      selectedVoice = voices.find(v => v.lang === normalizedLocale && v.localService && !isNoveltyVoice(v));
    }

    // 2) Loose match: any LOCAL voice whose lang starts with base language
    if (!selectedVoice) {
      selectedVoice = voices.find(v =>
        v.lang && v.lang.startsWith(baseLang) && v.localService && !isNoveltyVoice(v)
      );
    }

    // 3) Fallback to any voice with matching language (even remote)
    if (!selectedVoice) {
      selectedVoice = voices.find(v => v.lang && v.lang.startsWith(baseLang) && !isNoveltyVoice(v));
    }

    // 3.5) If an explicit voice-name preference was provided (env override), try to match by name
    if (!selectedVoice && voiceNamePreference) {
      const pref = voiceNamePreference.toLowerCase();
      selectedVoice = voices.find(v => v.name && v.name.toLowerCase().includes(pref));
    }

    // 4) Name-based heuristics for better quality voices (platform-specific)
    if (!selectedVoice) {
      // English - prefer Samantha (iOS) or Google UK/US
      if (baseLang === 'en') {
        selectedVoice = voices.find(v =>
          v.name && (
            v.name.includes('Samantha') || // iOS premium voice
            v.name.includes('Karen') || // iOS female voice
            v.name.includes('Daniel') || // iOS male voice
            v.name.includes('Google UK') ||
            v.name.includes('Google US')
          )
        );
      }

      // Hindi heuristics - iOS has Lekha
      if (baseLang === 'hi') {
        selectedVoice = voices.find(v =>
          v.name && (
            v.name.includes('Lekha') || // iOS Hindi voice (best)
            v.name.includes('Rishi') ||
            v.name.includes('Hemant') ||
            v.name.includes('Google Hindi')
          )
        );
      }

      // Arabic heuristics - iOS has Maged
      if (baseLang === 'ar') {
        selectedVoice = voices.find(v =>
          v.name && (
            v.name.includes('Maged') || // iOS Arabic voice (best)
            v.name.includes('Laila') ||
            v.name.includes('Tarik') ||
            /\u0627\u0644\u0639\u0631\u0628\u064a\u0629/.test(v.name) ||
            v.name.includes('Google Arabic')
          )
        );
      }

      // Spanish heuristics - iOS has Monica, Juan
      if (baseLang === 'es') {
        selectedVoice = voices.find(v =>
          v.name && (
            v.name.includes('Monica') || // iOS Spanish voice (best)
            v.name.includes('Juan') || // iOS Spanish male
            v.name.includes('Paulina') || // iOS Spanish Mexico
            v.name.toLowerCase().includes('espa') ||
            v.name.toLowerCase().includes('spanish') ||
            v.name.toLowerCase().includes('diego') ||
            v.name.toLowerCase().includes('maria') ||
            v.name.includes('Google Spanish')
          )
        );
      }

      // German heuristics - iOS has Anna
      if (baseLang === 'de') {
        selectedVoice = voices.find(v =>
          v.name && (
            v.name.includes('Anna') || // iOS German voice
            v.name.includes('Google Deutsch') ||
            v.name.toLowerCase().includes('german')
          )
        );
      }
    }

    // Attempt to read debug flag and cloud TTS config
    let CLOUD_TTS_URL = '';
    let DEBUG_TTS = false;
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const meta: any = import.meta;
      CLOUD_TTS_URL = meta?.env?.VITE_CLOUD_TTS_URL || '';
      DEBUG_TTS = !!meta?.env?.VITE_TTS_DEBUG;
    } catch (e) {
      CLOUD_TTS_URL = '';
      DEBUG_TTS = false;
    }

    if (DEBUG_TTS) {
      console.debug('TTS request:', {
        requested: languageCode,
        normalizedLocale,
        baseLang,
        voicesCount: voices.length,
        isiOS,
        voices: voices.map(v => ({
          name: v.name,
          lang: v.lang,
          localService: v.localService,
          default: v.default
        }))
      });
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = prefersEnglish ? normalizedLocale : (selectedVoice.lang || normalizedLocale);

      // Cache preferred voice for faster future lookups
      try {
        const cacheKey = `tts_voice_${baseLang}`;
        localStorage.setItem(cacheKey, JSON.stringify({
          name: selectedVoice.name,
          lang: selectedVoice.lang,
          timestamp: Date.now()
        }));
      } catch (e) {
        // Ignore storage errors
      }

      if (DEBUG_TTS) {
        console.debug('TTS selected voice:', {
          name: selectedVoice.name,
          lang: selectedVoice.lang,
          localService: selectedVoice.localService
        });
      }
    } else {
      // If no native voice found:
      // - If a cloud TTS endpoint is configured, prefer it for higher-quality language support
      // - Otherwise set utterance.lang and allow the browser to pick a default voice (may result in English)
      if (CLOUD_TTS_URL) {
        if (DEBUG_TTS) console.debug('No native voice found; using cloud TTS fallback', { CLOUD_TTS_URL });
        speakViaCloudFallback(cleaned, normalizedLocale, onStart, onEnd, onError);
        return; // Exit synthesis flow
      }

      if (DEBUG_TTS) console.warn('No native TTS voice found for', normalizedLocale, 'and no cloud fallback configured; browser may use English/default voice.');
      utterance.lang = normalizedLocale;
    }

    // Log which voice we ended up selecting (useful for verifying overrides)
    try {
      const selName = selectedVoice ? selectedVoice.name : '<<none>>';
      const selLang = selectedVoice ? (selectedVoice.lang || normalizedLocale) : normalizedLocale;
      // Use info-level so logs are discoverable without being noisy in debug
      // Include override hint when present
      // eslint-disable-next-line no-console
      console.info(`[TTS] requested='${languageCode}', using='${selName}' lang='${selLang}' override='${usedOverride ?? ''}'`);
    } catch (e) {
      // ignore logging failures
    }

    // --- EVENTS ---
    if (onStart) utterance.onstart = onStart;
    if (onEnd) utterance.onend = onEnd;

    // iOS-specific: Add retry logic for common iOS TTS failures
    let retryCount = 0;
    const maxRetries = isiOS ? 2 : 0;

    // Make sure we handle errors and cleanup state
    utterance.onerror = (e) => {
        console.error('TTS Error', e);

        // iOS sometimes fails with 'interrupted' error - retry once
        if (isiOS && retryCount < maxRetries &&
            (e as SpeechSynthesisErrorEvent).error === 'interrupted') {
          retryCount++;
          console.warn(`TTS retry attempt ${retryCount}/${maxRetries}`);
          synth.cancel();
          setTimeout(() => synth.speak(utterance), 100);
          return;
        }

        if (onError) onError();
        else if (onEnd) onEnd(); // Fallback to end state so UI doesn't get stuck
    };

    // iOS-specific: Ensure synthesis doesn't get stuck
    if (isiOS) {
      // iOS sometimes needs a tiny delay before speaking
      setTimeout(() => synth.speak(utterance), 50);
    } else {
      synth.speak(utterance);
    }
  };

  // --- ASYNC VOICE LOADING ---
  // Chrome loads voices sync, but iOS/Safari loads them async.
  // If voices are empty, we must wait for onvoiceschanged.
  let voices = synth.getVoices();

  if (voices.length > 0) {
    doSpeak(voices);
  } else {
    // Wait for voices to load
    // Some browsers have a delay before populating voices
    // We'll set a one-time listener
    const voiceHandler = () => {
        voices = synth.getVoices();
        if (voices.length > 0) {
            synth.removeEventListener('voiceschanged', voiceHandler);
            doSpeak(voices);
        }
    };

    synth.addEventListener('voiceschanged', voiceHandler);

    // Fallback if event never fires (some Android webviews)
    setTimeout(() => {
        voices = synth.getVoices();
        if (voices.length === 0) {
            // Still no voices? Just try speaking with lang code
            console.warn('TTS: No voice objects found, attempting blind speak.');
            doSpeak([]);
        } else {
             // We got them, but event might have missed?
             // voiceHandler would have handled it if event fired.
        }
    }, 1000);
  }
};

export const stopSpeaking = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};

/** One language-tagged chunk of speech (text + the voice language to use). */
export interface SpeechSegment {
  readonly text: string;
  readonly lang: string;
}

/**
 * Speak a list of language-tagged segments sequentially, each in its own voice/
 * accent (e.g. an English instruction followed by a Spanish phrase). Reuses
 * {@link speakText}'s per-language voice selection by chaining one segment's
 * completion into the next.
 *
 * Returns a cancel handle; call it (e.g. on unmount) to stop mid-sequence so no
 * further segments are spoken. `onEnd` fires once the final segment completes;
 * `onError` (falling back to `onEnd`) fires if any segment fails.
 */
export const speakSequence = (
  segments: readonly SpeechSegment[],
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void,
  rateOverride?: number,
): (() => void) => {
  const queue = segments.filter((s) => s.text && s.text.trim().length > 0);
  let cancelled = false;

  const speakAt = (index: number): void => {
    if (cancelled) return;
    if (index >= queue.length) {
      onEnd?.();
      return;
    }
    speakText(
      queue[index].text,
      queue[index].lang,
      index === 0 ? onStart : undefined,
      () => speakAt(index + 1),
      onError ?? onEnd,
      rateOverride,
    );
  };

  if (queue.length === 0) {
    onEnd?.();
  } else {
    speakAt(0);
  }

  return () => {
    cancelled = true;
    stopSpeaking();
  };
};


let ttsUnlockInstalled = false;
let ttsUnlocked = false;

/**
 * Primes the Web Speech API so the first programmatic utterance is audible.
 *
 * iOS Safari (and some mobile WebViews) refuse to play `speechSynthesis` audio
 * unless the first `speak()` happens inside a user gesture. Without this, the
 * auto-play prompts for young children (ages 3-7, instructions §18) are silent
 * on first load on iPhone. We attach a one-time gesture listener that speaks a
 * silent (volume 0) utterance to unlock the audio channel; afterwards normal
 * `speakText` calls become audible. Best-effort and a no-op on unsupported or
 * non-browser environments.
 */
export const installTtsUnlock = (): void => {
  if (ttsUnlockInstalled) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  ttsUnlockInstalled = true;

  const events: Array<keyof WindowEventMap> = ['pointerdown', 'touchend', 'keydown'];

  const removeListeners = () => {
    events.forEach((evt) => window.removeEventListener(evt, unlock, true));
  };

  const unlock = () => {
    if (ttsUnlocked) return;
    ttsUnlocked = true;
    try {
      const synth = window.speechSynthesis;
      const primer = new SpeechSynthesisUtterance('');
      primer.volume = 0;
      synth.speak(primer);
    } catch {
      // Unlocking is best-effort; ignore any failures.
    }
    removeListeners();
  };

  const options: AddEventListenerOptions = { capture: true, passive: true };
  events.forEach((evt) => window.addEventListener(evt, unlock, options));
};

const speakViaCloudFallback = (
  text: string,
  lang: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void
) => {
  // Guarded Cloud TTS implementation.
  // Use Vite env variables to configure the cloud TTS endpoint and optional API key.
  // Example (set in .env):
  // VITE_CLOUD_TTS_URL=https://your-tts-proxy.example.com/synthesize
  // VITE_CLOUD_TTS_API_KEY=abcd1234

  // Access Vite env (this file runs in the browser bundler; import.meta.env is available in Vite)
  // Use try/catch to avoid TypeScript parsing issues in non-Vite environments during static analysis
  let CLOUD_TTS_URL = '';
  let API_KEY = '';
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const meta: any = import.meta;
    CLOUD_TTS_URL = meta?.env?.VITE_CLOUD_TTS_URL || '';
    API_KEY = meta?.env?.VITE_CLOUD_TTS_API_KEY || '';
  } catch (e) {
    CLOUD_TTS_URL = '';
    API_KEY = '';
  }

  console.log(`Cloud TTS Fallback for: ${text} (${lang})`);

  if (onStart) onStart();

  // If there's no text, call onError and return
  if (!text || text.trim().length === 0) {
    if (onError) onError();
    return;
  }

  if (!CLOUD_TTS_URL) {
    // No cloud endpoint configured — keep previous simulated behavior
    console.warn('Cloud TTS not configured. Simulating speech end. Set VITE_CLOUD_TTS_URL to enable cloud TTS.');
    setTimeout(() => {
      if (onEnd) onEnd();
    }, 2000);
    return;
  }

  // Prepare request to cloud TTS. We'll POST JSON { text, lang }.
  // The cloud endpoint should return binary audio data (audio/mpeg or audio/ogg).
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000); // 15s timeout

  fetch(CLOUD_TTS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {}),
      Accept: 'audio/*',
    },
    body: JSON.stringify({ text, lang }),
    signal: controller.signal,
  })
    .then(async (res) => {
      clearTimeout(timeout);
      if (!res.ok) {
        throw new Error(`TTS request failed: ${res.status} ${res.statusText}`);
      }

      const contentType = res.headers.get('Content-Type') || '';
      const arrayBuffer = await res.arrayBuffer();
      const blob = new Blob([arrayBuffer], { type: contentType || 'audio/mpeg' });
      const url = URL.createObjectURL(blob);

      const audio = new Audio(url);
      audio.preload = 'auto';

      audio.onended = () => {
        try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
        if (onEnd) onEnd();
      };

      audio.onerror = (e) => {
        console.error('Cloud TTS playback error', e);
        try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
        if (onError) onError();
        else if (onEnd) onEnd();
      };

      // Some browsers require user gesture to play audio. We still attempt to play.
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.catch((err) => {
          console.warn('Audio play rejected (likely autoplay).', err);
          // Still call onEnd after a short delay so UI doesn't remain stuck.
          setTimeout(() => {
            if (onEnd) onEnd();
          }, 1000);
        });
      }
    })
    .catch((err) => {
      clearTimeout(timeout);
      console.error('Cloud TTS error', err);
      if (err.name === 'AbortError') {
        console.warn('Cloud TTS request timed out.');
      }
      // Fall back to simulated end so UI proceeds.
      if (onError) onError();
      else if (onEnd) onEnd();
    });
};
