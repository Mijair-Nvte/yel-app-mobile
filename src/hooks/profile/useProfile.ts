// src/hooks/profile/useProfile.ts
import { useState, useEffect, useCallback } from 'react';
import { profileService, UserAccountResponse, UserProfileData } from '@/services/profile/profile.service';
import { Alert } from 'react-native';
import { isAxiosError } from 'axios';

const getErrorMessage = (err: unknown, fallback: string): string =>
  isAxiosError<{ message?: string }>(err) ? err.response?.data?.message ?? fallback : fallback;

export const useProfile = () => {
  const [user, setUser] = useState<UserAccountResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await profileService.getProfile();
      setUser(res.data);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Error al cargar el perfil.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (data: Partial<UserProfileData>) => {
    try {
      setIsUpdating(true);
      const res = await profileService.updateProfile(data);
      // Actualizamos localmente el estado
      if (user) {
        setUser({
          ...user,
          profile: { ...user.profile, ...data },
        });
      }
      Alert.alert('Éxito', res.message || 'Perfil actualizado correctamente.');
      return true;
    } catch (err: unknown) {
      Alert.alert('Error', getErrorMessage(err, 'No se pudo actualizar el perfil.'));
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  const updateAvatar = async (imageUri: string) => {
    try {
      setIsUpdating(true);
      const res = await profileService.uploadAvatar(imageUri);
      if (user) {
        setUser({
          ...user,
          profile: { ...user.profile, avatar_url: res.avatar_url },
        });
      }
      Alert.alert('Éxito', 'Avatar actualizado correctamente.');
    } catch (err: unknown) {
      Alert.alert('Error', getErrorMessage(err, 'No se pudo subir la imagen.'));
    } finally {
      setIsUpdating(false);
    }
  };

  /** La confirmación la pide la pantalla; aquí solo se llama al backend. */
  const deleteAccount = async (): Promise<boolean> => {
    try {
      setIsUpdating(true);
      await profileService.deleteAccount();
      return true;
    } catch (err: unknown) {
      Alert.alert('Error', getErrorMessage(err, 'No se pudo eliminar la cuenta. Inténtalo de nuevo.'));
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  return {
    user,
    isLoading,
    isUpdating,
    error,
    refetch: fetchProfile,
    updateProfile,
    updateAvatar,
    deleteAccount
  };
};