// src/store/useCommunityStore.ts
import { create } from 'zustand';
import { CommunityComment, CommunityGroup, CommunityPost } from '@/services/community/community.service';

/**
 * Grupos y publicaciones compartidos entre pantallas: un "me gusta" en el detalle
 * se ve al instante en el muro, sin volver a pedir nada. Las pantallas guardan solo los uid.
 */
interface CommunityState {
  groups: Record<string, CommunityGroup>;
  posts: Record<string, CommunityPost>;

  putGroups: (groups: CommunityGroup[]) => void;
  patchGroup: (uid: string, changes: Partial<CommunityGroup>) => void;
  putPosts: (posts: CommunityPost[]) => void;
  patchPost: (uid: string, changes: Partial<CommunityPost>) => void;
  /** Cambia los comentarios que se ven en el muro bajo una publicación. */
  updateRecentComments: (postUid: string, update: (comments: CommunityComment[]) => CommunityComment[]) => void;
  removePost: (uid: string) => void;
}

const index = <T extends { uid: string }>(items: T[]): Record<string, T> =>
  Object.fromEntries(items.map((item) => [item.uid, item]));

export const useCommunityStore = create<CommunityState>((set) => ({
  groups: {},
  posts: {},

  putGroups: (groups) => set((state) => ({ groups: { ...state.groups, ...index(groups) } })),

  patchGroup: (uid, changes) =>
    set((state) =>
      state.groups[uid] ? { groups: { ...state.groups, [uid]: { ...state.groups[uid], ...changes } } } : state
    ),

  putPosts: (posts) => set((state) => ({ posts: { ...state.posts, ...index(posts) } })),

  patchPost: (uid, changes) =>
    set((state) =>
      state.posts[uid] ? { posts: { ...state.posts, [uid]: { ...state.posts[uid], ...changes } } } : state
    ),

  updateRecentComments: (postUid, update) =>
    set((state) => {
      const post = state.posts[postUid];
      if (!post) return state;
      return { posts: { ...state.posts, [postUid]: { ...post, recent_comments: update(post.recent_comments) } } };
    }),

  removePost: (uid) =>
    set((state) => {
      const { [uid]: _removed, ...posts } = state.posts;
      return { posts };
    }),
}));
