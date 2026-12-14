import React, {useMemo, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {
  BookOpen,
  Bot,
  Briefcase,
  Cable,
  Compass,
  GraduationCap,
  ShoppingBag,
  Video,
  Workflow,
} from 'lucide-react';

import {bookCategoryGroups, bookCatalog, type BookCategoryKey} from '@site/src/lib/bookCatalog';
import {courseIntroPath, isPublicTutorialCourse, type HackstartCourse} from '@site/src/lib/courses';
import styles from './CourseSidebarMenu.module.css';

type CategoryKey = BookCategoryKey | 'other';

type Props = {
  courses: readonly HackstartCourse[];
  pathname?: string;
  showFreeTutorials?: boolean;
};

const FREE_TUTORIAL_LINKS = [
  {label: '2026 AI Bot 选型地图（免费）', href: '/docs/bot-map/intro/', icon: Compass},
  {label: 'API 接入教程（免费一页）', href: '/docs/integration/intro/', icon: Cable},
];

function categoryKey(course: HackstartCourse): CategoryKey {
  const catalog = bookCatalog.find((book) => book.code === course.code || book.docsPath === course.docs_path);
  if (catalog) return catalog.categoryKey;
  const label = course.category || course.group || course.nav_group || '';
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

function isActive(pathname: string | undefined, href: string) {
  if (!pathname) return false;
  const base = href.replace(/intro\/?$/, '');
  return pathname === href || pathname === href.replace(/\/$/, '') || pathname.startsWith(base);
}

export default function CourseSidebarMenu({courses, pathname, showFreeTutorials = true}: Props): ReactNode {
  const groups = useMemo(() => {
    const result = bookCategoryGroups.map((group) => ({...group, courses: [] as HackstartCourse[]}));
    const other = {key: 'other' as const, label: '扩展小册', courses: [] as HackstartCourse[]};
    for (const course of courses) {
      if (isPublicTutorialCourse(course)) continue;
      const group = result.find((item) => item.key === categoryKey(course));
      (group || other).courses.push(course);
    }
    return other.courses.length ? [...result, other] : result;
  }, [courses]);

  return (
    <nav className={styles.menu} aria-label="系列课程分类">
      {groups.map((group) => {
        if (!group.courses.length) return null;
        const Icon = categoryIcon(group.key);
        return (
          <section className={styles.group} data-group={group.key} key={group.key}>
            <h2 className={styles.groupTitle}>{group.label}</h2>
            <div className={styles.courseList}>
              {group.courses.map((course) => {
                const href = courseIntroPath(course);
                return (
                  <Link
                    className={`${styles.course} ${isActive(pathname, href) ? styles.active : ''}`}
                    key={course.code}
                    to={href}>
                    <span className={styles.icon}><Icon aria-hidden="true" /></span>
                    <span>{course.title}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      {showFreeTutorials && (
        <section className={styles.group} data-group="free">
          <h2 className={styles.groupTitle}>免费快速上手</h2>
          <div className={styles.courseList}>
            {FREE_TUTORIAL_LINKS.map(({label, href, icon: Icon}) => (
              <Link
                className={`${styles.course} ${isActive(pathname, href) ? styles.active : ''}`}
                key={href}
                to={href}>
                <span className={styles.icon}><Icon aria-hidden="true" /></span>
                <span>{label}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </nav>
  );
}
