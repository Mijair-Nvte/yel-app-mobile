// src/app/(app)/community-group.tsx
import React, { useRef } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { KeyboardScreen } from '@/components/common/KeyboardScreen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { StateMessage } from '@/components/common/StateMessage';
import { ActionSheet } from '@/components/community/ActionSheet';
import { CommunityAvatar, stableKey } from '@/components/community/CommunityAvatar';
import { JoinButton } from '@/components/community/JoinButton';
import { MessageBar } from '@/components/community/MessageBar';
import { PostCard } from '@/components/community/PostCard';
import { RecentComments } from '@/components/community/RecentComments';
import { useCommunityFeed } from '@/hooks/community/useCommunityFeed';
import { toggleLike, useContentActions } from '@/hooks/community/useContentActions';
import { CommunityComment, CommunityGroup, CommunityPost, LocalFile } from '@/services/community/community.service';
import { useCommunityStore } from '@/store/useCommunityStore';
import { membersLabel } from '@/utils/community';
import { Brand } from '@/constants/theme';

/** Lo que ve quien todavía no es miembro. */
function GroupPreview({ group }: { group: CommunityGroup }) {
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="h-44 bg-humo">
        {group.cover_url && (
          <Image
            source={{ uri: group.cover_url, cacheKey: stableKey(group.cover_url) }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
          />
        )}
      </View>
      <View className="-mt-11 px-6">
        <View className="self-start rounded-full border-4 border-blanco">
          <CommunityAvatar name={group.name} url={group.cover_url} size={80} cacheKey={stableKey(group.cover_url)} />
        </View>
        <Text className="mt-3 text-2xl font-black text-negro">{group.name}</Text>
        <Text className="mt-1 text-sm font-semibold text-gris">
          {membersLabel(group)} · {group.join_policy === 'open' ? 'Grupo abierto' : 'Entrada con aprobación'}
        </Text>
        {group.description ? (
          <Text className="mb-2 mt-4 text-[15px] leading-[22px] text-carbon">{group.description}</Text>
        ) : null}
        <View className="mt-5">
          {/* Al unirse, esta misma pantalla pasa a mostrar el muro */}
          <JoinButton group={group} size="large" onOpen={() => {}} />
        </View>
      </View>
    </ScrollView>
  );
}

export default function CommunityGroupScreen() {
  const router = useRouter();
  const { groupUid } = useLocalSearchParams<{ groupUid: string }>();
  const feed = useCommunityFeed(groupUid);
  const { group, posts } = feed;
  const patchPost = useCommunityStore((state) => state.patchPost);
  const updateRecentComments = useCommunityStore((state) => state.updateRecentComments);
  const removePost = useCommunityStore((state) => state.removePost);
  const listRef = useRef<FlatList<CommunityPost>>(null);

  const actions = useContentActions({
    onDeleted: ({ uid }) => removePost(uid),
    onBlocked: feed.refresh,
  });

  const openInfo = () => router.push({ pathname: '/community-info', params: { groupUid } });

  const openPost = (post: CommunityPost, replyTo?: CommunityComment) =>
    router.push({
      pathname: '/community-post',
      params: { postUid: post.uid, groupUid, ...(replyTo && { replyTo: replyTo.uid, replyName: replyTo.author.name }) },
    });

  const likeComment = (post: CommunityPost, comment: CommunityComment) =>
    toggleLike('comments', comment, (uid, changes) =>
      updateRecentComments(post.uid, (items) =>
        items.map((item) => (item.uid === uid ? { ...item, ...changes } : item))
      )
    );

  const publish = async (body: string, files: LocalFile[]) => {
    await feed.publish(body, files);
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  const isMember = group?.membership === 'active';

  const renderContent = () => {
    if (feed.error && posts.length === 0) {
      return (
        <StateMessage
          icon="cloud-offline-outline"
          message={feed.error}
          actionLabel="Reintentar"
          onAction={feed.retry}
        />
      );
    }
    if (!group) return <ActivityIndicator size="large" color={Brand.primary} className="mt-10" />;
    if (!isMember) return <GroupPreview group={group} />;

    return (
      <FlatList
        ref={listRef}
        data={posts}
        keyExtractor={(post) => post.uid}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onOpen={() => openPost(item)}
            onLike={() => toggleLike('posts', item, patchPost)}
            onOptions={() =>
              actions.open({
                type: 'posts',
                uid: item.uid,
                authorName: item.author.name,
                isMine: item.is_mine,
                canDelete: item.can_delete,
              })
            }
          >
            <RecentComments
              post={item}
              onOpen={() => openPost(item)}
              onLike={(comment) => likeComment(item, comment)}
              onReply={group.can_comment ? (comment) => openPost(item, comment) : undefined}
            />
          </PostCard>
        )}
        ListEmptyComponent={
          feed.isLoading ? (
            <ActivityIndicator size="large" color={Brand.primary} className="mt-10" />
          ) : (
            <StateMessage
              icon="chatbubbles-outline"
              message={
                group.can_post
                  ? 'Aún no hay publicaciones. Escribe la primera aquí abajo.'
                  : 'Aún no hay publicaciones. Aquí verás lo que comparta el equipo.'
              }
            />
          )
        }
        ListFooterComponent={feed.isLoadingMore ? <ActivityIndicator color={Brand.primary} className="my-6" /> : undefined}
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onEndReached={feed.loadMore}
        onEndReachedThreshold={0.4}
        refreshControl={<RefreshControl refreshing={feed.isRefreshing} onRefresh={feed.refresh} tintColor={Brand.primary} />}
      />
    );
  };

  return (
    <KeyboardScreen>
      <ScreenHeader
        title={group?.name ?? 'Grupo'}
        subtitle={group ? membersLabel(group) : undefined}
        onPressTitle={isMember ? openInfo : undefined}
        right={
          isMember && (
            <TouchableOpacity
              onPress={openInfo}
              accessibilityLabel="Información del grupo"
              className="h-11 w-11 items-center justify-center rounded-full bg-humo"
            >
              <Ionicons name="information" size={22} color="#000000" />
            </TouchableOpacity>
          )
        }
      />

      <View className="flex-1">{renderContent()}</View>

      {isMember && group.can_post && (
        <MessageBar placeholder="Escribe al grupo..." maxLength={5000} allowMedia onSend={publish} />
      )}

      <ActionSheet sheet={actions.sheet} onClose={actions.close} />
    </KeyboardScreen>
  );
}
