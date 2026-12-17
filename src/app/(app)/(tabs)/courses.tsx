// src/app/(app)/(tabs)/courses.tsx
import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CourseListItem } from '@/components/courses/CourseListItem';
import { ResourceFolderList } from '@/components/resources/ResourceFolderList';
import { useCourses } from '@/hooks/courses/useCourses';
import { useResources } from '@/hooks/resources/useResources';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { CourseType } from '@/services/courses/course.service';

const COMPANY_UID = process.env.EXPO_PUBLIC_COMPANY_UID as string;

type Section = CourseType | 'resources';
type CourseFilter = 'explore' | 'enrolled';

const SECTIONS: { value: Section; label: string }[] = [
  { value: 'course', label: 'Cursos' },
  { value: 'class', label: 'Clases' },
  { value: 'resources', label: 'Recursos' },
];

// Textos que cambian según la sección
const SECTION_COPY: Record<Section, { search: string; mine: string; emptyMine: string; emptyExplore: string }> = {
  course: {
    search: 'Buscar cursos...',
    mine: 'Mis cursos',
    emptyMine: 'Aún no estás inscrito en ningún curso.',
    emptyExplore: 'No se encontraron cursos.',
  },
  class: {
    search: 'Buscar clases...',
    mine: 'Mis clases',
    emptyMine: 'Aún no tienes clases.',
    emptyExplore: 'No se encontraron clases.',
  },
  resources: { search: 'Buscar recursos...', mine: '', emptyMine: '', emptyExplore: '' },
};

const isSection = (value: unknown): value is Section =>
  value === 'course' || value === 'class' || value === 'resources';

// Las listas se montan solo en su pestaña, así no se piden datos que no se ven
function CourseSection({
  type,
  filter,
  query,
}: {
  type: CourseType;
  filter: CourseFilter;
  query: string;
}) {
  const router = useRouter();
  const copy = SECTION_COPY[type];
  const { courses, isLoading, error } = useCourses(COMPANY_UID, filter, type);

  const filtered = courses.filter(
    (course) =>
      course.title.toLowerCase().includes(query) ||
      (course.description && course.description.toLowerCase().includes(query))
  );

  if (isLoading && courses.length === 0) {
    return <ActivityIndicator size="large" color="#000000" className="mt-10" />;
  }

  if (error) {
    return (
      <View className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4">
        <Text className="text-center text-sm font-medium text-red-600">{error}</Text>
      </View>
    );
  }

  if (filtered.length === 0) {
    return (
      <View className="mt-10 items-center">
        <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-humo">
          <Ionicons name={filter === 'enrolled' ? 'school-outline' : 'search-outline'} size={24} color="#000000" />
        </View>
        <Text className="text-center text-sm font-medium text-gris">
          {filter === 'enrolled' && !query ? copy.emptyMine : copy.emptyExplore}
        </Text>
      </View>
    );
  }

  return (
    <>
      {filtered.map((course) => (
        <CourseListItem
          key={course.uid}
          course={course}
          showProgress={filter === 'enrolled'}
          onPress={() =>
            filter === 'enrolled'
              ? router.push({ pathname: '/(app)/course-player', params: { courseUid: course.uid } })
              : router.push({ pathname: '/course-detail', params: { courseUid: course.uid, slug: course.slug } })
          }
        />
      ))}
    </>
  );
}

function ResourcesSection({ query }: { query: string }) {
  const { folders, isLoading, error, retry } = useResources(COMPANY_UID);

  return (
    <ResourceFolderList
      folders={folders.filter((folder) => folder.name.toLowerCase().includes(query))}
      isLoading={isLoading}
      error={error}
      onRetry={retry}
      isSearching={query.length > 0}
    />
  );
}

