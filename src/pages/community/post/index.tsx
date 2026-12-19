import React, {useEffect, useMemo, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useLocation} from '@docusaurus/router';
import Layout from '@theme/Layout';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {Bookmark, Check, ChevronRight, Eye, LoaderCircle, MessageCircle, Pencil, Send, Share2, ThumbsUp} from 'lucide-react';

import CommunityAvatar, {communityDisplayName, type CommunityUser} from '@site/src/components/community/CommunityAvatar';
import {fetchCurrentSub2ApiUser, sub2ApiFetch, subscribeToSub2ApiAuth, type Sub2ApiUser} from '@site/src/lib/sub2api-auth';
import {setHackstartContentLike} from '@site/src/lib/communityComments';
import styles from '../styles.module.css';

type User = CommunityUser & {id: number; is_admin?: boolean};
type Topic = {id: number; name: string; slug: string; color: string};
type Comment = {id: number; content: string; created_at: string; author?: User};
type Post = {id: number; title: string; content?: string; post_type?: 'discussion' | 'announcement' | 'article'; view_count: number; comment_count: number; like_count?: number; liked?: boolean; created_at: string; updated_at: string; author?: User; topic?: Topic; comments?: Comment[]; can_edit?: boolean};

const LEGACY_FAVORITES_KEY = 'hackstart_community_favorites';

function favoritesStorageKey(userId?: number | string) {
  return userId ? `${LEGACY_FAVORITES_KEY}_${userId}` : LEGACY_FAVORITES_KEY;
}

