// src/app/(app)/community-post.tsx
import React, { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { KeyboardScreen } from '@/components/common/KeyboardScreen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { StateMessage } from '@/components/common/StateMessage';
import { ActionSheet } from '@/components/community/ActionSheet';
import { CommentItem } from '@/components/community/CommentItem';
import { MessageBar } from '@/components/community/MessageBar';
import { PostCard } from '@/components/community/PostCard';
import { useCommunityPost } from '@/hooks/community/useCommunityPost';
import { toggleLike, useContentActions } from '@/hooks/community/useContentActions';
import { CommunityComment } from '@/services/community/community.service';
import { useCommunityStore } from '@/store/useCommunityStore';
import { getCommunityError, repliesLabel } from '@/utils/community';
import { Brand } from '@/constants/theme';

interface ReplyTarget {
  parentUid: string;
  name: string;
}

export default function CommunityPostScreen() {
  const router = useRouter();
  // replyTo y replyName llegan al tocar "Responder" en un comentario del muro
  const { postUid, groupUid, replyTo, replyName } = useLocalSearchParams<{
    postUid: string;
    groupUid: string;
    replyTo?: string;
    replyName?: string;
  }>();
  const detail = useCommunityPost(postUid);
  const { post, comments, threads } = detail;
  const group = useCommunityStore((state) => state.groups[groupUid]);
  const patchPost = useCommunityStore((state) => state.patchPost);
  const removePost = useCommunityStore((state) => state.removePost);

  const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(
    replyTo ? { parentUid: replyTo, name: replyName ?? '' } : null
  );
  const [loadingThread, setLoadingThread] = useState<string | null>(null);

  const actions = useContentActions({
    onDeleted: ({ type, uid }) => {
      if (type === 'posts') {
        router.back();
        removePost(uid);
      } else {
        detail.removeComment(uid);
      }
    },
    onBlocked: ({ type, uid }) => {
      if (type === 'posts') {
        router.back();
        removePost(uid);
      } else {
        void detail.reload();
      }
    },
  });

  const canComment = group?.can_comment ?? false;

  const openThread = async (commentUid: string) => {
    setLoadingThread(commentUid);
    try {
      await detail.loadReplies(commentUid);
    } catch (err: unknown) {
      Alert.alert('Comunidad', getCommunityError(err, 'No pudimos cargar las respuestas.'));
    } finally {
      setLoadingThread(null);
    }
  };

  const send = async (body: string) => {
    await detail.addComment(body, replyTarget?.parentUid);
    setReplyTarget(null);
  };

  const renderComment = (comment: CommunityComment, parentUid?: string) => (
    <CommentItem
      key={comment.uid}
      comment={comment}
      isReply={Boolean(parentUid)}
      onLike={() => toggleLike('comments', comment, detail.patchComment)}
      onReply={
        canComment
          ? () => setReplyTarget({ parentUid: parentUid ?? comment.uid, name: comment.author.name })
          : undefined
      }
      onOptions={() =>
        actions.open({
          type: 'comments',
          uid: comment.uid,
          authorName: comment.author.name,
          isMine: comment.is_mine,
          canDelete: comment.can_delete,
        })
      }
    />
  );

  const renderThread = (comment: CommunityComment) => {
    const thread = threads[comment.uid];
    const hasMore = thread ? thread.cursor !== null : comment.replies_count > 0;

    return (
      <View>
        {/* Línea que une el comentario con sus respuestas */}
        {(hasMore || thread) && <View className="absolute bottom-3 left-[38px] top-12 w-px bg-niebla" />}
        {renderComment(comment)}
        {thread?.replies.map((reply) => renderComment(reply, comment.uid))}
        {hasMore && (
          <TouchableOpacity
            onPress={() => openThread(comment.uid)}
            disabled={loadingThread !== null}
            className="h-9 flex-row items-center pl-16"
          >
            {loadingThread === comment.uid ? (
              <ActivityIndicator size="small" color={Brand.primary} />
            ) : (
              <Text className="text-xs font-bold text-negro">
                {thread ? 'Ver más respuestas' : repliesLabel(comment.replies_count)}
              </Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderContent = () => {
    if (detail.error) {
      return (
        <StateMessage
          icon="cloud-offline-outline"
          message={detail.error}
          actionLabel="Reintentar"
          onAction={detail.retry}
        />
      );
    }
    if (!post) return <ActivityIndicator size="large" color={Brand.primary} className="mt-10" />;

    return (
      <FlatList
        data={comments}
        keyExtractor={(comment) => comment.uid}
        renderItem={({ item }) => renderThread(item)}
        ListHeaderComponent={
          <View className="mb-2">
            <PostCard
              post={post}
              onLike={() => toggleLike('posts', post, patchPost)}
              onOptions={() =>
                actions.open({
                  type: 'posts',
                  uid: post.uid,
                  authorName: post.author.name,
                  isMine: post.is_mine,
                  canDelete: post.can_delete,
                })
              }
            />
          </View>
        }
        ListEmptyComponent={
          detail.isLoading ? (
            <ActivityIndicator color={Brand.primary} className="mt-6" />
          ) : (
            <Text className="mt-6 text-center text-sm font-medium text-gris">
              {canComment ? 'Sé la primera persona en comentar.' : 'Aún no hay comentarios.'}
            </Text>
          )
        }
        ListFooterComponent={detail.isLoadingMore ? <ActivityIndicator color={Brand.primary} className="my-4" /> : undefined}
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onEndReached={detail.loadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl refreshing={detail.isRefreshing} onRefresh={detail.refresh} tintColor={Brand.primary} />
        }
      />
    );
  };

  return (
    <KeyboardScreen>
      <ScreenHeader title="Publicación" subtitle={group?.name} />
      <View className="flex-1">{renderContent()}</View>

      {post &&
        !detail.error &&
        (canComment ? (
          <MessageBar
            placeholder={replyTarget ? 'Escribe una respuesta...' : 'Escribe un comentario...'}
            maxLength={2000}
            replyingTo={replyTarget?.name}
            onCancelReply={() => setReplyTarget(null)}
            onSend={send}
          />
        ) : (
          <Text className="border-t border-niebla px-6 py-4 text-center text-sm font-medium text-gris">
            No tienes permiso para comentar en este grupo.
          </Text>
        ))}

      <ActionSheet sheet={actions.sheet} onClose={actions.close} />
    </KeyboardScreen>
  );
}
