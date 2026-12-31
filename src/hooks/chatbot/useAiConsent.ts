// src/hooks/chatbot/useAiConsent.ts
import { useCallback, useRef, useState } from 'react';
import { chatbotService } from '@/services/chatbot/chatbot.service';
import { AI_CONSENT_TEXT, AI_CONSENT_VERSION } from '@/constants/legal';

export type AiConsentState = 'idle' | 'loading' | 'needed' | 'accepted';

/**
 * Permiso para usar el asistente con IA.
 * Se consulta al abrir el chat; si ya aceptó, no se vuelve a mostrar.
 * "Ahora no" no se guarda: el aviso sale otra vez la próxima vez que abra el chat.
 */
export const useAiConsent = (companyUid: string) => {
  const [state, setState] = useState<AiConsentState>('idle');
  const [text, setText] = useState(AI_CONSENT_TEXT);
  const [version, setVersion] = useState(AI_CONSENT_VERSION);
  const [isAccepting, setIsAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const checkingRef = useRef(false);
  // El estado en ref para que `check` no cambie en cada render: si dependiera
  // de `state`, el useEffect que lo llama al abrir el chat entraría en bucle.
  const stateRef = useRef<AiConsentState>('idle');
  const updateState = useCallback((next: AiConsentState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  /** Revisa el permiso (una vez aceptado ya no vuelve a preguntar al backend) */
  const check = useCallback(async () => {
    if (!companyUid || stateRef.current === 'accepted' || checkingRef.current) return;
    checkingRef.current = true;
    updateState('loading');
    setError(null);
    try {
      const status = await chatbotService.getConsent(companyUid);
      setText(status.text || AI_CONSENT_TEXT);
      setVersion(status.version || AI_CONSENT_VERSION);
      updateState(status.accepted ? 'accepted' : 'needed');
    } catch {
      // Sin conexión: mostramos el aviso con el texto local
      updateState('needed');
    } finally {
      checkingRef.current = false;
    }
  }, [companyUid, updateState]);

  const accept = useCallback(async () => {
    if (isAccepting) return;
    setIsAccepting(true);
    setError(null);
    try {
      await chatbotService.acceptConsent(companyUid, version);
      updateState('accepted');
    } catch {
      setError('No pudimos guardar tu respuesta. Revisa tu conexión e intenta de nuevo.');
    } finally {
      setIsAccepting(false);
    }
  }, [companyUid, version, isAccepting, updateState]);

  /** Si el backend dice que falta el permiso (ej. cambió el texto), lo volvemos a pedir */
  const require = useCallback(() => updateState('needed'), [updateState]);

  return { state, text, isAccepting, error, check, accept, require };
};
