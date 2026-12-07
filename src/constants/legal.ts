// src/constants/legal.ts
import * as WebBrowser from 'expo-web-browser';

/** Documentos legales (un solo lugar para cambiarlos) */
export const LEGAL_URLS = {
  terms: 'https://kennethchavarria.com/terms-conditions/',
  privacy: 'https://kennethchavarria.com/privacy-policy/',
} as const;

export type LegalDocument = keyof typeof LEGAL_URLS;

/** Abre el documento dentro de la app, con el mismo estilo que el blog */
export const openLegalDocument = async (doc: LegalDocument): Promise<void> => {
  await WebBrowser.openBrowserAsync(LEGAL_URLS[doc], {
    controlsColor: '#000000',
    toolbarColor: '#FFFFFF',
    dismissButtonStyle: 'close',
    enableBarCollapsing: true,
    showTitle: true,
  });
};
