// src/components/community/GroupCard.tsx
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CommunityGroup } from '@/services/community/community.service';
import { compactNumber } from '@/utils/community';
import { CommunityAvatar, stableKey } from './CommunityAvatar';
import { JoinButton } from './JoinButton';

/** Tarjeta de la cuadrícula "Todos". */
export function GroupCard({ group, onPress }: { group: CommunityGroup; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      className="flex-1 items-center rounded-3xl border border-niebla bg-blanco p-3 pt-5"
    >
      <CommunityAvatar name={group.name} url={group.cover_url} size={60} cacheKey={stableKey(group.cover_url)} />

      <Text className="mt-3 text-center text-base font-extrabold leading-5 text-negro" numberOfLines={2}>
        {group.name}
      </Text>
      {/* Alto fijo de dos líneas para que los botones queden alineados */}
      <Text className="mt-1 h-8 text-center text-xs font-medium leading-4 text-gris" numberOfLines={2}>
        {group.description ?? ''}
      </Text>

      <View className="mb-3 mt-auto flex-row items-center pt-3">
        <Ionicons name={group.join_policy === 'open' ? 'people-outline' : 'lock-closed-outline'} size={13} color="#8C8C8C" />
        <Text className="ml-1 text-xs font-semibold text-grafito">{compactNumber(group.members_count)}</Text>
        <View className="mx-2.5 h-3 w-px bg-niebla" />
        <Ionicons name="chatbubble-outline" size={12} color="#8C8C8C" />
        <Text className="ml-1 text-xs font-semibold text-grafito">{compactNumber(group.posts_count)}</Text>
      </View>

      <View className="w-full">
        <JoinButton group={group} onOpen={onPress} />
      </View>
    </TouchableOpacity>
  );
}
