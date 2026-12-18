// src/components/community/PostCard.tsx
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { renderLinkedText } from '@/components/common/linkedText';
import { CommunityPost } from '@/services/community/community.service';
import { compactNumber, shortTime } from '@/utils/community';
import { AuthorName } from './AuthorName';
import { CommunityAvatar } from './CommunityAvatar';
import { AudioPlayer } from './AudioPlayer';
import { PostPhotos } from './PostPhotos';

/** Publicación. Con `onOpen` se muestra resumida en el muro; sin él, completa. */
export function PostCard({
  post,
  onOpen,
  onLike,
  onOptions,
  children,
}: {
  post: CommunityPost;
  onOpen?: () => void;
  onLike: () => void;
  onOptions: () => void;
  /** Va debajo de los botones (comentarios recientes en el muro). */
  children?: React.ReactNode;
}) {
  const audio = post.media.find((item) => item.kind === 'audio');

  return (
    <View className="border-b border-niebla bg-blanco px-5 py-4">
      {post.is_pinned && (
        <View className="mb-2 flex-row items-center">
          <Ionicons name="pin" size={12} color="#8C8C8C" />
          <Text className="ml-1 text-xs font-bold text-gris">Fijada</Text>
        </View>
      )}

      <View className="mb-3 flex-row items-center">
        <CommunityAvatar name={post.author.name} url={post.author.avatar_url} size={40} />
        <View className="ml-3 flex-1">
          <AuthorName author={post.author} />
          <Text className="text-xs font-medium text-gris">
            {shortTime(post.published_at)}
            {post.edited_at ? ' · editada' : ''}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onOptions}
          accessibilityLabel="Opciones de la publicación"
          className="-mr-2 h-11 w-11 items-center justify-center"
        >
          <Ionicons name="ellipsis-horizontal" size={20} color="#8C8C8C" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={onOpen} disabled={!onOpen} activeOpacity={0.7}>
        {post.body ? (
          <Text
            className={`text-[15px] leading-[22px] text-carbon ${post.media.length > 0 ? 'mb-3' : ''}`}
            numberOfLines={onOpen ? 8 : undefined}
          >
            {renderLinkedText(post.body)}
          </Text>
        ) : null}
      </TouchableOpacity>

      {audio && (
        <View className={post.media.length > 1 ? 'mb-3' : ''}>
          <AudioPlayer uri={audio.url} durationSeconds={audio.duration_seconds} />
        </View>
      )}
      <PostPhotos media={post.media} />

      <View className="mt-3 flex-row items-center">
        <TouchableOpacity
          onPress={onLike}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityState={{ selected: post.liked }}
          accessibilityLabel={`Me gusta, ${post.likes_count}`}
          className="mr-2 h-10 flex-row items-center rounded-full bg-humo px-4"
        >
          <Ionicons name={post.liked ? 'heart' : 'heart-outline'} size={18} color={post.liked ? '#DC2626' : '#000000'} />
          <Text className="ml-1.5 text-sm font-bold text-negro">{compactNumber(post.likes_count)}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onOpen}
          disabled={!onOpen}
          activeOpacity={0.7}
          accessibilityLabel={`Comentarios, ${post.comments_count}`}
          className="h-10 flex-row items-center rounded-full bg-humo px-4"
        >
          <Ionicons name="chatbubble-outline" size={16} color="#000000" />
          <Text className="ml-1.5 text-sm font-bold text-negro">{compactNumber(post.comments_count)}</Text>
        </TouchableOpacity>
      </View>

      {children}
    </View>
  );
}
