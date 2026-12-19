import {sub2ApiFetch} from '@site/src/lib/sub2api-auth';

export type CommentAuthor = {
  id: number;
  username?: string;
  nickname?: string;
  avatar_url?: string;
  role?: string;
  is_admin?: boolean;
};

export type ContentCommentItem = {
  id: number;
  site_code: string;
  target_type: 'booklet_chapter' | 'doc_page' | 'workshop_submission';
  target_key: string;
  booklet_code: string;
  booklet_title: string;
  target_title: string;
  target_url: string;
  content: string;
  status: 'visible' | 'hidden';
  pinned: boolean;
  parent_id?: number | null;
  like_count: number;
  liked: boolean;
  reply_count?: number;
  replies?: ContentCommentItem[];
  can_edit?: boolean;
  can_delete?: boolean;
  can_pin?: boolean;
  created_at: string;
  updated_at: string;
  author?: CommentAuthor;
  reply_to_user?: CommentAuthor;
};

export type ContentCommentsResponse = {
  items: ContentCommentItem[];
  total_count: number;
  pagination: {
    page: number;
    per_page: number;
    total: number;
    pages: number;
  };
};

export type FeedSource = {
  type: string;
  code?: string;
  label?: string;
  title?: string;
  url?: string;
  color?: string;
  repo_url?: string;
};

export type CommunityFeedItem = {
  feed_id: string;
  kind: 'checkin' | 'comment' | 'announcement' | 'article' | 'discussion';
  id: number;
  pinned: boolean;
  featured: boolean;
  title: string;
  content: string;
  excerpt: string;
  created_at: string;
  updated_at: string;
  author?: CommentAuthor;
  source?: FeedSource;
  screenshots?: string[];
  admin_comment?: string;
  like_target_type: 'content_comment' | 'workshop_submission' | 'hackway_lab_checkin' | 'community_post';
  like_count: number;
  liked: boolean;
  comment_target_type?: string;
  comment_target_key?: string;
  comment_count: number;
  comments?: ContentCommentItem[];
  post_type?: 'discussion' | 'announcement' | 'article';
  view_count?: number;
  topic?: {id: number; name: string; slug: string; color?: string};
  can_edit?: boolean;
  can_delete?: boolean;
};

export type CommunityFeedAnnouncement = {
  id: number;
  title: string;
  excerpt: string;
  post_type: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
  author?: CommentAuthor;
};

export type CommunityFeedResponse = {
  announcements: CommunityFeedAnnouncement[];
  stats: {
    checkin_count: number;
    comment_count: number;
    official_count: number;
    discussion_count: number;
    total_count: number;
  };
  items: CommunityFeedItem[];
  viewer?: {authenticated: boolean; is_admin: boolean};
  pagination: {
    page: number;
    per_page: number;
    total: number;
    pages: number;
  };
};

export function resolveHackadminUrl(hackadminBase: string, raw?: string): string {
  const value = String(raw || '').trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  const base = hackadminBase.replace(/\/+$/, '');
  return value.startsWith('/') ? `${base}${value}` : `${base}/${value}`;
}

async function parseJsonOrThrow<T>(response: Response, fallback: string): Promise<T> {
  const body = await response.json().catch(() => ({})) as T & {message?: string};
  if (!response.ok) {
    throw new Error(body.message || fallback);
  }
  return body;
}

export async function fetchHackstartContentComments(
  hackadminBase: string,
  params: {target_type?: string; target_key: string; page?: number; per_page?: number; sort?: string},
): Promise<ContentCommentsResponse> {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.set(k, String(v));
  });
  const base = hackadminBase.replace(/\/+$/, '');
  const res = await sub2ApiFetch(`${base}/api/hackstart/comments?${query}`, {
    headers: {Accept: 'application/json'},
  });
  return parseJsonOrThrow<ContentCommentsResponse>(res, '读取评论失败');
}

export async function createHackstartContentComment(
  hackadminBase: string,
  payload: {
    target_type?: string;
    target_key?: string;
    booklet_code?: string;
    booklet_title?: string;
    target_title?: string;
    target_url?: string;
    content: string;
    parent_id?: number;
  },
): Promise<ContentCommentItem> {
  const base = hackadminBase.replace(/\/+$/, '');
  const res = await sub2ApiFetch(`${base}/api/hackstart/comments`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', Accept: 'application/json'},
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<ContentCommentItem>(res, '发表评论失败');
}

export async function updateHackstartContentComment(
  hackadminBase: string,
  id: number,
  payload: {content?: string; pinned?: boolean; status?: string},
): Promise<ContentCommentItem> {
  const base = hackadminBase.replace(/\/+$/, '');
  const res = await sub2ApiFetch(`${base}/api/hackstart/comments/${id}`, {
    method: 'PATCH',
    headers: {'Content-Type': 'application/json', Accept: 'application/json'},
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<ContentCommentItem>(res, '更新评论失败');
}

export async function deleteHackstartContentComment(hackadminBase: string, id: number): Promise<void> {
  const base = hackadminBase.replace(/\/+$/, '');
  const res = await sub2ApiFetch(`${base}/api/hackstart/comments/${id}`, {
    method: 'DELETE',
    headers: {Accept: 'application/json'},
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as {message?: string};
    throw new Error(body.message || '删除评论失败');
  }
}

export async function fetchMyHackstartContentComments(
  hackadminBase: string,
  page = 1,
): Promise<{items: ContentCommentItem[]; pagination: {page: number; pages: number; total: number}}> {
  const base = hackadminBase.replace(/\/+$/, '');
  const res = await sub2ApiFetch(`${base}/api/hackstart/comments/mine?page=${page}`, {
    headers: {Accept: 'application/json'},
  });
  return parseJsonOrThrow(res, '读取我的评论失败');
}

export async function setHackstartContentLike(
  hackadminBase: string,
  payload: {target_type: string; target_id: number; liked: boolean},
): Promise<{liked: boolean; like_count: number}> {
  const base = hackadminBase.replace(/\/+$/, '');
  const res = await sub2ApiFetch(`${base}/api/hackstart/likes`, {
    method: 'PUT',
    headers: {'Content-Type': 'application/json', Accept: 'application/json'},
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res, '点赞操作失败');
}

export async function fetchHackstartCommunityFeed(
  communityApiBase: string,
  params: {kind?: string; topic?: string; search?: string; page?: number; per_page?: number},
  signal?: AbortSignal,
): Promise<CommunityFeedResponse> {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.set(k, String(v));
  });
  const base = communityApiBase.replace(/\/+$/, '');
  const res = await sub2ApiFetch(`${base}/feed?${query}`, {
    headers: {Accept: 'application/json'},
    signal,
  });
  return parseJsonOrThrow<CommunityFeedResponse>(res, '读取社区动态失败');
}
