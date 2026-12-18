// src/utils/community.ts
import { isAxiosError } from 'axios';
import { CommunityGroup, MemberRole, ReportReason } from '@/services/community/community.service';

export const ROLE_LABELS: Record<MemberRole, string | null> = {
  admin: 'Admin',
  moderator: 'Moderador',
  member: null,
};

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'spam', label: 'Es spam' },
  { value: 'abuse', label: 'Acoso o lenguaje ofensivo' },
  { value: 'sexual', label: 'Contenido sexual' },
  { value: 'misinformation', label: 'Información falsa' },
  { value: 'other', label: 'Otro motivo' },
];

/** "ahora", "5 min", "3 h", "2 d" o "14 mar" */
export const shortTime = (dateString: string | null): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);

  if (Number.isNaN(minutes)) return '';
  if (minutes < 1) return 'ahora';
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h`;
  if (minutes < 60 * 24 * 7) return `${Math.floor(minutes / (60 * 24))} d`;
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
};

/** 1250 → "1.2k" */
export const compactNumber = (value: number): string =>
  value < 1000 ? String(value) : `${(Math.floor(value / 100) / 10).toString()}k`;

/** 75 → "1:15" */
export const clock = (seconds: number): string => {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

export const membersLabel = (group: CommunityGroup): string =>
  `${compactNumber(group.members_count)} ${group.members_count === 1 ? 'miembro' : 'miembros'}`;

export const repliesLabel = (count: number): string =>
  count === 1 ? 'Ver 1 respuesta' : `Ver ${compactNumber(count)} respuestas`;

/** Mensaje del backend cuando está escrito para el usuario (403, 409, 422); si no, uno general. */
export const getCommunityError = (err: unknown, fallback: string): string => {
  if (!isAxiosError<{ message?: string }>(err)) return fallback;
  if (!err.response) return 'No pudimos conectarnos. Revisa tu conexión.';
  if (err.response.status === 429) return 'Vas muy rápido. Espera un momento e intenta de nuevo.';
  if (err.response.status === 404) return 'Este contenido ya no está disponible.';
  if ([403, 409, 422].includes(err.response.status)) return err.response.data?.message ?? fallback;
  return fallback;
};
