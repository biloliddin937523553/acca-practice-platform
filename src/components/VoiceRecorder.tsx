'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Square, X, Play, Send } from 'lucide-react';

interface VoiceRecorderProps {
  conversationId: string;
  onAudioRecorded: (blob: Blob, fileName: string) => void;
  open: boolean;
  onClose: () => void;
}

const MAX_RECORD_SECONDS = 60;

export function VoiceRecorder({
  conversationId,
  onAudioRecorded,
  open,
  onClose,
}: VoiceRecorderProps) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
const [isRecording, setIsRecording] = useState(false);
const [isPaused, setIsPaused] = useState(false);
const [audioUrl, setAudioUrl] = useState<string | null>(null);
const [duration, setDuration] = useState(0);
const [error, setError] = useState<string | null>(null);
const [permissionRequested, setPermissionRequested] = useState(false);
const [, setChunksState] = useState<Blob[]>([]);
const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);
  const renderCountRef = useRef(0);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!open) {
      stopTimer();
      if (mediaRecorderRef.current) {
        if (mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, [open, stopTimer]);

  const requestPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/ogg;codecs=opus' });
      mediaRecorderRef.current = recorder;
      setPermissionRequested(true);
    } catch {
      setError('Microphone access is required to record voice messages.');
    }
  }, []);

  const startRecording = useCallback(() => {
    if (!mediaRecorderRef.current || streamRef.current === null) return;
    chunksRef.current = [];
    setChunksState([]);
    setError(null);
    const recorder = mediaRecorderRef.current;
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
        setChunksState((prev) => [...prev, event.data]);
      }
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/ogg' });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      setIsRecording(false);
      setIsPaused(false);
      stopTimer();
    };
    recorder.start(200);
    setIsRecording(true);
    setIsPaused(false);
    startTimeRef.current = Date.now() - pausedTimeRef.current;
    timerRef.current = setInterval(() => {
      setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
  }, [stopTimer]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current) {
      if (mediaRecorderRef.current.state === 'recording' || mediaRecorderRef.current.state === 'paused') {
        mediaRecorderRef.current.stop();
      }
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    stopTimer();
  }, [stopTimer]);

  const togglePause = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;
    if (isPaused) {
      recorder.resume();
      setIsPaused(false);
      startTimeRef.current = Date.now() - pausedTimeRef.current;
      timerRef.current = setInterval(() => {
        setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 1000);
    } else {
      recorder.pause();
      setIsPaused(true);
      pausedTimeRef.current = Date.now() - startTimeRef.current;
      stopTimer();
    }
  }, [isPaused, stopTimer]);

  const cancelRecording = useCallback(() => {
    stopRecording();
    setAudioUrl(null);
    setDuration(0);
    chunksRef.current = [];
    setChunksState([]);
  }, [stopRecording]);

  const sendRecording = useCallback(() => {
    if (!audioUrl) return;
    const blob = new Blob(chunksRef.current, { type: 'audio/ogg' });
    renderCountRef.current += 1;
    const fileName = `voice-${renderCountRef.current}.ogg`;
    onAudioRecorded(blob, fileName);
    stopRecording();
    setAudioUrl(null);
    setDuration(0);
    chunksRef.current = [];
    setChunksState([]);
    onClose();
  }, [audioUrl, onAudioRecorded, onClose]);

  const playPreview = useCallback(() => {
    if (!audioUrl) return;
    const audio = new Audio(audioUrl);
    audio.play().catch(() => {});
  }, [audioUrl]);

  if (!open) return null;

  const canRecord = !permissionRequested && !isRecording && !audioUrl;
  const canSend = !!audioUrl && duration > 0;

  return (
    <div className="voice-recorder" role="dialog" aria-modal="true" aria-label="Voice message">
      <div className="voice-recorder-header">
        <span className="voice-recorder-title">Voice message</span>
        <button type="button" className="voice-recorder-close" onClick={onClose}>
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      {error ? (
        <div className="voice-error" role="alert">
          <span>{error}</span>
          <button type="button" className="voice-error-dismiss" onClick={() => setError(null)}>
            Dismiss
          </button>
        </div>
      ) : null}

      {!permissionRequested && !isRecording && !audioUrl ? (
        <div className="voice-permission">
          <MicOff size={32} aria-hidden="true" />
          <p>Microphone access is needed to record voice messages.</p>
          <button type="button" className="voice-permission-btn" onClick={requestPermission}>
            Allow microphone
          </button>
        </div>
      ) : null}

      {isRecording && !audioUrl ? (
        <div className="voice-recording">
          <div className="voice-waveform">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className={`voice-bar voice-bar-${i + 1}${i % 3 === 0 ? ' voice-bar-active' : ''}`}
                style={{ height: `${20 + (i * 5)}%` }}
              />
            ))}
          </div>
          <div className="voice-duration">
            {Math.floor(duration / 60).toString().padStart(2, '0')}:{(
              duration % 60
            )
              .toString()
              .padStart(2, '0')}
            {duration >= MAX_RECORD_SECONDS ? ' (max)' : ''}
          </div>
          <div className="voice-recording-actions">
            <button type="button" className="voice-btn voice-btn-pause" onClick={togglePause}>
              {isPaused ? (
                <Play size={20} aria-hidden="true" />
              ) : (
                <MicOff size={20} aria-hidden="true" />
              )}
              <span>{isPaused ? 'Resume' : 'Pause'}</span>
            </button>
            <button type="button" className="voice-btn voice-btn-stop" onClick={stopRecording}>
              <Square size={20} aria-hidden="true" />
              <span>Stop</span>
            </button>
          </div>
          {duration >= MAX_RECORD_SECONDS && (
            <p className="voice-max">Maximum recording length reached.</p>
          )}
        </div>
      ) : null}

      {audioUrl && !isRecording ? (
        <div className="voice-preview">
          <div className="voice-preview-info">
            <Mic size={24} aria-hidden="true" />
            <div>
              <span className="voice-preview-name">Voice message</span>
              <span className="voice-preview-duration">
                {Math.floor(duration / 60).toString().padStart(2, '0')}:{(
                  duration % 60
                )
                  .toString()
                  .padStart(2, '0')}
              </span>
            </div>
          </div>
          <div className="voice-preview-actions">
            <button type="button" className="voice-btn voice-btn-play" onClick={playPreview}>
              <Play size={18} aria-hidden="true" />
            </button>
            <button type="button" className="voice-btn voice-btn-cancel" onClick={cancelRecording}>
              <X size={18} aria-hidden="true" />
            </button>
            <button type="button" className="voice-btn voice-btn-send" onClick={sendRecording} disabled={!canSend}>
              <Send size={18} aria-hidden="true" />
              <span>Send</span>
            </button>
          </div>
        </div>
      ) : null}

      {canRecord && !audioUrl ? (
        <div className="voice-record-cta">
          <button type="button" className="voice-btn voice-btn-record" onClick={startRecording}>
            <Mic size={24} aria-hidden="true" />
            <span>Record voice message</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
