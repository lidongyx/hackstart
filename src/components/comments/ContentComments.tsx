import React, {useCallback, useEffect, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useLocation} from '@docusaurus/router';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowUpRight,
  CornerDownRight,
  LoaderCircle,
  MessageCircle,
  Pencil,
  Pin,
  Send,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import CommunityAvatar, {communityDisplayName} from '@site/src/components/community/CommunityAvatar';
import {fetchCurrentSub2ApiUser, subscribeToSub2ApiAuth, type Sub2ApiUser} from '@site/src/lib/sub2api-auth';
import {
  createHackstartContentComment,
  deleteHackstartContentComment,
  fetchHackstartContentComments,
  setHackstartContentLike,
  updateHackstartContentComment,
  type ContentCommentItem,
} from '@site/src/lib/communityComments';
import styles from './ContentComments.module.css';

function formatTime(value?: string) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (diffSec < 60) return '刚刚';
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min} 分钟前`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour} 小时前`;
  const day = Math.floor(hour / 24);
  if (day < 14) return `${day} 天前`;
  return new Intl.DateTimeFormat('zh-CN', {year: 'numeric', month: 'short', day: 'numeric'}).format(d);
}

type Props = {
  targetType?: 'booklet_chapter' | 'doc_page' | 'workshop_submission';
  targetKey: string;
  bookletCode?: string;
  bookletTitle?: string;
  targetTitle?: string;
  targetUrl?: string;
  heading?: string;
  subtitle?: string;
};

