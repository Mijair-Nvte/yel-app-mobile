// src/hooks/courses/useCourseDetail.ts
import { useState, useEffect, useCallback, useRef } from 'react';
import { Alert } from 'react-native';
import { isAxiosError } from 'axios';
import { courseService, CourseDetail } from '@/services/courses/course.service';
import { getProductPrice, purchaseProduct } from '@/services/purchases/purchases';

const getErrorMessage = (err: unknown, fallback: string): string => {
  if (isAxiosError<{ message?: string }>(err)) return err.response?.data?.message ?? fallback;
  if (err instanceof Error) return err.message;
  return fallback;
};

/**
 * Detalle del curso: una sola pantalla para inscritos y no inscritos.
 * - Con slug pedimos la ficha pública (precio, producto de la tienda, lecciones de muestra).
 * - Si está inscrito, pedimos además "mis cursos" (lecciones completadas y recursos con enlace).
 */
export const useCourseDetail = (companyUid: string, slug?: string, courseUid?: string) => {
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Precio real de la tienda (App Store / Google Play), guardado junto a su producto
  const [storePriceEntry, setStorePriceEntry] = useState<{
    productId: string;
    price: string | null;
  } | null>(null);

  const hasCourseRef = useRef(false);

  /** silent: recarga sin mostrar el cargando (ej. al volver de una lección) */
  const fetchCourse = useCallback(
    async (silent = false) => {
      try {
        if (!silent || !hasCourseRef.current) setIsLoading(true);
        setError(null);

        let publicCourse: CourseDetail | null = null;
        if (slug) {
          publicCourse = (await courseService.getCourseDetail(companyUid, slug)).data;
        }

        const uid = courseUid || publicCourse?.uid;
        let next = publicCourse;

        if (uid && (!publicCourse || publicCourse.is_enrolled)) {
          try {
            const mine = (await courseService.getMyCourseDetail(companyUid, uid)).data;
            next = {
              ...publicCourse,
              ...mine,
              is_enrolled: true,
              revenuecat_entitlement_id: publicCourse?.revenuecat_entitlement_id,
              // Inscrito: todas las lecciones se pueden ver
              modules: mine.modules.map((mod) => ({
                ...mod,
                lessons: mod.lessons.map((lesson) => ({ ...lesson, can_watch: true })),
              })),
            };
          } catch (err: unknown) {
            // Sin la ficha pública no tenemos nada que mostrar
            if (!publicCourse) throw err;
          }
        }

        if (!next) throw new Error('No encontramos este curso.');
        hasCourseRef.current = true;
        setCourse(next);
      } catch (err: unknown) {
        if (!silent || !hasCourseRef.current) setError(getErrorMessage(err, 'Error al cargar el curso'));
      } finally {
        setIsLoading(false);
      }
    },
    [companyUid, slug, courseUid]
  );

  useEffect(() => {
    if (companyUid && (slug || courseUid)) {
      fetchCourse();
    }
  }, [companyUid, slug, courseUid, fetchCourse]);

  // Cuando el curso es de pago, pedimos el precio a la tienda vía RevenueCat
  const productId = course && !course.is_free ? course.revenuecat_entitlement_id : undefined;

  useEffect(() => {
    if (!productId) return;
    let isActive = true;

    getProductPrice(productId).then((price) => {
      if (isActive) setStorePriceEntry({ productId, price });
    });

    return () => {
      isActive = false;
    };
  }, [productId]);

  // Solo usamos el precio si corresponde al curso actual. null = usar el del backend
  const storePrice: string | null =
    productId && storePriceEntry?.productId === productId ? storePriceEntry.price : null;

  // Ya inscrito: nos quedamos en el detalle y recargamos para mostrar todo el contenido
  const showEnrolled = (): void => {
    fetchCourse(true);
  };

  // Curso gratis: inscripción directa en Laravel
  const processFreeEnrollment = async (courseUid: string): Promise<void> => {
    await courseService.enrollCourse(companyUid, courseUid);
    showEnrolled();
  };

  // Curso de pago: el backend verifica la compra en RevenueCat e inscribe
  const processPaidEnrollment = async (courseUid: string): Promise<void> => {
    const sync = await courseService.syncPurchases(companyUid);

    if (sync.courses.includes(courseUid)) {
      showEnrolled();
      return;
    }

    // Pagó, pero RevenueCat aún no lo refleja (poco común): no perdemos la compra
    Alert.alert(
      'Pago recibido',
      'Estamos confirmando tu compra. En unos minutos toca "Restaurar compras" en tu Perfil para activar el curso.'
    );
  };

  const enroll = async (): Promise<void> => {
    if (!course) return;

    try {
      setIsEnrolling(true);

      // FLUJO 1: curso gratis
      if (course.is_free) {
        await processFreeEnrollment(course.uid);
        return;
      }

      // FLUJO 2: curso de pago (RevenueCat)
      // Nota: aunque se llame "entitlement_id", aquí viene el ID del producto en la tienda
      const productId = course.revenuecat_entitlement_id;
      if (!productId) {
        Alert.alert('Error', 'Este curso no tiene un producto configurado para pagos.');
        return;
      }

      const result = await purchaseProduct(productId);

      switch (result.status) {
        case 'success':
          if (result.mocked) {
            // Solo desarrollo (Expo Go): no hay compra real que verificar
            Alert.alert('Compra simulada', 'Modo desarrollo: la compra no es real y no se inscribe.');
            break;
          }
          await processPaidEnrollment(course.uid);
          break;
        case 'cancelled':
          break;
        case 'unavailable':
          Alert.alert('Compras no disponibles', result.message);
          break;
        case 'error':
          Alert.alert('Error en la compra', result.message);
          break;
      }
    } catch (err: unknown) {
      Alert.alert('Error', getErrorMessage(err, 'No se pudo completar la inscripción.'));
    } finally {
      setIsEnrolling(false);
    }
  };

  const refetch = useCallback(() => fetchCourse(true), [fetchCourse]);

  return { course, storePrice, isLoading, isEnrolling, error, enroll, refetch };
};