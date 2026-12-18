// src/services/community/community.service.ts
import { api } from '@/services/api';

export type MemberRole = 'admin' | 'moderator' | 'member';
export type ContentType = 'posts' | 'comments';
export type ReportReason = 'spam' | 'abuse' | 'sexual' | 'misinformation' | 'other';

export interface CommunityGroup {
  uid: string;
  name: string;
  description: string | null;
  cover_url: string | null;
  join_policy: 'open' | 'approval' | 'invite';
  members_count: number;
  posts_count: number;
  last_post_at: string | null;
  membership: 'none' | 'pending' | 'active' | 'banned';
  role: MemberRole | null;
  can_post: boolean;
  can_comment: boolean;
  has_unread: boolean;
}

export interface CommunityAuthor {
  name: string;
  avatar_url: string | null;
  role: MemberRole;
}

export interface CommunityMedia {
  uid: string;
  kind: 'image' | 'audio' | 'video' | 'file';
  url: string;
  duration_seconds: number | null;
}

/** Cuántos comentarios muestra cada publicación en el muro (igual que en el backend). */
export const RECENT_COMMENTS = 5;

export interface CommunityPost {
  uid: string;
  body: string | null;
  is_pinned: boolean;
  published_at: string;
  edited_at: string | null;
  author: CommunityAuthor;
  media: CommunityMedia[];
  comments_count: number;
  recent_comments: CommunityComment[];
  likes_count: number;
  liked: boolean;
  is_mine: boolean;
  can_delete: boolean;
}

export interface CommunityComment {
  uid: string;
  body: string;
  created_at: string;
  author: CommunityAuthor;
  replies_count: number;
  likes_count: number;
  liked: boolean;
  is_mine: boolean;
  can_delete: boolean;
}

export interface BlockedPerson {
  id: number;
  name: string;
  avatar_url: string | null;
}

/** Foto elegida o audio grabado en el teléfono, listo para subir. */
export interface LocalFile {
  uri: string;
  mimeType: string;
  fileName: string;
  /** Solo audio */
  durationSeconds?: number;
}

export interface CursorPage<T> {
  data: T[];
  next_cursor: string | null;
}

interface LikeResult {
  liked: boolean;
  likes_count: number;
}

const BASE = `/academy/companies/${process.env.EXPO_PUBLIC_COMPANY_UID}/community`;

const unwrap = async <T>(request: Promise<{ data: { data: T } }>): Promise<T> => (await request).data.data;

export const communityService = {
  // ---------- Grupos ----------
  getGroups: () => unwrap<CommunityGroup[]>(api.get(`${BASE}/groups`)),

  getGroup: (groupUid: string) => unwrap<CommunityGroup>(api.get(`${BASE}/groups/${groupUid}`)),

  join: (groupUid: string) => unwrap<CommunityGroup>(api.post(`${BASE}/groups/${groupUid}/join`)),

  /** Salir del grupo o cancelar la solicitud. */
  leave: (groupUid: string) => unwrap<CommunityGroup>(api.post(`${BASE}/groups/${groupUid}/leave`)),

  markAsRead: async (groupUid: string): Promise<void> => {
    await api.post(`${BASE}/groups/${groupUid}/read`);
  },

  // ---------- Publicaciones ----------
  getPosts: async (
    groupUid: string,
    cursor?: string
  ): Promise<CursorPage<CommunityPost> & { pinned: CommunityPost[] }> =>
    (await api.get(`${BASE}/groups/${groupUid}/posts`, { params: { cursor } })).data,

  getPost: (postUid: string) => unwrap<CommunityPost>(api.get(`${BASE}/posts/${postUid}`)),

  createPost: (groupUid: string, body: string | null, media: string[]) =>
    unwrap<CommunityPost>(api.post(`${BASE}/groups/${groupUid}/posts`, { body, media })),

  /** Sube el archivo directo al almacenamiento privado y devuelve el uid para adjuntarlo. */
  uploadFile: async (groupUid: string, file: LocalFile): Promise<string> => {
    const { uid, upload_url } = await unwrap<{ uid: string; upload_url: string }>(
      api.post(`${BASE}/groups/${groupUid}/media`, {
        file_name: file.fileName,
        mime_type: file.mimeType,
        duration_seconds: file.durationSeconds,
      })
    );

    // `fetch` y no `api`: el enlace ya va firmado y no debe llevar el token de la app
    const content = await (await fetch(file.uri)).arrayBuffer();
    const response = await fetch(upload_url, {
      method: 'PUT',
      headers: { 'Content-Type': file.mimeType },
      body: content,
    });
    if (!response.ok) throw new Error('upload_failed');

    return uid;
  },

  // ---------- Comentarios ----------
  /** Con `parentUid` trae las respuestas de ese comentario. */
  getComments: async (
    postUid: string,
    { cursor, parentUid }: { cursor?: string; parentUid?: string } = {}
  ): Promise<CursorPage<CommunityComment>> =>
    (await api.get(`${BASE}/posts/${postUid}/comments`, { params: { cursor, parent: parentUid } })).data,

  createComment: (postUid: string, body: string, parentUid?: string) =>
    unwrap<CommunityComment>(api.post(`${BASE}/posts/${postUid}/comments`, { body, parent: parentUid })),

  // ---------- Publicaciones y comentarios ----------
  setLike: (type: ContentType, uid: string, liked: boolean) =>
    unwrap<LikeResult>(liked ? api.put(`${BASE}/${type}/${uid}/like`) : api.delete(`${BASE}/${type}/${uid}/like`)),

  remove: async (type: ContentType, uid: string): Promise<void> => {
    await api.delete(`${BASE}/${type}/${uid}`);
  },

  report: async (type: ContentType, uid: string, reason: ReportReason): Promise<void> => {
    await api.post(`${BASE}/${type}/${uid}/report`, { reason });
  },

  blockAuthor: async (type: ContentType, uid: string): Promise<void> => {
    await api.post(`${BASE}/${type}/${uid}/block-author`);
  },

  getBlocked: () => unwrap<BlockedPerson[]>(api.get(`${BASE}/blocks`)),

  unblock: async (blockId: number): Promise<void> => {
    await api.delete(`${BASE}/blocks/${blockId}`);
  },
};
