'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Send, Paperclip, Mic, MicOff, Sticker, XCircle } from 'lucide-react';
import {
  sendClassMessage,
  markClassMessagesRead,
} from '@/lib/messaging';
import { uiErrorMessage } from '@/lib/errors';

const MAX_LENGTH = 1000;

interface ClassComposerProps {
  groupId: string;
  isBanned: boolean;
  onAttachmentReady?: (file: File) => void;
  onVoiceReady?: (blob: Blob, fileName: string) => void;
  onSticker?: (emoji: string) => void;
}

export function ClassComposer({
  groupId,
  isBanned,
  onAttachmentReady,
  onVoiceReady,
  onSticker,
}: ClassComposerProps) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [replyTarget, setReplyTarget] = useState<{ id: string; body: string; authorName: string } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBanned) {
      setError('Your account is banned. You cannot post messages.');
      return;
    }
    const body = draft.trim();
    if (!body) {
      setError('Type a message before you send it.');
      return;
    }
    if (body.length > MAX_LENGTH) {
      setError(`Keep messages under ${MAX_LENGTH} characters.`);
      return;
    }
    setSending(true);
    setError(null);
    try {
      const messageId = await sendClassMessage(groupId, body, replyTarget?.id ?? null);
      setDraft('');
      setReplyTarget(null);
      void markClassMessagesRead([messageId]);
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setSending(false);
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      setError('File too large. Max 50 MB.');
      return;
    }
    onAttachmentReady?.(file);
    event.target.value = '';
  };

  const handleVoiceRecord = async () => {
    if (recording) {
      const recorder = mediaRecorderRef.current;
      if (recorder) {
        recorder.stop();
      }
      setRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/ogg' });
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/ogg' });
        const fileName = `voice-${Date.now()}.ogg`;
        onVoiceReady?.(blob, fileName);
        setRecording(false);
      };

      recorder.onerror = () => {
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        setError('Failed to record voice message.');
      };

      recorder.start();
      setRecording(true);
    } catch {
      setError('Microphone access is required for voice messages.');
    }
  };

  const handleCancelReply = () => {
    setReplyTarget(null);
  };

  return (
    <form className="class-composer" onSubmit={handleSend}>
      {replyTarget && (
        <div className="class-composer-reply-bar">
          <span className="class-composer-reply-label">Replying to</span>
          <span className="class-composer-reply-author">{replyTarget.authorName}</span>
          <span className="class-composer-reply-body">{replyTarget.body}</span>
          <button
            type="button"
            className="class-composer-reply-cancel"
            onClick={handleCancelReply}
            aria-label="Cancel reply"
          >
            <XCircle size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="class-composer-input-row">
        <input
          className="class-composer-input"
          type="text"
          maxLength={MAX_LENGTH}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={isBanned ? 'Banned accounts cannot send messages' : 'Write a message…'}
          disabled={isBanned || sending}
          autoComplete="off"
        />
        <button
          type="button"
          className="class-composer-btn class-composer-btn-attach"
          onClick={() => document.getElementById('class-composer-file-input')?.click()}
          title="Attach file"
          disabled={isBanned || sending}
        >
          <Paperclip size={16} aria-hidden="true" />
        </button>
        <input
          id="class-composer-file-input"
          type="file"
          className="hidden"
          onChange={handleFileSelect}
          accept="image/*,application/pdf,audio/*,video/*"
        />
        <button
          type="button"
          className={`class-composer-btn class-composer-btn-voice ${recording ? 'recording' : ''}`}
          onClick={handleVoiceRecord}
          title={recording ? 'Stop recording' : 'Record voice message'}
          disabled={isBanned || sending}
        >
          {recording ? (
            <>
              <MicOff size={16} aria-hidden="true" />
              <span className="class-composer-voice-status">Recording…</span>
            </>
          ) : (
            <>
              <Mic size={16} aria-hidden="true" />
              <span className="class-composer-voice-label">Voice</span>
            </>
          )}
        </button>
        <button
          type="button"
          className="class-composer-btn class-composer-btn-sticker"
          onClick={() => onSticker?.('👍')}
          title="Send sticker"
          disabled={isBanned || sending}
        >
          <Sticker size={16} aria-hidden="true" />
        </button>
        <button
          type="submit"
          className="class-composer-btn class-composer-btn-send"
          disabled={sending || isBanned || !draft.trim()}
        >
          <Send size={16} aria-hidden="true" />
          {sending ? 'Sending…' : 'Send'}
        </button>
      </div>

      {error && (
        <div className="class-composer-error">{error}</div>
      )}
    </form>
  );
}
