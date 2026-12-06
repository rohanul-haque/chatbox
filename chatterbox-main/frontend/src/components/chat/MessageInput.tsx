'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AlertCircle, Loader2, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

const MAX_MESSAGE_LENGTH = 1000;
const TYPING_STOP_DELAY_MS = 1500;

interface MessageInputProps {
  disabled?: boolean;
  onSendMessage: (content: string) => Promise<{ success: boolean; message?: string }>;
  onTypingStart?: () => void;
  onTypingStop?: () => void;
}

export default function MessageInput({
  disabled = false,
  onSendMessage,
  onTypingStart,
  onTypingStop,
}: MessageInputProps) {
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const isTypingRef = useRef(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const trimmedLength = content.trim().length;
  const isTooLong = content.length > MAX_MESSAGE_LENGTH;
  const canSend = !disabled && !isSending && trimmedLength > 0 && !isTooLong;

  const stopTyping = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (isTypingRef.current) {
      isTypingRef.current = false;
      onTypingStop?.();
    }
  }, [onTypingStop]);

  useEffect(() => {
    return () => {
      stopTyping();
    };
  }, [stopTyping]);

  const handleContentChange = (nextValue: string) => {
    setContent(nextValue);
    if (error) setError(null);

    if (nextValue.trim().length === 0) {
      stopTyping();
      return;
    }

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      onTypingStart?.();
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      typingTimeoutRef.current = null;
      if (isTypingRef.current) {
        isTypingRef.current = false;
        onTypingStop?.();
      }
    }, TYPING_STOP_DELAY_MS);
  };

  const submitMessage = async () => {
    if (!canSend) return;

    const payload = content.trim();
    stopTyping();
    setError(null);
    setIsSending(true);

    try {
      const ack = await onSendMessage(payload);
      if (ack.success) {
        setContent('');
      } else {
        setError(ack.message ?? 'Failed to send message.');
      }
    } catch {
      setError('Failed to send message. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitMessage();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitMessage();
    }
  };

  return (
    <div className="border-t border-slate-200 bg-white px-4 py-3.5 sm:px-6">
      {error && (
        <div
          role="alert"
          className="mb-2.5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-end gap-2.5">
        <div className="relative flex-1">
          <textarea
            rows={1}
            value={content}
            maxLength={MAX_MESSAGE_LENGTH}
            disabled={disabled || isSending}
            onChange={(e) => handleContentChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a message... (Enter to send, Shift+Enter for new line)"
            className="max-h-36 min-h-[44px] w-full resize-y rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-4 pr-16 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 disabled:opacity-60"
          />
          <span
            className={cn(
              'pointer-events-none absolute bottom-2.5 right-3 text-[11px]',
              content.length >= MAX_MESSAGE_LENGTH - 50 ? 'text-amber-600' : 'text-slate-400',
            )}
          >
            {content.length}/{MAX_MESSAGE_LENGTH}
          </span>
        </div>

        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </button>
      </form>
    </div>
  );
}
