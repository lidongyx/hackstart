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
  History,
  LoaderCircle,
  MessageCircle,
  Smartphone,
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

function parseCategoryParam(search: string): CategoryKey {
  const value = new URLSearchParams(search).get('category');
  if (value === 'office' || value === 'workflow' || value === 'agent') return value;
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

  const totalPreviewChapters = useMemo(
    () => bookCatalog.reduce((sum, book) => sum + book.previewCount, 0),
    [],
  );

  const activeHeading = activeCategory === 'all'
    ? '推荐学习顺序'
    : bookCategoryGroups.find((group) => group.key === activeCategory)?.label || '学习路径';

  return (
    <Layout title="HackStart AI 实战小册" description="面向零基础职场人与创作者的 9 本 AI 办公、工作流、知识库与 Codex / Agent 实战小册，永久会员畅读全部章节。">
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
                  面向零编程基础的职场人士与一人公司，用 9 本系统实战小册打通 PPT、表格、文档汇报、飞书自动化、知识库、零代码工作流、Codex 进阶与插件/Skill 扩展实战。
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
                  <strong>{totalPreviewChapters}</strong>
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

            <section className={styles.freeSection} aria-label="免费 API 接入教程">
              <div className={styles.listHeading}>
                <h2>免费 API 接入教程</h2>
                <span>无需登录与会员，一页搞定国内最推荐的 Codex + GPT + DeepSeek 组合</span>
              </div>
              <div className={styles.freeSingleGrid}>
                <Link className={styles.freeCard} to="/docs/integration/intro/">
                  <div className={styles.freeCardTop}>
                    <span className={styles.freeIcon} aria-hidden="true"><Cable /></span>
                    <span className={styles.freeBadge}>公开免费 · 一页速通</span>
                  </div>
                  <h3>HackStart API 与国内最强 AI 开发工作流接入指南</h3>
                  <p>
                    完整覆盖账号充值、API Key、Codex 桌面端 &amp; CC Switch、Codex CLI、DeepSeek Harness 与 Cherry Studio；重点介绍 T3 Code 与 Orca，手把手教你在中国国内用手机远程控制电脑桌面端软件开发。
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
