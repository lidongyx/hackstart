import React, {useEffect, useState} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crown,
  LoaderCircle,
  LockKeyhole,
  LogIn,
  RefreshCw,
  Sparkles,
  UsersRound,
  X,
} from 'lucide-react';

import {getSub2ApiToken} from '@site/src/lib/sub2api-auth';
import {
  fetchHackstartWorkshopResults,
  fetchPublicHackstartWorkshopResults,
  usePublicWorkshops,
  useWorkshopApi,
  useWorkshopSelection,
  workshopAssetURL,
  type WorkshopResult,
} from '@site/src/lib/workshops';
import PrivateWorkshopImage from '@site/src/components/workshops/PrivateWorkshopImage';
import WorkshopTabs from '@site/src/components/workshops/WorkshopTabs';
import styles from '@site/src/components/workshops/styles.module.css';
import WorkshopShell from '@site/src/components/workshops/WorkshopShell';

export default function WorkshopResultsPage(): React.ReactNode {
  const {apiBase, hackadminBase} = useWorkshopApi();
  const selected = useWorkshopSelection();
  const {items: workshops} = usePublicWorkshops();
  const [items, setItems] = useState<WorkshopResult[]>([]);
  const [publicPreviewItems, setPublicPreviewItems] = useState<WorkshopResult[]>([]);
  const [pagination, setPagination] = useState({page: 1, pages: 1, total: 0});
  const [state, setState] = useState<'loading' | 'anonymous' | 'forbidden' | 'ready' | 'error'>('loading');
  const [lightbox, setLightbox] = useState('');

  const selectedWorkshop = workshops.find((item) => item.code === selected);

  const load = async (page = 1) => {
    setState('loading');
    if (!getSub2ApiToken()) {
      const preview = await fetchPublicHackstartWorkshopResults(apiBase, {workshop: selected}).catch(() => ({items: []}));
      setPublicPreviewItems(preview.items || []);
      setState('anonymous');
      return;
    }
    try {
      const result = await fetchHackstartWorkshopResults(apiBase, {workshop: selected, page});
      setItems(result.items || []);
      setPagination(result.pagination || {page, pages: 1, total: 0});
      setPublicPreviewItems([]);
      setState('ready');
    } catch (cause) {
      const status = (cause as Error & {status?: number}).status;
      if (status === 401 || status === 403) {
        const preview = await fetchPublicHackstartWorkshopResults(apiBase, {workshop: selected}).catch(() => ({items: []}));
        setPublicPreviewItems(preview.items || []);
        setState(status === 401 ? 'anonymous' : 'forbidden');
      } else {
        setState('error');
      }
    }
  };

  useEffect(() => {
    void load();
  }, [apiBase, selected]);

  useEffect(() => {
    if (!lightbox) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox('');
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  const loginHref = `/login/?redirect=${encodeURIComponent(
    typeof window === 'undefined' ? '/workshop/results/' : window.location.pathname + window.location.search,
  )}`;

  const isPreviewMode = state === 'anonymous' || state === 'forbidden';

  return (
    <Layout title="社区打卡 · Workshop" description="查看 HackStart Workshop 学员真实交付成果与实践复盘">
      <WorkshopShell>
        <main className={styles.page}>
          <WorkshopTabs />

          {state === 'loading' && (
            <section className={styles.state}>
              <LoaderCircle className={styles.spin} />
              <strong>正在读取社区打卡</strong>
              <span>请稍候。</span>
            </section>
          )}

          {isPreviewMode && publicPreviewItems.length > 0 && (
            <>
              <div className={styles.resultToolbar}>
                <div className={styles.resultFilterInfo}>
                  <span>
                    <Sparkles size={14} style={{display: 'inline', verticalAlign: '-2px', marginRight: 6}} aria-hidden="true" />
                    精选学员实战成果预览（脱敏展示）
                  </span>
                </div>
                <Link to="/membership/" style={{fontWeight: 600, fontSize: 13}}>
                  开通永久会员解锁全部打卡与任务提交 →
                </Link>
              </div>

              <section className={styles.feed}>
                {publicPreviewItems.map((item) => (
                  <article className={styles.entry} key={item.id}>
                    <header>
                      <span className={styles.avatar}>
                        {(item.user.nickname || '学').slice(0, 1).toUpperCase()}
                      </span>
                      <div>
                        <strong>{item.user.nickname || 'HackStart 学员'}</strong>
                        <small>
                          {item.workshop.category || '实战'} · {item.workshop.title} ·{' '}
                          {new Date(item.updated_at).toLocaleString('zh-CN', {hour12: false})}
                        </small>
                      </div>
                      <b><CheckCircle2 aria-hidden="true" />精选成果</b>
                    </header>
                    <div className={styles.entryBody}>
                      <p>{item.content}</p>
                      {item.screenshots.length > 0 && (
                        <div className={styles.resultImages}>
                          {item.screenshots.map((src) => {
                            const fullSrc = workshopAssetURL(hackadminBase, src);
                            return (
                              <button
                                key={src}
                                type="button"
                                className="hs-workshop-image-button"
                                style={{width: 148, height: 108, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--hs-line)'}}
                                onClick={() => setLightbox(fullSrc)}>
                                <img src={fullSrc} alt={`${item.workshop.title}精选成果`} loading="lazy" />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </section>
            </>
          )}

          {state === 'anonymous' && (
            <section className={styles.state} style={publicPreviewItems.length > 0 ? {marginTop: 20, padding: '36px 24px'} : undefined}>
              <LogIn />
              <strong>{publicPreviewItems.length > 0 ? '登录查看完整社区打卡并提交你的作品' : '登录后查看社区打卡'}</strong>
              <span>登录 HackStart 永久会员账号，可浏览全部学员交付复盘、参与 9 个真实场景实战工坊打卡。</span>
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center'}}>
                <Link to={loginHref}>登录 / 站内注册</Link>
                <Link to="/membership/"><Crown size={15} aria-hidden="true" />了解永久会员</Link>
              </div>
            </section>
          )}

          {state === 'forbidden' && (
            <section className={styles.state} style={publicPreviewItems.length > 0 ? {marginTop: 20, padding: '36px 24px'} : undefined}>
              <LockKeyhole />
              <strong>{publicPreviewItems.length > 0 ? '加入永久会员，解锁全部打卡与任务提交' : '需要 HackStart 永久会员'}</strong>
              <span>加入永久会员后，可以查看完整 Workshop 实践指南、提交实战打卡并浏览全部学员复盘。</span>
              <Link to="/membership/"><Crown size={15} aria-hidden="true" />开通永久会员</Link>
            </section>
          )}

          {state === 'error' && (
            <section className={styles.state}>
              <RefreshCw />
              <strong>社区打卡暂时无法读取</strong>
              <span>请检查网络连接后重试。</span>
              <button type="button" onClick={() => void load()}>重新加载</button>
            </section>
          )}

          {state === 'ready' && (
            <>
              <div className={styles.resultToolbar}>
                <div className={styles.resultFilterInfo}>
                  <span>
                    {selected
                      ? `当前工坊：${selectedWorkshop?.title || selected}`
                      : '全部工坊打卡'}
                  </span>
                  {selected && (
                    <Link className={styles.clearFilterLink} to="/workshop/results/">
                      <X aria-hidden="true" />
                      查看全部
                    </Link>
                  )}
                </div>
                <span>共 {pagination.total} 条打卡</span>
              </div>

              <section className={styles.feed}>
                {items.map((item) => (
                  <article className={styles.entry} key={item.id}>
                    <header>
                      <span className={styles.avatar}>
                        {item.user.avatar_url
                          ? <img src={item.user.avatar_url} alt="" />
                          : (item.user.nickname || 'U').slice(0, 1).toUpperCase()}
                      </span>
                      <div>
                        <strong>{item.user.nickname || '未设置昵称'}</strong>
                        <small>
                          {item.workshop.category || '实战'} · {item.workshop.title} ·{' '}
                          {new Date(item.updated_at).toLocaleString('zh-CN', {hour12: false})}
                        </small>
                      </div>
                      <b><CheckCircle2 aria-hidden="true" />已完成</b>
                    </header>
                    <div className={styles.entryBody}>
                      <p>{item.content}</p>
                      {item.screenshots.length > 0 && (
                        <div className={styles.resultImages}>
                          {item.screenshots.map((src) => (
                            <PrivateWorkshopImage
                              key={src}
                              hackadminBase={hackadminBase}
                              src={src}
                              alt={`${item.workshop.title}成果`}
                              onOpen={setLightbox}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                ))}

                {!items.length && (
                  <div className={styles.state}>
                    <UsersRound />
                    <strong>还没有社区打卡</strong>
                    <span>完成一个 Workshop 后，你的成果会出现在这里。</span>
                    <Link to={`/workshop/tasks/${selected ? `?workshop=${encodeURIComponent(selected)}` : ''}`}>
                      去完成任务<ArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </section>

              {pagination.pages > 1 && (
                <footer className={styles.pagination}>
                  <button type="button" disabled={pagination.page <= 1} onClick={() => void load(pagination.page - 1)}>
                    <ArrowLeft aria-hidden="true" />上一页
                  </button>
                  <span>第 {pagination.page} / {pagination.pages} 页</span>
                  <button type="button" disabled={pagination.page >= pagination.pages} onClick={() => void load(pagination.page + 1)}>
                    下一页<ArrowRight aria-hidden="true" />
                  </button>
                </footer>
              )}
            </>
          )}
        </main>

        {lightbox && (
          <div
            className={styles.lightbox}
            role="dialog"
            aria-modal="true"
            aria-label="Workshop 成果大图"
            onClick={() => setLightbox('')}>
            <button type="button" aria-label="关闭" onClick={() => setLightbox('')}>×</button>
            <img src={lightbox} alt="Workshop 成果大图" onClick={(event) => event.stopPropagation()} />
          </div>
        )}
      </WorkshopShell>
    </Layout>
  );
}
