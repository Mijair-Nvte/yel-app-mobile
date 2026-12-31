// src/hooks/chatbot/useChatbot.ts
import { useCallback, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import {
  chatbotService,
  ChatbotErrorResponse,
  ChatRole,
} from '@/services/chatbot/chatbot.service';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** La persona ya reportó esta respuesta */
  reported?: boolean;
}

/** Debe coincidir con el backend (AcademyChatbotService) */
export const CHAT_MAX_HISTORY = 6;
export const CHAT_MAX_LENGTH = 500;

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const useChatbot = (companyUid: string, onConsentRequired?: () => void) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [limitReached, setLimitReached] = useState(false);

  // Evita dobles envíos si el usuario toca rápido
  const sendingRef = useRef(false);

  const send = useCallback(
    async (rawText: string) => {
      const text = rawText.trim().slice(0, CHAT_MAX_LENGTH);
      if (!text || !companyUid || sendingRef.current || limitReached) return;

      const userMessage: ChatMessage = { id: createId(), role: 'user', content: text };
      const nextMessages = [...messages, userMessage];

      sendingRef.current = true;
      setMessages(nextMessages);
      setIsSending(true);
      setError(null);

      try {
        // Solo mandamos los últimos N mensajes para ahorrar tokens
        const history = nextMessages
          .slice(-CHAT_MAX_HISTORY)
          .map(({ role, content }) => ({ role, content }));

        const response = await chatbotService.ask(companyUid, history);

        setMessages((prev) => [
          ...prev,
          { id: createId(), role: 'assistant', content: response.reply },
        ]);
        setRemaining(response.remaining);
      } catch (err: unknown) {
        if (isAxiosError<ChatbotErrorResponse>(err)) {
          const data = err.response?.data;

          if (data?.code === 'AI_CONSENT_REQUIRED') {
            // El aviso cambió o no se aceptó: quitamos el mensaje y volvemos a pedirlo
            setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
            onConsentRequired?.();
          } else if (data?.code === 'DAILY_LIMIT_REACHED') {
            // Límite diario (controlador)
            setLimitReached(true);
            setRemaining(0);
            setError(data.message ?? 'Llegaste al límite de mensajes de hoy. Vuelve mañana.');
          } else if (err.response?.status === 429) {
            // Límite por minuto (throttle de Laravel, su mensaje viene en inglés)
            setError('Vas muy rápido. Espera un momento e intenta de nuevo.');
          } else {
            setError(data?.message ?? 'No pudimos conectar con el asistente. Intenta de nuevo.');
          }
        } else {
          setError('No pudimos conectar con el asistente. Intenta de nuevo.');
        }
      } finally {
        sendingRef.current = false;
        setIsSending(false);
      }
    },
    [companyUid, messages, limitReached, onConsentRequired]
  );

  const markReported = useCallback((id: string) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, reported: true } : m)));
  }, []);

  /** Borra la conversación (no reinicia el límite diario, ese vive en el backend) */
  const reset = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return { messages, isSending, error, remaining, limitReached, send, reset, markReported };
};
