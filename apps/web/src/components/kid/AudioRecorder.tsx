/**
 * AudioRecorder - Record audio responses using MediaRecorder API
 *
 * Features:
 * - Audio visualization
 * - Recording with countdown
 * - Playback before submission
 * - Age-appropriate UI
 *
 * Part of Phase 4: Content Presenter (Kid Side)
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic, MicOff, Play, Pause, Square,
  RotateCcw, Check, X, AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface AudioRecorderProps {
  taskTitle: string;
  taskContent: string;
  maxDuration?: number; // seconds
  onRecordingComplete: (blob: Blob) => void;
  onCancel: () => void;
}

type RecordingState = 'preview' | 'countdown' | 'recording' | 'review';

export function AudioRecorder({
  taskTitle,
  taskContent,
  maxDuration = 180,
  onRecordingComplete,
  onCancel,
}: AudioRecorderProps) {
  const [state, setState] = useState<RecordingState>('preview');
  const [countdown, setCountdown] = useState(3);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Initialize microphone
  useEffect(() => {
    async function initMicrophone() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });

        streamRef.current = stream;
        setHasPermission(true);

        // Set up audio analyser for visualization
        const audioContext = new AudioContext();
        const analyser = audioContext.createAnalyser();
        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);
        analyser.fftSize = 256;

        audioContextRef.current = audioContext;
        analyserRef.current = analyser;

        // Start audio level monitoring
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateLevel = () => {
          if (analyserRef.current) {
            analyserRef.current.getByteFrequencyData(dataArray);
            const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
            setAudioLevel(average / 255);
          }
          animationFrameRef.current = requestAnimationFrame(updateLevel);
        };
        updateLevel();

      } catch (err) {
        console.error('Microphone access error:', err);
        setHasPermission(false);
        setError('Could not access microphone. Please allow microphone permissions.');
      }
    }

    initMicrophone();

    return () => {
      // Cleanup
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const startCountdown = useCallback(() => {
    setState('countdown');
    setCountdown(3);

    const countdownTimer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownTimer);
          startRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const startRecording = useCallback(() => {
    if (!streamRef.current) return;

    chunksRef.current = [];

    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: 'audio/webm;codecs=opus',
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
      setRecordedBlob(blob);
      setState('review');
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start(1000);
    setState('recording');
    setRecordingTime(0);

    // Recording timer
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => {
        if (prev >= maxDuration - 1) {
          stopRecording();
          return maxDuration;
        }
        return prev + 1;
      });
    }, 1000);
  }, [maxDuration]);

  const stopRecording = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const handleRetry = useCallback(() => {
    setRecordedBlob(null);
    setRecordingTime(0);
    setState('preview');
  }, []);

  const handleConfirm = useCallback(() => {
    if (recordedBlob) {
      onRecordingComplete(recordedBlob);
    }
  }, [recordedBlob, onRecordingComplete]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Permission denied view
  if (hasPermission === false) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center bg-background">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">Microphone Access Needed</h2>
        <p className="text-muted-foreground mb-6 max-w-md">
          {error || 'Please allow microphone access to record your audio.'}
        </p>
        <Button variant="outline" onClick={onCancel}>
          Go Back
        </Button>
      </div>
    );
  }

  // Loading view
  if (hasPermission === null) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 bg-background">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mb-4" />
        <p className="text-muted-foreground">Starting microphone...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-purple-900 to-purple-950">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div>
          <h2 className="text-white font-bold text-lg">{taskTitle}</h2>
          <p className="text-white/70 text-sm">
            {state === 'preview' && 'Get ready to record!'}
            {state === 'countdown' && 'Starting soon...'}
            {state === 'recording' && 'Recording...'}
            {state === 'review' && 'Review your recording'}
          </p>
        </div>
        <button
          onClick={onCancel}
          className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
        >
          <X className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* Task Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 max-h-[40vh] overflow-y-auto">
          <pre className="text-white text-lg whitespace-pre-wrap font-sans leading-relaxed">
            {taskContent}
          </pre>
        </div>

        {/* Audio Visualization */}
        <div className="mt-8 flex flex-col items-center justify-center">
          {/* Countdown */}
          <AnimatePresence>
            {state === 'countdown' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="absolute"
              >
                <motion.div
                  key={countdown}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.5, opacity: 0 }}
                  className="text-9xl font-black text-white drop-shadow-lg"
                >
                  {countdown}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Microphone Visualization */}
          {(state === 'preview' || state === 'recording') && (
            <div className="relative">
              {/* Audio Level Rings */}
              <motion.div
                animate={{
                  scale: 1 + audioLevel * 0.5,
                  opacity: 0.3 + audioLevel * 0.3,
                }}
                className="absolute inset-0 w-40 h-40 rounded-full bg-purple-500/30"
                style={{ margin: '-20px' }}
              />
              <motion.div
                animate={{
                  scale: 1 + audioLevel * 0.3,
                  opacity: 0.4 + audioLevel * 0.3,
                }}
                className="absolute inset-0 w-32 h-32 rounded-full bg-purple-400/40"
                style={{ margin: '-4px' }}
              />

              <div className={`w-24 h-24 rounded-full flex items-center justify-center ${
                state === 'recording' ? 'bg-red-500' : 'bg-purple-500'
              }`}>
                <Mic className="w-10 h-10 text-white" />
              </div>
            </div>
          )}

          {/* Recording Timer */}
          {state === 'recording' && (
            <div className="mt-6 flex items-center gap-2">
              <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              <span className="text-2xl font-bold text-white">{formatTime(recordingTime)}</span>
            </div>
          )}

          {/* Audio Playback */}
          {state === 'review' && recordedBlob && (
            <div className="mt-4 w-full max-w-md">
              <div className="bg-white/10 rounded-xl p-4">
                <audio
                  src={URL.createObjectURL(recordedBlob)}
                  controls
                  className="w-full"
                />
                <p className="text-center text-white/70 text-sm mt-2">
                  Duration: {formatTime(recordingTime)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recording Progress Bar */}
      {state === 'recording' && (
        <div className="px-6 mb-4">
          <Progress
            value={(recordingTime / maxDuration) * 100}
            className="h-2 bg-white/30"
          />
          <div className="flex justify-between text-xs text-white/70 mt-1">
            <span>{formatTime(recordingTime)}</span>
            <span>{formatTime(maxDuration)}</span>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="p-6 bg-black/20">
        <div className="flex items-center justify-center gap-4">
          {state === 'preview' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={startCountdown}
              className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center shadow-lg hover:bg-red-700 transition-colors"
            >
              <Mic className="w-8 h-8 text-white" />
            </motion.button>
          )}

          {state === 'recording' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={stopRecording}
              className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center shadow-lg hover:bg-red-700 transition-colors"
            >
              <Square className="w-8 h-8 text-white fill-white" />
            </motion.button>
          )}

          {state === 'review' && (
            <>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleRetry}
                className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center shadow-lg hover:bg-white/30 transition-colors"
              >
                <RotateCcw className="w-6 h-6 text-white" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleConfirm}
                className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center shadow-lg hover:bg-green-700 transition-colors"
              >
                <Check className="w-8 h-8 text-white" />
              </motion.button>
            </>
          )}
        </div>

        {/* Hint Text */}
        <p className="text-center text-white/70 text-sm mt-4">
          {state === 'preview' && 'Tap the button to start recording'}
          {state === 'recording' && 'Tap to stop recording'}
          {state === 'review' && 'Retry or confirm your recording'}
        </p>
      </div>
    </div>
  );
}

export default AudioRecorder;
