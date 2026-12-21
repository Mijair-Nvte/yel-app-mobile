// src/app/(app)/(tabs)/index.tsx
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCourses } from '@/hooks/courses/useCourses';
import { useProfile } from '@/hooks/profile/useProfile';
import { useEvents } from '@/hooks/events/useEvents';
import { useBlogPosts } from '@/hooks/blog/useBlogPosts';
import { BlogPost } from '@/services/blog/blog.service';
import { formatPostDate, openBlogPost } from '@/utils/blog';
import { EventItem } from '@/services/events/event.service';
import { Course } from '@/services/courses/course.service';
import { EventCarousel } from '@/components/events/EventCarousel';
import { EventRegisterModal } from '@/components/events/EventRegisterModal';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { Brand } from '@/constants/theme';

// Tarjeta horizontal reutilizada en "Recomendados" y "Últimas clases"
function CourseRailCard({ course, onPress }: { course: Course; onPress: () => void }) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      className="mr-4 w-48 overflow-hidden rounded-[28px] border border-niebla bg-blanco"
    >
      {/* Portada */}
      <View className="h-28 bg-carbon">
        {course.cover_url ? (
          <Image source={{ uri: course.cover_url }} className="h-full w-full" resizeMode="cover" />
        ) : (
          <View className="h-full w-full justify-end p-4">
            <Text className="text-base font-black text-blanco" numberOfLines={1}>
              {course.title}
            </Text>
          </View>
        )}

        {/* Precio */}
        <View
          className={`absolute left-3 top-3 rounded-full px-3.5 py-1.5 ${
            course.is_free ? 'bg-blanco' : 'bg-primario'
          }`}
        >
          <Text
            className={`text-[11px] font-extrabold uppercase tracking-[2px] ${
              course.is_free ? 'text-negro' : 'text-blanco'
            }`}
          >
            {course.is_free ? 'Gratis' : `$${course.price}`}
          </Text>
        </View>
      </View>

      {/* Texto */}
      <View className="px-4 pb-4 pt-3">
        <Text className="mb-0.5 text-base font-bold tracking-tight text-negro" numberOfLines={1}>
          {course.title}
        </Text>
        <Text className="text-sm font-medium text-gris" numberOfLines={1}>
          {course.modules_count} {course.modules_count === 1 ? 'módulo' : 'módulos'} ·{' '}
          {course.is_free ? 'Gratis' : 'Premium'}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// Artículo del blog
