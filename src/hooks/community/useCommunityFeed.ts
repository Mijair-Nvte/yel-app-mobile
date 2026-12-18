// src/hooks/community/useCommunityFeed.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { CommunityPost, communityService, LocalFile } from '@/services/community/community.service';
import { useCommunityStore } from '@/store/useCommunityStore';
import { getCommunityError } from '@/utils/community';

/** Grupo abierto y su muro. El muro solo se pide si la persona es miembro. */
export const useCommunityFeed = (groupUid: string) => {
  const group = useCommunityStore((state) => state.groups[groupUid]);
  const entities = useCommunityStore((state) => state.posts);
  const { putGroups, patchGroup, putPosts } = useCommunityStore.getState();

  const [uids, setUids] = useState<string[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Una respuesta vieja nunca pisa a una más nueva
  const requestIdRef = useRef(0);
  const loadedMembershipRef = useRef<string | null>(null);
  // Archivos que ya se subieron, por si hay que reintentar la publicación
  const uploadedRef = useRef(new Map<string, string>());

  const load = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      const freshGroup = await communityService.getGroup(groupUid);
      if (requestId !== requestIdRef.current) return;
      loadedMembershipRef.current = freshGroup.membership;
      putGroups([freshGroup]);
      setError(null);

      if (freshGroup.membership !== 'active') return;

      const page = await communityService.getPosts(groupUid);
      if (requestId !== requestIdRef.current) return;
      const posts = [...page.pinned, ...page.data];
      putPosts(posts);
      setUids(posts.map((post) => post.uid));
      setCursor(page.next_cursor);

      // Que falle marcar como leído no debe afectar al muro
      communityService
        .markAsRead(groupUid)
        .then(() => patchGroup(groupUid, { has_unread: false }))
        .catch(() => {});
    } catch (err: unknown) {
      if (requestId !== requestIdRef.current) return;
      setError(getCommunityError(err, 'No pudimos cargar el grupo. Intenta de nuevo.'));
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, [groupUid, patchGroup, putGroups, putPosts]);

  // Al abrir, y otra vez si cambia la membresía (por ejemplo, al unirse desde aquí)
  const membership = group?.membership;
  useEffect(() => {
    if (membership && membership === loadedMembershipRef.current) return;
    void load();
  }, [load, membership]);

  const loadMore = async () => {
    if (!cursor || isLoadingMore || isRefreshing) return;
    const requestId = requestIdRef.current;
    setIsLoadingMore(true);
    try {
      const page = await communityService.getPosts(groupUid, cursor);
      if (requestId !== requestIdRef.current) return;
      putPosts(page.data);
      setUids((prev) => [...new Set([...prev, ...page.data.map((post) => post.uid)])]);
      setCursor(page.next_cursor);
    } catch {
      // Se reintenta solo al volver a llegar al final
    } finally {
      setIsLoadingMore(false);
    }
  };

  /** Publica y lo coloca debajo de las fijadas. Lanza el error para que la barra conserve el texto. */
  const publish = async (body: string, files: LocalFile[]): Promise<void> => {
    const media = await Promise.all(
      files.map(async (file) => {
        const uid = uploadedRef.current.get(file.uri) ?? (await communityService.uploadFile(groupUid, file));
        uploadedRef.current.set(file.uri, uid);
        return uid;
      })
    );
    const post = await communityService.createPost(groupUid, body || null, media);
    uploadedRef.current.clear();
    putPosts([post]);
    setUids((prev) => {
      const firstRegular = prev.findIndex((uid) => !useCommunityStore.getState().posts[uid]?.is_pinned);
      const position = firstRegular === -1 ? prev.length : firstRegular;
      return [...prev.slice(0, position), post.uid, ...prev.slice(position)];
    });
  };

  const posts: CommunityPost[] = uids.map((uid) => entities[uid]).filter(Boolean);

  return {
    group,
    posts,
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
    loadMore,
    publish,
  };
};
