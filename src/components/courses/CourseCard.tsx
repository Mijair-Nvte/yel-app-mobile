// src/components/courses/CourseCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CourseCardProps {
  title: string;
  category: string;
  description?: string;
  coverUrl?: string;
  duration?: string;
  progress?: number;
  isFree?: boolean;
  price?: number;
  onPress: () => void;
}

export const CourseCard = ({
  title,
  category,
  description,
  coverUrl,
  duration,
  progress = 0,
  isFree = true,
  price = 0,
  onPress,
}: CourseCardProps) => {
  const safeProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      className="flex-1 overflow-hidden rounded-3xl border border-niebla bg-blanco"
    >
      {/* Portada */}
      <View className="h-28 bg-humo">
        {coverUrl ? (
          <Image source={{ uri: coverUrl }} className="h-full w-full" resizeMode="cover" />
        ) : (
          <View className="h-full w-full items-center justify-center">
            <Ionicons name="book-outline" size={28} color="#8C8C8C" />
          </View>
        )}

        {/* Precio */}
        <View
          className={`absolute left-2.5 top-2.5 rounded-full px-3 py-1 ${isFree ? 'bg-blanco' : 'bg-negro'}`}
        >
          <Text
            className={`text-[10px] font-extrabold uppercase tracking-wider ${
              isFree ? 'text-negro' : 'text-blanco'
            }`}
          >
            {isFree ? 'Gratis' : `$${price}`}
          </Text>
        </View>
      </View>

      {/* Información */}
      <View className="flex-1 p-4">
        <Text className="mb-1 text-[10px] font-bold uppercase tracking-widest text-gris">
          {category}
        </Text>

        {/* Alto fijo = 2 líneas, aunque el título sea corto */}
        <Text
          className="mb-1 h-10 text-base font-extrabold leading-5 tracking-tight text-negro"
          numberOfLines={2}
        >
          {title}
        </Text>

        {/* Alto fijo = 2 líneas, aunque no haya descripción */}
        <Text className="h-8 text-xs leading-4 text-gris" numberOfLines={2}>
          {description ?? ''}
        </Text>

        {/* mt-auto lo empuja siempre al fondo de la tarjeta */}
        {duration ? (
          <View className="mt-auto flex-row items-center pt-3">
            <Ionicons name="layers-outline" size={13} color="#3A3A3A" />
            <Text className="ml-1.5 text-xs font-semibold text-grafito">{duration}</Text>
          </View>
        ) : null}

        {/* Progreso */}
        {safeProgress > 0 && (
          <View className="mt-3 border-t border-niebla pt-3">
            <View className="mb-1.5 flex-row justify-between">
              <Text className="text-[11px] font-semibold text-gris">Progreso</Text>
              <Text className="text-[11px] font-bold text-negro">{Math.round(safeProgress)}%</Text>
            </View>
            <View className="h-1.5 w-full overflow-hidden rounded-full bg-niebla">
              <View
                className="h-full rounded-full bg-negro"
                style={{ width: `${safeProgress}%` as const }}
              />
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};