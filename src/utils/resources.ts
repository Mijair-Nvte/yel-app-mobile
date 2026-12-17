// src/utils/resources.ts
import { ResourceDocument, ResourceFolder } from '@/services/resources/resource.service';

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export const folderSummary = (folder: ResourceFolder): string => {
  const parts = [
    folder.folders_count > 0 && plural(folder.folders_count, 'carpeta', 'carpetas'),
    folder.documents_count > 0 && plural(folder.documents_count, 'archivo', 'archivos'),
  ].filter(Boolean);

  return parts.join(' · ') || 'Vacía';
};

// El título suele ser el nombre del archivo: quitamos la extensión para mostrarlo
export const documentTitle = (document: ResourceDocument): string =>
  document.title.replace(/\.(pdf|docx?|xlsx?|pptx?|jpe?g|png|webp|mp[34]|zip)$/i, '');

export const formatFileSize = (bytes: number | null): string => {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const documentKind = (mimeType: string | null) => {
  if (mimeType === 'application/pdf') return { label: 'PDF', icon: 'document-text-outline' } as const;
  if (mimeType?.startsWith('image/')) return { label: 'Imagen', icon: 'image-outline' } as const;
  if (mimeType?.startsWith('video/')) return { label: 'Video', icon: 'videocam-outline' } as const;
  if (mimeType?.startsWith('audio/')) return { label: 'Audio', icon: 'musical-notes-outline' } as const;
  return { label: 'Archivo', icon: 'document-outline' } as const;
};
