// src/components/community/PostPhotos.tsx
import React, { useState } from 'react';
import { FlatList, Modal, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommunityMedia } from '@/services/community/community.service';

const MAX_VISIBLE = 4;

/** Cuadrícula de fotos; al tocar una se abre a pantalla completa. */
export function PostPhotos({ media }: { media: CommunityMedia[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const photos = media.filter((item) => item.kind === 'image');
  if (photos.length === 0) return null;

  const visible = photos.slice(0, MAX_VISIBLE);
  const hiddenCount = photos.length - visible.length;

  return (
    <>
      <View className="flex-row flex-wrap justify-between overflow-hidden rounded-2xl">
        {visible.map((photo, index) => {
          // Una sola foto, o la tercera cuando son tres, ocupa todo el ancho
          const isWide = visible.length === 1 || (visible.length === 3 && index === 2);
          return (
            <TouchableOpacity
              key={photo.uid}
              onPress={() => setOpenIndex(index)}
              activeOpacity={0.9}
              accessibilityLabel={`Abrir foto ${index + 1} de ${photos.length}`}
              className="bg-humo"
              style={{
                width: isWide ? '100%' : '49.5%',
                aspectRatio: visible.length === 1 ? 4 / 3 : isWide ? 2 : 1,
                marginTop: index > 1 ? 3 : 0,
              }}
            >
              <Image
                source={{ uri: photo.url, cacheKey: photo.uid }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
                transition={150}
              />
              {hiddenCount > 0 && index === visible.length - 1 && (
                <View className="absolute inset-0 items-center justify-center bg-negro/50">
                  <Text className="text-2xl font-extrabold text-blanco">+{hiddenCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {openIndex !== null && (
        <PhotoViewer photos={photos} initialIndex={openIndex} onClose={() => setOpenIndex(null)} />
      )}
    </>
  );
}

function PhotoViewer({
  photos,
  initialIndex,
  onClose,
}: {
  photos: CommunityMedia[];
  initialIndex: number;
  onClose: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(initialIndex);

  return (
    <Modal visible transparent={false} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 bg-negro">
        <FlatList
          data={photos}
          keyExtractor={(photo) => photo.uid}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={initialIndex}
          getItemLayout={(_, itemIndex) => ({ length: width, offset: width * itemIndex, index: itemIndex })}
          onMomentumScrollEnd={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => (
            <Image
              source={{ uri: item.url, cacheKey: item.uid }}
              style={{ width, height }}
              contentFit="contain"
            />
          )}
        />

        <View className="absolute left-0 right-0 flex-row items-center px-5" style={{ top: insets.top + 8 }}>
          <TouchableOpacity
            onPress={onClose}
            accessibilityLabel="Cerrar"
            className="h-11 w-11 items-center justify-center rounded-full bg-blanco/20"
          >
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          {photos.length > 1 && (
            <Text className="flex-1 pr-11 text-center text-sm font-bold text-blanco">
              {index + 1} de {photos.length}
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
}
