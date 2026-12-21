// src/components/courses/CourseListItem.tsx
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Course } from '@/services/courses/course.service';

// Fila de Academia: portada a la izquierda, datos a la derecha
export function CourseListItem({
  course,
  showProgress,
  onPress,
}: {
  course: Course;
  showProgress: boolean;
  onPress: () => void;
}) {
  const progress = Math.min(Math.max(course.progress_percentage ?? 0, 0), 100);
  const modules = `${course.modules_count} ${course.modules_count === 1 ? 'módulo' : 'módulos'}`;
  const price = course.is_free ? 'Gratis' : `$${course.price}`;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} className="mb-4 flex-row items-center">
      <View className="mr-4 h-20 w-32 overflow-hidden rounded-2xl bg-humo">
        {course.cover_url ? (
          <Image
            source={{ uri: course.cover_url }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View className="h-full w-full items-center justify-center">
            <Ionicons name="book-outline" size={24} color="#8C8C8C" />
          </View>
        )}
      </View>

      <View className="flex-1">
        <Text className="text-base font-extrabold leading-snug tracking-tight text-negro" numberOfLines={2}>
          {course.title}
        </Text>

        {showProgress ? (
          <View className="mt-2 flex-row items-center">
            <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-niebla">
              <View className="h-full rounded-full bg-primario" style={{ width: `${progress}%` as const }} />
            </View>
            <Text className="ml-2 text-xs font-bold text-negro">{Math.round(progress)}%</Text>
          </View>
        ) : (
          <Text className="mt-1 text-sm font-medium text-gris" numberOfLines={1}>
            {modules} · {price}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}
