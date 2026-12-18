// src/hooks/community/useCommunityPost.ts
import { useCallback, useEffect, useState } from 'react';
import { CommunityComment, communityService, RECENT_COMMENTS } from '@/services/community/community.service';
import { useCommunityStore } from '@/store/useCommunityStore';
import { getCommunityError } from '@/utils/community';

/** Respuestas cargadas de un comentario. */
interface Thread {
  replies: CommunityComment[];
  cursor: string | null;
}

/** Publicación abierta, con sus comentarios y respuestas. */
export const useCommunityPost = (postUid: string) => {
  const post = useCommunityStore((state) => state.posts[postUid]);
  const { putPosts, patchPost, updateRecentComments } = useCommunityStore.getState();

  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [threads, setThreads] = useState<Record<string, Thread>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [freshPost, page] = await Promise.all([
        communityService.getPost(postUid),
        communityService.getComments(postUid),
      ]);
      putPosts([freshPost]);
      setComments(page.data);
      setCursor(page.next_cursor);
      setThreads({});
      setError(null);
    } catch (err: unknown) {
      setError(getCommunityError(err, 'No pudimos cargar la publicación. Intenta de nuevo.'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [postUid, putPosts]);

  useEffect(() => {
    void load();
  }, [load]);

  const appendComments = (items: CommunityComment[]) =>
    setComments((prev) => {
      const known = new Set(prev.map((comment) => comment.uid));
      return [...prev, ...items.filter((comment) => !known.has(comment.uid))];
    });

  const loadMore = async () => {
    if (!cursor || isLoadingMore) return;
    setIsLoadingMore(true);
    try {
      const page = await communityService.getComments(postUid, { cursor });
      appendComments(page.data);
      setCursor(page.next_cursor);
    } catch {
      // Se reintenta solo al volver a llegar al final
    } finally {
      setIsLoadingMore(false);
    }
  };

  /** Trae las respuestas de un comentario, o las siguientes si ya hay algunas. */
  const loadReplies = async (parentUid: string): Promise<void> => {
    const current = threads[parentUid];
    const page = await communityService.getComments(postUid, {
      parentUid,
      cursor: current?.cursor ?? undefined,
    });
    setThreads((prev) => {
      const known = new Set(page.data.map((reply) => reply.uid));
      const previous = current ? (prev[parentUid]?.replies ?? []).filter((reply) => !known.has(reply.uid)) : [];
      return { ...prev, [parentUid]: { replies: [...previous, ...page.data], cursor: page.next_cursor } };
    });
  };

  /** Actualiza un comentario o una respuesta donde esté. */
  const patchComment = (uid: string, changes: Partial<CommunityComment>) => {
    const patch = (items: CommunityComment[]) =>
      items.map((item) => (item.uid === uid ? { ...item, ...changes } : item));

    setComments(patch);
    updateRecentComments(postUid, patch);
    setThreads((prev) =>
      Object.fromEntries(
        Object.entries(prev).map(([key, thread]) => [key, { ...thread, replies: patch(thread.replies) }])
      )
    );
  };

  const changeCommentsCount = (delta: number) => {
    const current = useCommunityStore.getState().posts[postUid]?.comments_count ?? 0;
    patchPost(postUid, { comments_count: Math.max(0, current + delta) });
  };

  const changeRepliesCount = (parentUid: string, delta: number) => {
    const change = (items: CommunityComment[]) =>
      items.map((item) =>
        item.uid === parentUid ? { ...item, replies_count: Math.max(0, item.replies_count + delta) } : item
      );
    setComments(change);
    updateRecentComments(postUid, change);
  };

  /** Quita de la pantalla un comentario ya borrado; si es principal, también sus respuestas. */
  const removeComment = (uid: string) => {
    const comment = comments.find((item) => item.uid === uid);
    changeCommentsCount(-(1 + (comment?.replies_count ?? 0)));

    if (comment) {
      const without = (items: CommunityComment[]) => items.filter((item) => item.uid !== uid);
      setComments(without);
      updateRecentComments(postUid, without);
      return;
    }

    const parentUid = Object.keys(threads).find((key) => threads[key].replies.some((reply) => reply.uid === uid));
    if (!parentUid) return;
    setThreads((prev) => ({
      ...prev,
      [parentUid]: { ...prev[parentUid], replies: prev[parentUid].replies.filter((reply) => reply.uid !== uid) },
    }));
    changeRepliesCount(parentUid, -1);
  };

  /** Lanza el error para que la barra conserve el texto. */
  const addComment = async (body: string, parentUid?: string): Promise<void> => {
    const comment = await communityService.createComment(postUid, body, parentUid);
    changeCommentsCount(1);

    if (!parentUid) {
      appendComments([comment]);
      updateRecentComments(postUid, (items) => [...items, comment].slice(-RECENT_COMMENTS));
      return;
    }

    changeRepliesCount(parentUid, 1);
    if (threads[parentUid]) {
      setThreads((prev) => ({
        ...prev,
        [parentUid]: { ...prev[parentUid], replies: [...prev[parentUid].replies, comment] },
      }));
    } else {
      // La respuesta ya se envió: si falla abrir el hilo, queda el botón "Ver respuestas"
      await loadReplies(parentUid).catch(() => {});
    }
  };

  return {
    post,
    comments,
    threads,
    isLoading,
    isRefreshing,
    isLoadingMore,
    error,
    refresh: () => {
      setIsRefreshing(true);
      void load();
    },
    retry: () => {
      setIsLoading(true);
      void load();
    },
    reload: load,
    loadMore,
    loadReplies,
    patchComment,
    addComment,
    removeComment,
  };
};
