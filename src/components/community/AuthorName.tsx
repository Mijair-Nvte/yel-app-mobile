// src/components/community/AuthorName.tsx
import React from 'react';
import { Text, View } from 'react-native';
import { CommunityAuthor } from '@/services/community/community.service';
import { ROLE_LABELS } from '@/utils/community';

/** Nombre de quien escribe, con su etiqueta si administra o modera el grupo. */
export function AuthorName({ author, time }: { author: CommunityAuthor; time?: string }) {
  const role = ROLE_LABELS[author.role];

  return (
    <View className="flex-row items-center">
      <Text className="shrink text-[15px] font-extrabold text-negro" numberOfLines={1}>
        {author.name}
      </Text>
      {role && (
        <View className="ml-1.5 rounded-full bg-primario px-2 py-0.5">
          <Text className="text-[10px] font-bold text-blanco">{role}</Text>
        </View>
      )}
      {time ? <Text className="ml-2 text-xs font-medium text-gris">{time}</Text> : null}
    </View>
  );
}
