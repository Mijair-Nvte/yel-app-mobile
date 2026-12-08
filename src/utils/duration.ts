// src/utils/duration.ts

/**
 * Formatea una duración en segundos para mostrarla en la app.
 * null/0 → '' (no se muestra) · 40 → "40 seg" · 326 → "5 min" · 5508 → "1 h 32 min"
 */
export const formatDuration = (seconds: number | null | undefined): string => {
  if (!seconds || seconds <= 0) return '';

  if (seconds < 60) return `${Math.round(seconds)} seg`;

  const totalMinutes = Math.round(seconds / 60);
  if (totalMinutes < 60) return `${totalMinutes} min`;

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes > 0 ? `${hours} h ${minutes} min` : `${hours} h`;
};
