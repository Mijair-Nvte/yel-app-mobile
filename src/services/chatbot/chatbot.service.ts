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
  code?: 'DAILY_LIMIT_REACHED' | 'CHATBOT_UNAVAILABLE';
  message?: string;
  remaining?: number;
}

export const chatbotService = {
  ask: async (companyUid: string, messages: ChatbotRequestMessage[]): Promise<ChatbotResponse> => {
    const response = await api.post<ChatbotResponse>(
      `/academy/companies/${companyUid}/chatbot/ask`,
      { messages }
    );
    return response.data;
  },
};
