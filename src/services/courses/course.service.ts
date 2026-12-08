import { api } from '@/services/api';

// 'course' = curso normal | 'class' = clases grabadas de sesiones en vivo
export type CourseType = 'course' | 'class';

export interface Course {
  uid: string;
  title: string;
  slug: string;
  type: CourseType;
  description: string;
  cover_url: string | null;
  is_free?: boolean;
  price?: number;
  modules_count: number;
  is_enrolled?: boolean;

  progress_percentage?: number;
}

export interface Resource {
  uid: string;
  title: string;
  file_name: string;
  public_url?: string;
  file_size?: number;
  mime_type?: string;
}

export interface Lesson {
  uid: string;
  title: string;
  /** null si todavía no se ha calculado la duración del video */
  duration_seconds: number | null;
  is_free_preview: boolean;
  video_url: string | null;
  can_watch: boolean;
  is_completed?: boolean;
  resources?: Resource[];
}

export interface Module {
  uid: string;
  title: string;
  description: string | null;
  lessons: Lesson[];
  resources?: Resource[];
}

export interface CourseDetail {
  uid: string;
  title: string;
  description: string;
  cover_url: string | null;
  preview_url: string | null;
  is_free: boolean;
  is_enrolled: boolean;
  modules: Module[];
  price: number;
  resources?: Resource[];
  revenuecat_entitlement_id?: string;
}

/** Respuesta de POST /purchases/sync (el backend verifica en RevenueCat) */
export interface PurchaseSyncResponse {
  success: boolean;
  /** UIDs de los cursos comprados a los que el usuario ya tiene acceso */
  courses: string[];
  /** Cuántos se inscribieron en esta llamada */
  new_enrollments: number;
}

export const courseService = {

  // Sin `type` el backend devuelve cursos y clases juntos
  getCourses: async (companyUid: string, type?: CourseType): Promise<{ data: Course[] }> => {
    const response = await api.get(`/academy/companies/${companyUid}/courses`, {
      params: type ? { type } : undefined,
    });
    return response.data;
  },

  getMyCourses: async (companyUid: string, type?: CourseType): Promise<{ data: Course[] }> => {
    const response = await api.get(`/academy/companies/${companyUid}/my-courses`, {
      params: type ? { type } : undefined,
    });
    return response.data;
  },

  getCourseDetail: async (companyUid: string, slug: string): Promise<{ data: CourseDetail }> => {
    const response = await api.get(`/academy/companies/${companyUid}/courses/${slug}`);
    return response.data;
  },

  getMyCourseDetail: async (companyUid: string, courseUid: string): Promise<{ data: CourseDetail }> => {
    const response = await api.get(`/academy/companies/${companyUid}/my-courses/${courseUid}`);
    return response.data;
  },

  // Después de pagar o al "Restaurar compras": el backend consulta RevenueCat e inscribe
  syncPurchases: async (companyUid: string): Promise<PurchaseSyncResponse> => {
    const response = await api.post<PurchaseSyncResponse>(
      `/academy/companies/${companyUid}/purchases/sync`
    );
    return response.data;
  },

  // Inscripción gratuita (solo cursos gratis; los de pago van por syncPurchases)
  enrollCourse: async (companyUid: string, courseUid: string) => {
    const response = await api.post(`/academy/companies/${companyUid}/courses/${courseUid}/enroll`);
    return response.data;
  },
  
  toggleLessonCompletion: async (companyUid: string, courseUid: string, lessonUid: string) => {
    const response = await api.post(`/academy/companies/${companyUid}/my-courses/${courseUid}/lessons/${lessonUid}/toggle-completion`);
    return response.data;
  }
  
};