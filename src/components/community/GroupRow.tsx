// src/components/community/GroupRow.tsx
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { CommunityGroup } from '@/services/community/community.service';
import { membersLabel, ROLE_LABELS, shortTime } from '@/utils/community';
import { CommunityAvatar, stableKey } from './CommunityAvatar';

/** Fila de "Mis grupos", con aviso de publicaciones nuevas. */
export function GroupRow({ group, onPress }: { group: CommunityGroup; onPress: () => void }) {
  const role = group.role && ROLE_LABELS[group.role];

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityLabel={`${group.name}${group.has_unread ? ', publicaciones nuevas' : ''}`}
      className="flex-row items-center border-b border-niebla py-4"
    >
      <CommunityAvatar name={group.name} url={group.cover_url} size={52} cacheKey={stableKey(group.cover_url)} />

      <View className="mx-4 flex-1">
        <Text className="text-base font-extrabold text-negro" numberOfLines={1}>
          {group.name}
        </Text>
        <Text className="mt-0.5 text-sm font-medium text-gris" numberOfLines={1}>
          {group.has_unread ? 'Publicaciones nuevas' : membersLabel(group)}
          {role ? ` · ${role}` : ''}
        </Text>
      </View>

      <View className="items-end">
        <Text className={`text-xs ${group.has_unread ? 'font-bold text-negro' : 'font-medium text-gris'}`}>
          {shortTime(group.last_post_at)}
        </Text>
        <View className={`mt-2 h-2.5 w-2.5 rounded-full ${group.has_unread ? 'bg-primario' : ''}`} />
      </View>
    </TouchableOpacity>
  );
}
