import React, {useEffect, useMemo, useState} from 'react';
import Link from '@docusaurus/Link';
import {useHistory, useLocation} from '@docusaurus/router';
import Layout from '@theme/Layout';
import {
  ArrowRight,
  BookOpenText,
  CheckSquare2,
  Clock3,
  FileSpreadsheet,
  Film,
  Globe2,
  Image as ImageIcon,
  Layers3,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

import WorkshopShell from '@site/src/components/workshops/WorkshopShell';
import {
  formatWorkshopNumber,
  resolveWorkshopCover,
  TOTAL_WORKSHOP_COUNT,
  usePublicWorkshops,
  useWorkshopApi,
  workshopAccentColor,
  workshopDocsURL,
  type Workshop,
} from '@site/src/lib/workshops';
import styles from '@site/src/components/workshops/styles.module.css';

function WorkshopFallbackIcon({code}: {code: string}) {
  if (code.includes('image') || code.includes('visual') || code.includes('xiaohongshu') || code.includes('infographic')) return <ImageIcon aria-hidden="true" />;
  if (code.includes('data') || code.includes('feishu') || code.includes('excel') || code.includes('pdf')) return <FileSpreadsheet aria-hidden="true" />;
  if (code.includes('video')) return <Film aria-hidden="true" />;
  if (code.includes('cross-border') || code.includes('listing') || code.includes('ecommerce') || code.includes('research')) return <Globe2 aria-hidden="true" />;
  return <Layers3 aria-hidden="true" />;
}

function WorkshopCover({
  item,
  index,
  hackadminBase,
}: {
  item: Workshop;
  index: number;
  hackadminBase: string;
}) {
  const src = resolveWorkshopCover(item, hackadminBase);
  const [failed, setFailed] = useState(false);
  const num = formatWorkshopNumber(index);

  return (
    <div className={styles.coverStage}>
      {src && !failed ? (
        <img
          src={src}
          alt={item.title}
          loading={index < 2 ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className={styles.coverFallback} aria-hidden="true">
          <span className={styles.coverFallbackGrid} />
          <span className={styles.coverFallbackIcon}>
            <WorkshopFallbackIcon code={item.code} />
          </span>
        </div>
      )}
      <span className={styles.coverIndex}>#{num}</span>
      <span className={styles.coverCategory}>{item.category || '实战任务'}</span>
    </div>
  );
}

function DifficultyMeter({score, label}: {score: number; label: string}) {
  const clamped = Math.max(1, Math.min(5, Math.round(score || 1)));
  return (
    <span className={styles.difficultyBadge} title={`难度 ${clamped} / 5`}>
      <span className={styles.difficultyBars} aria-hidden="true">
        {[1, 2, 3, 4, 5].map((level) => (
          <i key={level} className={level <= clamped ? styles.difficultyBarOn : undefined} />
        ))}
      </span>
      <span>{label || '入门'} · {clamped}/5</span>
    </span>
  );
}

export default function WorkshopIndexPage(): React.ReactNode {
  const location = useLocation();
  const history = useHistory();
  const {items, status, retry} = usePublicWorkshops();
  const {hackadminBase} = useWorkshopApi();
  const [activeCategory, setActiveCategory] = useState(
    () => new URLSearchParams(location.search).get('category') || 'all',
  );

  useEffect(() => {
    const next = new URLSearchParams(location.search).get('category') || 'all';
    setActiveCategory(next);
  }, [location.search]);

  function selectCategory(next: string) {
    setActiveCategory(next);
    const params = new URLSearchParams(location.search);
    if (!next || next === 'all') params.delete('category');
    else params.set('category', next);
    const qs = params.toString();
    history.replace(qs ? `/workshop/?${qs}` : '/workshop/');
  }

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of items) {
      const cat = (item.category || '').trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    }
    return list;
  }, [items]);

  const indexedItems = useMemo(
    () => items.map((item, idx) => ({item, idx})),
    [items],
  );

  const visible = useMemo(() => {
    if (activeCategory === 'all') return indexedItems;
    return indexedItems.filter(({item}) => (item.category || '').trim() === activeCategory);
  }, [activeCategory, indexedItems]);

  return (
    <Layout title="Workshop 实践工坊" description={`HackStart 面向 Agent 底座与 Skill/MCP、Office 与 PDF、视觉与数据可视化、音视频剪辑、模型 API 与 GPU 算力、工作流与 Bot、电商营销与团队管理的 ${TOTAL_WORKSHOP_COUNT} 个零技术实战任务`}>
      <WorkshopShell>
        <main className={styles.page}>
          <header className={styles.directoryHeader}>
            <div className={styles.directoryHeaderMain}>
              <p className={styles.eyebrow}>HACKSTART WORKSHOP</p>
              <h1>实践工坊</h1>
              <p className={styles.directoryLead}>
                每个 Workshop 都是一项 45–60 分钟可跑通的真实职场效率任务：从脱敏输入出发，按步骤做出可直接使用的交付物，再提交复盘打卡与社区交流。
              </p>
            </div>
            {status === 'ready' && items.length > 0 && (
              <div className={styles.directoryStats} aria-label="工坊概览">
                <div>
                  <strong>{items.length}</strong>
                  <span>实战任务</span>
                </div>
                <div>
                  <strong>{categories.length || 1}</strong>
                  <span>工作场景</span>
                </div>
              </div>
            )}
          </header>

          {status === 'ready' && categories.length > 1 && (
            <nav className={styles.categoryFilter} aria-label="按场景筛选工坊">
              <button
                type="button"
                className={activeCategory === 'all' ? styles.categoryPillActive : styles.categoryPill}
                onClick={() => selectCategory('all')}>
                <Sparkles aria-hidden="true" />
                全部工坊 ({items.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={activeCategory === cat ? styles.categoryPillActive : styles.categoryPill}
                  onClick={() => selectCategory(cat)}>
                  {cat}
                </button>
              ))}
            </nav>
          )}

          {status === 'loading' && (
            <section className={styles.skeletonGrid} aria-label="正在读取 Workshop 列表">
              {[0, 1, 2, 3].map((key) => (
                <div className={styles.skeletonCard} key={key}>
                  <span className={styles.skeletonCover} />
                  <div className={styles.skeletonBody}>
                    <b />
                    <i />
                    <i />
                  </div>
                </div>
              ))}
            </section>
          )}

          {status === 'error' && (
            <section className={styles.state}>
              <RefreshCw />
              <strong>Workshop 列表暂时无法读取</strong>
              <span>请检查网络连接后重试。</span>
              <button type="button" onClick={retry}>重新加载</button>
            </section>
          )}

          {status === 'ready' && (
            <ol className={styles.grid}>
              {visible.map(({item, idx}) => {
                const guideUrl = workshopDocsURL(item.docs_path);
                const taskUrl = `/workshop/tasks/?workshop=${encodeURIComponent(item.code)}`;
                return (
                  <li key={item.code}>
                    <article
                      className={styles.card}
                      style={{'--workshop-accent': workshopAccentColor(idx)} as React.CSSProperties}>
                      <Link className={styles.coverLink} to={guideUrl} aria-label={`阅读 ${item.title}`}>
                        <WorkshopCover item={item} index={idx} hackadminBase={hackadminBase} />
                      </Link>
                      <div className={styles.cardContent}>
                        <div className={styles.copy}>
                          <h2>
                            <Link to={guideUrl}>{item.title}</Link>
                          </h2>
                          <p>{item.summary || '打开任务说明，从输入到交付完成一次完整实践。'}</p>
                        </div>
                        <div className={styles.meta}>
                          <DifficultyMeter score={item.difficulty_score} label={item.difficulty} />
                          <span className={styles.metaTime}>
                            <Clock3 aria-hidden="true" />
                            约 {item.estimated_minutes || 60} 分钟
                          </span>
                        </div>
                        <div className={styles.cardActions}>
                          <Link className={styles.primaryAction} to={guideUrl}>
                            <BookOpenText aria-hidden="true" />
                            <span>阅读指南</span>
                            <ArrowRight aria-hidden="true" />
                          </Link>
                          <Link className={styles.secondaryAction} to={taskUrl}>
                            <CheckSquare2 aria-hidden="true" />
                            <span>任务打卡</span>
                          </Link>
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
              {!visible.length && (
                <li className={styles.empty}>
                  <strong>暂时没有匹配的 Workshop</strong>
                  <span>切换到全部工坊，或稍后查看最新发布的实践任务。</span>
                  {activeCategory !== 'all' && (
                    <button type="button" onClick={() => selectCategory('all')}>查看全部工坊</button>
                  )}
                </li>
              )}
            </ol>
          )}
        </main>
      </WorkshopShell>
    </Layout>
  );
}
