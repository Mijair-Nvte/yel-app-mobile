// src/app/(app)/(tabs)/blog.tsx
import React, { useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { useBlogPosts } from '@/hooks/blog/useBlogPosts';
import { BlogPost } from '@/services/blog/blog.service';

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
};

const openPost = async (post: BlogPost): Promise<void> => {
  try {
    await WebBrowser.openBrowserAsync(post.url, {
      controlsColor: '#000000',
      toolbarColor: '#FFFFFF',
      dismissButtonStyle: 'close',
      enableBarCollapsing: true,
      showTitle: true,
    });
  } catch {
    Alert.alert('Error', 'No pudimos abrir el artículo. Intenta de nuevo.');
  }
};

// Primer artículo: tarjeta grande
function FeaturedPostCard({ post }: { post: BlogPost }) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => openPost(post)}
      className="mb-8 overflow-hidden rounded-3xl border border-niebla bg-blanco"
    >
      <View className="h-52 bg-humo">
        {post.imageUrl ? (
          <Image
            source={{ uri: post.imageUrl }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View className="h-full w-full items-center justify-center">
            <Ionicons name="newspaper-outline" size={36} color="#8C8C8C" />
          </View>
        )}

        <View className="absolute left-3 top-3 rounded-full bg-negro px-3 py-1">
          <Text className="text-[11px] font-extrabold uppercase tracking-wider text-blanco">
            Lo más reciente
          </Text>
        </View>
      </View>

      <View className="p-5">
        <Text className="mb-2 text-xs font-bold uppercase tracking-wide text-gris">
          {post.category ? `${post.category} · ` : ''}
          {formatDate(post.date)}
        </Text>
        <Text className="mb-2 text-xl font-extrabold leading-tight tracking-tight text-negro" numberOfLines={3}>
          {post.title}
        </Text>
        {post.excerpt ? (
          <Text className="mb-4 text-sm leading-relaxed text-gris" numberOfLines={3}>
            {post.excerpt}
          </Text>
        ) : null}

        <View className="flex-row items-center">
          <Text className="mr-1.5 text-sm font-bold text-negro">Leer artículo</Text>
          <Ionicons name="arrow-forward" size={16} color="#000000" />
        </View>
      </View>
    </TouchableOpacity>
  );
}

// Resto de artículos: fila compacta
function PostRow({ post }: { post: BlogPost }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => openPost(post)}
      className="mb-5 flex-row items-center"
    >
      <View className="mr-4 h-24 w-24 overflow-hidden rounded-2xl bg-humo">
        {post.imageUrl ? (
          <Image
            source={{ uri: post.imageUrl }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View className="h-full w-full items-center justify-center">
            <Ionicons name="newspaper-outline" size={24} color="#8C8C8C" />
          </View>
        )}
      </View>

      <View className="flex-1">
        <Text className="mb-1 text-[11px] font-bold uppercase tracking-wide text-gris" numberOfLines={1}>
          {post.category ? `${post.category} · ` : ''}
          {formatDate(post.date)}
        </Text>
        <Text className="mb-1 text-base font-extrabold leading-snug tracking-tight text-negro" numberOfLines={3}>
          {post.title}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default function BlogScreen() {
  const { posts, isLoading, isRefreshing, isLoadingMore, hasMore, error, refresh, loadMore } = useBlogPosts();

  const renderItem = useCallback(
    ({ item, index }: { item: BlogPost; index: number }) =>
      index === 0 ? <FeaturedPostCard post={item} /> : <PostRow post={item} />,
    []
  );

  const header = (
    <View>
      <Text className="mb-1 text-3xl font-black tracking-tight text-negro">Blog</Text>
      <Text className="mb-6 text-base font-medium text-gris">Ideas y guías para crecer con claridad.</Text>
    </View>
  );

  const renderEmpty = () => {
    if (isLoading) {
      return <ActivityIndicator size="large" color="#000000" className="mt-10" />;
    }

    if (error) {
      return (
        <View className="mt-10 items-center">
          <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-humo">
            <Ionicons name="cloud-offline-outline" size={24} color="#000000" />
          </View>
          <Text className="mb-5 text-center text-sm font-medium text-gris">{error}</Text>
          <TouchableOpacity
            onPress={refresh}
            activeOpacity={0.85}
            className="h-11 items-center justify-center rounded-full bg-negro px-6"
          >
            <Text className="text-sm font-bold text-blanco">Reintentar</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View className="mt-10 items-center">
        <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-humo">
          <Ionicons name="newspaper-outline" size={24} color="#000000" />
        </View>
        <Text className="text-center text-sm font-medium text-gris">Aún no hay artículos publicados.</Text>
      </View>
    );
  };

  const renderFooter = () => {
    if (isLoadingMore) {
      return <ActivityIndicator color="#000000" className="my-6" />;
    }
    if (posts.length > 0 && !hasMore) {
      return <Text className="my-6 text-center text-xs font-medium text-gris">Has llegado al final.</Text>;
    }
    return null;
  };

  return (
    <ScreenWrapper statusBarStyle="dark" backgroundColor="#FFFFFF">
      <FlatList
        data={posts}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor="#000000" />}
      />
    </ScreenWrapper>
  );
}
