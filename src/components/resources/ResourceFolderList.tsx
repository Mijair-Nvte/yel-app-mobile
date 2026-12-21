// src/components/resources/ResourceFolderList.tsx
import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ResourceFolder } from '@/services/resources/resource.service';
import { folderSummary } from '@/utils/resources';
import { Brand } from '@/constants/theme';

// Pestaña Recursos de Academia: carpetas compartidas con la app
export function ResourceFolderList({
  folders,
  isLoading,
  error,
  onRetry,
  isSearching,
}: {
  folders: ResourceFolder[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  isSearching: boolean;
}) {
  const router = useRouter();

  if (isLoading) return <ActivityIndicator size="large" color={Brand.primary} className="mt-10" />;

  if (error) {
    return (
      <View className="mt-10 items-center">
        <Text className="mb-5 text-center text-sm font-medium text-gris">{error}</Text>
        <TouchableOpacity
          onPress={onRetry}
          activeOpacity={0.85}
          className="h-11 items-center justify-center rounded-full bg-primario px-6"
        >
          <Text className="text-sm font-bold text-blanco">Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (folders.length === 0) {
    return (
      <View className="mt-10 items-center">
        <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-humo">
          <Ionicons name={isSearching ? 'search-outline' : 'folder-open-outline'} size={24} color="#000000" />
        </View>
        <Text className="text-center text-sm font-medium text-gris">
          {isSearching ? 'No se encontraron recursos.' : 'Aún no hay recursos disponibles.'}
        </Text>
      </View>
    );
  }

  return (
    <>
      {folders.map((folder) => (
        <TouchableOpacity
          key={folder.uid}
          onPress={() =>
            router.push({ pathname: '/resources', params: { folderUid: folder.uid, name: folder.name } })
          }
          activeOpacity={0.8}
          className="mb-3 flex-row items-center rounded-2xl border border-niebla bg-blanco p-4"
        >
          <View className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-primario">
            <Ionicons name="folder-open-outline" size={22} color="#FFFFFF" />
          </View>
          <View className="mr-2 flex-1">
            <Text className="text-base font-bold text-negro" numberOfLines={2}>
              {folder.name}
            </Text>
            <Text className="mt-0.5 text-xs font-medium text-gris">{folderSummary(folder)}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#8C8C8C" />
        </TouchableOpacity>
      ))}
    </>
  );
}
