// src/hooks/courses/useCourses.ts
import { useState, useEffect, useCallback, useRef } from 'react';
import { isAxiosError } from 'axios';
import { courseService, Course, CourseType } from '@/services/courses/course.service';

type CoursesTab = 'explore' | 'enrolled';

/**
 * @param companyUid  Empresa (tenant)
 * @param tab         'explore' = catálogo | 'enrolled' = mis cursos
 * @param contentType 'course' | 'class'. Si se omite, trae ambos.
 */
export const useCourses = (
  companyUid: string,
  tab: CoursesTab = 'explore',
  contentType?: CourseType
) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Evita que una respuesta vieja pise a la nueva al cambiar rápido de pestaña
  const requestIdRef = useRef(0);

  const fetchCourses = useCallback(async () => {
    if (!companyUid) return;

    const requestId = ++requestIdRef.current;

    try {
      setIsLoading(true);
      setError(null);

      let data: Course[];

      if (tab === 'explore') {
        const response = await courseService.getCourses(companyUid, contentType);
        data = response.data;
      } else {
        const response = await courseService.getMyCourses(companyUid, contentType);
        // Este endpoint no trae datos de compra; los completamos para la UI
        data = response.data.map((c) => ({
          ...c,
          is_enrolled: true,
          is_free: c.is_free ?? true,
          price: c.price ?? 0,
        }));
      }

      if (requestId === requestIdRef.current) setCourses(data);
    } catch (err: unknown) {
      if (requestId !== requestIdRef.current) return;
      const apiMessage = isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message
        : undefined;
      setError(apiMessage || 'Error al cargar el contenido. Intenta de nuevo.');
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  }, [companyUid, tab, contentType]);

  // Al cambiar de pestaña o tipo, limpiamos para mostrar el loader y no contenido del otro filtro
  const filterKey = `${tab}:${contentType ?? 'all'}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setCourses([]);
  }

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  return { courses, isLoading, error, refetch: fetchCourses };
};
