import React, {useEffect, useMemo, useState} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import Layout from '@theme/Layout';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  Compass,
  Cpu,
  Crown,
  History,
  Megaphone,
  Sparkles,
  Video,
  Workflow,
  Wrench,
  X,
} from 'lucide-react';

import {
  bookCatalog,
  bookCategoryGroups,
  TOTAL_BOOK_COUNT,
  type BookCategoryKey,
  type BookCategoryTone,
} from '@site/src/lib/bookCatalog';
import {
  courseIntroPath,
  isPublicTutorialCourse,
  useHackstartCoursesState,
  type HackstartCourse,
} from '@site/src/lib/courses';
import {getLearningHistory} from '@site/src/lib/api';
import {getSub2ApiToken} from '@site/src/lib/sub2api-auth';
import {trackHackstartEvent} from '@site/src/lib/telemetry';
import type {LearningHistoryItem} from '@site/src/lib/types';
import styles from './courses.module.css';

const VALID_CATEGORY_KEYS = new Set<string>([
  'foundation',
  'office',
  'media',
  'agent',
  'ecommerce',
  'workflow',
  'free-guides',
]);

const LEARNING_RULES = [
  {
    index: '01',
    title: '先配好底座再挑场景',
    description: '第一次让 AI 帮你操作文件、浏览器与工具，先花 30 分钟按装机指南把权限与基础软件配齐，后续所有小册都能一路顺畅。',
  },
  {
    index: '02',
    title: '按当下痛点 22 选 1',
    description: '不必按顺序全部刷完：挑你本周最耗时间的一类任务（做 PPT、洗表、出图、巡店或飞书协同）选 1 本主修即可。',
  },
  {
    index: '03',
    title: '搭配 Workshop 边做边交付',
    description: '选一个 30-60 分钟实战工坊任务做出成品，遇到具体操作卡点再回到对应小册按需翻查。',
  },
] as const;

const QUICK_ROUTES: ReadonlyArray<{
  goal: string;
  hint: string;
  links: ReadonlyArray<{label: string; to: string}>;
}> = [
  {
    goal: '搭好 AI 动手底座与高赞技能',
    hint: 'Mac/Win 权限与 10 大基础软件、2026 顶配 Agent 与 GitHub 高赞 Skill/MCP',
    links: [
      {label: '权限与基础装机', to: '/docs/agent-foundation-setup/intro/'},
      {label: '2026 顶配 Agent', to: '/docs/ai-nextgen-agents-bots/intro/'},
    ],
  },
  {
    goal: '高频 Office 与 PDF 文档提效',
    hint: '可编辑 PPT 汇报、Excel 洗表对账、公文纪要与百页 PDF 批量提数',
    links: [
      {label: 'AI 做可编辑 PPT', to: '/docs/ai-ppt/intro/'},
      {label: 'AI 表格与数据分析', to: '/docs/ai-excel-data/intro/'},
      {label: 'AI 处理 PDF', to: '/docs/ai-pdf/intro/'},
    ],
  },
  {
    goal: '图表可视化、音视频与算力部署',
    hint: '商业图表大屏、海报配音、数字人短视频、外部 API 工具台与云端 GPU',
    links: [
      {label: '商业视觉与音视频', to: '/docs/ai-visual-audio/intro/'},
      {label: '外部 API 工作台', to: '/docs/ai-media-api-dev/intro/'},
      {label: 'GPU 算力与开源部署', to: '/docs/ai-gpu-model-deploy/intro/'},
    ],
  },
  {
    goal: '自动化工作流、Bot 与造小工具',
    hint: '扣子/Dify/n8n 流水线、7×24 随身数字员工、报价器与营销 H5',
    links: [
      {label: '零代码 AI 工作流', to: '/docs/ai-workflow/intro/'},
      {label: '7×24 随身数字员工', to: '/docs/ai-bot-agents/intro/'},
      {label: '零代码造小工具', to: '/docs/ai-nocode-tools/intro/'},
    ],
  },
  {
    goal: '电商多账号、内容营销与投放',
    hint: '指纹浏览器 + MCP 合规巡店、小红书/公众号爆款私域与广告素材裂变',
    links: [
      {label: '指纹浏览器 + AI', to: '/docs/ai-ecommerce-fingerprint-browser/intro/'},
      {label: '内容营销与私域', to: '/docs/ai-content-marketing/intro/'},
      {label: '广告视觉与 ROI', to: '/docs/ai-ecommerce-ads/intro/'},
    ],
  },
  {
    goal: '飞书协同、知识库与团队管理',
    hint: '飞书多维表格零代码协同、可溯源 AI 知识库、招聘/SOP 与经营预警',
    links: [
      {label: '飞书零代码协同', to: '/docs/ai-feishu-cli/intro/'},
      {label: 'AI 知识库工作台', to: '/docs/codex-knowledge-base/intro/'},
      {label: '团队管理与 SOP', to: '/docs/ai-business-management/intro/'},
    ],
  },
];

