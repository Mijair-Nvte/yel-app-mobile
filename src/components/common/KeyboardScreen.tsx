// src/components/common/KeyboardScreen.tsx
import React from 'react';
import { KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenWrapper } from './ScreenWrapper';

/** Pantalla con una barra de texto abajo que sube con el teclado (iOS y Android). */
export function KeyboardScreen({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();

  return (
    <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
      {/* El área segura de arriba desplaza la vista: sin este ajuste la barra quedaría tapada */}
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={insets.top} style={{ flex: 1 }}>
        {children}
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}
