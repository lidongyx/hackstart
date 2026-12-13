import React, {useEffect, useMemo, useState} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Briefcase,
  Cable,
  History,
  LoaderCircle,
  MessageCircle,
  Puzzle,
  Sparkles,
  Workflow,
} from 'lucide-react';

import {bookCategoryGroups, bookCatalog, type BookCategoryKey} from '@site/src/lib/bookCatalog';
import {
  courseIntroPath,
  isPublicTutorialCourse,
  useHackstartCoursesState,
  type HackstartCourse,
} from '@site/src/lib/courses';
import {getLearningHistory} from '@site/src/lib/api';
import {getSub2ApiToken} from '@site/src/lib/sub2api-auth';
import type {LearningHistoryItem} from '@site/src/lib/types';
import CourseSidebarMenu from '@site/src/components/courses/CourseSidebarMenu';
import styles from './courses.module.css';

const fallbackCategory = '专题小册';
type CategoryKey = 'all' | BookCategoryKey;

const freeTutorialLibraries = [
  {
    title: 'API 接入指引',
    count: '17 篇',
    desc: '从账号、API Key 到 Codex、聊天客户端、编辑器插件与本地 Agent 的完整配置。',
    href: '/docs/integration/intro/',
    icon: Cable,
  },
  {
    title: 'Codex 官方与用户案例',
    count: '109 篇',
    desc: '按能力主题与真实工作场景整理的 Codex 实战教程与参考案例。',
    href: '/docs/usecase/intro/',
    icon: Sparkles,
  },
  {
    title: '插件与技能实践小册',
    count: '47 篇',
    desc: '系统了解插件、Skill、MCP、配置技巧与高复用工作流。',
    href: '/docs/plugin-skill-handbook/intro/',
    icon: Puzzle,
  },
];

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
  if (/Agent|数字员工|智能体/.test(label)) return 'agent';
  return 'other';
}

function categoryIcon(category: CategoryKey) {
  if (category === 'office') return Briefcase;
  if (category === 'workflow') return Workflow;
  if (category === 'agent') return Bot;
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
  const {courses, status} = useHackstartCoursesState();
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [lastLearning, setLastLearning] = useState<LearningHistoryItem | null>(null);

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
    <Layout title="HackStart AI 实战小册" description="面向零基础职场人与创作者的 7 本 AI 办公、工作流、知识库与 Agent 实战小册，永久会员畅读全部章节。">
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
                <h1>AI 办公 · 工作流 · Agent 实战小册</h1>
                <p className={styles.lead}>
                  面向零编程基础的职场人士与一人公司，用 7 本系统实战小册打通 PPT、表格、文档汇报、飞书自动化、知识库、零代码工作流与 AI Agent 数字员工。
                </p>
              </div>
              <div className={styles.headerStats} aria-label="课程库概览">
                <div>
                  <strong>{seriesCourses.length || bookCatalog.length}</strong>
                  <span>系列小册</span>
                </div>
                <div>
                  <strong>{totalSeriesChapters}</strong>
                  <span>系统章节</span>
                </div>
                <div>
                  <strong>173</strong>
                  <span>免费教程</span>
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

            <div className={styles.tabs} role="tablist" aria-label="系列课程分类">
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'all'}
                className={activeCategory === 'all' ? styles.active : undefined}
                onClick={() => setActiveCategory('all')}>
                <BookOpen aria-hidden="true" />全部小册
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'office'}
                className={activeCategory === 'office' ? styles.active : undefined}
                onClick={() => setActiveCategory('office')}>
                <Briefcase aria-hidden="true" />AI 办公与职场提效
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'workflow'}
                className={activeCategory === 'workflow' ? styles.active : undefined}
                onClick={() => setActiveCategory('workflow')}>
                <Workflow aria-hidden="true" />AI 工作流与知识库
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'agent'}
                className={activeCategory === 'agent' ? styles.active : undefined}
                onClick={() => setActiveCategory('agent')}>
                <Bot aria-hidden="true" />AI Agent 与数字员工
              </button>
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

            <section className={styles.freeSection} aria-label="免费公开教程库">
              <div className={styles.listHeading}>
                <h2>免费公开教程库</h2>
                <span>无需开通会员，直接阅读全部 173 篇公开文档</span>
              </div>
              <div className={styles.freeGrid}>
                {freeTutorialLibraries.map(({title, count, desc, href, icon: Icon}) => (
                  <Link className={styles.freeCard} key={href} to={href}>
                    <div className={styles.freeCardTop}>
                      <span className={styles.freeIcon} aria-hidden="true"><Icon /></span>
                      <span className={styles.freeBadge}>{count} · 免费</span>
                    </div>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                    <span className={styles.freeLink}>立即浏览<ArrowUpRight aria-hidden="true" /></span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </Layout>
  );
}
