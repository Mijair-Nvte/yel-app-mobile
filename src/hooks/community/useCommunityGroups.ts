// src/hooks/community/useCommunityGroups.ts
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { CommunityGroup, communityService } from '@/services/community/community.service';
import { useCommunityStore } from '@/store/useCommunityStore';
import { getCommunityError } from '@/utils/community';

/** Todos los grupos. Se actualiza cada vez que se vuelve a la pantalla. */
export const useCommunityGroups = () => {
  const entities = useCommunityStore((state) => state.groups);
  const putGroups = useCommunityStore((state) => state.putGroups);

  const [uids, setUids] = useState<string[] | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const groups = await communityService.getGroups();
      putGroups(groups);
      setUids(groups.map((group) => group.uid));
      setError(null);
    } catch (err: unknown) {
      setError(getCommunityError(err, 'No pudimos cargar los grupos. Intenta de nuevo.'));
    }
  }, [putGroups]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const refresh = async () => {
    setIsRefreshing(true);
    await load();
    setIsRefreshing(false);
  };

  return {
    groups: (uids ?? []).map((uid) => entities[uid]).filter(Boolean),
    isLoading: uids === null && !error,
    isRefreshing,
    // Con grupos en pantalla, un fallo al actualizar no los tapa
    error: uids === null ? error : null,
    refresh,
  };
};

/** Unirse, solicitar acceso, cancelar la solicitud o salir. */
export const useMembership = (group: CommunityGroup) => {
  const putGroups = useCommunityStore((state) => state.putGroups);
  const [isWorking, setIsWorking] = useState(false);

  const run = async (action: 'join' | 'leave'): Promise<boolean> => {
    setIsWorking(true);
    try {
      putGroups([await communityService[action](group.uid)]);
      return true;
    } catch (err: unknown) {
      Alert.alert('Comunidad', getCommunityError(err, 'No se pudo completar. Intenta de nuevo.'));
      return false;
    } finally {
      setIsWorking(false);
    }
  };

  return { isWorking, join: () => run('join'), leave: () => run('leave') };
};