const FREE_GUIDES = [
  {
    code: 'bot-map',
    badge: '公开免费 · 30 秒选型',
    title: '2026 职场 AI 工具与 Bot 选型地图',
    summary: '按 Office 与 PDF、图表可视化、音视频剪辑、零代码工作流与 Bot、营销协同 6 大高频场景，直接给出黄金工具组合与避坑清单。',
    coverUrl: '/img/books/bot-map.svg',
    to: '/docs/bot-map/intro/',
    cta: '查看选型地图',
  },
  {
    code: 'integration',
    badge: '公开免费 · 零代码配置',
    title: '零技术 AI 工具箱与 HackStart API 一页配置指南',
    summary: '不用懂代码也能 5 分钟配好高性价比 AI 办公底座：涵盖账号充值、API Key、Cherry Studio 多模型聊天软件、桌面 AI 助手一键配置及排错。',
    coverUrl: '/img/books/integration.svg',
    to: '/docs/integration/intro/',
    cta: '打开配置指南',
  },
] as const;

function lookupCatalog(course: HackstartCourse) {
  const normalizedPath = String(course.docs_path || '').replace(/^\/+|\/+$/g, '');
  return bookCatalog.find((book) => book.code === course.code || book.docsPath === normalizedPath);
}

function courseCategoryKey(course: HackstartCourse): BookCategoryKey | 'other' {
  const catalog = lookupCatalog(course);
  if (catalog) return catalog.categoryKey;
  const label = course.category || course.group || course.nav_group || '';
  if (/底座|权限|Skill|MCP|Skydive|Antigravity|桌面助手/.test(label)) return 'foundation';
  if (/办公|Office|PPT|表格|文档|PDF|汇报/.test(label)) return 'office';
  if (/视觉|图表|可视化|视频|音频|剪辑|数字人|算力|GPU|模型/.test(label)) return 'media';
  if (/工作流|Agent|数字员工|Bot|小工具|落地页/.test(label)) return 'agent';
  if (/电商|指纹浏览器|营销|运营|广告|投放|小红书|私域|增长/.test(label)) return 'ecommerce';
  if (/协同|知识库|飞书|管理|SOP|招聘|销售/.test(label)) return 'workflow';
  return 'other';
}

function categoryIcon(category: BookCategoryKey | 'other') {
  if (category === 'foundation') return Cpu;
  if (category === 'office') return Briefcase;
  if (category === 'media') return Video;
  if (category === 'agent') return Bot;
  if (category === 'ecommerce') return Megaphone;
  if (category === 'workflow') return Workflow;
  return BookOpen;
}

function coverMonogram(title: string, code: string) {
  const cleanCode = String(code || '').replace(/[^a-zA-Z0-9]/g, '');
  if (cleanCode.length >= 2) return cleanCode.slice(0, 2).toUpperCase();
  return String(title || 'HS').trim().slice(0, 1).toUpperCase();
}

function BookletCover({src, title, code}: {src?: string; title: string; code: string}): React.ReactNode {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div className={styles.cover}>
      {src && !failed ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className={styles.coverFallback} aria-hidden="true">
          {coverMonogram(title, code)}
        </span>
      )}
    </div>
  );
}

function isBookletChapterPath(path: string, docsPath: string): boolean {
  const normalized = path.replace(/\/+$/, '');
  const prefix = `/docs/${docsPath}/`;
  if (!normalized.startsWith(prefix)) return false;
  const rest = normalized.slice(prefix.length);
  return Boolean(rest) && rest !== 'intro' && rest !== 'info';
}