function BlogRailCard({ post }: { post: BlogPost }) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => openBlogPost(post)}
      className="mr-4 w-64 overflow-hidden rounded-[28px] border border-niebla bg-blanco"
    >
      <View className="h-32 items-center justify-center bg-humo">
        {post.imageUrl ? (
          <Image source={{ uri: post.imageUrl }} className="h-full w-full" resizeMode="cover" />
        ) : (
          <Ionicons name="newspaper-outline" size={28} color="#8C8C8C" />
        )}
      </View>
      <View className="px-4 pb-4 pt-3">
        <Text className="mb-1 text-base font-bold leading-5 tracking-tight text-negro" numberOfLines={2}>
          {post.title}
        </Text>
        <Text className="text-sm font-medium text-gris" numberOfLines={1}>
          {formatPostDate(post.date)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// Encabezado de sección con "Ver todos"
function SectionHeader({ title, onSeeAll }: { title: string; onSeeAll: () => void }) {
  return (
    <View className="mb-4 flex-row items-center justify-between">
      <Text className="text-xl font-extrabold tracking-tight text-negro">{title}</Text>
      <TouchableOpacity onPress={onSeeAll} className="flex-row items-center">
        <Text className="text-sm font-semibold text-primario">Ver todos</Text>
        <Ionicons name="chevron-forward" size={14} color={Brand.primary} />
      </TouchableOpacity>
    </View>
  );
}

const RAIL_LIMIT = 3;
const BLOG_LIMIT = 5;
// Proporción de las portadas (16:9) para que la imagen se vea completa, sin recortes
const COVER_ASPECT_RATIO = 16 / 9;

export default function HomeScreen() {
  const router = useRouter();
  const companyUid = process.env.EXPO_PUBLIC_COMPANY_UID as string;

  // Cursos y clases van por separado: el destacado y recomendados son solo cursos
  const { courses, isLoading: coursesLoading } = useCourses(companyUid, 'explore', 'course');
  const { courses: classes } = useCourses(companyUid, 'explore', 'class');
  const { user } = useProfile();
  // Si el blog no responde, la sección simplemente no aparece
  const { posts } = useBlogPosts(BLOG_LIMIT);
  const { events, isLoading: eventsLoading } = useEvents(companyUid);

  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const ongoingCourse = courses.find((c) => c.is_enrolled) ?? courses[0];
  const newCourses = courses.filter((c) => c.uid !== ongoingCourse?.uid).slice(0, RAIL_LIMIT);
  const latestClasses = classes.slice(0, RAIL_LIMIT);
  const progress = Math.min(Math.max(ongoingCourse?.progress_percentage ?? 0, 0), 100);

  // Inscrito → reproductor. No inscrito → detalle (necesita el slug)
  const openCourse = (course: Course) => {
    if (course.is_enrolled) {
      router.push({ pathname: '/(app)/course-player', params: { courseUid: course.uid } });
    } else {
      router.push({ pathname: '/course-detail', params: { courseUid: course.uid, slug: course.slug } });
    }
  };

  return (
    <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-8 flex-row items-center justify-between">
          <View className="flex-1 pr-4">
            <Text className="text-base font-medium text-gris">
              {user?.profile?.first_name ? `Hola, ${user.profile.first_name}` : 'Hola'}
            </Text>
            <Text className="mt-1 text-[28px] font-black leading-[34px] tracking-tight text-negro">
              ¿Qué aprendemos hoy?
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/profile')}
            accessibilityLabel="Ir a mi perfil"
            className="h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-humo"
          >
            {user?.profile?.avatar_url ? (
              <Image source={{ uri: user.profile.avatar_url }} className="h-full w-full" />
            ) : (
              <Ionicons name="person-outline" size={24} color="#000000" />
            )}
          </TouchableOpacity>
        </View>

        {/* Eventos */}
        <EventCarousel
          events={events}
          isLoading={eventsLoading}
          onRegisterPress={(event) => {
            setSelectedEvent(event);
            setIsModalVisible(true);
          }}
        />

        {/* Curso destacado / Continúa aprendiendo */}
        <Text className="mb-4 text-xl font-extrabold tracking-tight text-negro">
          {ongoingCourse?.is_enrolled ? 'Continúa aprendiendo' : 'Curso destacado'}
        </Text>

        {coursesLoading ? (
          <ActivityIndicator color={Brand.primary} className="my-10" />
        ) : ongoingCourse ? (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => openCourse(ongoingCourse)}
            className="mb-10 overflow-hidden rounded-[28px] bg-primario"
          >
            {/* Portada a ancho completo con su proporción original */}
            <View className="w-full bg-carbon" style={{ aspectRatio: COVER_ASPECT_RATIO }}>
              {ongoingCourse.cover_url ? (
                <Image
                  source={{ uri: ongoingCourse.cover_url }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="h-full w-full justify-end p-4">
                  <Text className="text-lg font-black leading-tight text-blanco" numberOfLines={3}>
                    {ongoingCourse.title}
                  </Text>
                </View>
              )}
            </View>

            {/* Información */}
            <View className="p-5">
              <View className="mb-4">
                <Text className="mb-1.5 text-[11px] font-bold uppercase tracking-[3px] text-blanco/80">
                  {ongoingCourse.is_enrolled ? 'En curso' : 'Destacado'}
                </Text>
                <Text
                  className="text-base font-bold leading-snug tracking-tight text-blanco"
                  numberOfLines={2}
                >
                  {ongoingCourse.title}
                </Text>
              </View>

              {ongoingCourse.is_enrolled && (
                <View className="mb-4 flex-row items-center">
                  <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-blanco/20">
                    <View
                      className="h-full rounded-full bg-blanco"
                      style={{ width: `${progress}%` as const }}
                    />
                  </View>
                  <Text className="ml-3 text-xs font-bold text-blanco">{Math.round(progress)}%</Text>
                </View>
              )}

              <View className="h-10 flex-row items-center self-start rounded-full bg-blanco px-5">
                <Text className="mr-2 text-base font-bold text-primario">
                  {ongoingCourse.is_enrolled ? 'Reanudar' : 'Empezar'}
                </Text>
                <Ionicons name="play" size={16} color={Brand.primary} />
              </View>
            </View>
          </TouchableOpacity>
        ) : null}

        {/* Recomendados */}
        {newCourses.length > 0 && (
          <View className="mb-10">
            <SectionHeader
              title="Recomendados"
              onSeeAll={() => router.push({ pathname: '/courses', params: { section: 'course' } })}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -24 }}
              contentContainerStyle={{ paddingHorizontal: 24 }}
            >
              {newCourses.map((course) => (
                <CourseRailCard key={course.uid} course={course} onPress={() => openCourse(course)} />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Últimas clases */}
        {latestClasses.length > 0 && (
          <View className="mb-10">
            <SectionHeader
              title="Últimas clases"
              onSeeAll={() => router.push({ pathname: '/courses', params: { section: 'class' } })}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -24 }}
              contentContainerStyle={{ paddingHorizontal: 24 }}
            >
              {latestClasses.map((item) => (
                <CourseRailCard key={item.uid} course={item} onPress={() => openCourse(item)} />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Blog */}
        {posts.length > 0 && (
          <View>
            <SectionHeader title="Del blog" onSeeAll={() => router.push('/blog')} />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -24 }}
              contentContainerStyle={{ paddingHorizontal: 24 }}
            >
              {posts.map((post) => (
                <BlogRailCard key={post.id} post={post} />
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      <EventRegisterModal
        visible={isModalVisible}
        event={selectedEvent}
        companyUid={companyUid}
        initialData={{
          firstName: user?.profile?.first_name || '',
          lastName: user?.profile?.last_name || '',
          email: user?.email || '',
          phone: user?.profile?.phone || '',
        }}
        onClose={() => setIsModalVisible(false)}
        onSuccess={() => {}}
      />
    </ScreenWrapper>
  );
}