import React, {useEffect, useMemo, useState} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import Layout from '@theme/Layout';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Briefcase,
  Cable,
  Compass,
  Crown,
  GraduationCap,
  History,
  LoaderCircle,
  MessageCircle,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Video,
  Workflow,
} from 'lucide-react';

import {
  bookCategoryGroups,
  bookCatalog,
  TOTAL_BOOK_COUNT,
  TOTAL_PREVIEW_COUNT,
  type BookCategoryKey,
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
import CourseSidebarMenu from '@site/src/components/courses/CourseSidebarMenu';
import styles from './courses.module.css';

const ROLE_QUICK_PATHS: Array<{
  role: string;
  desc: string;
  category: BookCategoryKey;
  starterPath: string;
  starterLabel: string;
}> = [
  {
    role: '职场办公人',
    desc: 'PPT、Excel 洗表对账、飞书看板与周报提效',
    category: 'office',
    starterPath: '/docs/ai-ppt/intro/',
    starterLabel: '从 AI 做 PPT 开始',
  },
  {
    role: '效率玩家 / 一人公司',
    desc: 'OpenClaw / Manus / Codex 7×24 随身数字员工',
    category: 'agent',
    starterPath: '/docs/ai-bot-agents/intro/',
    starterLabel: '从最新 AI Bot 开始',
  },
  {
    role: '电商与内容创业者',
    desc: '商品主图投流、多店指纹防关联、数字人短视频',
    category: 'ecommerce',
    starterPath: '/docs/ai-ecommerce-ads/intro/',
    starterLabel: '从 AI 电商投流开始',
  },
  {
    role: '老师、家长与管理者',
    desc: 'AI 备课出题批改、销售招聘复盘与团队 SOP',
    category: 'industry',
    starterPath: '/docs/ai-education/intro/',
    starterLabel: '从教育与管理开始',
  },
];

const fallbackCategory = '专题小册';
type CategoryKey = 'all' | BookCategoryKey;

const VALID_CATEGORY_KEYS = new Set<BookCategoryKey>([
  'office',
  'workflow',
  'agent',
  'ecommerce',
  'media',
  'industry',
]);

function parseCategoryParam(search: string): CategoryKey {
  const value = new URLSearchParams(search).get('category') as BookCategoryKey | null;
  if (value && VALID_CATEGORY_KEYS.has(value)) return value;
  return 'all';
}

function lookupCatalog(course: HackstartCourse) {
  const normalizedPath = String(course.docs_path || '').replace(/^\/+|\/+$/g, '');
  return bookCatalog.find((book) => book.code === course.code || book.docsPath === normalizedPath);
}

function courseCategory(course: HackstartCourse): string {
  const catalog = lookupCatalog(course);
  return course.category || course.group || course.nav_group || catalog?.category || fallbackCategory;
}

function courseCategoryKey(course: HackstartCourse): Exclude<CategoryKey, 'all'> | 'other' {
  const catalog = lookupCatalog(course);
  if (catalog) return catalog.categoryKey;
  const label = courseCategory(course);
  if (/办公|职场|PPT|表格|文档|汇报/.test(label)) return 'office';
  if (/工作流|知识库|飞书|自动化/.test(label)) return 'workflow';
  if (/Agent|数字员工|智能体|Bot|小工具|落地页/.test(label)) return 'agent';
  if (/电商|跨境|投流|多店|指纹/.test(label)) return 'ecommerce';
  if (/视频|剪辑|数字人|内容营销|小红书|私域/.test(label)) return 'media';
  if (/教育|教学|家长|管理|销售|招聘/.test(label)) return 'industry';
  return 'other';
}

function categoryIcon(category: CategoryKey) {
  if (category === 'office') return Briefcase;
  if (category === 'workflow') return Workflow;
  if (category === 'agent') return Bot;
  if (category === 'ecommerce') return ShoppingBag;
  if (category === 'media') return Video;
  if (category === 'industry') return GraduationCap;
  return BookOpen;
}

function CourseCard({course, index}: {course: HackstartCourse; index: number}): React.ReactNode {
  const courseGroup = courseCategoryKey(course);
  const Icon = categoryIcon(courseGroup === 'other' ? 'all' : courseGroup);
  const catalog = lookupCatalog(course);
  const chapters = course.chapter_count || catalog?.chapterCount;
  const previewCount = catalog?.previewCount || 0;
  const accessLabel = course.access_mode === 'public' ? '公开免费' : '永久会员';
  return (
    <li>
      <Link className={styles.card} data-group={courseGroup} to={courseIntroPath(course)}>
        <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
        <span className={styles.icon}><Icon aria-hidden="true" /></span>
        <div className={styles.body}>
          <div className={styles.metaRow}>
            <span className={styles.categoryTag}>{courseCategory(course)}</span>
            {chapters ? <span className={styles.metaDot}>· {chapters} 节</span> : null}
            {previewCount > 0 && course.access_mode !== 'public' ? (
              <span className={styles.publicBadge}>含 {previewCount} 节试读</span>
            ) : null}
            <span className={course.access_mode === 'public' ? styles.publicBadge : styles.memberBadge}>
              {accessLabel}
            </span>
          </div>
          <h2>{course.title}</h2>
          <p>{course.summary || catalog?.summary || '按章节循序学习，查看完整目录后再开始你的学习路径。'}</p>
        </div>
        <span className={styles.action}>查看目录<ArrowRight aria-hidden="true" /></span>
      </Link>
    </li>
  );
}

export default function Home(): React.ReactNode {
  const {search} = useLocation();
  const {courses, status} = useHackstartCoursesState();
  const [activeCategory, setActiveCategory] = useState<CategoryKey>(() => parseCategoryParam(search));
  const [lastLearning, setLastLearning] = useState<LearningHistoryItem | null>(null);

  useEffect(() => {
    setActiveCategory(parseCategoryParam(search));
  }, [search]);

  useEffect(() => {
    if (!getSub2ApiToken()) return undefined;
    let active = true;
    void getLearningHistory()
      .then((result) => {
        if (active && result.items?.length) setLastLearning(result.items[0]);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const seriesCourses = useMemo(
    () => courses.filter((course) => !isPublicTutorialCourse(course)),
    [courses],
  );

  const visible = useMemo(() => {
    if (activeCategory === 'all') return seriesCourses;
    return seriesCourses.filter((course) => courseCategoryKey(course) === activeCategory);
  }, [activeCategory, seriesCourses]);

  const totalSeriesChapters = useMemo(
    () => seriesCourses.reduce((sum, course) => {
      const catalog = lookupCatalog(course);
      return sum + (course.chapter_count || catalog?.chapterCount || 0);
    }, 0) || bookCatalog.reduce((sum, book) => sum + book.chapterCount, 0),
    [seriesCourses],
  );

  const activeHeading = activeCategory === 'all'
    ? '推荐学习顺序'
    : bookCategoryGroups.find((group) => group.key === activeCategory)?.label || '学习路径';

  return (
    <Layout
      title="HackStart AI 实战小册"
      description={`面向零技术初学者的 ${TOTAL_BOOK_COUNT} 本 AI 办公、工作流、Agent & 最新 Bot、电商投流与多店矩阵、短视频数字人、内容营销、教育与团队管理实战小册，永久会员畅读全部章节。`}>
      <main className={styles.page}>
        <div className={styles.shell}>
          <aside className={styles.sidebar} aria-label="小册导航">
            <div className={styles.sidebarScroll}>
              <CourseSidebarMenu courses={seriesCourses} />
            </div>
            <div className={styles.sidebarSupport}>
              <Link className={styles.supportLink} to="/qrcode">
                <MessageCircle aria-hidden="true" />
                <span><strong>技术交流群</strong><small>安装协助与答疑支持</small></span>
              </Link>
            </div>
          </aside>

          <div className={styles.content}>
            <header className={styles.header}>
              <div className={styles.headerMain}>
                <p className={styles.eyebrow}>HACKSTART COURSE LIBRARY</p>
                <h1>AI 办公 · Bot 工作流 · 商业实战小册</h1>
                <p className={styles.lead}>
                  面向零技术基础的职场人、电商运营、创作者、老师与团队老板，用 {TOTAL_BOOK_COUNT} 本系统实战小册打通日常办公、工作流、最新 AI Bot（OpenClaw / Manus / 扣子 / Codex）、电商投流与多店矩阵、短视频数字人、内容私域、教育教学与企业管理。
                </p>
              </div>
              <div className={styles.headerStats} aria-label="课程库概览">
                <div>
                  <strong>{seriesCourses.length || TOTAL_BOOK_COUNT}</strong>
                  <span>系列小册</span>
                </div>
                <div>
                  <strong>{totalSeriesChapters}</strong>
                  <span>系统章节</span>
                </div>
                <div>
                  <strong>{TOTAL_PREVIEW_COUNT}</strong>
                  <span>免费试读</span>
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

            <section className={styles.roleStrip} aria-label="按身份快速定位学习路径">
              <div className={styles.roleStripHead}>
                <span><Sparkles aria-hidden="true" /><strong>不知道先看哪本？按你的身份 3 秒定位</strong></span>
                <Link
                  className={styles.memberStripCta}
                  to="/membership/"
                  onClick={() => trackHackstartEvent('cta_click', {path: '/#membership-strip'})}>
                  <Crown aria-hidden="true" />
                  <span>永久会员畅读全部 {TOTAL_BOOK_COUNT} 本</span>
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
              <div className={styles.roleGrid}>
                {ROLE_QUICK_PATHS.map((item) => (
                  <div key={item.role} className={styles.roleCard}>
                    <button
                      type="button"
                      className={styles.roleFilterBtn}
                      onClick={() => setActiveCategory(item.category)}>
                      <strong>{item.role}</strong>
                      <small>{item.desc}</small>
                    </button>
                    <Link className={styles.roleStarterLink} to={item.starterPath}>
                      <span>{item.starterLabel}</span>
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            <div className={styles.tabs} role="tablist" aria-label="系列课程分类">
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'all'}
                className={activeCategory === 'all' ? styles.active : undefined}
                onClick={() => setActiveCategory('all')}>
                <BookOpen aria-hidden="true" />全部小册
              </button>
              {bookCategoryGroups.map((group) => {
                const Icon = categoryIcon(group.key);
                return (
                  <button
                    key={group.key}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === group.key}
                    className={activeCategory === group.key ? styles.active : undefined}
                    onClick={() => setActiveCategory(group.key)}>
                    <Icon aria-hidden="true" />{group.label}
                  </button>
                );
              })}
            </div>

            <div className={styles.listHeading}>
              <h2>{activeHeading}</h2>
              <span>{status === 'loading' && seriesCourses.length === 0 ? '正在同步课程目录' : `共 ${visible.length} 本小册`}</span>
            </div>

            {status === 'loading' && seriesCourses.length === 0 ? (
              <div className={styles.state}><LoaderCircle className={styles.spin} />正在读取系列课程</div>
            ) : (
              <ol className={styles.list}>
                {visible.map((course, index) => <CourseCard key={course.code} course={course} index={index} />)}
                {!visible.length && <li className={styles.state}>该分类下暂时没有已发布的系列课程。</li>}
              </ol>
            )}

            <section className={styles.freeSection} aria-label="免费公开速查与接入教程">
              <div className={styles.listHeading}>
                <h2>免费公开指南（无需登录与会员）</h2>
                <span>30 秒选对 2026 主流 AI Bot 与工具链，一页搞定国内 API 与桌面端接入</span>
              </div>
              <div className={styles.freeTwoGrid}>
                <Link className={styles.freeCard} to="/docs/bot-map/intro/">
                  <div className={styles.freeCardTop}>
                    <span className={styles.freeIcon} aria-hidden="true"><Compass /></span>
                    <span className={styles.freeBadge}>公开免费 · 30 秒选型</span>
                  </div>
                  <h3>2026 AI 工具与 Bot 选型地图</h3>
                  <p>
                    全面对比 OpenClaw、Manus、扣子空间、Claude Cowork 与 Codex，按职场办公、电商多店、短视频数字人、教育与团队管理 6 大场景直接给出黄金工具组合与避坑清单。
                  </p>
                  <span className={styles.freeLink}>
                    <Compass aria-hidden="true" />
                    查看免费选型地图
                    <ArrowUpRight aria-hidden="true" />
                  </span>
                </Link>

                <Link className={styles.freeCard} to="/docs/integration/intro/">
                  <div className={styles.freeCardTop}>
                    <span className={styles.freeIcon} aria-hidden="true"><Cable /></span>
                    <span className={styles.freeBadge}>公开免费 · 一页速通</span>
                  </div>
                  <h3>HackStart API 与国内最强 AI 开发工作流接入指南</h3>
                  <p>
                    完整覆盖账号充值、API Key、Codex 桌面端 &amp; CC Switch、Codex CLI、DeepSeek Harness 与 Cherry Studio；重点介绍 T3 Code 与 Orca，手把手教你用手机远程控制电脑干活。
                  </p>
                  <span className={styles.freeLink}>
                    <Smartphone aria-hidden="true" />
                    打开一页接入教程
                    <ArrowUpRight aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>
    </Layout>
  );
}