export default function Home(): React.ReactNode {
  const location = useLocation();
  const {courses, status} = useHackstartCoursesState();
  const [historyItems, setHistoryItems] = useState<LearningHistoryItem[]>([]);
  const [guideOpen, setGuideOpen] = useState(false);

  const seriesCourses = useMemo(
    () => courses.filter((course) => !isPublicTutorialCourse(course)),
    [courses],
  );

  const isLoadingEmpty = status === 'loading' && seriesCourses.length === 0;

  // Support #hash and legacy ?category=... links by scrolling directly to that section.
  useEffect(() => {
    if (isLoadingEmpty) return;
    const queryCategory = new URLSearchParams(location.search).get('category');
    const hashTarget = (location.hash || '').replace(/^#/, '');
    const targetId = hashTarget || (queryCategory && VALID_CATEGORY_KEYS.has(queryCategory) ? queryCategory : '');
    if (!targetId) return;
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      targetEl.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, [isLoadingEmpty, location.search, location.hash]);

  useEffect(() => {
    if (!getSub2ApiToken()) return undefined;
    let active = true;
    void getLearningHistory()
      .then((result) => {
        if (active && Array.isArray(result.items)) {
          setHistoryItems(result.items);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!guideOpen || typeof document === 'undefined') return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setGuideOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [guideOpen]);

  const lastLearning = historyItems[0] || null;

  const readCountByDocsPath = useMemo(() => {
    const sets = new Map<string, Set<string>>();
    for (const entry of historyItems) {
      const normalized = String(entry.path || '').replace(/\/+$/, '');
      if (!normalized.startsWith('/docs/')) continue;
      const parts = normalized.slice('/docs/'.length).split('/');
      const docsPath = parts[0];
      if (!docsPath || !isBookletChapterPath(normalized, docsPath)) continue;
      const seen = sets.get(docsPath) || new Set<string>();
      seen.add(normalized);
      sets.set(docsPath, seen);
    }
    const counts = new Map<string, number>();
    sets.forEach((seen, key) => counts.set(key, seen.size));
    return counts;
  }, [historyItems]);

  const groupedSections = useMemo(() => {
    const buckets = new Map<BookCategoryKey | 'other', HackstartCourse[]>();
    for (const course of seriesCourses) {
      const key = courseCategoryKey(course);
      const list = buckets.get(key) || [];
      list.push(course);
      buckets.set(key, list);
    }

    const sections: Array<{
      key: BookCategoryKey | 'other';
      label: string;
      description: string;
      tone: BookCategoryTone;
      items: HackstartCourse[];
    }> = [];

    for (const group of bookCategoryGroups) {
      const items = buckets.get(group.key) || [];
      if (items.length > 0) {
        sections.push({
          key: group.key,
          label: group.label,
          description: group.description,
          tone: group.tone,
          items,
        });
      }
    }

    const otherItems = buckets.get('other') || [];
    if (otherItems.length > 0) {
      sections.push({
        key: 'other',
        label: '扩展专题小册',
        description: '更多职场 AI 效率与自动化实战指南。',
        tone: 'blue',
        items: otherItems,
      });
    }

    return sections;
  }, [seriesCourses]);

  return (
    <Layout
      title="HackStart AI 实战小册"
      description={`专为零基础职场人与业务运营打造的 ${TOTAL_BOOK_COUNT} 本 AI 实战小册，覆盖 AI Agent 底座与 Skill/MCP、Office/PDF、视觉音视频与算力、工作流与 Bot、电商增长与飞书协同，含免费试读与永久会员畅读。`}>
      <main className={styles.page}>
        <div className={styles.inner}>
          <header className={styles.heading}>
            <div className={styles.headingCopy}>
              <p className={styles.eyebrow}>
                <BookOpen aria-hidden="true" />
                LEARNING PATHS
              </p>
              <h1>AI 实战小册</h1>
              <p className={styles.lead}>
                不懂技术也能用好 AI：覆盖 Agent 底座、Office/PDF、视觉音视频、工作流 Bot、电商增长与协同管理全目录，均包含免费试读与永久会员畅读。
              </p>
            </div>
            <div className={styles.headingActions}>
              <button
                type="button"
                className={styles.guideTrigger}
                onClick={() => {
                  trackHackstartEvent('cta_click', {path: '/book/#guide-modal'});
                  setGuideOpen(true);
                }}>
                <Compass aria-hidden="true" />
                30 秒选路指南
              </button>
              <div className={styles.headingCount} aria-live="polite">
                {isLoadingEmpty ? (
                  <>
                    <strong>…</strong>
                    <span>加载中</span>
                  </>
                ) : (
                  <>
                    <strong>{seriesCourses.length || TOTAL_BOOK_COUNT}</strong>
                    <span>本实战小册</span>
                  </>
                )}
              </div>
            </div>
          </header>

          {lastLearning && (
            <Link className={styles.resumeBanner} to={lastLearning.path}>
              <span className={styles.resumeIcon} aria-hidden="true"><History /></span>
              <span className={styles.resumeCopy}>
                <small>继续上次学习</small>
                <strong>{lastLearning.title || '上次阅读的章节'}</strong>
              </span>
              <span className={styles.resumeAction}>继续阅读<ArrowRight aria-hidden="true" /></span>
            </Link>
          )}

          {isLoadingEmpty ? (
            <section className={styles.sectionsStack} aria-busy="true" aria-label="正在加载小册列表">
              <div className={styles.bookGrid}>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className={styles.skeletonCard} aria-hidden="true">
                    <span className={`${styles.skeletonBlock} ${styles.skeletonCover}`} />
                    <div className={styles.skeletonBody}>
                      <span className={`${styles.skeletonBlock} ${styles.skeletonMeta}`} />
                      <span className={`${styles.skeletonBlock} ${styles.skeletonTitle}`} />
                      <span className={`${styles.skeletonBlock} ${styles.skeletonDesc}`} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <div className={styles.sectionsStack}>
              {groupedSections.map((section) => {
                const GroupIcon = categoryIcon(section.key);
                return (
                  <section
                    key={section.key}
                    id={section.key}
                    className={styles.groupSection}
                    aria-labelledby={`group-heading-${section.key}`}>
                    <div className={styles.sectionHeader}>
                      <div className={styles.sectionHeaderLeft}>
                        <span className={`${styles.sectionIcon} ${styles[`tone_${section.tone}`]}`}>
                          <GroupIcon aria-hidden="true" />
                        </span>
                        <div className={styles.sectionHeaderCopy}>
                          <h2 id={`group-heading-${section.key}`}>{section.label}</h2>
                          <p>{section.description}</p>
                        </div>
                      </div>
                      <span className={styles.sectionCountBadge}>共 {section.items.length} 本</span>
                    </div>

                    <ol className={styles.bookGrid}>
                      {section.items.map((course, index) => {
                        const catalog = lookupCatalog(course);
                        const chapters = course.chapter_count || catalog?.chapterCount || 0;
                        const previewCount = catalog?.previewCount || 0;
                        const coverSrc = course.cover_url || catalog?.coverUrl;
                        const normalizedDocsPath = String(course.docs_path || '').replace(/^\/+|\/+$/g, '');
                        const readCount = readCountByDocsPath.get(normalizedDocsPath) || 0;
                        const progressLabel = readCount > 0
                          ? (chapters > 0
                            ? `已读 ${Math.min(readCount, chapters)}/${chapters} 节`
                            : `已读 ${readCount} 节`)
                          : '';

                        return (
                          <li key={course.code} className={styles.bookGridItem}>
                            <Link className={styles.bookCard} to={courseIntroPath(course)}>
                              <BookletCover src={coverSrc} title={course.title} code={course.code} />
                              <div className={styles.cardBody}>
                                <div className={styles.cardMetaRow}>
                                  <span className={styles.cardIndex}>{String(index + 1).padStart(2, '0')}</span>
                                  <span className={styles.cardLevel}>
                                    <Sparkles aria-hidden="true" />
                                    {chapters ? `${chapters} 节` : '系统小册'}
                                    {previewCount > 0 && course.access_mode !== 'public'
                                      ? ` · 含 ${previewCount} 节试读`
                                      : course.access_mode === 'public'
                                        ? ' · 公开免费'
                                        : ''}
                                  </span>
                                  {progressLabel && (
                                    <span className={styles.progressBadge}>{progressLabel}</span>
                                  )}
                                </div>
                                <h3>{course.title}</h3>
                                <p>{course.summary || catalog?.summary || '按章节循序学习，查看完整目录后再开始你的学习路径。'}</p>
                                <span className={styles.cardFooter}>
                                  <span>进入小册</span>
                                  <ArrowRight aria-hidden="true" />
                                </span>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                  </section>
                );
              })}

              <section
                id="free-guides"
                className={styles.groupSection}
                aria-labelledby="group-heading-free-guides">
                <div className={styles.sectionHeader}>
                  <div className={styles.sectionHeaderLeft}>
                    <span className={`${styles.sectionIcon} ${styles.tone_emerald}`}>
                      <Compass aria-hidden="true" />
                    </span>
                    <div className={styles.sectionHeaderCopy}>
                      <h2 id="group-heading-free-guides">免费公开指南</h2>
                      <p>无需登录与会员，30 秒选对 2026 职场 AI 工具与 Bot 组合，一页搞定客户端与 API 配置。</p>
                    </div>
                  </div>
                  <span className={styles.sectionCountBadge}>共 {FREE_GUIDES.length} 篇</span>
                </div>

                <ol className={styles.bookGrid}>
                  {FREE_GUIDES.map((guide, index) => (
                    <li key={guide.code} className={styles.bookGridItem}>
                      <Link className={styles.bookCard} to={guide.to}>
                        <BookletCover src={guide.coverUrl} title={guide.title} code={guide.code} />
                        <div className={styles.cardBody}>
                          <div className={styles.cardMetaRow}>
                            <span className={styles.cardIndex}>{String(index + 1).padStart(2, '0')}</span>
                            <span className={styles.freeMetaTag}>{guide.badge}</span>
                          </div>
                          <h3>{guide.title}</h3>
                          <p>{guide.summary}</p>
                          <span className={styles.cardFooter}>
                            <span>{guide.cta}</span>
                            <ArrowRight aria-hidden="true" />
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          )}
        </div>

        {guideOpen && (
          <div
            className={styles.modalOverlay}
            onClick={(event) => {
              if (event.target === event.currentTarget) setGuideOpen(false);
            }}>
            <section
              className={styles.guideModal}
              role="dialog"
              aria-modal="true"
              aria-labelledby="book-guide-title">
              <header className={styles.guideModalHeader}>
                <div>
                  <p className={styles.guideEyebrow}>
                    <Compass aria-hidden="true" />
                    START HERE · 30 秒选路指南
                  </p>
                  <h2 id="book-guide-title">小册很多，但不需要全读完再动手</h2>
                </div>
                <button
                  type="button"
                  className={styles.modalClose}
                  aria-label="关闭选路指南"
                  onClick={() => setGuideOpen(false)}>
                  <X aria-hidden="true" />
                </button>
              </header>

              <div className={styles.guideModalBody}>
                <div className={styles.ruleGrid}>
                  {LEARNING_RULES.map((rule) => (
                    <div key={rule.index} className={styles.ruleItem}>
                      <span className={styles.ruleIndex}>{rule.index}</span>
                      <div>
                        <h3>{rule.title}</h3>
                        <p>{rule.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className={styles.routeBlock}>
                  <div className={styles.routeHeading}>
                    <h3>按你的目标，30 秒选出第一本主修小册</h3>
                    <span>
                      先看免费的{' '}
                      <Link to="/docs/bot-map/intro/" onClick={() => setGuideOpen(false)}>
                        2026 职场 AI 选型地图
                      </Link>
                      {' '}与{' '}
                      <Link to="/docs/integration/intro/" onClick={() => setGuideOpen(false)}>
                        零技术 API 配置指南
                      </Link>
                      {' '}更省时间
                    </span>
                  </div>
                  <div className={styles.routeGrid}>
                    {QUICK_ROUTES.map((route) => (
                      <div key={route.goal} className={styles.routeCard}>
                        <strong>{route.goal}</strong>
                        <p>{route.hint}</p>
                        <div className={styles.routeLinks}>
                          {route.links.map((item) => (
                            <Link key={item.to} to={item.to} onClick={() => setGuideOpen(false)}>
                              {item.label}
                              <ArrowRight aria-hidden="true" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <footer className={styles.guideModalFooter}>
                <Link
                  className={styles.guideSecondaryLink}
                  to="/membership/"
                  onClick={() => {
                    trackHackstartEvent('cta_click', {path: '/#membership-guide'});
                    setGuideOpen(false);
                  }}>
                  <Crown aria-hidden="true" />
                  永久会员畅读全部 {TOTAL_BOOK_COUNT} 本
                </Link>
                <Link
                  className={styles.guideWorkshopLink}
                  to="/workshop/"
                  onClick={() => setGuideOpen(false)}>
                  <Wrench aria-hidden="true" />
                  直接挑一个 Workshop 边做边学
                  <ArrowRight aria-hidden="true" />
                </Link>
              </footer>
            </section>
          </div>
        )}
      </main>
    </Layout>
  );
}
