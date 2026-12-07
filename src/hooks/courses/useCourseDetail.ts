// src/hooks/courses/useCourseDetail.ts
import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { isAxiosError } from 'axios';
import { courseService, CourseDetail } from '@/services/courses/course.service';
import { getProductPrice, purchaseProduct } from '@/services/purchases/purchases';

const getErrorMessage = (err: unknown, fallback: string): string => {
  if (isAxiosError<{ message?: string }>(err)) return err.response?.data?.message ?? fallback;
  if (err instanceof Error) return err.message;
  return fallback;
};

export const useCourseDetail = (companyUid: string, slug: string) => {
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Precio real de la tienda (App Store / Google Play), guardado junto a su producto
  const [storePriceEntry, setStorePriceEntry] = useState<{
    productId: string;
    price: string | null;
  } | null>(null);

  const fetchCourse = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await courseService.getCourseDetail(companyUid, slug);
      setCourse(response.data);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Error al cargar el curso'));
    } finally {
      setIsLoading(false);
    }
  }, [companyUid, slug]);

  useEffect(() => {
    if (companyUid && slug) {
      fetchCourse();
    }
  }, [companyUid, slug, fetchCourse]);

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

  const openPlayer = (courseUid: string): void => {
    router.replace({
      pathname: '/(app)/course-player',
      params: { courseUid },
    });
  };

  // Curso gratis: inscripción directa en Laravel
  const processFreeEnrollment = async (courseUid: string): Promise<void> => {
    await courseService.enrollCourse(companyUid, courseUid);
    openPlayer(courseUid);
  };

  // Curso de pago: el backend verifica la compra en RevenueCat e inscribe
  const processPaidEnrollment = async (courseUid: string): Promise<void> => {
    const sync = await courseService.syncPurchases(companyUid);

    if (sync.courses.includes(courseUid)) {
      openPlayer(courseUid);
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

  return { course, storePrice, isLoading, isEnrolling, error, enroll, refetch: fetchCourse };
};