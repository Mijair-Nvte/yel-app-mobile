// src/services/chatbot/chatbot.service.ts
import { api } from '@/services/api';

export type ChatRole = 'user' | 'assistant';

/** Mensaje tal como lo espera el backend */
export interface ChatbotRequestMessage {
  role: ChatRole;
  content: string;
}

export interface ChatbotResponse {
  success: boolean;
  reply: string;
  /** Mensajes que le quedan al usuario hoy */
  remaining: number;
}

/** Forma del error que devuelve el backend (429 / 503) */
export interface ChatbotErrorResponse {
  success: false;
  code?: 'DAILY_LIMIT_REACHED' | 'CHATBOT_UNAVAILABLE' | 'AI_CONSENT_REQUIRED';
  message?: string;
  remaining?: number;
}

/** Estado del permiso del aviso de IA */
export interface AiConsentStatus {
  success: boolean;
  accepted: boolean;
  version: string;
  /** Texto exacto del aviso que hay que mostrar */
  text: string;
}

/** Motivos para reportar una respuesta (deben coincidir con AiReplyReport::REASONS) */
export type AiReportReason = 'wrong' | 'offensive' | 'unsafe' | 'other';

export const chatbotService = {
  ask: async (companyUid: string, messages: ChatbotRequestMessage[]): Promise<ChatbotResponse> => {
    const response = await api.post<ChatbotResponse>(
      `/academy/companies/${companyUid}/chatbot/ask`,
      { messages }
    );
    return response.data;
  },

  getConsent: async (companyUid: string): Promise<AiConsentStatus> => {
    const response = await api.get<AiConsentStatus>(`/academy/companies/${companyUid}/chatbot/consent`);
    return response.data;
  },

  acceptConsent: async (companyUid: string, version: string): Promise<{ accepted: boolean }> => {
    const response = await api.post<{ success: boolean; accepted: boolean }>(
      `/academy/companies/${companyUid}/chatbot/consent`,
      { version, source: 'app' }
    );
    return response.data;
  },

  /** Solo se envía la respuesta reportada y el motivo, no la conversación */
  report: async (companyUid: string, reply: string, reason: AiReportReason): Promise<void> => {
    await api.post(`/academy/companies/${companyUid}/chatbot/report`, { reply, reason, source: 'app' });
  },
};
