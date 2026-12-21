// src/components/common/linkedText.tsx
import React from 'react';
import { Text } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { Brand } from '@/constants/theme';

// Detecta URLs en un texto para hacerlas tocables (ej. link de agenda o de Meet)
const URL_REGEX = /(https?:\/\/[^\s]+)/g;

const openLink = async (url: string): Promise<void> => {
  await WebBrowser.openBrowserAsync(url, {
    controlsColor: Brand.primary,
    toolbarColor: '#FFFFFF',
    dismissButtonStyle: 'close',
    showTitle: true,
  });
};

/** Separa el texto en partes normales y links tocables. Va dentro de un <Text>. */
export function renderLinkedText(content: string, linkColorClass = 'text-primario'): React.ReactNode[] {
  return content.split(URL_REGEX).map((part, index) => {
    // Con un grupo de captura, los índices impares son las URLs
    if (index % 2 === 0) return part;

    // Quitamos puntuación pegada al final ("...yaestoylisto." → sin el punto)
    const url = part.replace(/[.,;:!?)\]]+$/, '');
    const trailing = part.slice(url.length);

    return (
      <React.Fragment key={`${url}-${index}`}>
        <Text
          onPress={() => openLink(url)}
          accessibilityRole="link"
          className={`font-bold underline ${linkColorClass}`}
        >
          {url}
        </Text>
        {trailing}
      </React.Fragment>
    );
  });
}
