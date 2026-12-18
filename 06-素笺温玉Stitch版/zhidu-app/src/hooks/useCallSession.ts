import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChatMessage, INITIAL_CHAT_MESSAGES } from '../data/mockData';

export interface CallSessionController {
  readonly formattedTime: string;
  readonly isPaused: boolean;
  readonly isTypingMode: boolean;
  readonly typingInput: string;
  readonly messages: readonly ChatMessage[];
  readonly togglePause: () => void;
  readonly toggleTypingMode: () => void;
  readonly setTypingInput: (value: string) => void;
  readonly sendTextMessage: (text?: string) => void;
  readonly handleQuickReply: (id: string) => 'navigate-guide' | 'ok';
}

function buildDuboReply(input: string): string {
  if (input.includes('挂号') || input.includes('医院')) {
    return '好，我陪您一步步挂号，打开挂号页面后由您自己核对科室并点确认。';
  }
  if (input.includes('声音') || input.includes('静音') || input.includes('听不见')) {
    return '可以点下方“帮我指路”，渡伯在系统声音页面里用绿框指给您看媒体音量。';
  }
  if (input.includes('叫车') || input.includes('打车')) {
    return '好，出门叫车我陪您一起核对上车点和目的地，叫车确认按钮由您自己点。';
  }
  return '我听清了。您可以点下方“帮我指路”或继续告诉我下一步想办的事。';
}

export function useCallSession(
  onDuboSpeak?: (text: string, id: string) => void,
): CallSessionController {
  const [seconds, setSeconds] = useState(12);
  const [isPaused, setIsPaused] = useState(false);
  const [isTypingMode, setIsTypingMode] = useState(false);
  const [typingInput, setTypingInput] = useState('');
  const [messages, setMessages] = useState<readonly ChatMessage[]>(INITIAL_CHAT_MESSAGES);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const formattedTime = useMemo(() => {
    const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }, [seconds]);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const toggleTypingMode = useCallback(() => {
    setIsTypingMode((prev) => !prev);
  }, []);

  const sendTextMessage = useCallback(
    (overrideText?: string) => {
      const content = (overrideText ?? typingInput).trim();
      if (!content) return;
      const userId = `u-${Date.now()}`;
      const replyId = `d-${Date.now() + 1}`;
      const replyText = buildDuboReply(content);
      setMessages((prev) => [
        ...prev,
        { id: userId, sender: 'user', text: content },
        { id: replyId, sender: 'dubo', text: replyText },
      ]);
      if (!overrideText) setTypingInput('');
      onDuboSpeak?.(replyText, replyId);
    },
    [onDuboSpeak, typingInput],
  );

  const handleQuickReply = useCallback(
    (id: string): 'navigate-guide' | 'ok' => {
      if (id === 'guide') return 'navigate-guide';
      if (id === 'type') {
        setIsTypingMode(true);
        return 'ok';
      }
      const lastDubo = [...messages].reverse().find((m) => m.sender === 'dubo');
      if (lastDubo) {
        onDuboSpeak?.(lastDubo.text, lastDubo.id);
      }
      return 'ok';
    },
    [messages, onDuboSpeak],
  );

  return {
    formattedTime,
    isPaused,
    isTypingMode,
    typingInput,
    messages,
    togglePause,
    toggleTypingMode,
    setTypingInput,
    sendTextMessage,
    handleQuickReply,
  };
}
