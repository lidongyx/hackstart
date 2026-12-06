import React, {useEffect, useMemo, useState} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {ArrowRight, ArrowUpRight, BookOpen, Cable, History, Layers3, LoaderCircle, MessageCircle, Puzzle, Shapes, Sparkles, Wrench} from 'lucide-react';

import {bookCategoryGroups, bookCatalog} from '@site/src/lib/bookCatalog';
import {courseIntroPath, useHackstartCoursesState, type HackstartCourse} from '@site/src/lib/courses';
import {getLearningHistory} from '@site/src/lib/api';
import {getSub2ApiToken} from '@site/src/lib/sub2api-auth';
import type {LearningHistoryItem} from '@site/src/lib/types';
import CourseSidebarMenu from '@site/src/components/courses/CourseSidebarMenu';
import styles from './courses.module.css';

const fallbackCategory = '其他课程';
type CategoryKey = 'all' | 'foundation' | 'creation' | 'interaction';

const freeTutorialLibraries = [
  {
    title: 'API 接入指引',
    count: '18 篇',
    desc: '从账号、API Key 到 Codex、聊天客户端、编辑器插件与本地 Agent 的完整配置。',
    href: '/docs/integration/intro/',
    icon: Cable,
  },
  {
    title: 'Codex 官方与用户案例',
    count: '110 篇',
    desc: '按能力主题与真实工作场景整理的 Codex 实战教程与参考案例。',
    href: '/docs/usecase/intro/',
    icon: Sparkles,
  },
  {
    title: '插件与技能实践小册',
    count: '48 篇',
    desc: '系统了解插件、Skill、MCP、配置技巧与高复用工作流。',
    href: '/docs/plugin-skill-handbook/intro/',
    icon: Puzzle,
  },
];

function courseCategory(course: HackstartCourse): string {
  return course.category || course.group || course.nav_group || fallbackCategory;
}

function courseCategoryKey(course: HackstartCourse): Exclude<CategoryKey, 'all'> | 'other' {
  const catalog = bookCatalog.find((book) => book.code === course.code || book.docsPath === course.docs_path);
  if (catalog) return catalog.categoryKey;
  const label = courseCategory(course);
  if (/基础|工程|入门/.test(label)) return 'foundation';
  if (/创作|视频|图片/.test(label)) return 'creation';
  if (/互动|游戏|3D/.test(label)) return 'interaction';
  return 'other';
}

function categoryIcon(category: CategoryKey) {
  if (category === 'foundation') return Layers3;
  if (category === 'creation') return Shapes;
  if (category === 'interaction') return Wrench;
  return BookOpen;
}

function CourseCard({course, index}: {course: HackstartCourse; index: number}): React.ReactNode {
  const courseGroup = courseCategoryKey(course);
  const Icon = categoryIcon(courseGroup === 'other' ? 'all' : courseGroup);
  const accessLabel = course.access_mode === 'public' ? '公开免费' : '永久会员课程';
  return (
    <li>
      <Link className={styles.card} to={courseIntroPath(course)}>
        <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
        <span className={styles.icon}><Icon aria-hidden="true" /></span>
        <div className={styles.body}>
          <small>{courseCategory(course)} · {accessLabel}</small>
          <h2>{course.title}</h2>
          <p>{course.summary || '按章节循序学习，查看完整目录后再开始你的学习路径。'}</p>
        </div>
        <span className={styles.action}>查看小册<ArrowRight aria-hidden="true" /></span>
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

  const visible = useMemo(() => {
    if (activeCategory === 'all') return courses;
    return courses.filter((course) => courseCategoryKey(course) === activeCategory);
  }, [activeCategory, courses]);

  const activeHeading = activeCategory === 'all'
    ? '学习顺序'
    : bookCategoryGroups.find((group) => group.key === activeCategory)?.label || '学习路径';

  return (
    <Layout title="HackStart 系列课程" description="浏览 HackStart 系列课程与小册目录，永久会员可阅读完整章节。">
      <main className={styles.page}>
        <div className={styles.shell}>
          <aside className={styles.sidebar} aria-label="小册导航">
            <div className={styles.sidebarScroll}><CourseSidebarMenu courses={courses} /></div>
            <div className={styles.sidebarNote}><span>LEARN BY DOING</span><p>每本小册都从目标、输入和交付结果出发。</p></div>
            <div className={styles.sidebarSupport}>
              <Link className={styles.supportLink} to="/qrcode">
                <MessageCircle aria-hidden="true" />
                <span><strong>技术交流群</strong><small>安装协助与答疑支持</small></span>
              </Link>
            </div>
          </aside>

          <div className={styles.content}>
            <header className={styles.header}>
              <div>
                <p className={styles.eyebrow}>HACKSTART COURSE LIBRARY</p>
                <h1>Codex 小册</h1>
                <p>把 Codex 放进真实工作流。按方向选择一本小册，从目录开始，逐章完成自己的实践路径。</p>
              </div>
              <span className={styles.headerMark}>LEARN<br />BY<br />DOING</span>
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
                aria-selected={activeCategory === 'foundation'}
                className={activeCategory === 'foundation' ? styles.active : undefined}
                onClick={() => setActiveCategory('foundation')}>
                <Layers3 aria-hidden="true" />入门与基础
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'creation'}
                className={activeCategory === 'creation' ? styles.active : undefined}
                onClick={() => setActiveCategory('creation')}>
                <Shapes aria-hidden="true" />内容创作
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'interaction'}
                className={activeCategory === 'interaction' ? styles.active : undefined}
                onClick={() => setActiveCategory('interaction')}>
                <Wrench aria-hidden="true" />空间与互动
              </button>
            </div>

            <div className={styles.listHeading}>
              <h2>{activeHeading}</h2>
              <span>{status === 'loading' ? '正在同步课程目录' : `共 ${visible.length} 个系列`}</span>
            </div>

            {status === 'loading' && courses.length === 0 ? (
              <div className={styles.state}><LoaderCircle className={styles.spin} />正在读取系列课程</div>
            ) : (
              <ol className={styles.list}>
                {visible.map((course, index) => <CourseCard key={course.code} course={course} index={index} />)}
                {status === 'error' && <li className={styles.state}>课程服务暂时不可用，当前显示本地课程目录。</li>}
                {!visible.length && <li className={styles.state}>暂时没有已发布的系列课程。</li>}
              </ol>
            )}

            <section className={styles.freeSection} aria-label="免费公开教程库">
              <div className={styles.listHeading}>
                <h2>免费公开教程库</h2>
                <span>无需开通会员，直接阅读全部 176 篇公开文档</span>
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