function formatDate(value?: string) {
  if (!value) return '未知时间';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '未知时间';
  return new Intl.DateTimeFormat('zh-CN', {year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit'}).format(parsed);
}

function readFavorites(userId?: number | string) {
  if (typeof window === 'undefined') return [];
  try {
    const key = favoritesStorageKey(userId);
    const raw = window.localStorage.getItem(key) ?? window.localStorage.getItem(LEGACY_FAVORITES_KEY) ?? '[]';
    const values = JSON.parse(raw) as unknown;
    return Array.isArray(values) ? values.map(Number).filter(Number.isFinite) : [];
  } catch {
    return [];
  }
}

export default function CommunityPostPage(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const {search} = useLocation();
  const apiBase = String(siteConfig.customFields?.communityApiBaseUrl || '');
  const hackadminBase = String(siteConfig.customFields?.hackadminApiBaseUrl || 'https://hackadmin.hackweek.org');
  const postId = useMemo(() => Number(new URLSearchParams(search).get('id')), [search]);
  const [post, setPost] = useState<Post | null>(null);
  const [currentUser, setCurrentUser] = useState<Sub2ApiUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState('');
  const [posting, setPosting] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setFavorited(readFavorites(currentUser?.id).includes(postId));
  }, [currentUser?.id, postId]);

  useEffect(() => {
    let mounted = true;
    if (!Number.isInteger(postId) || postId < 1) {
      setError('帖子链接无效');
      setLoading(false);
      return () => { mounted = false; };
    }
    setLoading(true);
    setError('');
    void sub2ApiFetch(`${apiBase}/posts/${postId}`, {headers: {Accept: 'application/json'}})
      .then((response) => response.ok ? response.json() as Promise<Post> : Promise.reject(new Error('帖子不存在')))
      .then((body) => mounted && setPost(body))
      .catch((reason) => mounted && setError(reason instanceof Error ? reason.message : '读取帖子失败'))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [apiBase, postId]);

  useEffect(() => {
    let mounted = true;
    const syncAuth = () => void fetchCurrentSub2ApiUser().then((user) => mounted && setCurrentUser(user)).catch(() => mounted && setCurrentUser(null));
    syncAuth();
    const unsubscribe = subscribeToSub2ApiAuth(syncAuth);
    return () => { mounted = false; unsubscribe(); };
  }, []);

  function toggleFavorite() {
    const next = new Set(readFavorites(currentUser?.id));
    if (next.has(postId)) next.delete(postId);
    else next.add(postId);
    const serialized = JSON.stringify([...next]);
    window.localStorage.setItem(favoritesStorageKey(currentUser?.id), serialized);
    if (!currentUser?.id) window.localStorage.setItem(LEGACY_FAVORITES_KEY, serialized);
    setFavorited(next.has(postId));
  }

  async function copyLink() {
    try {
      await navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  }

  async function submitComment(event: React.FormEvent) {
    event.preventDefault();
    if (!post || !comment.trim()) return;
    setPosting(true);
    setCommentError('');
    try {
      const response = await sub2ApiFetch(`${apiBase}/posts/${post.id}/comments`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        body: JSON.stringify({content: comment}),
      });
      const body = await response.json().catch(() => ({})) as {message?: string};
      if (!response.ok) throw new Error(body.message || '发表评论失败，请稍后重试');
      setComment('');
      const refreshed = await sub2ApiFetch(`${apiBase}/posts/${post.id}`, {headers: {Accept: 'application/json'}});
      if (refreshed.ok) setPost(await refreshed.json() as Post);
    } catch (reason) {
      setCommentError(reason instanceof Error ? reason.message : '发表评论失败，请稍后重试');
    } finally {
      setPosting(false);
    }
  }

  const loginHref = `/login/?redirect=${encodeURIComponent(typeof window === 'undefined' ? '/community/' : window.location.pathname + window.location.search)}`;

  async function toggleLike() {
    if (!post) return;
    if (!currentUser) {
      window.location.assign(loginHref);
      return;
    }
    const nextLiked = !post.liked;
    setPost((prev) => prev ? {...prev, liked: nextLiked, like_count: Math.max(0, (prev.like_count || 0) + (nextLiked ? 1 : -1))} : prev);
    try {
      const res = await setHackstartContentLike(hackadminBase, {target_type: 'community_post', target_id: post.id, liked: nextLiked});
      setPost((prev) => prev ? {...prev, liked: res.liked, like_count: res.like_count} : prev);
    } catch {
      // Keep UI responsive
    }
  }

  const postTypeLabel = post?.post_type === 'announcement' ? '官方通知' : post?.post_type === 'article' ? '官方文章' : '社区讨论';

  return <Layout title={post ? `${post.title} · HackStart 社区` : '社区帖子 · HackStart'} description="HackStart 社区帖子详情">
    <main className={styles.postPage}>
      <section className={styles.postPageContent}>
        {loading ? <div className={styles.postState}><LoaderCircle className={styles.spin} /><span>正在读取帖子</span></div> : error || !post ? <div className={styles.postState}><MessageCircle /><strong>{error || '帖子不存在'}</strong><Link to="/community/">返回社区</Link></div> : <article className={styles.postArticle}>
          <nav className={styles.postBreadcrumb} aria-label="面包屑"><Link to="/community/">社区</Link><ChevronRight /><span>{post.topic?.name || '讨论'}</span></nav>
          <header className={styles.postArticleHeader}>
            <div style={{display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap'}}>
              <span className={`${styles.kindBadge} ${post.post_type === 'announcement' ? styles.kindAnnouncement : post.post_type === 'article' ? styles.kindArticle : styles.kindDiscussion}`}>{postTypeLabel}</span>
              <span className={styles.topicBadge} style={{'--topic-color': post.topic?.color || '#0f766e'} as React.CSSProperties}>{post.topic?.name || '社区'}</span>
            </div>
            <h1>{post.title}</h1>
            <div className={styles.postArticleMeta}><span className={styles.postAuthor}><CommunityAvatar className={styles.postAuthorAvatar} user={post.author} /><strong>{communityDisplayName(post.author)}</strong>{post.author?.is_admin && <span className={styles.adminBadge}>官方</span>}</span><span>发布于 {formatDate(post.created_at)}</span><span><Eye />{post.view_count} 次查看</span></div>
          </header>
          <div className={styles.postArticleBody}><div className={styles.markdown}><ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content || ''}</ReactMarkdown></div></div>
          <div className={styles.postArticleActions}>
            <button type="button" data-active={Boolean(post.liked)} onClick={() => void toggleLike()}><ThumbsUp />{post.like_count || 0} 赞</button>
            <button type="button" data-active={favorited} onClick={toggleFavorite}><Bookmark />{favorited ? '已收藏' : '收藏'}</button>
            <button type="button" onClick={() => void copyLink()}>{copied ? <Check /> : <Share2 />}{copied ? '链接已复制' : '分享帖子'}</button>
            {currentUser && post.can_edit && <Link className={styles.postActionLink} to={`/community/?edit=${post.id}`}><Pencil size={14} />编辑帖子</Link>}
            <span className={styles.postArticleStats}><MessageCircle /> {post.comment_count} 条回复</span>
          </div>
          <section className={styles.postComments}>
            <div className={styles.postCommentsHeader}><h2>全部回复 <span>{post.comments?.length || 0}</span></h2></div>
            {post.comments?.map((item) => (
              <article className={styles.postComment} key={item.id}>
                <CommunityAvatar className={styles.postCommentAvatar} user={item.author} />
                <div>
                  <div className={styles.postCommentTop}>
                    <strong>{communityDisplayName(item.author)}</strong>
                    <time>{formatDate(item.created_at)}</time>
                  </div>
                  <div className={`${styles.markdown} ${styles.commentMarkdown}`}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.content}</ReactMarkdown>
                  </div>
                </div>
              </article>
            ))}
            {currentUser ? (
              <form className={styles.postCommentFormWrap} onSubmit={submitComment}>
                {commentError && <p className={styles.error} role="alert">{commentError}</p>}
                <div className={styles.postCommentForm}>
                  <textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={4000} placeholder="写下你的回复（支持 Markdown 代码块）" required />
                  <button type="submit" disabled={posting || !comment.trim()}><Send />{posting ? '发送中' : '发表评论'}</button>
                </div>
              </form>
            ) : (
              <p className={styles.postLoginHint}>登录后参与讨论。<Link to={loginHref}>立即登录</Link></p>
            )}
          </section>
        </article>}
      </section>
    </main>
  </Layout>;
}
