import React, {useEffect, useMemo, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useHistory, useLocation} from '@docusaurus/router';
import Layout from '@theme/Layout';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowRight,
  ArrowUpRight,
  Bold,
  BookOpen,
  ClipboardCheck,
  Code2,
  FileText,
  Heading2,
  Image,
  Italic,
  Link2,
  List,
  LoaderCircle,
  Megaphone,
  MessageCircle,
  MessagesSquare,
  Pin,
  Plus,
  Quote,
  Search,
  Send,
  ThumbsUp,
  X,
} from 'lucide-react';

import CommunityAvatar, {communityDisplayName, type CommunityUser} from '@site/src/components/community/CommunityAvatar';
import {fetchCurrentSub2ApiUser, sub2ApiFetch, subscribeToSub2ApiAuth, type Sub2ApiUser} from '@site/src/lib/sub2api-auth';
import {
  createHackstartContentComment,
  fetchHackstartCommunityFeed,
  resolveHackadminUrl,
  setHackstartContentLike,
  type CommunityFeedAnnouncement,
  type CommunityFeedItem,
} from '@site/src/lib/communityComments';
import styles from './styles.module.css';

type User = CommunityUser & {id: number};
type Topic = {id: number; name: string; slug: string; description: string; color: string; post_count: number};
type PostType = 'discussion' | 'announcement' | 'article';
type Post = {
  id: number;
  title: string;
  content?: string;
  post_type?: PostType;
  pinned: boolean;
  topic?: Topic;
  can_edit?: boolean;
};

const VALID_KINDS = new Set(['all', 'checkin', 'comment', 'official', 'discussion']);

function formatDate(value: string) {
  return new Intl.DateTimeFormat('zh-CN', {year: 'numeric', month: 'short', day: 'numeric'}).format(new Date(value));
}

function relativeTime(value?: string) {
  if (!value) return '';
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return '';
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 60) return '刚刚';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 14) return `${days} 天前`;
  return formatDate(value);
}

const maxCommunityImageBytes = 100 * 1024;
const communityImageScaleSteps = [1, 0.86, 0.72, 0.58, 0.44, 0.32];
const communityImageQualitySteps = [0.9, 0.82, 0.74, 0.66, 0.58, 0.5, 0.42, 0.34];

function readFileAsDataURL(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error || new Error('读取图片失败'));
    reader.readAsDataURL(file);
  });
}

function loadImage(dataURL: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('无法解析图片'));
    image.src = dataURL;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('图片压缩失败'))), 'image/webp', quality);
  });
}

async function prepareCommunityImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) throw new Error('请选择图片文件');
  if (file.type === 'image/gif') {
    if (file.size > maxCommunityImageBytes) throw new Error('GIF 图片必须在 100KB 以内');
    return file;
  }
  const image = await loadImage(await readFileAsDataURL(file));
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('当前浏览器无法处理图片');

  const initialScale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
  for (const step of communityImageScaleSteps) {
    const scale = initialScale * step;
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.width = width;
    canvas.height = height;
    context.clearRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    for (const quality of communityImageQualitySteps) {
      const blob = await canvasToBlob(canvas, quality);
      if (blob.size <= maxCommunityImageBytes) {
        const baseName = file.name.replace(/\.[^.]+$/, '') || 'community-image';
        return new File([blob], `${baseName}.webp`, {type: 'image/webp'});
      }
    }
  }
  throw new Error('无法将图片压缩到 100KB 以内，请换一张更小的图片');
}

function kindMeta(kind: CommunityFeedItem['kind']) {
  switch (kind) {
    case 'checkin':
      return {label: 'Workshop 打卡', className: styles.kindCheckin, Icon: ClipboardCheck};
    case 'comment':
      return {label: '小册评论', className: styles.kindComment, Icon: BookOpen};
    case 'announcement':
      return {label: '官方通知', className: styles.kindAnnouncement, Icon: Megaphone};
    case 'article':
      return {label: '官方文章', className: styles.kindArticle, Icon: FileText};
    default:
      return {label: '自由发帖', className: styles.kindDiscussion, Icon: MessagesSquare};
  }
}

