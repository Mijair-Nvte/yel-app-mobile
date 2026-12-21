// src/components/common/SegmentedControl.tsx
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Brand } from '@/constants/theme';

interface Segment<T extends string> {
  value: T;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

/** Filtro de dos o tres opciones (ej. Todos | Mis cursos). */
export function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
}: {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View className="mb-5 flex-row rounded-full bg-humo p-1">
      {segments.map((segment) => {
        const isActive = value === segment.value;
        return (
          <TouchableOpacity
            key={segment.value}
            onPress={() => onChange(segment.value)}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            className={`h-10 flex-1 flex-row items-center justify-center rounded-full ${isActive ? 'bg-blanco' : ''}`}
            style={
              isActive
                ? {
                    shadowColor: '#000000',
                    shadowOpacity: 0.08,
                    shadowRadius: 4,
                    shadowOffset: { width: 0, height: 1 },
                    elevation: 2,
                  }
                : undefined
            }
          >
            <Ionicons
              name={segment.icon}
              size={15}
              color={isActive ? Brand.primary : '#8C8C8C'}
              style={{ marginRight: 6 }}
            />
            <Text className={`text-sm ${isActive ? 'font-extrabold text-primario' : 'font-semibold text-gris'}`}>
              {segment.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
