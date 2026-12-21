// src/app/(app)/course-player.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView } from 'expo-video';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { courseService, CourseDetail, Lesson } from '@/services/courses/course.service';
import { formatDuration } from '@/utils/duration';
import { Brand } from '@/constants/theme';

const VIDEO_GRADIENT = ['#111411', '#33402F', '#5A6B50'] as const;

export default function CoursePlayerScreen() {
  const router = useRouter();
  const { courseUid } = useLocalSearchParams<{ courseUid: string }>();
  const companyUid = process.env.EXPO_PUBLIC_COMPANY_UID as string;

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isToggling, setIsToggling] = useState(false);

  // 1. Cargar el curso
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await courseService.getMyCourseDetail(companyUid, courseUid);
        setCourse(response.data);

        if (response.data.modules?.[0]?.lessons?.[0]) {
          setActiveLesson(response.data.modules[0].lessons[0]);
        }
      } catch {
        Alert.alert('Error', 'No pudimos cargar el curso.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourse();
  }, [companyUid, courseUid]);

  // 2. Marcar / desmarcar lección como completada
  const handleToggleCompletion = async () => {
    if (!activeLesson || !course) return;

    try {
      setIsToggling(true);
      const response = await courseService.toggleLessonCompletion(companyUid, courseUid, activeLesson.uid);
      const newStatus = response.data.is_completed;

      setActiveLesson((prev) => (prev ? { ...prev, is_completed: newStatus } : null));

      setCourse((prevCourse) => {
        if (!prevCourse) return null;
        return {
          ...prevCourse,
          modules: prevCourse.modules.map((mod) => ({
            ...mod,
            lessons: mod.lessons.map((lesson) =>
              lesson.uid === activeLesson.uid ? { ...lesson, is_completed: newStatus } : lesson
            ),
          })),
        };
      });
    } catch {
      Alert.alert('Error', 'No pudimos actualizar el progreso de la lección.');
    } finally {
      setIsToggling(false);
    }
  };

  // 3. Reproductor
  const player = useVideoPlayer(activeLesson?.video_url || null, (player) => {
    player.loop = false;
    player.play();
  });

  if (isLoading) {
    return (
      <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={Brand.primary} />
        </View>
      </ScreenWrapper>
    );
  }

  const isCompleted = Boolean(activeLesson?.is_completed);
  const hasManyModules = (course?.modules.length ?? 0) > 1;

  return (
    <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
      {/* Header */}
      <View className="px-6 pb-4 pt-2">
        <TouchableOpacity
          onPress={() => router.back()}
          accessibilityLabel="Regresar"
          className="h-11 w-11 items-center justify-center rounded-full bg-humo active:opacity-70"
        >
          <Ionicons name="chevron-back" size={22} color="#000000" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Video */}
        <View className="mb-6 h-52 w-full overflow-hidden rounded-[28px]">
          <LinearGradient
            colors={VIDEO_GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          {activeLesson?.video_url ? (
            <VideoView
              player={player}
              style={{ flex: 1 }}
              allowsPictureInPicture
              fullscreenOptions={{ enable: true }}
              contentFit="contain"
              nativeControls
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <View className="h-16 w-16 items-center justify-center rounded-full bg-blanco">
                <Ionicons name="videocam-off-outline" size={26} color="#000000" />
              </View>
              <Text className="mt-3 text-sm font-medium text-blanco/70">Video no disponible</Text>
            </View>
          )}
        </View>

        {/* Lección actual */}
        <Text className="mb-2 text-xs font-bold uppercase tracking-[3px] text-[#4F6B45]">
          Reproduciendo ahora
        </Text>
        <Text className="mb-5 text-[28px] font-black leading-[34px] tracking-tight text-negro">
          {activeLesson?.title}
        </Text>

        <TouchableOpacity
          onPress={handleToggleCompletion}
          disabled={isToggling}
          activeOpacity={0.85}
          accessibilityRole="button"
          className={`mb-8 h-14 w-full flex-row items-center justify-center rounded-full ${
            isCompleted ? 'bg-primario' : 'border-2 border-primario bg-blanco'
          }`}
        >
          {isToggling ? (
            <ActivityIndicator size="small" color={isCompleted ? '#FFFFFF' : Brand.primary} />
          ) : (
            <>
              {isCompleted && <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />}
              <Text
                className={`text-base font-bold ${isCompleted ? 'ml-2 text-blanco' : 'text-primario'}`}
              >
                {isCompleted ? 'Completada' : 'Marcar como vista'}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* Módulos */}
        <Text className="mb-4 text-xl font-extrabold tracking-tight text-negro">Módulos</Text>

        {course?.modules.map((mod, modIndex) => (
          <View key={mod.uid} className="mb-4">
            {hasManyModules && (
              <Text className="mb-3 text-[11px] font-bold uppercase tracking-widest text-gris">
                Módulo {modIndex + 1} · {mod.title}
              </Text>
            )}

            {mod.lessons.map((lesson, index) => {
              const isPlaying = activeLesson?.uid === lesson.uid;

              return (
                <TouchableOpacity
                  key={lesson.uid}
                  onPress={() => setActiveLesson(lesson)}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isPlaying }}
                  className={`mb-2.5 flex-row items-center rounded-3xl px-4 py-4 ${
                    isPlaying ? 'bg-primario' : 'bg-humo'
                  }`}
                >
                  {/* Estado */}
                  <View
                    className={`h-10 w-10 items-center justify-center rounded-full ${
                      isPlaying ? 'bg-blanco' : lesson.is_completed ? 'bg-primario' : 'bg-blanco'
                    }`}
                  >
                    {isPlaying ? (
                      <Ionicons name="play" size={16} color={Brand.primary} style={{ marginLeft: 2 }} />
                    ) : lesson.is_completed ? (
                      <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                    ) : (
                      <Text className="text-base font-bold text-negro">{index + 1}</Text>
                    )}
                  </View>

                  {/* Texto */}
                  <View className="ml-4 flex-1">
                    <Text
                      className={`text-base font-semibold leading-5 ${isPlaying ? 'text-blanco' : 'text-negro'}`}
                      numberOfLines={2}
                    >
                      {lesson.title}
                    </Text>
                    {lesson.duration_seconds ? (
                      <Text className={`mt-0.5 text-sm ${isPlaying ? 'text-blanco/80' : 'text-gris'}`}>
                        {formatDuration(lesson.duration_seconds)}
                      </Text>
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </ScreenWrapper>
  );
}