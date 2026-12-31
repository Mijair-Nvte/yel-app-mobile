// src/components/auth/ConsentCheckbox.tsx
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ConsentCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  /** Texto para lectores de pantalla (resumen de la casilla) */
  accessibilityLabel: string;
  /** Texto de la casilla; puede incluir enlaces con <Text onPress> */
  children: React.ReactNode;
  /** Etiqueta pequeña sobre el texto, ej. "Obligatorio" u "Opcional" */
  badge?: string;
}

/** Casilla de consentimiento para el registro */
export function ConsentCheckbox({ checked, onToggle, accessibilityLabel, children, badge }: ConsentCheckboxProps) {
  return (
    <TouchableOpacity
      onPress={onToggle}
      activeOpacity={0.85}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      className={`mb-3 flex-row items-start rounded-2xl border p-4 ${
        checked ? 'border-primario/40 bg-primario/5' : 'border-niebla bg-blanco'
      }`}
    >
      <View
        className={`mt-0.5 h-6 w-6 items-center justify-center rounded-md border-2 ${
          checked ? 'border-primario bg-primario' : 'border-niebla bg-blanco'
        }`}
      >
        {checked && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
      </View>

      <View className="ml-3 flex-1">
        {badge && (
          <Text className="mb-1 text-[10px] font-extrabold uppercase tracking-[1.5px] text-gris">{badge}</Text>
        )}
        <Text className="text-[13px] font-medium leading-5 text-grafito">{children}</Text>
      </View>
    </TouchableOpacity>
  );
}
