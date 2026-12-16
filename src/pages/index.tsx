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
  Cpu,
  Crown,
  History,
  LoaderCircle,
  Megaphone,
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
import styles from './courses.module.css';

const ROLE_QUICK_PATHS: Array<{
  role: string;
  desc: string;
  category: BookCategoryKey;
  starterPath: string;
  starterLabel: string;
}> = [
  {
    role: 'AI Agent 底座、生态与 Skill/MCP',
    desc: '系统权限与 10 大基础软件、Codex Skydive / Antigravity / Muse / Grok Bot / Orca / T3 Code 与 GitHub 高赞技能',
    category: 'foundation',
    starterPath: '/docs/agent-foundation-setup/intro/',
    starterLabel: '从权限与基础装机开始',
  },
  {
    role: 'Office 与 PDF 高频办公',
    desc: '可编辑 PPT、Excel 洗表对账、PDF 批量提数与会议纪要汇报',
    category: 'office',
    starterPath: '/docs/ai-ppt/intro/',
    starterLabel: '从 AI 做 PPT 开始',
  },
  {
    role: '音视频、模型 API 与 GPU 算力',
    desc: '数据可视化、零出镜音视频、外部音图视频 API 自建工具与云端/本地 GPU 开源部署',
    category: 'media',
    starterPath: '/docs/ai-media-api-dev/intro/',
    starterLabel: '从外部 API 工作台开始',
  },
  {
    role: '电商指纹浏览器、工作流与协同',
    desc: '指纹浏览器 + AI MCP 巡店选品、扣子/Bot 自动化、内容私域增长、飞书与团队 SOP',
    category: 'ecommerce',
    starterPath: '/docs/ai-ecommerce-fingerprint-browser/intro/',
    starterLabel: '从指纹浏览器 + AI 开始',
  },
];

const fallbackCategory = '专题小册';
type CategoryKey = 'all' | BookCategoryKey;

const VALID_CATEGORY_KEYS = new Set<BookCategoryKey>([
  'foundation',
  'office',
  'media',
  'agent',
  'ecommerce',
  'workflow',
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
  if (/底座|权限|Skill|MCP|Skydive|Antigravity|桌面助手/.test(label)) return 'foundation';
  if (/办公|Office|PPT|表格|文档|PDF|汇报/.test(label)) return 'office';
  if (/视觉|图表|可视化|视频|音频|剪辑|数字人|算力|GPU|模型/.test(label)) return 'media';
  if (/工作流|Agent|数字员工|Bot|小工具|落地页/.test(label)) return 'agent';
  if (/电商|指纹浏览器|营销|运营|广告|投放|小红书|私域|增长/.test(label)) return 'ecommerce';
  if (/协同|知识库|飞书|管理|SOP|招聘|销售/.test(label)) return 'workflow';
  return 'other';
}

function categoryIcon(category: CategoryKey) {
  if (category === 'foundation') return Cpu;
  if (category === 'office') return Briefcase;
  if (category === 'media') return Video;
  if (category === 'agent') return Bot;
  if (category === 'ecommerce') return Megaphone;
  if (category === 'workflow') return Workflow;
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
      title="HackStart 职场 AI 效率实战小册"
      description={`专为零基础职场人与业务运营打造的 ${TOTAL_BOOK_COUNT} 本 AI 实战小册，覆盖 AI Agent 权限与基础装机、Codex Skydive / Antigravity / Muse / Grok Bot / Orca / T3 Code、GitHub 高赞 Skill 与 MCP、Office/PDF、电商指纹浏览器、外部音图视频 API 与 GPU 算力部署，永久会员畅读全部章节。`}>
      <main className={styles.page}>
        <div className={styles.content}>
          <header className={styles.header}>
              <div className={styles.headerMain}>
                <p className={styles.eyebrow}>HACKSTART WORKPLACE AI LIBRARY</p>
                <h1>不懂技术也能用好 AI：全场景实战小册</h1>
                <p className={styles.lead}>
                  专为零基础职场人、电商卖家与一人公司打造，用 {TOTAL_BOOK_COUNT} 本系统实战小册打通 Agent 权限与 10 大基础装机、Codex Skydive / Antigravity / Muse / Grok Bot / Orca / T3 Code、GitHub 高赞 Skill &amp; MCP、Office/PDF、指纹浏览器多店运营，以及音图视频外部 API 开发与 GPU 算力部署。
                </p>
              </div>
              <div className={styles.headerStats} aria-label="课程库概览">
                <div>
                  <strong>{seriesCourses.length || TOTAL_BOOK_COUNT}</strong>
                  <span>实战小册</span>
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

            <section className={styles.roleStrip} aria-label="按效率痛点快速定位学习路径">
              <div className={styles.roleStripHead}>
                <span><Sparkles aria-hidden="true" /><strong>不知道先看哪本？按你最想解决的效率痛点 3 秒定位</strong></span>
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

            <section className={styles.freeSection} aria-label="免费公开速查与工具配置指南">
              <div className={styles.listHeading}>
                <h2>免费公开指南（无需登录与会员）</h2>
                <span>30 秒选对 2026 职场 AI 工具与 Bot 组合，一页搞定国内桌面端与多模型配置</span>
              </div>
              <div className={styles.freeTwoGrid}>
                <Link className={styles.freeCard} to="/docs/bot-map/intro/">
                  <div className={styles.freeCardTop}>
                    <span className={styles.freeIcon} aria-hidden="true"><Compass /></span>
                    <span className={styles.freeBadge}>公开免费 · 30 秒选型</span>
                  </div>
                  <h3>2026 职场 AI 工具与 Bot 选型地图</h3>
                  <p>
                    按 Office 与 PDF、图表可视化、音视频剪辑、零代码工作流与 Bot、营销协同 5 大高频职场场景，直接给出黄金工具组合与避坑清单。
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
                    <span className={styles.freeBadge}>公开免费 · 零代码配置</span>
                  </div>
                  <h3>零技术 AI 工具箱与 HackStart API 一页配置指南</h3>
                  <p>
                    不用懂代码也能 5 分钟配好高性价比 AI 办公底座：涵盖账号充值、API Key、Cherry Studio 多模型聊天软件、桌面 AI 助手一键配置及常见问题排错。
                  </p>
                  <span className={styles.freeLink}>
                    <Smartphone aria-hidden="true" />
                    打开一页配置教程
                    <ArrowUpRight aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </section>
        </div>
      </main>
    </Layout>
  );
}
