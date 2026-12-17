// src/hooks/resources/useResources.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import { resourceService, ResourceContent } from '@/services/resources/resource.service';

const EMPTY: ResourceContent = { folders: [], documents: [] };

const getErrorMessage = (err: unknown): string => {
  if (isAxiosError(err) && !err.response) return 'No pudimos conectarnos. Revisa tu conexión.';
  if (isAxiosError(err) && err.response?.status === 404) return 'Este recurso ya no está disponible.';
  return 'No pudimos cargar los recursos. Intenta de nuevo.';
};

/**
 * @param companyUid Empresa (tenant)
 * @param folderUid  Carpeta a abrir. Si se omite, trae las carpetas compartidas con la app.
 */
export const useResources = (companyUid: string, folderUid?: string) => {
  const [content, setContent] = useState<ResourceContent>(EMPTY);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Evita que una respuesta vieja pise a la nueva
  const requestIdRef = useRef(0);

  const load = useCallback(
    async (mode: 'initial' | 'refresh') => {
      const requestId = ++requestIdRef.current;

      if (mode === 'initial') setIsLoading(true);
      else setIsRefreshing(true);

      try {
        const data = folderUid
          ? await resourceService.getFolder(companyUid, folderUid)
          : { folders: await resourceService.getSharedFolders(companyUid), documents: [] };

        if (requestId !== requestIdRef.current) return;
        setContent(data);
        setError(null);
      } catch (err: unknown) {
        if (requestId !== requestIdRef.current) return;
        setContent(EMPTY);
        setError(getErrorMessage(err));
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [companyUid, folderUid]
  );

  useEffect(() => {
    void load('initial');
  }, [load]);

  const retry = useCallback(() => void load('initial'), [load]);
  const refresh = useCallback(() => void load('refresh'), [load]);

  return { ...content, isLoading, isRefreshing, error, retry, refresh };
};
