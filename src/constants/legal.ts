// src/constants/legal.ts
import * as WebBrowser from 'expo-web-browser';
import { Brand } from '@/constants/theme';

/** Documentos legales (un solo lugar para cambiarlos) */
export const LEGAL_URLS = {
  terms: 'https://www.yaestoylisto.com/terms-and-conditions/',
  privacy: 'https://www.yaestoylisto.com/privacy-policy/',
} as const;

/**
 * Versión de los textos de consentimiento del registro.
 * Debe existir en config/consents.php del backend, que guarda la copia exacta del texto.
 * Si cambias una palabra de las casillas, crea una versión nueva en ambos lados.
 */
export const CONSENT_VERSION = 'registration-2026-12';

/**
 * Aviso del asistente con IA. El backend manda el texto vigente; este solo se usa
 * si no hay conexión al abrir el chat. Debe coincidir con config/consents.php.
 */
export const AI_CONSENT_VERSION = 'ai-assistant-2026-12-v2';
export const AI_CONSENT_TEXT =
  'YEL Team AI es nuestro asistente con inteligencia artificial. Para orientarte, nuestros sistemas y herramientas de IA usarán tu nombre y la información que compartas en el chat. ¿Aceptas?';

export type LegalDocument = keyof typeof LEGAL_URLS;

/** Abre el documento dentro de la app, con el mismo estilo que el blog */
export const openLegalDocument = async (doc: LegalDocument): Promise<void> => {
  await WebBrowser.openBrowserAsync(LEGAL_URLS[doc], {
    controlsColor: Brand.primary,
    toolbarColor: '#FFFFFF',
    dismissButtonStyle: 'close',
    enableBarCollapsing: true,
    showTitle: true,
  });
};