export default function CommunityPage(): React.ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const {search} = useLocation();
  const history = useHistory();
  const initialParams = new URLSearchParams(search);
  const editId = Number(initialParams.get('edit'));
  const apiBase = String(siteConfig.customFields?.communityApiBaseUrl || 'https://hackadmin.hackweek.org/api/hackstart/community');
  const hackadminBase = String(siteConfig.customFields?.hackadminApiBaseUrl || 'https://hackadmin.hackweek.org');

  const [kind, setKind] = useState<string>(() => {
    const k = initialParams.get('kind') || 'all';
    return VALID_KINDS.has(k) ? k : 'all';
  });
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState(initialParams.get('topic') || '');
  const [query, setQuery] = useState(initialParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState((initialParams.get('q') || '').trim());
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<CommunityFeedItem[]>([]);
  const [announcements, setAnnouncements] = useState<CommunityFeedAnnouncement[]>([]);
  const [stats, setStats] = useState({
    checkin_count: 0,
    comment_count: 0,
    official_count: 0,
    discussion_count: 0,
    total_count: 0,
  });
  const [totalItems, setTotalItems] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [currentUser, setCurrentUser] = useState<Sub2ApiUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Inline interactions
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyBusy, setReplyBusy] = useState<Record<string, boolean>>({});
  const [lightboxUrl, setLightboxUrl] = useState('');

  // Composer modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<'write' | 'preview'>('write');
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [topicId, setTopicId] = useState(0);
  const [postType, setPostType] = useState<PostType>('discussion');
  const [pinned, setPinned] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editorError, setEditorError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState('');
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const loginHref = `/login/?redirect=${encodeURIComponent(typeof window === 'undefined' ? '/community/' : window.location.pathname + window.location.search)}`;

  useEffect(() => {
    const params = new URLSearchParams(search);
    const nextKind = params.get('kind') || 'all';
    if (VALID_KINDS.has(nextKind) && nextKind !== kind) {
      setKind(nextKind);
      setPage(1);
    }
    const nextTopic = params.get('topic') || '';
    if (nextTopic !== selectedTopic) {
      setSelectedTopic(nextTopic);
      setPage(1);
    }
  }, [search]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const loadTopics = () =>
    fetch(`${apiBase}/topics`, {headers: {Accept: 'application/json'}})
      .then((res) => (res.ok ? (res.json() as Promise<{items: Topic[]}>) : Promise.reject(new Error('无法读取主题'))))
      .then((body) => setTopics(body.items || []))
      .catch(() => undefined);

  const loadFeed = (signal?: AbortSignal) => {
    setLoading(true);
    setError('');
    return fetchHackstartCommunityFeed(
      apiBase,
      {
        kind,
        topic: kind === 'discussion' ? selectedTopic : '',
        search: debouncedQuery,
        page,
      },
      signal,
    )
      .then((body) => {
        setItems(body.items || []);
        setAnnouncements(body.announcements || []);
        if (body.stats) setStats(body.stats);
        setPages(Math.max(1, body.pagination?.pages || 1));
        setTotalItems(typeof body.pagination?.total === 'number' ? body.pagination.total : (body.items || []).length);
        if (body.viewer) {
          setIsAdmin(Boolean(body.viewer.is_admin));
        }
      })
      .catch((reason) => {
        if (!(reason instanceof DOMException && reason.name === 'AbortError')) {
          setError(reason instanceof Error ? reason.message : '读取社区动态失败');
        }
      })
      .finally(() => {
        if (!signal?.aborted) setLoading(false);
      });
  };

  useEffect(() => {
    void loadTopics();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadFeed(controller.signal);
    return () => controller.abort();
  }, [page, debouncedQuery, selectedTopic, kind]);

  useEffect(() => {
    let mounted = true;
    const syncAuth = () => {
      void fetchCurrentSub2ApiUser()
        .then((user) => {
          if (!mounted) return;
          setCurrentUser(user);
          if (!user) setIsAdmin(false);
        })
        .catch(() => {
          if (!mounted) return;
          setCurrentUser(null);
          setIsAdmin(false);
        });
    };
    syncAuth();
    const unsubscribe = subscribeToSub2ApiAuth(syncAuth);
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const hasUnsavedDraft = useMemo(() => {
    if (!editorOpen) return false;
    if (editingPost) {
      return title !== editingPost.title || content !== (editingPost.content || '');
    }
    return Boolean(title.trim() || content.trim());
  }, [content, editingPost, editorOpen, title]);

  function requestCloseEditor() {
    if (saving) return;
    if (hasUnsavedDraft && typeof window !== 'undefined' && !window.confirm('当前内容尚未发布，确定要关闭编辑器吗？')) {
      return;
    }
    setEditorOpen(false);
    setEditorError('');
  }

  useEffect(() => {
    if (!editorOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') requestCloseEditor();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [editorOpen, hasUnsavedDraft, saving]);

  useEffect(() => {
    if (editorOpen && !topicId && topics.length > 0) {
      setTopicId(topics[0].id);
    }
  }, [editorOpen, topicId, topics]);

  function selectKind(nextKind: string) {
    setKind(nextKind);
    if (nextKind !== 'discussion') setSelectedTopic('');
    setPage(1);
    const params = new URLSearchParams();
    if (nextKind !== 'all') params.set('kind', nextKind);
    const next = params.toString();
    history.push(next ? `/community/?${next}` : '/community/');
  }

  function selectTopic(slug: string) {
    setSelectedTopic(slug);
    setPage(1);
    const params = new URLSearchParams({kind: 'discussion'});
    if (slug) params.set('topic', slug);
    history.push(`/community/?${params.toString()}`);
  }

  const selectedTopicObject = useMemo(() => topics.find((t) => t.id === topicId), [topicId, topics]);

  function openCreate(defaultType: PostType = 'discussion') {
    if (!currentUser) {
      window.location.assign(loginHref);
      return;
    }
    setError('');
    setEditorError('');
    setEditorTab('write');
    setEditingPost(null);
    setTitle('');
    setContent('');
    setPostType(isAdmin ? defaultType : 'discussion');
    setPinned(isAdmin && defaultType === 'announcement');
    setImageUploadError('');
    setTopicId(topics[0]?.id || 0);
    setEditorOpen(true);
  }

  function openEdit(post: Post) {
    setEditorError('');
    setEditorTab('write');
    setEditingPost(post);
    setTitle(post.title);
    setContent(post.content || '');
    setPostType(post.post_type || 'discussion');
    setPinned(Boolean(post.pinned));
    setImageUploadError('');
    setTopicId(post.topic?.id || topics[0]?.id || 0);
    setEditorOpen(true);
  }

  useEffect(() => {
    if (!currentUser || !Number.isInteger(editId) || editId < 1) return;
    let active = true;
    void sub2ApiFetch(`${apiBase}/posts/${editId}`, {headers: {Accept: 'application/json'}})
      .then(async (response) => {
        if (!response.ok) throw new Error('读取待编辑帖子失败');
        const post = await response.json() as Post;
        if (!post.can_edit) throw new Error('你没有编辑此帖子的权限');
        if (active) openEdit(post);
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : '读取待编辑帖子失败');
      });
    return () => {
      active = false;
    };
  }, [apiBase, editId, currentUser?.id]);

  function insertMarkdown(before: string, after = '') {
    const textarea = document.getElementById('community-markdown-editor') as HTMLTextAreaElement | null;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.slice(start, end);
    const replacement = selected || '文本';
    const next = `${content.slice(0, start)}${before}${replacement}${after}${content.slice(end)}`;
    setContent(next);
    window.requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + before.length + replacement.length + after.length;
      textarea.setSelectionRange(cursor, cursor);
    });
  }

  function insertImageMarkdown(url: string) {
    const textarea = document.getElementById('community-markdown-editor') as HTMLTextAreaElement | null;
    const start = textarea?.selectionStart ?? content.length;
    const end = textarea?.selectionEnd ?? content.length;
    const prefix = start > 0 && content[start - 1] !== '\n' ? '\n' : '';
    const suffix = end < content.length && content[end] !== '\n' ? '\n' : '';
    const markdown = `${prefix}![图片](${url})${suffix}`;
    setContent(`${content.slice(0, start)}${markdown}${content.slice(end)}`);
    window.requestAnimationFrame(() => {
      textarea?.focus();
      const cursor = start + markdown.length;
      textarea?.setSelectionRange(cursor, cursor);
    });
  }

  async function uploadEditorImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadingImage(true);
    setImageUploadError('');
    try {
      const prepared = await prepareCommunityImage(file);
      const form = new FormData();
      form.append('file', prepared);
      const response = await sub2ApiFetch(`${apiBase}/media`, {
        method: 'POST',
        headers: {Accept: 'application/json'},
        body: form,
      });
      const body = await response.json().catch(() => ({})) as {url?: string; message?: string};
      if (!response.ok || !body.url) throw new Error(body.message || '上传图片失败');
      insertImageMarkdown(body.url);
    } catch (reason) {
      setImageUploadError(reason instanceof Error ? reason.message : '上传图片失败');
    } finally {
      setUploadingImage(false);
    }
  }

  async function savePost(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setEditorError('');
    try {
      const path = editingPost ? `${apiBase}/posts/${editingPost.id}` : `${apiBase}/posts`;
      const payload: Record<string, unknown> = {
        title: title.trim(),
        content,
        topic_id: topicId,
        post_type: isAdmin ? postType : 'discussion',
      };
      if (isAdmin) payload.pinned = pinned;
      const response = await sub2ApiFetch(path, {
        method: editingPost ? 'PATCH' : 'POST',
        headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => ({})) as {message?: string};
      if (!response.ok) throw new Error(body.message || '保存帖子失败');
      setEditorOpen(false);
      setPage(1);
      await loadFeed();
    } catch (reason) {
      setEditorError(reason instanceof Error ? reason.message : '保存帖子失败');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleLike(item: CommunityFeedItem) {
    if (!currentUser) {
      window.location.assign(loginHref);
      return;
    }
    const nextLiked = !item.liked;
    setItems((prev) =>
      prev.map((row) =>
        row.feed_id === item.feed_id
          ? {...row, liked: nextLiked, like_count: Math.max(0, (row.like_count || 0) + (nextLiked ? 1 : -1))}
          : row,
      ),
    );
    try {
      const res = await setHackstartContentLike(hackadminBase, {
        target_type: item.like_target_type,
        target_id: item.id,
        liked: nextLiked,
      });
      setItems((prev) =>
        prev.map((row) =>
          row.feed_id === item.feed_id ? {...row, liked: res.liked, like_count: res.like_count} : row,
        ),
      );
    } catch {
      void loadFeed();
    }
  }

  async function handleInlineReply(event: React.FormEvent, item: CommunityFeedItem) {
    event.preventDefault();
    if (!currentUser) {
      window.location.assign(loginHref);
      return;
    }
    const text = (replyDrafts[item.feed_id] || '').trim();
    if (!text || replyBusy[item.feed_id]) return;
    setReplyBusy((prev) => ({...prev, [item.feed_id]: true}));
    try {
      const created = await createHackstartContentComment(
        hackadminBase,
        item.kind === 'comment'
          ? {parent_id: item.id, content: text}
          : {
              target_type: item.comment_target_type || 'workshop_submission',
              target_key: item.comment_target_key || `ws:${item.id}`,
              content: text,
            },
      );
      setReplyDrafts((prev) => ({...prev, [item.feed_id]: ''}));
      setItems((prev) =>
        prev.map((row) =>
          row.feed_id === item.feed_id
            ? {
                ...row,
                comments: [...(row.comments || []), created],
                comment_count: (row.comment_count || 0) + 1,
              }
            : row,
        ),
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '发表回复失败');
    } finally {
      setReplyBusy((prev) => ({...prev, [item.feed_id]: false}));
    }
  }

  const pillarTabs = [
    {key: 'all', label: '全部动态', count: stats.total_count, Icon: MessagesSquare},
    {key: 'checkin', label: 'Workshop 打卡', count: stats.checkin_count, Icon: ClipboardCheck},
    {key: 'comment', label: '小册评论', count: stats.comment_count, Icon: BookOpen},
    {key: 'official', label: '通知与文章', count: stats.official_count, Icon: Megaphone},
    {key: 'discussion', label: '自由发帖', count: stats.discussion_count, Icon: FileText},
  ];

  return (
    <Layout title="社区 · HackStart" description="HackStart 社区：Workshop 打卡、小册评论、官方通知文章与自由交流">
      <main className={styles.shell}>
        <section className={styles.content}>
          <header className={styles.header}>
            <div className={styles.headerCopy}>
              <p className={styles.kicker}>HACKSTART COMMUNITY</p>
              <h1 className={styles.headerLabel}><MessagesSquare aria-hidden="true" />学习社区</h1>
              <p className={styles.headerLead}>以 Workshop 打卡与小册章节评论为主力，聚合官方通知、精选文章与同学自由交流。</p>
            </div>
            <div className={styles.headerActions}>
              <Link className={styles.secondaryButton} to="/workshop/tasks/">
                <ClipboardCheck size={15} aria-hidden="true" />去 Workshop 打卡
              </Link>
              {currentUser ? (
                <button type="button" className={styles.primaryButton} onClick={() => openCreate('discussion')}>
                  <Plus aria-hidden="true" />{isAdmin ? '发布通知 / 帖子' : '自定义发帖'}
                </button>
              ) : (
                <Link className={styles.primaryButton} to={loginHref}>
                  登录后发帖 <ArrowRight aria-hidden="true" />
                </Link>
              )}
            </div>
          </header>

          {announcements.length > 0 && (
            <section className={styles.noticeStrip} aria-label="官方通知">
              <div className={styles.noticeStripHead}>
                <Megaphone size={14} aria-hidden="true" /> 官方通知
              </div>
              <div className={styles.noticeList}>
                {announcements.map((notice) => (
                  <Link key={notice.id} to={`/community/post/?id=${notice.id}`} className={styles.noticeLink}>
                    <span>{notice.pinned ? '📌 ' : ''}{notice.title}</span>
                    <small>{relativeTime(notice.updated_at || notice.created_at)}</small>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <nav className={styles.pillarTabs} aria-label="社区内容分类">
            {pillarTabs.map((tab) => {
              const Icon = tab.Icon;
              return (
                <button
                  key={tab.key}
                  type="button"
                  className={`${styles.pillarTab} ${kind === tab.key ? styles.pillarTabActive : ''}`}
                  onClick={() => selectKind(tab.key)}>
                  <Icon size={15} aria-hidden="true" />
                  {tab.label}
                  <span className={styles.pillarCount}>{tab.count}</span>
                </button>
              );
            })}
          </nav>

          {kind === 'discussion' && topics.length > 0 && (
            <aside className={styles.topicRail}>
              <button
                type="button"
                className={`${styles.topicItem} ${!selectedTopic ? styles.topicActive : ''}`}
                onClick={() => selectTopic('')}>
                全部主题<span>{topics.reduce((sum, t) => sum + t.post_count, 0)}</span>
              </button>
              {topics.map((topic) => (
                <button
                  type="button"
                  key={topic.id}
                  className={`${styles.topicItem} ${selectedTopic === topic.slug ? styles.topicActive : ''}`}
                  onClick={() => selectTopic(topic.slug)}>
                  <i style={{background: topic.color}} />{topic.name}<span>{topic.post_count}</span>
                </button>
              ))}
            </aside>
          )}

          <div className={styles.layout}>
            <section className={styles.feed}>
              <div className={styles.feedToolbar}>
                <label className={styles.search}>
                  <Search aria-hidden="true" />
                  <input
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setPage(1);
                    }}
                    placeholder="搜索 Workshop 打卡、小册评论、通知文章或作者"
                    aria-label="搜索社区内容"
                  />
                  {query && (
                    <button
                      type="button"
                      className={styles.searchClear}
                      aria-label="清空搜索"
                      onClick={() => {
                        setQuery('');
                        setPage(1);
                      }}>
                      <X aria-hidden="true" />
                    </button>
                  )}
                </label>
                <span>{loading ? '正在加载' : `共 ${totalItems} 条动态`}</span>
              </div>

              {error && <p className={styles.error} role="alert">{error}</p>}
              {loading && items.length === 0 && (
                <div className={styles.loading}><LoaderCircle className={styles.spin} />正在读取社区动态</div>
              )}
              {!loading && items.length === 0 && (
                <div className={styles.empty}>
                  <MessagesSquare />
                  <strong>还没有相关动态</strong>
                  <span>完成一个 Workshop 打卡、在小册章节下评论，或发布你的分享吧。</span>
                </div>
              )}

              <div className={styles.feedStream}>
                {items.map((item) => {
                  const meta = kindMeta(item.kind);
                  const KindIcon = meta.Icon;
                  const isPost = item.kind === 'announcement' || item.kind === 'article' || item.kind === 'discussion';
                  const commentsExpanded = Boolean(openComments[item.feed_id]);
                  const cardClass = [
                    styles.feedCard,
                    item.kind === 'announcement' ? styles.feedCardAnnouncement : '',
                    item.kind === 'article' ? styles.feedCardArticle : '',
                  ].filter(Boolean).join(' ');

                  return (
                    <article key={item.feed_id} className={cardClass}>
                      <div className={styles.feedCardHead}>
                        <div className={styles.feedAuthor}>
                          <CommunityAvatar className={styles.postAvatar} user={item.author} />
                          <div>
                            <div className={styles.feedAuthorNameRow}>
                              <strong>{communityDisplayName(item.author)}</strong>
                              {item.author?.is_admin && <span className={styles.adminBadge}>官方</span>}
                              {item.pinned && (
                                <span className={styles.kindBadge} style={{background: 'rgba(217,119,6,0.14)', color: '#b45309'}}>
                                  <Pin size={11} /> 置顶
                                </span>
                              )}
                            </div>
                            <span className={styles.feedMetaTime}>{relativeTime(item.updated_at || item.created_at)}</span>
                          </div>
                        </div>
                        <span className={`${styles.kindBadge} ${meta.className}`}>
                          <KindIcon size={12} aria-hidden="true" />
                          {meta.label}
                        </span>
                      </div>

                      {!isPost && item.source?.url && (
                        <Link to={item.source.url} className={styles.sourceContext}>
                          <span>{item.source.label ? `${item.source.label} · ` : ''}{item.source.title || item.title}</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </Link>
                      )}

                      {isPost && (
                        <Link to={`/community/post/?id=${item.id}`} className={styles.feedTitleLink}>
                          {item.title}
                        </Link>
                      )}

                      <div className={styles.feedBody}>
                        {isPost ? (
                          <p>{item.excerpt}</p>
                        ) : (
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.content}</ReactMarkdown>
                        )}
                      </div>

                      {item.screenshots && item.screenshots.length > 0 && (
                        <div className={styles.screenshotGrid}>
                          {item.screenshots.map((src, idx) => {
                            const fullUrl = resolveHackadminUrl(hackadminBase, src);
                            return (
                              <button
                                key={`${item.feed_id}-shot-${idx}`}
                                type="button"
                                className={styles.screenshotThumb}
                                onClick={() => setLightboxUrl(fullUrl)}
                                aria-label="放大查看打卡截图">
                                <img src={fullUrl} alt="" loading="lazy" />
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {item.admin_comment && (
                        <div className={styles.adminNoteBox}>
                          <strong>助教点评：</strong>{item.admin_comment}
                        </div>
                      )}

                      <div className={styles.feedFooter}>
                        <div className={styles.feedActions}>
                          <button
                            type="button"
                            className={`${styles.feedActionBtn} ${item.liked ? styles.feedActionBtnActive : ''}`}
                            onClick={() => void handleToggleLike(item)}>
                            <ThumbsUp size={14} aria-hidden="true" /> {item.like_count || 0}
                          </button>

                          {isPost ? (
                            <Link to={`/community/post/?id=${item.id}`} className={styles.feedActionBtn}>
                              <MessageCircle size={14} aria-hidden="true" /> {item.comment_count || 0} 条回复
                            </Link>
                          ) : (
                            <button
                              type="button"
                              className={`${styles.feedActionBtn} ${commentsExpanded ? styles.feedActionBtnActive : ''}`}
                              onClick={() =>
                                setOpenComments((prev) => ({...prev, [item.feed_id]: !prev[item.feed_id]}))
                              }>
                              <MessageCircle size={14} aria-hidden="true" /> {item.comment_count || 0} 条互动
                            </button>
                          )}
                        </div>

                        {isPost ? (
                          <Link to={`/community/post/?id=${item.id}`} className={styles.feedActionBtn}>
                            阅读全文 <ArrowUpRight size={13} aria-hidden="true" />
                          </Link>
                        ) : item.source?.url ? (
                          <Link to={item.source.url} className={styles.feedActionBtn}>
                            {item.kind === 'checkin' ? '查看 Workshop' : '回到对应章节'} <ArrowUpRight size={13} aria-hidden="true" />
                          </Link>
                        ) : null}
                      </div>

                      {!isPost && (commentsExpanded || (item.comments && item.comments.length > 0)) && (
                        <div className={styles.inlineComments}>
                          {(item.comments || []).map((rep) => (
                            <div key={rep.id} className={styles.inlineCommentRow}>
                              <strong>{communityDisplayName(rep.author)}</strong>
                              {rep.author?.is_admin && <span className={styles.adminBadge}>官方</span>}{' '}
                              <span>{rep.content}</span>
                              <time>{relativeTime(rep.created_at)}</time>
                            </div>
                          ))}

                          {commentsExpanded && (
                            <form className={styles.inlineReplyForm} onSubmit={(e) => void handleInlineReply(e, item)}>
                              <input
                                value={replyDrafts[item.feed_id] || ''}
                                onChange={(e) =>
                                  setReplyDrafts((prev) => ({...prev, [item.feed_id]: e.target.value}))
                                }
                                maxLength={4000}
                                placeholder={currentUser ? '写下你的回复或鼓励…' : '登录后参与互动回复…'}
                              />
                              <button
                                type="submit"
                                className={styles.secondaryButton}
                                disabled={replyBusy[item.feed_id] || !(replyDrafts[item.feed_id] || '').trim()}>
                                <Send size={13} /> 回复
                              </button>
                            </form>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {pages > 1 && (
                <div className={styles.pagination}>
                  <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>上一页</button>
                  <span>{page} / {pages}</span>
                  <button type="button" disabled={page >= pages} onClick={() => setPage((value) => value + 1)}>下一页</button>
                </div>
              )}
            </section>
          </div>
        </section>

        {lightboxUrl && (
          <div className={styles.lightboxOverlay} onClick={() => setLightboxUrl('')} role="dialog" aria-modal="true">
            <img src={lightboxUrl} alt="打卡截图大图" />
          </div>
        )}

        {editorOpen && (
          <div
            className={styles.overlay}
            role="dialog"
            aria-modal="true"
            aria-label={editingPost ? '编辑内容' : '发布内容'}
            onClick={(event) => {
              if (event.target === event.currentTarget) requestCloseEditor();
            }}>
            <form className={styles.editor} onSubmit={(e) => void savePost(e)}>
              <header>
                <div>
                  <p className={styles.kicker}>{editingPost ? 'EDIT POST' : 'NEW POST'}</p>
                  <h2>{editingPost ? '编辑内容' : isAdmin ? '发布社区内容' : '自定义发帖'}</h2>
                </div>
                <button type="button" className={styles.iconButton} title="关闭" aria-label="关闭编辑器" onClick={requestCloseEditor}><X /></button>
              </header>
              {editorError && <p className={styles.editorError} role="alert">{editorError}</p>}

              {isAdmin && (
                <div className={styles.adminPostTypeBar}>
                  <div className={styles.adminPostTypeBtns}>
                    {([
                      ['discussion', '自由讨论'],
                      ['announcement', '官方通知'],
                      ['article', '官方文章'],
                    ] as const).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        className={postType === key ? styles.topicPillActive : styles.topicPill}
                        onClick={() => {
                          setPostType(key);
                          if (key === 'announcement') setPinned(true);
                        }}>
                        {label}
                      </button>
                    ))}
                  </div>
                  <label className={styles.pinToggleLabel}>
                    <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
                    置顶显示
                  </label>
                </div>
              )}

              <label>
                标题
                <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} required placeholder="清晰描述你想发布的通知、文章或问题" />
              </label>

              <div className={styles.topicPicker}>
                <span>主题</span>
                <div>
                  {topics.map((topic) => (
                    <button
                      type="button"
                      key={topic.id}
                      className={topicId === topic.id ? styles.topicPillActive : styles.topicPill}
                      onClick={() => setTopicId(topic.id)}>
                      <i style={{background: topic.color}} />{topic.name}
                    </button>
                  ))}
                </div>
                {selectedTopicObject && <small>{selectedTopicObject.description}</small>}
              </div>

              <div className={styles.editorMobileTabs} role="tablist" aria-label="编辑器视图切换">
                <button type="button" role="tab" aria-selected={editorTab === 'write'} className={editorTab === 'write' ? styles.editorMobileTabActive : undefined} onClick={() => setEditorTab('write')}>编辑正文</button>
                <button type="button" role="tab" aria-selected={editorTab === 'preview'} className={editorTab === 'preview' ? styles.editorMobileTabActive : undefined} onClick={() => setEditorTab('preview')}>效果预览</button>
              </div>

              <div className={styles.editorGrid} data-mobile-tab={editorTab}>
                <label className={styles.editorWritePane}>
                  Markdown 正文
                  <div className={styles.markdownEditor}>
                    <div className={styles.markdownToolbar} aria-label="Markdown 工具栏">
                      <button type="button" title="粗体" onClick={() => insertMarkdown('**', '**')}><Bold /></button>
                      <button type="button" title="斜体" onClick={() => insertMarkdown('*', '*')}><Italic /></button>
                      <button type="button" title="标题" onClick={() => insertMarkdown('## ')}><Heading2 /></button>
                      <button type="button" title="代码" onClick={() => insertMarkdown('`', '`')}><Code2 /></button>
                      <button type="button" title="链接" onClick={() => insertMarkdown('[', '](https://)')}><Link2 /></button>
                      <button type="button" title="引用" onClick={() => insertMarkdown('> ')}><Quote /></button>
                      <button type="button" title="列表" onClick={() => insertMarkdown('- ')}><List /></button>
                      <button type="button" title={uploadingImage ? '图片上传中' : '上传图片'} disabled={uploadingImage} onClick={() => imageInputRef.current?.click()}>
                        {uploadingImage ? <LoaderCircle className={styles.spin} /> : <Image />}
                      </button>
                      <input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(event) => void uploadEditorImage(event)} />
                    </div>
                    {imageUploadError && <span className={styles.editorUploadError}>{imageUploadError}</span>}
                    <textarea id="community-markdown-editor" value={content} onChange={(event) => setContent(event.target.value)} rows={15} required placeholder="# 你的问题或经验&#10;&#10;支持 Markdown 和 GFM 语法" />
                  </div>
                </label>
                <div className={`${styles.preview} ${styles.editorPreviewPane}`}>
                  <span>预览</span>
                  <div className={styles.markdown}><ReactMarkdown remarkPlugins={[remarkGfm]}>{content || '输入正文后将在这里预览。'}</ReactMarkdown></div>
                </div>
              </div>

              <footer>
                <span>{content.length} / 50000</span>
                <div>
                  <button type="button" className={styles.secondaryButton} onClick={requestCloseEditor}>取消</button>
                  <button type="submit" className={styles.primaryButton} disabled={saving || uploadingImage || !topics.length}>
                    {saving ? <LoaderCircle className={styles.spin} /> : <Send />}
                    {editingPost ? (saving ? '保存中' : '保存修改') : (saving ? '发布中' : '立即发布')}
                  </button>
                </div>
              </footer>
            </form>
          </div>
        )}
      </main>
    </Layout>
  );
}
