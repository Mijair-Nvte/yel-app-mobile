// src/components/community/RecentComments.tsx
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CommunityComment, CommunityPost } from '@/services/community/community.service';
import { repliesLabel } from '@/utils/community';
import { CommentItem } from './CommentItem';

const LINE_COLOR = '#D4D4D4';
// Centro de la foto de cada comentario (28 px, con 8 px de margen arriba)
const AVATAR_CENTER = 22;

/** Últimos comentarios bajo una publicación del muro, unidos a ella con líneas. */
export function RecentComments({
  post,
  onOpen,
  onLike,
  onReply,
}: {
  post: CommunityPost;
  onOpen: () => void;
  onLike: (comment: CommunityComment) => void;
  /** Sin él no se muestra "Responder". */
  onReply?: (comment: CommunityComment) => void;
}) {
  const comments = post.recent_comments;
  if (comments.length === 0) return null;

  const hasMore = post.comments_count > comments.length;

  return (
    // El margen negativo iguala el ancho de los comentarios con el de la pantalla de la publicación
    <View className="-mx-5 mt-2">
      {comments.map((comment, index) => {
        const isLast = index === comments.length - 1 && !hasMore;
        return (
          <View key={comment.uid}>
            {!isLast && (
              <View className="absolute bottom-0 left-10 top-0" style={{ width: 1, backgroundColor: LINE_COLOR }} />
            )}
            <Branch height={AVATAR_CENTER} />

            <CommentItem
              comment={comment}
              isReply
              onOpen={onOpen}
              onLike={() => onLike(comment)}
              onReply={onReply && (() => onReply(comment))}
            />
            {comment.replies_count > 0 && (
              <TouchableOpacity onPress={onOpen} className="h-8 flex-row items-center pl-[104px]">
                <Ionicons name="return-down-forward" size={14} color="#8C8C8C" />
                <Text className="ml-1.5 text-xs font-bold text-negro">{repliesLabel(comment.replies_count)}</Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}

      {hasMore && (
        <TouchableOpacity onPress={onOpen} activeOpacity={0.7} className="h-11 justify-center pl-16">
          <Branch height={AVATAR_CENTER} />
          <Text className="text-sm font-bold text-primario">Ver más comentarios</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

/** Curva que sale de la línea principal hacia cada comentario. */
function Branch({ height }: { height: number }) {
  return (
    <View
      className="absolute left-10 top-0"
      style={{
        width: 18,
        height,
        borderLeftWidth: 1,
        borderBottomWidth: 1,
        borderBottomLeftRadius: 10,
        borderColor: LINE_COLOR,
      }}
    />
  );
}
