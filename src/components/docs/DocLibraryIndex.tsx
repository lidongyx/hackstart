import React, {useEffect, useMemo, useState} from 'react';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import {ArrowRight, ArrowUpRight, CheckCircle2, Lock, PlayCircle, Search, Sparkles, X} from 'lucide-react';
import {
  useDocsSidebar,
  useDocsVersion,
} from '@docusaurus/plugin-content-docs/client';
import type {
  PropSidebar,
  PropSidebarItem,
} from '@docusaurus/plugin-content-docs';
import type {HackstartCoursesPluginData} from '@site/plugins/hackstart-courses-manifest';

import {
  docLibrarySections,
  type DocLibrarySection,
} from '@site/src/lib/docLibrary';
import {getLearningHistory} from '@site/src/lib/api';
import {getSub2ApiToken} from '@site/src/lib/sub2api-auth';
import styles from './DocLibraryIndex.module.css';

type CatalogItem = {
  id: string;
  title: string;
  description: string;
  href: string;
  group: string;
  section?: string;
};

const PUBLIC_TUTORIAL_TABS = [
  {key: 'integration', label: 'API 接入指引', href: '/docs/integration/intro/'},
  {key: 'usecase', label: 'Codex 官方案例', href: '/docs/usecase/intro/'},
  {key: 'plugin-skill-handbook', label: '插件与技能小册', href: '/docs/plugin-skill-handbook/intro/'},
];

function normalizePath(value: string) {
  return value.replace(/\/+$/, '') || '/';
}

function collectDocs(items: PropSidebar, introId: string, trail: string[] = []): CatalogItem[] {
  return items.flatMap((item: PropSidebarItem): CatalogItem[] => {
    if (item.type === 'category') {
      return collectDocs(item.items, introId, [...trail, item.label]);
    }

    if (item.type !== 'link' || !item.docId || item.docId === introId || item.docId.endsWith('/info')) {
      return [];
    }

    return [{
      id: item.docId,
      title: item.label,
      description: item.description || '',
      href: item.href,
      group: trail.at(-1) || '章节目录',
      section: trail.length > 1 ? trail[0] : undefined,
    }];
  });
}

