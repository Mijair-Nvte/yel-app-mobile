// src/constants/contact.ts

/** WhatsApp de atención (solo dígitos, con código de país) */
export const WHATSAPP_NUMBER = '12146740018';

/** Mensaje con el que se abre el chat; el usuario lo completa antes de enviarlo */
export const WHATSAPP_DEFAULT_MESSAGE = 'Hola, quiero más información';

export const whatsappUrl = (message: string = WHATSAPP_DEFAULT_MESSAGE): string =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
