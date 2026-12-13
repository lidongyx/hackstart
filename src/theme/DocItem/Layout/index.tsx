import React, {useEffect, useState, type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {useWindowSize} from '@docusaurus/theme-common';
import {useDoc, useDocsSidebar} from '@docusaurus/plugin-content-docs/client';
import type {PropSidebar, PropSidebarItem} from '@docusaurus/plugin-content-docs';
import {ArrowLeft, ArrowRight, CheckSquare2, List, X} from 'lucide-react';
import DocItemPaginator from '@theme/DocItem/Paginator';
import DocVersionBanner from '@theme/DocVersionBanner';
import DocVersionBadge from '@theme/DocVersionBadge';
import DocItemFooter from '@theme/DocItem/Footer';
import DocItemTOCMobile from '@theme/DocItem/TOC/Mobile';
import DocItemTOCDesktop from '@theme/DocItem/TOC/Desktop';
import DocItemContent from '@theme/DocItem/Content';
import DocBreadcrumbs from '@theme/DocBreadcrumbs';
import ContentVisibility from '@theme/ContentVisibility';
import type {Props} from '@theme/DocItem/Layout';

import {docLibrarySections, getDocLibrarySection, isDocLibraryIntro} from '@site/src/lib/docLibrary';
import CourseAccessGate from '@site/src/components/docs/CourseAccessGate';
import {useHackstartCoursesState} from '@site/src/lib/courses';
import styles from './styles.module.css';

function useDocTOC() {
  const {frontMatter, toc = []} = useDoc();
  const windowSize = useWindowSize();
  const hidden = frontMatter.hide_table_of_contents;
  const canRender = !hidden && toc.length > 0;
  return {
    hidden,
    mobile: canRender ? <DocItemTOCMobile /> : undefined,
    desktop: canRender && (windowSize === 'desktop' || windowSize === 'ssr') ? <DocItemTOCDesktop /> : undefined,
  };
}

function normalizePath(value: string) {
  return value.replace(/\/+$/, '') || '/';
}

function MobileSidebarTree({
  items,
  activePath,
  onSelect,
}: {
  items: PropSidebar;
  activePath: string;
  onSelect: () => void;
}) {
  return (
    <ul className={styles.drawerTree}>
      {items.map((item: PropSidebarItem, index: number) => {
        if (item.type === 'category') {
          return (
            <li key={`${item.label}-${index}`} className={styles.drawerGroup}>
              <div className={styles.drawerGroupTitle}>{item.label}</div>
              <MobileSidebarTree items={item.items} activePath={activePath} onSelect={onSelect} />
            </li>
          );
        }
        if (item.type === 'link') {
          const isCurrent = normalizePath(activePath) === normalizePath(item.href);
          return (
            <li key={item.href}>
              <Link
                to={item.href}
                className={clsx(styles.drawerLink, isCurrent && styles.drawerLinkActive)}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={onSelect}>
                {item.label}
              </Link>
            </li>
          );
        }
        return null;
      })}
    </ul>
  );
}

export default function DocItemLayout({children}: Props): ReactNode {
  const docTOC = useDocTOC();
  const {metadata} = useDoc();
  const sidebar = useDocsSidebar();
  const {pathname} = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const section = getDocLibrarySection(metadata.id);
  const isPublicCourse = section ? ['integration', 'usecase', 'plugin-skill-handbook'].includes(section) : false;
  const {courses, status: courseStatus} = useHackstartCoursesState(!isPublicCourse);
  const course = section ? courses.find((item) => item.docs_path === section) : undefined;

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  if (metadata.id.startsWith('workshops/') && metadata.id !== 'workshops/intro') {
    const workshopCode = metadata.id.split('/')[1] || '';
    const checkinHref = `/workshop/tasks/${workshopCode ? `?workshop=${encodeURIComponent(workshopCode)}` : ''}`;
    return (
      <div className={styles.libraryDetail}>
        <div className={styles.libraryTopbar}>
          <Link className={styles.backLink} to="/workshop/">
            <ArrowLeft aria-hidden="true" />
            <span>返回 Workshop 目录</span>
          </Link>
          <Link className={styles.workshopCheckinBtn} to={checkinHref}>
            <CheckSquare2 aria-hidden="true" />
            <span>去提交任务打卡</span>
          </Link>
        </div>
        <CourseAccessGate key={metadata.id} subjectTitle={metadata.title}>
          <article className={styles.libraryArticle}>
            <DocItemContent>{children}</DocItemContent>
            <div className={styles.workshopBottomCta}>
              <div>
                <strong>完成这个 Workshop 实践了吗？</strong>
                <span>上传成果截图与复盘记录，完成本次实践打卡。</span>
              </div>
              <Link className={styles.workshopCheckinBtn} to={checkinHref}>
                <span>前往提交打卡</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </article>
          <DocItemPaginator />
        </CourseAccessGate>
      </div>
    );
  }

  if (section) {
    const config = docLibrarySections[section] || {label: course?.title || section, introPath: `/docs/${section}/intro/`};
    const isIntro = isDocLibraryIntro(metadata.id);
    const hasDesktopToc = !isIntro && Boolean(docTOC.desktop);
    const article = isIntro ? (
      <div className={styles.libraryIndex}>
        <ContentVisibility metadata={metadata} />
        <DocItemContent>{children}</DocItemContent>
      </div>
    ) : (
      <>
        <div className={styles.libraryTopbar}>
          <Link className={styles.backLink} to={config.introPath}>
            <ArrowLeft aria-hidden="true" />
            <span>返回{config.label}</span>
          </Link>
          <div className={styles.topbarRight}>
            <span className={styles.topbarLabel}>{config.label}</span>
            {sidebar && sidebar.items.length > 0 && (
              <button
                type="button"
                className={styles.chapterDrawerBtn}
                aria-expanded={drawerOpen}
                onClick={() => setDrawerOpen(true)}>
                <List aria-hidden="true" />
                <span>章节目录</span>
              </button>
            )}
          </div>
        </div>
        <div className={clsx(styles.libraryGrid, hasDesktopToc && styles.libraryGridWithToc)}>
          <div className={styles.libraryMainCol}>
            {docTOC.mobile}
            <article className={styles.libraryArticle}>
              <ContentVisibility metadata={metadata} />
              <DocVersionBanner />
              <DocVersionBadge />
              <DocItemContent>{children}</DocItemContent>
              <DocItemFooter />
            </article>
            <DocItemPaginator />
          </div>
          {hasDesktopToc && (
            <aside className={styles.libraryTocCol} aria-label="文章目录">
              {docTOC.desktop}
            </aside>
          )}
        </div>
      </>
    );

    return (
      <div className={clsx(styles.libraryDetail, hasDesktopToc && styles.libraryDetailWide)}>
        {isIntro || isPublicCourse ? (
          article
        ) : (
          <CourseAccessGate key={metadata.id} course={course} courseStatus={courseStatus} subjectTitle={`${config.label} · ${metadata.title}`}>
            {article}
          </CourseAccessGate>
        )}

        {drawerOpen && sidebar && (
          <div className={styles.drawerBackdrop} onClick={() => setDrawerOpen(false)}>
            <aside
              className={styles.drawer}
              role="dialog"
              aria-modal="true"
              aria-label={`${config.label} 章节目录`}
              onClick={(event) => event.stopPropagation()}>
              <header className={styles.drawerHeader}>
                <div>
                  <strong>{config.label}</strong>
                  <span>选择章节继续阅读</span>
                </div>
                <button type="button" aria-label="关闭目录" onClick={() => setDrawerOpen(false)}>
                  <X aria-hidden="true" />
                </button>
              </header>
              <div className={styles.drawerBody}>
                <MobileSidebarTree items={sidebar.items} activePath={pathname} onSelect={() => setDrawerOpen(false)} />
              </div>
            </aside>
          </div>
        )}
      </div>
    );
  }

  const docParts = metadata.id.split('/');
  const topLevelDir = docParts.length > 1 ? docParts[0] : '';
  const isRootPublicDoc = metadata.id === 'index' || metadata.id === 'workshops/intro';
  const isFallbackPublicCourse = ['integration', 'usecase', 'plugin-skill-handbook'].includes(topLevelDir);
  const isFallbackIntro = docParts.length === 2 && (docParts[1] === 'intro' || docParts[1] === 'info');

  const defaultLayout = (
    <div className="row">
      <div className={clsx('col', !docTOC.hidden && styles.docItemCol)}>
        <ContentVisibility metadata={metadata} />
        <DocVersionBanner />
        <div className={styles.docItemContainer}>
          <article>
            <DocBreadcrumbs />
            <DocVersionBadge />
            {docTOC.mobile}
            <DocItemContent>{children}</DocItemContent>
            <DocItemFooter />
          </article>
          <DocItemPaginator />
        </div>
      </div>
      {docTOC.desktop && <div className="col col--3">{docTOC.desktop}</div>}
    </div>
  );

  if (isRootPublicDoc || isFallbackPublicCourse || isFallbackIntro) {
    return defaultLayout;
  }

  return <CourseAccessGate key={metadata.id} course={course} courseStatus={courseStatus}>{defaultLayout}</CourseAccessGate>;
}
