// src/hooks/blog/useBlogPosts.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import { blogService, BlogPost } from '@/services/blog/blog.service';

type LoadMode = 'initial' | 'refresh' | 'more';

const getErrorMessage = (err: unknown): string => {
  if (isAxiosError(err) && !err.response) {
    return 'No pudimos conectarnos al blog. Revisa tu conexión.';
  }
  return 'No pudimos cargar los artículos. Intenta de nuevo.';
};

export const useBlogPosts = (perPage = 10) => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Evita pedir la misma página dos veces si onEndReached se dispara seguido
  const isFetchingRef = useRef(false);

  const load = useCallback(
    async (pageToLoad: number, mode: LoadMode) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;

      if (mode === 'initial') setIsLoading(true);
      if (mode === 'refresh') setIsRefreshing(true);
      if (mode === 'more') setIsLoadingMore(true);

      try {
        setError(null);
        const result = await blogService.getPosts(pageToLoad, perPage);

        setPosts((prev) => {
          if (mode !== 'more') return result.posts;
          const existingIds = new Set(prev.map((post) => post.id));
          return [...prev, ...result.posts.filter((post) => !existingIds.has(post.id))];
        });
        setPage(result.page);
        setTotalPages(result.totalPages);
      } catch (err: unknown) {
        setError(getErrorMessage(err));
      } finally {
        isFetchingRef.current = false;
        setIsLoading(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
      }
    },
    [perPage]
  );

  useEffect(() => {
    void load(1, 'initial');
  }, [load]);

  const refresh = useCallback(() => {
    void load(1, 'refresh');
  }, [load]);

  const loadMore = useCallback(() => {
    if (page >= totalPages) return;
    void load(page + 1, 'more');
  }, [load, page, totalPages]);

  return {
    posts,
    isLoading,
    isRefreshing,
    isLoadingMore,
    hasMore: page < totalPages,
    error,
    refresh,
    loadMore,
  };
};
