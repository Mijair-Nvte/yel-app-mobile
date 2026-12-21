// src/components/chatbot/WhatsAppFab.tsx
import React from 'react';
import { TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { whatsappUrl } from '@/constants/contact';

const WHATSAPP_GREEN = '#25D366';

// Mismo tamaño que el botón del asistente
const FAB_SIZE = 52;

interface WhatsAppFabProps {
  visible: boolean;
  /** Distancia desde abajo (queda encima del botón del asistente) */
  bottomOffset: number;
}

/** Abre WhatsApp con un mensaje ya escrito ("Hola, quiero más información") */
export function WhatsAppFab({ visible, bottomOffset }: WhatsAppFabProps) {
  if (!visible) return null;

  const openWhatsApp = async (): Promise<void> => {
    try {
      // wa.me abre la app de WhatsApp si está instalada; si no, la web
      await Linking.openURL(whatsappUrl());
    } catch {
      Alert.alert('No se pudo abrir WhatsApp', 'Inténtalo de nuevo más tarde.');
    }
  };

  return (
    <TouchableOpacity
      onPress={openWhatsApp}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel="Escribir por WhatsApp para más información"
      className="absolute right-5 items-center justify-center rounded-full"
      style={{
        bottom: bottomOffset,
        width: FAB_SIZE,
        height: FAB_SIZE,
        backgroundColor: WHATSAPP_GREEN,
        shadowColor: '#000000',
        shadowOpacity: 0.18,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 6,
      }}
    >
      <Ionicons name="logo-whatsapp" size={26} color="#FFFFFF" />
    </TouchableOpacity>
  );
}
