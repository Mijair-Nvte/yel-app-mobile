// src/components/community/CommentItem.tsx
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { renderLinkedText } from '@/components/common/linkedText';
import { CommunityComment } from '@/services/community/community.service';
import { compactNumber, shortTime } from '@/utils/community';
import { AuthorName } from './AuthorName';
import { CommunityAvatar } from './CommunityAvatar';

/** Comentario o respuesta. */
export function CommentItem({
  comment,
  isReply = false,
  onLike,
  onReply,
  onOptions,
  onOpen,
}: {
  comment: CommunityComment;
  isReply?: boolean;
  onLike: () => void;
  /** Sin él no se muestra "Responder" (la persona no puede comentar). */
  onReply?: () => void;
  /** Sin él no se muestra el menú "···". */
  onOptions?: () => void;
  /** En el muro: texto recortado que abre la publicación al tocarlo. */
  onOpen?: () => void;
}) {
  return (
    <View className={`flex-row py-2 pr-3 ${isReply ? 'pl-16' : 'pl-5'}`}>
      <CommunityAvatar name={comment.author.name} url={comment.author.avatar_url} size={isReply ? 28 : 36} />

      <View className="ml-3 flex-1">
        <AuthorName author={comment.author} time={shortTime(comment.created_at)} />
        <Text
          onPress={onOpen}
          numberOfLines={onOpen ? 3 : undefined}
          className="mt-0.5 text-[15px] leading-[21px] text-carbon"
        >
          {renderLinkedText(comment.body)}
        </Text>

        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={onLike}
            accessibilityRole="button"
            accessibilityState={{ selected: comment.liked }}
            accessibilityLabel={`Me gusta, ${comment.likes_count}`}
            className="h-9 flex-row items-center pr-5"
          >
            <Ionicons
              name={comment.liked ? 'heart' : 'heart-outline'}
              size={16}
              color={comment.liked ? '#DC2626' : '#8C8C8C'}
            />
            {comment.likes_count > 0 && (
              <Text className="ml-1 text-xs font-bold text-grafito">{compactNumber(comment.likes_count)}</Text>
            )}
          </TouchableOpacity>
          {onReply && (
            <TouchableOpacity onPress={onReply} className="h-9 justify-center pr-5">
              <Text className="text-xs font-bold text-grafito">Responder</Text>
            </TouchableOpacity>
          )}
          {onOptions && (
            <TouchableOpacity
              onPress={onOptions}
              accessibilityLabel="Opciones del comentario"
              className="h-9 w-9 items-center justify-center"
            >
              <Ionicons name="ellipsis-horizontal" size={16} color="#8C8C8C" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}
