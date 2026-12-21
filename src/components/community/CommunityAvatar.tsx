// src/components/community/CommunityAvatar.tsx
import React from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';

const initials = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

/** Foto redonda de una persona o un grupo; sin foto, sus iniciales. */
export function CommunityAvatar({
  name,
  url,
  size,
  cacheKey,
}: {
  name: string;
  url: string | null;
  size: number;
  /** Para enlaces temporales: evita volver a bajar la misma imagen cuando cambia la firma. */
  cacheKey?: string;
}) {
  return (
    <View
      className="items-center justify-center overflow-hidden bg-primario"
      style={{ width: size, height: size, borderRadius: size / 2 }}
    >
      {url ? (
        <Image
          source={{ uri: url, cacheKey }}
          style={{ width: size, height: size }}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <Text className="font-extrabold text-blanco" style={{ fontSize: size * 0.36 }}>
          {initials(name)}
        </Text>
      )}
    </View>
  );
}

/** La ruta del enlace identifica la imagen; la firma que va después de "?" cambia cada vez. */
export const stableKey = (url: string | null): string | undefined => url?.split('?')[0];