export default function CoursesScreen() {
  // Permite abrir directo una sección desde Home: /courses?section=class
  const { section: sectionParam } = useLocalSearchParams<{ section?: string }>();

  const [section, setSection] = useState<Section>(isSection(sectionParam) ? sectionParam : 'course');
  const [filter, setFilter] = useState<CourseFilter>('explore');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  // Cambiar la key vuelve a montar la sección y recarga sus datos (deslizar para actualizar)
  const [reloadKey, setReloadKey] = useState(0);

  // Si llega un ?section= nuevo (ej. desde Home), lo aplicamos durante el render
  const [prevSectionParam, setPrevSectionParam] = useState(sectionParam);
  if (sectionParam !== prevSectionParam) {
    setPrevSectionParam(sectionParam);
    if (isSection(sectionParam)) setSection(sectionParam);
  }

  const copy = SECTION_COPY[section];
  const query = searchQuery.trim().toLowerCase();

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        stickyHeaderIndices={[1]}
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={() => setReloadKey((k) => k + 1)} tintColor="#000000" />
        }
      >
        {/* Título y búsqueda */}
        <View className="mb-4 h-12 flex-row items-center">
          {isSearchOpen ? (
            <View className="h-12 flex-1 flex-row items-center rounded-full border border-niebla bg-blanco px-4">
              <Ionicons name="search" size={18} color="#8C8C8C" style={{ marginRight: 10 }} />
              <TextInput
                autoFocus
                placeholder={copy.search}
                placeholderTextColor="#8C8C8C"
                selectionColor="#000000"
                className="h-full flex-1 font-medium text-negro"
                style={{ fontSize: 15, paddingVertical: 0 }}
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
              />
              <TouchableOpacity onPress={closeSearch} accessibilityLabel="Cerrar búsqueda">
                <Ionicons name="close-circle" size={18} color="#8C8C8C" />
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text className="flex-1 text-4xl font-black tracking-tight text-negro">Academia</Text>
              <TouchableOpacity
                onPress={() => setIsSearchOpen(true)}
                accessibilityLabel="Buscar"
                className="h-11 w-11 items-center justify-center rounded-full bg-humo"
              >
                <Ionicons name="search" size={20} color="#000000" />
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Pestañas: Cursos | Clases | Recursos, repartidas a lo ancho (se quedan fijas al hacer scroll) */}
        <View className="mb-5 flex-row border-b border-niebla bg-blanco">
          {SECTIONS.map(({ value, label }) => {
            const isActive = section === value;
            return (
              <TouchableOpacity
                key={value}
                onPress={() => {
                  setSection(value);
                  setFilter('explore');
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                className={`-mb-px flex-1 items-center border-b-2 pb-3 pt-2 ${isActive ? 'border-negro' : 'border-transparent'}`}
              >
                <Text className={`text-base ${isActive ? 'font-extrabold text-negro' : 'font-semibold text-gris'}`}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Filtro: Todos | Mis cursos (solo cursos y clases) */}
        {section !== 'resources' && (
          <View className="mb-5 flex-row rounded-full bg-humo p-1">
            {(['explore', 'enrolled'] as const).map((value) => {
              const isActive = filter === value;
              return (
                <TouchableOpacity
                  key={value}
                  onPress={() => setFilter(value)}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                  className={`h-10 flex-1 flex-row items-center justify-center rounded-full ${
                    isActive ? 'bg-blanco' : ''
                  }`}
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
                    name={value === 'explore' ? 'grid-outline' : 'bookmark-outline'}
                    size={15}
                    color={isActive ? '#000000' : '#8C8C8C'}
                    style={{ marginRight: 6 }}
                  />
                  <Text className={`text-sm ${isActive ? 'font-extrabold text-negro' : 'font-semibold text-gris'}`}>
                    {value === 'explore' ? 'Todos' : copy.mine}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {section === 'resources' ? (
          <ResourcesSection key={`resources-${reloadKey}`} query={query} />
        ) : (
          <CourseSection key={`${section}-${filter}-${reloadKey}`} type={section} filter={filter} query={query} />
        )}
      </ScrollView>
    </ScreenWrapper>
  );
}
