// src/components/common/StateMessage.tsx
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/** Mensaje de lista vacía o de error, con un botón opcional. */
export function StateMessage({
  icon,
  message,
  actionLabel,
  onAction,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View className="mt-10 items-center px-6">
      <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-humo">
        <Ionicons name={icon} size={24} color="#000000" />
      </View>
      <Text className="text-center text-sm font-medium leading-5 text-gris">{message}</Text>
      {actionLabel && onAction && (
        <TouchableOpacity
          onPress={onAction}
          activeOpacity={0.85}
          className="mt-5 h-11 items-center justify-center rounded-full bg-primario px-6"
        >
          <Text className="text-sm font-bold text-blanco">{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
