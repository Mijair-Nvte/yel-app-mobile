// src/components/common/ScreenHeader.tsx
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

/** Encabezado con regresar, título al centro y una acción opcional a la derecha. */
export function ScreenHeader({
  title,
  subtitle,
  onPressTitle,
  right,
}: {
  title: string;
  subtitle?: string;
  onPressTitle?: () => void;
  right?: React.ReactNode;
}) {
  const router = useRouter();

  return (
    <View className="flex-row items-center border-b border-niebla bg-blanco px-4 pb-3 pt-2">
      <TouchableOpacity
        onPress={() => router.back()}
        accessibilityLabel="Regresar"
        className="h-11 w-11 items-center justify-center rounded-full bg-humo"
      >
        <Ionicons name="chevron-back" size={22} color="#000000" />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onPressTitle}
        disabled={!onPressTitle}
        activeOpacity={0.7}
        className="mx-3 flex-1 items-center"
      >
        <Text className="text-center text-base font-extrabold text-negro" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? <Text className="text-xs font-medium text-gris">{subtitle}</Text> : null}
      </TouchableOpacity>

      <View className="h-11 w-11 items-center justify-center">{right}</View>
    </View>
  );
}