export default function DocLibraryIndex({section}: {section: DocLibrarySection}): React.ReactNode {
  const sidebar = useDocsSidebar();
  const version = useDocsVersion();
  const pluginData = usePluginData('hackstart-courses-manifest') as HackstartCoursesPluginData | undefined;
  const previewPathSet = useMemo(
    () => new Set((pluginData?.previewPaths || []).map((p) => normalizePath(p))),
    [pluginData?.previewPaths],
  );
  const config = docLibrarySections[section] || {title: sidebar?.name || section, description: ''};
  const [filter, setFilter] = useState('');
  const [visitedPaths, setVisitedPaths] = useState<Set<string>>(() => new Set());
  const [lastVisited, setLastVisited] = useState<{path: string; title: string} | null>(null);
  const isPublicTutorial = PUBLIC_TUTORIAL_TABS.some((tab) => tab.key === section);

  const items = useMemo(() => {
    const collected = collectDocs(sidebar?.items || [], `${section}/intro`);
    return collected.map((item) => ({
      ...item,
      title: version.docs[item.id]?.title || item.title,
      description: (version.docs[item.id]?.description || item.description || '').trim(),
    }));
  }, [section, sidebar?.items, version.docs]);

  useEffect(() => {
    if (isPublicTutorial || !getSub2ApiToken()) return undefined;
    let active = true;
    const sectionPrefix = `/docs/${section}/`;
    void getLearningHistory()
      .then((result) => {
        if (!active) return;
        const matched = (result.items || []).filter((entry) => entry.path.startsWith(sectionPrefix));
        setVisitedPaths(new Set(matched.map((entry) => normalizePath(entry.path))));
        if (matched[0]) {
          setLastVisited({path: matched[0].path, title: matched[0].title});
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [isPublicTutorial, section]);

  const filteredItems = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q),
    );
  }, [filter, items]);

  const groupedItems = useMemo(() => {
    const groups = new Map<string, CatalogItem[]>();

    filteredItems.forEach((item) => {
      const groupItems = groups.get(item.group) || [];
      groupItems.push(item);
      groups.set(item.group, groupItems);
    });

    return Array.from(groups.entries());
  }, [filteredItems]);

  const indexMap = useMemo(() => {
    const map = new Map<string, number>();
    items.forEach((item, idx) => map.set(item.id, idx + 1));
    return map;
  }, [items]);

  const readCount = useMemo(
    () => items.filter((item) => visitedPaths.has(normalizePath(item.href))).length,
    [items, visitedPaths],
  );
  const previewCount = useMemo(
    () => items.filter((item) => previewPathSet.has(normalizePath(item.href))).length,
    [items, previewPathSet],
  );
  const firstPreviewChapter = useMemo(
    () => items.find((item) => previewPathSet.has(normalizePath(item.href))),
    [items, previewPathSet],
  );
  const firstChapter = items[0];

  return (
    <div className={styles.catalog}>
      {isPublicTutorial && (
        <nav className={styles.tutorialTabs} aria-label="免费教程切换">
          {PUBLIC_TUTORIAL_TABS.map((tab) => (
            <Link
              key={tab.key}
              to={tab.href}
              className={tab.key === section ? styles.tutorialTabActive : undefined}
              aria-current={tab.key === section ? 'page' : undefined}>
              {tab.label}
            </Link>
          ))}
        </nav>
      )}

      <header className={styles.header}>
        <div className={styles.headerMain}>
          <p>{isPublicTutorial ? 'FREE TUTORIAL LIBRARY' : 'HACKSTART COURSE LIBRARY'}</p>
          <h1>{config.title}</h1>
          <span>{config.description}</span>
        </div>
        {(lastVisited || firstChapter) && (
          <div className={styles.headerActions}>
            {lastVisited ? (
              <Link className={styles.startBtn} to={lastVisited.path}>
                <PlayCircle aria-hidden="true" />
                <span>继续学习</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            ) : firstPreviewChapter && !isPublicTutorial ? (
              <Link className={styles.startBtn} to={firstPreviewChapter.href}>
                <PlayCircle aria-hidden="true" />
                <span>免费试读第 1 节</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            ) : firstChapter ? (
              <Link className={styles.startBtn} to={firstChapter.href}>
                <PlayCircle aria-hidden="true" />
                <span>开始第 1 节</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        )}
      </header>

      <div className={styles.toolbar}>
        <label className={styles.filterBox}>
          <Search aria-hidden="true" />
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="快速筛选当前目录章节..."
            aria-label="筛选当前目录章节"
          />
          {filter && (
            <button type="button" className={styles.clearFilter} aria-label="清空筛选" onClick={() => setFilter('')}>
              <X aria-hidden="true" />
            </button>
          )}
        </label>
        <div className={styles.metaStats}>
          {!isPublicTutorial && previewCount > 0 && (
            <span className={styles.previewStatPill}>
              <Sparkles aria-hidden="true" />
              开放 {previewCount} 节免费试读
            </span>
          )}
          {readCount > 0 && (
            <span className={styles.progressPill}>
              <CheckCircle2 aria-hidden="true" />
              已读 {readCount} / {items.length}
            </span>
          )}
          <span>{filter ? `匹配 ${filteredItems.length} / ${items.length} 节` : `共 ${items.length} 篇文章`}</span>
        </div>
      </div>

      {readCount > 0 && items.length > 0 && (
        <div className={styles.progressBarWrap} aria-label={`学习进度 ${Math.round((readCount / items.length) * 100)}%`}>
          <div className={styles.progressBarTrack}>
            <div className={styles.progressBarFill} style={{width: `${Math.min(100, Math.round((readCount / items.length) * 100))}%`}} />
          </div>
          <span>{Math.round((readCount / items.length) * 100)}%</span>
        </div>
      )}

      {!filter && groupedItems.length >= 3 && (
        <nav className={styles.groupJumpBar} aria-label="快速跳转章节分组">
          {groupedItems.map(([group, groupItems], idx) => (
            <a key={group} href={`#group-${idx + 1}`} className={styles.groupJumpChip}>
              <span>{group}</span>
              <small>{groupItems.length}</small>
            </a>
          ))}
        </nav>
      )}

      <section className={styles.groups} aria-live="polite">
        {groupedItems.map(([group, groupItems], idx) => (
          <section className={styles.group} id={`group-${idx + 1}`} key={group}>
            <h2 className={styles.groupTitle}>
              <span>{group}</span>
              <small>{groupItems.length} 节</small>
            </h2>
            <div className={styles.groupList}>
              {groupItems.map((item) => {
                const index = indexMap.get(item.id) || 1;
                const isRead = visitedPaths.has(normalizePath(item.href));
                const isPreview = !isPublicTutorial && previewPathSet.has(normalizePath(item.href));

                return (
                  <Link className={`${styles.card} ${isRead ? styles.cardRead : ''} ${isPreview ? styles.cardPreview : ''}`} to={item.href} key={item.id}>
                    <span className={styles.cardIndex} aria-hidden="true">
                      {isRead ? <CheckCircle2 className={styles.readIcon} /> : String(index).padStart(2, '0')}
                    </span>
                    <div className={styles.cardBody}>
                      <div className={styles.cardTitleRow}>
                        <h3>{item.title}</h3>
                        {isPreview ? (
                          <span className={styles.previewBadge}>免费试读</span>
                        ) : !isPublicTutorial ? (
                          <span className={styles.memberTag} title="永久会员章节">
                            <Lock aria-hidden="true" />会员
                          </span>
                        ) : null}
                      </div>
                      {item.description && <p>{item.description}</p>}
                    </div>
                    <span className={styles.cardArrow} aria-hidden="true"><ArrowUpRight /></span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </section>

      {filteredItems.length === 0 && (
        <div className={styles.empty}>
          {filter ? '没有找到匹配的章节，试试其他关键词。' : '暂无文章'}
        </div>
      )}
    </div>
  );
}
