/**
 * VideoRecorder - Record video responses using MediaRecorder API
 *
 * Features:
 * - Webcam preview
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
  Video, VideoOff, Mic, MicOff, Play, Pause, Square,
  RotateCcw, Check, X, Clock, AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface VideoRecorderProps {
  taskTitle: string;
  taskContent: string;
  maxDuration?: number; // seconds
  onRecordingComplete: (blob: Blob) => void;
  onCancel: () => void;
}

type RecordingState = 'preview' | 'countdown' | 'recording' | 'review';

export function VideoRecorder({
  taskTitle,
  taskContent,
  maxDuration = 120,
  onRecordingComplete,
  onCancel,
}: VideoRecorderProps) {
  const [state, setState] = useState<RecordingState>('preview');
  const [countdown, setCountdown] = useState(3);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize camera
  useEffect(() => {
    async function initCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 1280, height: 720 },
          audio: true,
        });

        streamRef.current = stream;
        setHasPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error('Camera access error:', err);
        setHasPermission(false);
        setError('Could not access camera. Please allow camera permissions.');
      }
    }

    initCamera();

    return () => {
      // Cleanup
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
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
      mimeType: 'video/webm;codecs=vp9,opus',
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setRecordedBlob(blob);
      setState('review');
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start(1000); // Collect data every second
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

    // Re-attach stream to video element
    if (videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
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
      <div className="h-full flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">Camera Access Needed</h2>
        <p className="text-muted-foreground mb-6 max-w-md">
          {error || 'Please allow camera and microphone access to record your video.'}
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
      <div className="h-full flex flex-col items-center justify-center p-6">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mb-4" />
        <p className="text-muted-foreground">Starting camera...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-black">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/70 to-transparent p-4">
        <div className="flex items-center justify-between">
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
      </div>

      {/* Video Preview / Recording */}
      <div className="flex-1 relative">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className={`w-full h-full object-cover ${state === 'review' ? 'hidden' : ''}`}
        />

        {/* Recorded Video Playback */}
        {state === 'review' && recordedBlob && (
          <video
            src={URL.createObjectURL(recordedBlob)}
            controls
            autoPlay
            className="w-full h-full object-contain bg-black"
          />
        )}

        {/* Countdown Overlay */}
        <AnimatePresence>
          {state === 'countdown' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="absolute inset-0 flex items-center justify-center bg-black/50"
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

        {/* Recording Indicator */}
        {state === 'recording' && (
          <div className="absolute top-20 left-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1.5 rounded-full">
            <span className="w-3 h-3 bg-white rounded-full animate-pulse" />
            <span className="font-bold">{formatTime(recordingTime)}</span>
          </div>
        )}

        {/* Task Content Teleprompter */}
        {(state === 'preview' || state === 'recording') && (
          <div className="absolute bottom-32 left-4 right-4 bg-black/60 backdrop-blur-sm rounded-xl p-4 max-h-40 overflow-y-auto">
            <pre className="text-white text-lg whitespace-pre-wrap font-sans leading-relaxed">
              {taskContent}
            </pre>
          </div>
        )}
      </div>

      {/* Recording Progress Bar */}
      {state === 'recording' && (
        <div className="absolute bottom-28 left-4 right-4">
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
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
        <div className="flex items-center justify-center gap-4">
          {state === 'preview' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={startCountdown}
              className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center shadow-lg hover:bg-red-700 transition-colors"
            >
              <Video className="w-8 h-8 text-white" />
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

export default VideoRecorder;
