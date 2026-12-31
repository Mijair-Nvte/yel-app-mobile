// src/app/(app)/course-detail.tsx
import React, { useCallback, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCourseDetail } from '@/hooks/courses/useCourseDetail';
import { CourseDetail, Lesson, Module } from '@/services/courses/course.service';
import { isPurchasesAvailable } from '@/services/purchases/purchases';
import { formatDuration } from '@/utils/duration';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { Button } from '@/components/ui/button';
import { Brand } from '@/constants/theme';

export default function CourseDetailScreen() {
  const router = useRouter();
  const { slug, courseUid } = useLocalSearchParams<{ slug?: string; courseUid?: string }>();
  const companyUid = process.env.EXPO_PUBLIC_COMPANY_UID as string;

  const { course, storePrice, isLoading, isEnrolling, error, enroll, refetch } = useCourseDetail(
    companyUid,
    slug,
    courseUid
  );

  // Al volver de una lección recargamos (sin cargando) para ver lo que marcó como vista
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      refetch();
    }, [refetch])
  );

  // Precio que cobra la tienda. Solo en Expo Go/desarrollo usamos el del backend.
  const priceLabel: string | null =
    storePrice ?? (course && !isPurchasesAvailable() ? `$${course.price}` : null);

  const player = useVideoPlayer(course?.preview_url || null, (player) => {
    player.loop = false;
    player.pause();
  });

  const totalLessons = course?.modules.reduce((acc, mod) => acc + mod.lessons.length, 0) ?? 0;
  const completedLessons =
    course?.modules.reduce((acc, mod) => acc + mod.lessons.filter((l) => l.is_completed).length, 0) ?? 0;
  const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  // Siguiente lección por ver (o la primera si ya terminó todo)
  const nextLesson = course ? findNextLesson(course) : null;

  const openLesson = (mod: Module, lesson: Lesson) => {
    if (!course) return;
    if (!lesson.can_watch) {
      Alert.alert('Contenido bloqueado', 'Inscríbete al curso para ver esta lección.');
      return;
    }
    if (player.playing) player.pause();
    router.push({
      pathname: '/lesson-detail',
      params: {
        lessonUid: lesson.uid,
        courseUid: course.uid,
        videoUrl: lesson.video_url ?? '',
        title: lesson.title,
        isCompletedParam: lesson.is_completed ? 'true' : 'false',
        resourcesParam: JSON.stringify(lesson.resources || []),
        moduleResourcesParam: JSON.stringify(mod.resources || []),
        courseResourcesParam: JSON.stringify(course.resources || []),
      },
    });
  };

  // Duración total del curso (suma de las lecciones que ya tienen duración)
  const totalDuration = formatDuration(
    course?.modules.reduce(
      (acc, mod) => acc + mod.lessons.reduce((sum, lesson) => sum + (lesson.duration_seconds ?? 0), 0),
      0
    ) ?? 0
  );

  if (isLoading) {
    return (
      <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={Brand.primary} />
        </View>
      </ScreenWrapper>
    );
  }

  if (error || !course) {
    return (
      <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
        <View className="flex-1 items-center justify-center px-6">
          <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-humo">
            <Ionicons name="alert-circle-outline" size={26} color="#000000" />
          </View>
          <Text className="mb-6 text-center text-base font-medium text-gris">
            {error || 'No encontramos este curso.'}
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            className="h-11 items-center justify-center rounded-full bg-primario px-6"
          >
            <Text className="text-sm font-bold text-blanco">Regresar</Text>
          </TouchableOpacity>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
      {/* Header */}
      <View className="flex-row items-center px-5 py-3">
        <TouchableOpacity
          onPress={() => router.back()}
          accessibilityLabel="Regresar"
          className="h-11 w-11 items-center justify-center rounded-full bg-humo active:opacity-70"
        >
          <Ionicons name="chevron-back" size={22} color="#000000" />
        </TouchableOpacity>
        <Text className="mr-11 flex-1 text-center text-base font-bold text-negro">Detalle del curso</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Video / portada */}
        {course.preview_url ? (
          <View className="mb-6 h-52 w-full overflow-hidden rounded-3xl bg-negro">
            <VideoView
              player={player}
              style={{ flex: 1 }}
              fullscreenOptions={{ enable: true }}
              allowsPictureInPicture
              contentFit="cover"
            />
          </View>
        ) : course.cover_url ? (
          <Image
            source={{ uri: course.cover_url }}
            className="mb-6 h-52 w-full rounded-3xl bg-humo"
            resizeMode="cover"
          />
        ) : (
          <View className="mb-6 h-52 w-full items-center justify-center rounded-3xl bg-humo">
            <Ionicons name="image-outline" size={48} color="#8C8C8C" />
          </View>
        )}

        {/* Información */}
        <View className="mb-3 flex-row items-center">
          <View className={`rounded-full px-3 py-1 ${course.is_free ? 'bg-humo' : 'bg-primario'}`}>
            <Text
              className={`text-[11px] font-extrabold uppercase tracking-wider ${
                course.is_free ? 'text-negro' : 'text-blanco'
              }`}
            >
              {course.is_free ? 'Gratis' : priceLabel ?? 'Premium'}
            </Text>
          </View>
          <Text className="ml-3 text-xs font-semibold text-gris">
            {course.modules.length} {course.modules.length === 1 ? 'módulo' : 'módulos'} · {totalLessons}{' '}
            {totalLessons === 1 ? 'lección' : 'lecciones'}
            {totalDuration ? ` · ${totalDuration}` : ''}
          </Text>
        </View>

        <Text className="mb-5 text-2xl font-black leading-tight tracking-tight text-negro">
          {course.title}
        </Text>

        {/* Acción */}
        {course.is_enrolled ? (
          <View className="mb-8">
            <View className="mb-2 flex-row items-center justify-between">
              <Text className="text-sm font-bold text-negro">Tu progreso</Text>
              <Text className="text-sm font-bold text-primario">{progress}%</Text>
            </View>
            <View className="mb-1 h-2 w-full overflow-hidden rounded-full bg-humo">
              <View className="h-2 rounded-full bg-primario" style={{ width: `${progress}%` }} />
            </View>
            <Text className="mb-5 text-xs font-medium text-gris">
              {completedLessons} de {totalLessons} {totalLessons === 1 ? 'lección vista' : 'lecciones vistas'}
            </Text>
            {nextLesson && (
              <Button
                title={completedLessons === 0 ? 'Empezar curso' : progress === 100 ? 'Ver de nuevo' : 'Continuar'}
                variant="primary"
                onPress={() => openLesson(nextLesson.module, nextLesson.lesson)}
              />
            )}
          </View>
        ) : (
          <View className="mb-8">
            <Button
              title={
                isEnrolling
                  ? 'Procesando...'
                  : course.is_free
                  ? 'Inscribirme gratis'
                  : priceLabel
                  ? `Comprar por ${priceLabel}`
                  : 'Comprar'
              }
              variant="primary"
              isLoading={isEnrolling}
              onPress={enroll}
              disabled={isEnrolling}
            />
          </View>
        )}

        {/* Descripción: recortada para que el progreso y el botón queden a la vista */}
        {course.description ? <CourseDescription text={course.description} /> : null}

        {/* Contenido */}
        <Text className="mb-4 text-xl font-extrabold tracking-tight text-negro">Contenido del curso</Text>

        {course.modules.map((mod, modIndex) => (
          <View key={mod.uid} className="mb-4 overflow-hidden rounded-3xl border border-niebla bg-blanco">
            <View className="border-b border-niebla bg-humo px-5 py-3.5">
              <Text className="mb-0.5 text-[11px] font-bold uppercase tracking-widest text-gris">
                Módulo {modIndex + 1}
              </Text>
              <Text className="text-base font-bold text-negro">{mod.title}</Text>
            </View>

            {mod.lessons.map((lesson, index) => (
              <TouchableOpacity
                key={lesson.uid}
                activeOpacity={lesson.can_watch ? 0.7 : 1}
                className={`flex-row items-center justify-between px-5 py-4 ${
                  index < mod.lessons.length - 1 ? 'border-b border-niebla' : ''
                }`}
                onPress={() => openLesson(mod, lesson)}
              >
                <View className="mr-3 flex-1 flex-row items-center">
                  <View
                    className={`mr-3 h-9 w-9 items-center justify-center rounded-full ${
                      lesson.can_watch ? 'bg-primario' : 'bg-humo'
                    }`}
                  >
                    <Ionicons
                      name={!lesson.can_watch ? 'lock-closed' : lesson.is_completed ? 'checkmark' : 'play'}
                      size={lesson.is_completed ? 16 : 14}
                      color={lesson.can_watch ? '#FFFFFF' : '#8C8C8C'}
                    />
                  </View>
                  <Text
                    className={`flex-1 text-sm font-semibold ${lesson.can_watch ? 'text-negro' : 'text-gris'}`}
                    numberOfLines={2}
                  >
                    {lesson.title}
                  </Text>
                </View>
                {lesson.duration_seconds ? (
                  <Text className="text-xs font-medium text-gris">{formatDuration(lesson.duration_seconds)}</Text>
                ) : null}
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </ScrollView>
    </ScreenWrapper>
  );
}

/** Primera lección sin ver; si ya vio todas, la primera del curso */
function findNextLesson(course: CourseDetail): { module: Module; lesson: Lesson } | null {
  let first: { module: Module; lesson: Lesson } | null = null;
  for (const mod of course.modules) {
    for (const lesson of mod.lessons) {
      if (!lesson.can_watch) continue;
      if (!first) first = { module: mod, lesson };
      if (!lesson.is_completed) return { module: mod, lesson };
    }
  }
  return first;
}

const DESCRIPTION_LINES = 4;

/** Descripción con "Leer más" cuando pasa de 4 líneas */
function CourseDescription({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const [isLong, setIsLong] = useState(false);

  return (
    <View className="mb-8">
      <Text className="mb-2 text-xl font-extrabold tracking-tight text-negro">Acerca del curso</Text>
      {/* Texto oculto sin recortar: solo sirve para saber cuántas líneas ocupa */}
      <Text
        className="absolute left-0 right-0 text-base leading-relaxed opacity-0"
        onTextLayout={(e) => setIsLong(e.nativeEvent.lines.length > DESCRIPTION_LINES)}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {text}
      </Text>
      <Text
        className="text-base leading-relaxed text-grafito"
        numberOfLines={expanded ? undefined : DESCRIPTION_LINES}
      >
        {text}
      </Text>
      {isLong && (
        <TouchableOpacity
          onPress={() => setExpanded((v) => !v)}
          accessibilityRole="button"
          className="mt-2 self-start py-1"
        >
          <Text className="text-sm font-bold text-primario">{expanded ? 'Leer menos' : 'Leer más'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