export default function ContentComments({
  targetType = 'booklet_chapter',
  targetKey,
  bookletCode = '',
  bookletTitle = '',
  targetTitle = '',
  targetUrl = '',
  heading = '章节评论与笔记',
  subtitle = '记录本章收获、提出疑问或补充实战经验——评论会同步呈现在 HackStart 社区。',
}: Props): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const location = useLocation();
  const hackadminBase = String(siteConfig.customFields?.hackadminApiBaseUrl || 'https://hackadmin.hackweek.org');

  const [currentUser, setCurrentUser] = useState<Sub2ApiUser | null>(null);
  const [items, setItems] = useState<ContentCommentItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [sort, setSort] = useState<'latest' | 'oldest'>('latest');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const [draft, setDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [replyTarget, setReplyTarget] = useState<{rootId: number; parentId: number; nickname: string} | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replySubmitting, setReplySubmitting] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  const decodedKey = (() => {
    try {
      return decodeURIComponent(targetKey || location.pathname);
    } catch {
      return targetKey || location.pathname;
    }
  })();
  const resolvedUrl = targetUrl || location.pathname;
  const loginHref = `/login/?redirect=${encodeURIComponent(typeof window === 'undefined' ? resolvedUrl : window.location.pathname + window.location.search)}`;

  useEffect(() => {
    let mounted = true;
    const syncAuth = () => {
      void fetchCurrentSub2ApiUser()
        .then((u) => mounted && setCurrentUser(u))
        .catch(() => mounted && setCurrentUser(null));
    };
    syncAuth();
    const unsub = subscribeToSub2ApiAuth(syncAuth);
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  const loadComments = useCallback(async (nextPage = 1, append = false, nextSort: 'latest' | 'oldest' = sort) => {
    if (!decodedKey) return;
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError('');
    try {
      const data = await fetchHackstartContentComments(hackadminBase, {
        target_type: targetType,
        target_key: decodedKey,
        page: nextPage,
        per_page: 20,
        sort: nextSort,
      });
      const list = data.items || [];
      setItems((prev) => (append ? [...prev, ...list] : list));
      setTotalCount(Number(data.total_count ?? list.length));
      setPage(nextPage);
      setPages(Math.max(1, data.pagination?.pages || 1));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '读取评论失败，请稍后重试。');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [decodedKey, hackadminBase, sort, targetType]);

  useEffect(() => {
    setItems([]);
    setPage(1);
    setReplyTarget(null);
    setEditingId(null);
    void loadComments(1, false, sort);
  }, [loadComments, decodedKey, sort]);

  async function handleSubmitRoot(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.trim() || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const created = await createHackstartContentComment(hackadminBase, {
        target_type: targetType,
        target_key: decodedKey,
        booklet_code: bookletCode,
        booklet_title: bookletTitle,
        target_title: targetTitle,
        target_url: resolvedUrl,
        content: draft.trim(),
      });
      setDraft('');
      setItems((prev) => {
        const pinned = prev.filter((it) => it.pinned);
        const rest = prev.filter((it) => !it.pinned);
        return sort === 'oldest' ? [...prev, created] : [...pinned, created, ...rest];
      });
      setTotalCount((n) => n + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '发表评论失败');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitReply(event: React.FormEvent) {
    event.preventDefault();
    if (!replyTarget || !replyText.trim() || replySubmitting) return;
    setReplySubmitting(true);
    setError('');
    try {
      const created = await createHackstartContentComment(hackadminBase, {
        parent_id: replyTarget.parentId,
        content: replyText.trim(),
      });
      setItems((prev) =>
        prev.map((root) =>
          root.id === replyTarget.rootId
            ? {...root, replies: [...(root.replies || []), created], reply_count: (root.reply_count || 0) + 1}
            : root,
        ),
      );
      setTotalCount((n) => n + 1);
      setReplyTarget(null);
      setReplyText('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '发表回复失败');
    } finally {
      setReplySubmitting(false);
    }
  }

  async function handleToggleLike(commentId: number, currentLiked: boolean, rootId?: number) {
    if (!currentUser) {
      window.location.assign(loginHref);
      return;
    }
    const nextLiked = !currentLiked;
    const patch = (it: ContentCommentItem) =>
      it.id === commentId
        ? {...it, liked: nextLiked, like_count: Math.max(0, (it.like_count || 0) + (nextLiked ? 1 : -1))}
        : it;
    setItems((prev) =>
      prev.map((root) =>
        rootId && root.id === rootId ? {...root, replies: (root.replies || []).map(patch)} : patch(root),
      ),
    );
    try {
      const res = await setHackstartContentLike(hackadminBase, {
        target_type: 'content_comment',
        target_id: commentId,
        liked: nextLiked,
      });
      const sync = (it: ContentCommentItem) =>
        it.id === commentId ? {...it, liked: res.liked, like_count: res.like_count} : it;
      setItems((prev) =>
        prev.map((root) =>
          rootId && root.id === rootId ? {...root, replies: (root.replies || []).map(sync)} : sync(root),
        ),
      );
    } catch {
      void loadComments(1, false, sort);
    }
  }

  async function handleSaveEdit(commentId: number, rootId?: number) {
    if (!editText.trim() || editSaving) return;
    setEditSaving(true);
    setError('');
    try {
      const updated = await updateHackstartContentComment(hackadminBase, commentId, {content: editText.trim()});
      const patch = (it: ContentCommentItem) =>
        it.id === commentId ? {...it, content: updated.content, updated_at: updated.updated_at} : it;
      setItems((prev) =>
        prev.map((root) =>
          rootId && root.id === rootId ? {...root, replies: (root.replies || []).map(patch)} : patch(root),
        ),
      );
      setEditingId(null);
      setEditText('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '更新评论失败');
    } finally {
      setEditSaving(false);
    }
  }

  async function handleTogglePin(root: ContentCommentItem) {
    try {
      const updated = await updateHackstartContentComment(hackadminBase, root.id, {pinned: !root.pinned});
      setItems((prev) => {
        const next = prev.map((it) => (it.id === root.id ? {...it, pinned: updated.pinned} : it));
        return [...next].sort((a, b) => Number(b.pinned) - Number(a.pinned));
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '置顶操作失败');
    }
  }

  async function handleDelete(commentId: number, rootId?: number) {
    if (typeof window !== 'undefined' && !window.confirm('确认删除这条评论？')) return;
    try {
      await deleteHackstartContentComment(hackadminBase, commentId);
      if (rootId) {
        setItems((prev) =>
          prev.map((root) =>
            root.id === rootId
              ? {
                  ...root,
                  replies: (root.replies || []).filter((rep) => rep.id !== commentId),
                  reply_count: Math.max(0, (root.reply_count || 1) - 1),
                }
              : root,
          ),
        );
        setTotalCount((n) => Math.max(0, n - 1));
      } else {
        const removed = items.find((it) => it.id === commentId);
        const delta = 1 + (removed?.replies?.length || 0);
        setItems((prev) => prev.filter((it) => it.id !== commentId));
        setTotalCount((n) => Math.max(0, n - delta));
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '删除评论失败');
    }
  }

  return (
    <section className={styles.section} id="chapter-comments" aria-label={heading}>
      <div className={styles.header}>
        <div>
          <div className={styles.titleRow}>
            <MessageCircle size={18} aria-hidden="true" />
            <h2>{heading}</h2>
            <span className={styles.countBadge}>{totalCount}</span>
          </div>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.sortGroup} role="group" aria-label="排序方式">
            <button
              type="button"
              className={sort === 'latest' ? styles.sortActive : ''}
              onClick={() => setSort('latest')}>
              最新
            </button>
            <button
              type="button"
              className={sort === 'oldest' ? styles.sortActive : ''}
              onClick={() => setSort('oldest')}>
              最早
            </button>
          </div>
          <Link to="/community/?kind=comment" className={styles.communityLink}>
            社区全部评论 <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {error && <div className={styles.errorBox} role="alert">{error}</div>}

      {currentUser ? (
        <form className={styles.composer} onSubmit={handleSubmitRoot}>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={4000}
            placeholder="写下你的学习笔记、踩坑经验或疑问（支持 Markdown）…"
          />
          <div className={styles.composerFooter}>
            <span className={styles.composerHint}>支持 Markdown · 评论会同步展示在社区动态流中</span>
            <button type="submit" className={styles.submitBtn} disabled={submitting || !draft.trim()}>
              {submitting ? <LoaderCircle size={14} className={styles.spin} /> : <Send size={14} />}
              {submitting ? '发布中…' : '发表评论'}
            </button>
          </div>
        </form>
      ) : (
        <div className={styles.loginPrompt}>
          <p>登录后即可在本章节发表笔记、提问或参与回复，并自动同步至 HackStart 社区。</p>
          <Link to={loginHref} className={styles.loginBtn}>登录参与讨论</Link>
        </div>
      )}

      {loading ? (
        <div className={styles.empty}>
          <LoaderCircle size={18} className={styles.spin} /> 正在加载评论…
        </div>
      ) : items.length === 0 ? (
        <div className={styles.empty}>还没有同学在本章留言，抢先写下第一条笔记或问题吧。</div>
      ) : (
        <div className={styles.list}>
          {items.map((item) => (
            <article key={item.id} className={`${styles.card} ${item.pinned ? styles.cardPinned : ''}`}>
              <div className={styles.cardHead}>
                <div className={styles.authorMeta}>
                  <CommunityAvatar className={styles.avatar} user={item.author} />
                  <div>
                    <div className={styles.authorNameRow}>
                      <strong>{communityDisplayName(item.author)}</strong>
                      {item.author?.is_admin && <span className={styles.adminTag}>官方</span>}
                      {item.pinned && (
                        <span className={styles.pinTag}>
                          <Pin size={11} /> 置顶
                        </span>
                      )}
                    </div>
                    <span className={styles.timestamp}>{formatTime(item.created_at)}</span>
                  </div>
                </div>
              </div>

              {editingId === item.id ? (
                <div className={styles.replyBox}>
                  <textarea value={editText} onChange={(e) => setEditText(e.target.value)} maxLength={4000} />
                  <div className={styles.replyBoxActions}>
                    <button type="button" className={styles.cancelBtn} onClick={() => setEditingId(null)}>取消</button>
                    <button
                      type="button"
                      className={styles.submitBtn}
                      disabled={editSaving || !editText.trim()}
                      onClick={() => void handleSaveEdit(item.id)}>
                      {editSaving ? '保存中…' : '保存修改'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className={styles.body}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.content}</ReactMarkdown>
                </div>
              )}

              <div className={styles.actions}>
                <button
                  type="button"
                  className={`${styles.actionBtn} ${item.liked ? styles.actionBtnActive : ''}`}
                  onClick={() => void handleToggleLike(item.id, item.liked)}>
                  <ThumbsUp size={13} /> {item.like_count || 0}
                </button>
                <button
                  type="button"
                  className={styles.actionBtn}
                  onClick={() => {
                    if (!currentUser) {
                      window.location.assign(loginHref);
                      return;
                    }
                    setReplyTarget({rootId: item.id, parentId: item.id, nickname: communityDisplayName(item.author)});
                    setReplyText('');
                  }}>
                  <CornerDownRight size={13} /> 回复
                </button>
                {item.can_pin && (
                  <button type="button" className={styles.actionBtn} onClick={() => void handleTogglePin(item)}>
                    <Pin size={13} /> {item.pinned ? '取消置顶' : '置顶'}
                  </button>
                )}
                {item.can_edit && (
                  <button
                    type="button"
                    className={styles.actionBtn}
                    onClick={() => {
                      setEditingId(item.id);
                      setEditText(item.content);
                    }}>
                    <Pencil size={13} /> 编辑
                  </button>
                )}
                {item.can_delete && (
                  <button
                    type="button"
                    className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                    onClick={() => void handleDelete(item.id)}>
                    <Trash2 size={13} /> 删除
                  </button>
                )}
              </div>

              {replyTarget?.rootId === item.id && (
                <form className={styles.replyBox} onSubmit={handleSubmitReply}>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    maxLength={4000}
                    placeholder={`回复 @${replyTarget.nickname}…`}
                    autoFocus
                  />
                  <div className={styles.replyBoxActions}>
                    <button type="button" className={styles.cancelBtn} onClick={() => setReplyTarget(null)}>取消</button>
                    <button type="submit" className={styles.submitBtn} disabled={replySubmitting || !replyText.trim()}>
                      {replySubmitting ? '发送中…' : '发送回复'}
                    </button>
                  </div>
                </form>
              )}

              {item.replies && item.replies.length > 0 && (
                <div className={styles.replies}>
                  {item.replies.map((rep) => (
                    <div key={rep.id} className={styles.replyItem}>
                      <div className={styles.cardHead}>
                        <div className={styles.authorMeta}>
                          <CommunityAvatar className={styles.avatar} user={rep.author} />
                          <div>
                            <div className={styles.authorNameRow}>
                              <strong>{communityDisplayName(rep.author)}</strong>
                              {rep.author?.is_admin && <span className={styles.adminTag}>官方</span>}
                            </div>
                            <span className={styles.timestamp}>{formatTime(rep.created_at)}</span>
                          </div>
                        </div>
                      </div>

                      {editingId === rep.id ? (
                        <div className={styles.replyBox}>
                          <textarea value={editText} onChange={(e) => setEditText(e.target.value)} maxLength={4000} />
                          <div className={styles.replyBoxActions}>
                            <button type="button" className={styles.cancelBtn} onClick={() => setEditingId(null)}>取消</button>
                            <button
                              type="button"
                              className={styles.submitBtn}
                              disabled={editSaving || !editText.trim()}
                              onClick={() => void handleSaveEdit(rep.id, item.id)}>
                              保存
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className={styles.body}>
                          {rep.reply_to_user?.nickname && (
                            <span className={styles.replyTo}>@{rep.reply_to_user.nickname}</span>
                          )}
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{rep.content}</ReactMarkdown>
                        </div>
                      )}

                      <div className={styles.actions}>
                        <button
                          type="button"
                          className={`${styles.actionBtn} ${rep.liked ? styles.actionBtnActive : ''}`}
                          onClick={() => void handleToggleLike(rep.id, rep.liked, item.id)}>
                          <ThumbsUp size={12} /> {rep.like_count || 0}
                        </button>
                        <button
                          type="button"
                          className={styles.actionBtn}
                          onClick={() => {
                            if (!currentUser) {
                              window.location.assign(loginHref);
                              return;
                            }
                            setReplyTarget({rootId: item.id, parentId: rep.id, nickname: communityDisplayName(rep.author)});
                            setReplyText('');
                          }}>
                          <CornerDownRight size={12} /> 回复
                        </button>
                        {rep.can_edit && (
                          <button
                            type="button"
                            className={styles.actionBtn}
                            onClick={() => {
                              setEditingId(rep.id);
                              setEditText(rep.content);
                            }}>
                            <Pencil size={12} /> 编辑
                          </button>
                        )}
                        {rep.can_delete && (
                          <button
                            type="button"
                            className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                            onClick={() => void handleDelete(rep.id, item.id)}>
                            <Trash2 size={12} /> 删除
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {page < pages && (
        <button
          type="button"
          className={styles.loadMore}
          disabled={loadingMore}
          onClick={() => void loadComments(page + 1, true, sort)}>
          {loadingMore ? '加载中…' : '加载更多评论'}
        </button>
      )}
    </section>
  );
}
