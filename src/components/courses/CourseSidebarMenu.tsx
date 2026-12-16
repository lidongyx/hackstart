import React, {useMemo, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {
  BookOpen,
  Bot,
  Briefcase,
  Cable,
  Compass,
  Cpu,
  Megaphone,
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
  {label: '2026 职场 AI 选型地图（免费）', href: '/docs/bot-map/intro/', icon: Compass},
  {label: '零技术 API 配置指南（免费）', href: '/docs/integration/intro/', icon: Cable},
];

function categoryKey(course: HackstartCourse): CategoryKey {
  const catalog = bookCatalog.find((book) => book.code === course.code || book.docsPath === course.docs_path);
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

function categoryIcon(category: CategoryKey) {
  if (category === 'foundation') return Cpu;
  if (category === 'office') return Briefcase;
  if (category === 'media') return Video;
  if (category === 'agent') return Bot;
  if (category === 'ecommerce') return Megaphone;
  if (category === 'workflow') return Workflow;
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
