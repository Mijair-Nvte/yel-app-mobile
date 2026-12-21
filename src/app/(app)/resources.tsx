// src/app/(app)/resources.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { useResources } from '@/hooks/resources/useResources';
import { ResourceDocument, ResourceFolder, resourceService } from '@/services/resources/resource.service';
import { documentKind, documentTitle, folderSummary, formatFileSize } from '@/utils/resources';
import { Brand } from '@/constants/theme';

const COMPANY_UID = process.env.EXPO_PUBLIC_COMPANY_UID as string;

function FolderRow({ folder, onPress }: { folder: ResourceFolder; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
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
  );
}

function DocumentRow({
  document,
  isOpening,
  disabled,
  onPress,
}: {
  document: ResourceDocument;
  isOpening: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const kind = documentKind(document.mime_type);

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      className="mb-3 flex-row items-center rounded-2xl border border-niebla bg-blanco p-4"
    >
      <View className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-humo">
        <Ionicons name={kind.icon} size={22} color="#000000" />
      </View>
      <View className="mr-2 flex-1">
        <Text className="text-base font-bold text-negro" numberOfLines={2}>
          {documentTitle(document)}
        </Text>
        <Text className="mt-0.5 text-xs font-medium text-gris">
          {[kind.label, formatFileSize(document.file_size)].filter(Boolean).join(' · ')}
        </Text>
      </View>
      {isOpening ? (
        <ActivityIndicator size="small" color={Brand.primary} />
      ) : (
        <Ionicons name="open-outline" size={18} color="#8C8C8C" />
      )}
    </TouchableOpacity>
  );
}

// Sin `folderUid` muestra las carpetas compartidas; con él, el contenido de esa carpeta
export default function ResourcesScreen() {
  const router = useRouter();
  const { folderUid, name } = useLocalSearchParams<{ folderUid?: string; name?: string }>();
  const { folders, documents, isLoading, isRefreshing, error, retry, refresh } = useResources(
    COMPANY_UID,
    folderUid
  );
  const [openingUid, setOpeningUid] = useState<string | null>(null);

  const openDocument = async (document: ResourceDocument) => {
    setOpeningUid(document.uid);
    try {
      const url = await resourceService.getDocumentUrl(COMPANY_UID, document.uid);
      await WebBrowser.openBrowserAsync(url, {
        controlsColor: Brand.primary,
        toolbarColor: '#FFFFFF',
        dismissButtonStyle: 'close',
      });
    } catch {
      Alert.alert('Error', 'No pudimos abrir el archivo. Intenta de nuevo.');
    } finally {
      setOpeningUid(null);
    }
  };

  const renderContent = () => {
    if (isLoading) return <ActivityIndicator size="large" color={Brand.primary} className="mt-10" />;

    if (error) {
      return (
        <View className="mt-10 items-center">
          <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-humo">
            <Ionicons name="cloud-offline-outline" size={24} color="#000000" />
          </View>
          <Text className="mb-5 text-center text-sm font-medium text-gris">{error}</Text>
          <TouchableOpacity
            onPress={retry}
            activeOpacity={0.85}
            className="h-11 items-center justify-center rounded-full bg-primario px-6"
          >
            <Text className="text-sm font-bold text-blanco">Reintentar</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (folders.length === 0 && documents.length === 0) {
      return (
        <View className="items-center rounded-3xl bg-humo py-10">
          <Ionicons name="folder-open-outline" size={36} color="#8C8C8C" />
          <Text className="mt-3 text-center text-sm font-medium text-gris">
            {folderUid ? 'Esta carpeta está vacía.' : 'Aún no hay recursos disponibles.'}
          </Text>
        </View>
      );
    }

    return (
      <>
        {folders.map((folder) => (
          <FolderRow
            key={folder.uid}
            folder={folder}
            onPress={() =>
              router.push({ pathname: '/resources', params: { folderUid: folder.uid, name: folder.name } })
            }
          />
        ))}
        {documents.map((document) => (
          <DocumentRow
            key={document.uid}
            document={document}
            isOpening={openingUid === document.uid}
            disabled={openingUid !== null}
            onPress={() => openDocument(document)}
          />
        ))}
      </>
    );
  };

  return (
    <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View className="flex-row items-center px-5 py-3">
        <TouchableOpacity
          onPress={() => router.back()}
          accessibilityLabel="Regresar"
          className="h-11 w-11 items-center justify-center rounded-full bg-humo active:opacity-70"
        >
          <Ionicons name="chevron-back" size={22} color="#000000" />
        </TouchableOpacity>
        <Text className="mx-3 flex-1 text-center text-base font-bold text-negro" numberOfLines={1}>
          {name || 'Recursos'}
        </Text>
        <View className="w-11" />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={Brand.primary} />}
      >
        {renderContent()}
      </ScrollView>
    </ScreenWrapper>
  );
}
