// Utilities for robust Text-to-Speech across devices (iOS/Android/Windows)

export const speakText = (
  text: string,
  languageCode: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void
): void => {
  if (!('speechSynthesis' in window)) {
    console.warn('TTS not supported');
    return;
  }

  const synth = window.speechSynthesis;
  // Cancel any ongoing speech
  synth.cancel();

  // Helper to actually speak
  const doSpeak = (voices: SpeechSynthesisVoice[]) => {
    const utterance = new SpeechSynthesisUtterance(text);

    // Default rate/pitch settings for kids
    utterance.rate = 0.9;
    utterance.pitch = 1.1;

    // --- VOICE SELECTION LOGIC ---
    // iOS usually uses 'hi-IN' for Hindi, but sometimes names it "Lekha" or "Rishi".
    // Windows/Chrome usually has "Google Hindi" or "Microsoft Hemant".
    let selectedVoice = voices.find(v => v.lang === languageCode);

    // Deep strategy for Hindi on mobile/iOS
    if (languageCode.startsWith('hi')) {
       // Try to find a voice that specifically supports Hindi, prioritizing quality voices
       // "Lekha" and "Rishi" are high quality iOS voices
       const hindiVoice = voices.find(v =>
          v.lang === 'hi-IN' ||
          v.lang === 'hi' ||
          v.name.includes('Lekha') ||
          v.name.includes('Rishi') ||
          v.name.includes('Google Hindi') ||
          v.name.includes('Microsoft Hemant')
       );

       if (hindiVoice) {
         selectedVoice = hindiVoice;
       } else {
         // Fallback: Check if any voice supports 'hi' lang code loosely
         const looseMatch = voices.find(v => v.lang.startsWith('hi'));
         if (looseMatch) selectedVoice = looseMatch;
       }
    }

    // ARABIC Voice Logic
    if (languageCode.startsWith('ar')) {
      const arabicVoice = voices.find(v =>
        v.lang === 'ar-SA' ||
        v.lang === 'ar' ||
        v.name.includes('Maged') || // iOS/Mac Arabic
        v.name.includes('Laila') || // iOS/Mac Arabic
        v.name.includes('Tarik') || // iOS/Mac
        v.name.includes('Google العربية')
      );

      if (arabicVoice) {
        selectedVoice = arabicVoice;
      }
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    } else {
      // Fallback: If native voice not found, attempt cloud TTS fallback
      if (languageCode.startsWith('ar')) {
        speakViaCloudFallback(text, languageCode, onStart, onEnd, onError);
        return; // Exit synthesis flow
      }
      utterance.lang = languageCode;
    }

    // --- EVENTS ---
    if (onStart) utterance.onstart = onStart;
    if (onEnd) utterance.onend = onEnd;

    // Make sure we handle errors and cleanup state
    utterance.onerror = (e) => {
        console.error('TTS Error', e);
        if (onError) onError();
        else if (onEnd) onEnd(); // Fallback to end state so UI doesn't get stuck
    };

    synth.speak(utterance);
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
            // This might fail on rigid systems but success on "Auto" systems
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

const speakViaCloudFallback = (
  text: string,
  lang: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void
) => {
  // Simple Cloud Fallback Mechanism (Mock Implementation for example)
  // In a real app, this would call an API like Google Cloud TTS or Azure Speech
  console.log(`Cloud TTS Fallback for: ${text} (${lang})`);

  if (onStart) onStart();

  // Use HTML5 Audio for playback (assuming URL from a hypothetical TTS API)
  // const audio = new Audio(`https://api.cloudd-tts.com/v1/synthesize?text=${encodeURIComponent(text)}&lang=${lang}`);
  // audio.play();
  // audio.onended = onEnd;

  // For now, simulate end of speech
  setTimeout(() => {
    if (onEnd) onEnd();
  }, 2000);
};
