import React, {useEffect, useMemo, useState, type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {
  Bookmark,
  BookOpen,
  Boxes,
  Cable,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  CodeXml,
  Compass,
  Crown,
  Download,
  KeyRound,
  Layers,
  LayoutGrid,
  MessageCircle,
  MessageSquare,
  Monitor,
  PanelLeftOpen,
  Puzzle,
  Route,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  UserRound,
  UsersRound,
  X,
  Zap,
} from 'lucide-react';

import {
  bookCatalog,
  bookCategoryGroups,
  type BookCategoryKey,
} from '@site/src/lib/bookCatalog';
import {
  courseIntroPath,
  isPublicTutorialCourse,
  useHackstartCoursesState,
  type HackstartCourse,
} from '@site/src/lib/courses';
import {
  categories as resourceCategories,
  getCachedSkillCategories,
  loadSkillCategories,
  modelingSubcategories,
  subscribeSkillCategories,
  type SkillCategory,
} from '@site/src/lib/resources';
import {
  formatWorkshopNumber,
  usePublicWorkshops,
  useWorkshopSelection,
  workshopDocsURL,
  type Workshop,
} from '@site/src/lib/workshops';
import {
  isBotMapPath,
  isIntegrationPath,
  WorkspaceAccountMenu,
  WorkspaceBrand,
  WorkspacePrimaryNav,
  WorkspaceSearchButton,
  WorkspaceThemeToggle,
} from '@site/src/components/WorkspaceNavigation';
import {
  INTEGRATION_MENU_GROUPS,
  normalizeIntegrationPath,
  type IntegrationIconKey,
} from '@site/src/components/integration/integrationMenu';
import styles from './styles.module.css';

export const OPEN_CHAPTER_DRAWER_EVENT = 'hackstart:open-chapter-drawer';

export function openChapterDrawer(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(OPEN_CHAPTER_DRAWER_EVENT));
  }
}

export function isBookletChapterPath(pathname: string): boolean {
  const parts = pathname.split('/').filter(Boolean);
  if (parts[0] !== 'docs' || parts.length < 3) return false;
  if (parts[1] === 'workshops' || parts[1] === 'integration' || parts[1] === 'bot-map') return false;
  if (parts[2] === 'intro' || parts[2] === 'info') return false;
  return true;
}

type CategoryKey = BookCategoryKey | 'other';

function courseCategoryKey(course: HackstartCourse): CategoryKey {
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

const FREE_GUIDE_LINKS = [
  {label: '2026 职场 AI 选型地图', href: '/docs/bot-map/intro/', icon: Compass, match: isBotMapPath},
  {label: 'API 接入教程', href: '/integration/', icon: Cable, match: isIntegrationPath},
];

function BookCatalogNav({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}): ReactNode {
  const {courses, status} = useHackstartCoursesState();
  const seriesCourses = useMemo(
    () => courses.filter((course) => !isPublicTutorialCourse(course)),
    [courses],
  );
  const isBookCatalog = pathname === '/book' || pathname === '/book/';
  const [filter, setFilter] = useState('');
  const [openGroups, setOpenGroups] = useState<Set<string>>(
    () => new Set([...bookCategoryGroups.map((g) => g.key), 'other', 'free']),
  );

  const query = filter.trim().toLowerCase();
  const isSearching = Boolean(query);

  const grouped = useMemo(() => {
    const groups = bookCategoryGroups.map((group) => ({
      key: group.key as string,
      title: group.label,
      list: [] as HackstartCourse[],
    }));
    const other = {key: 'other', title: '扩展小册', list: [] as HackstartCourse[]};

    for (const course of seriesCourses) {
      if (query) {
        const hay = [course.title, course.summary, course.category, course.code, course.docs_path]
          .map((f) => String(f || '').toLowerCase())
          .join(' ');
        if (!hay.includes(query)) continue;
      }
      const key = courseCategoryKey(course);
      const target = groups.find((g) => g.key === key) || other;
      target.list.push(course);
    }

    const result = other.list.length ? [...groups, other] : groups;
    return result.filter((group) => group.list.length > 0);
  }, [seriesCourses, query]);

  const activeGroupKey = useMemo(() => {
    for (const group of grouped) {
      if (group.list.some((item) => pathname.startsWith(`/docs/${item.docs_path}/`))) {
        return group.key;
      }
    }
    return '';
  }, [grouped, pathname]);

  useEffect(() => {
    if (!activeGroupKey) return;
    setOpenGroups((prev) => {
      if (prev.has(activeGroupKey)) return prev;
      const next = new Set(prev);
      next.add(activeGroupKey);
      return next;
    });
  }, [activeGroupKey]);

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const totalCount = seriesCourses.length;
  const matchedCount = grouped.reduce((sum, group) => sum + group.list.length, 0);

  return (
    <>
      <section className={clsx(styles.navGroup, styles.sectionDivider)} aria-label="学习路径导航">
        <h2>学习路径</h2>
        <div>
          <Link
            to="/book/"
            className={isBookCatalog ? styles.active : undefined}
            aria-current={isBookCatalog ? 'page' : undefined}
            onClick={onNavigate}>
            <LayoutGrid aria-hidden="true" />
            <span>全部实战小册</span>
            {totalCount > 0 && <small>{totalCount}</small>}
          </Link>
        </div>
      </section>

      <section className={styles.systemNav} aria-label="小册目录">
        <div className={styles.systemNavHead}>
          <h2>小册列表</h2>
          <span>{status === 'loading' && !totalCount ? '…' : isSearching ? matchedCount : totalCount}</span>
        </div>

        <label className={styles.filterBox}>
          <Search aria-hidden="true" />
          <input
            type="search"
            aria-label="筛选小册"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="筛选小册标题、关键词或分类…"
          />
          {filter && (
            <button type="button" aria-label="清空筛选" onClick={() => setFilter('')}>
              <X aria-hidden="true" />
            </button>
          )}
        </label>

        <div className={styles.groupList}>
          {status === 'loading' && !totalCount ? (
            <p className={styles.emptyText}>正在加载小册列表…</p>
          ) : (
            <>
              {grouped.map((group) => {
                const isOpen = isSearching || openGroups.has(group.key);
                return (
                  <div key={group.key} className={styles.group}>
                    <button
                      type="button"
                      className={styles.groupToggle}
                      aria-expanded={isOpen}
                      onClick={() => toggleGroup(group.key)}>
                      {isOpen ? <ChevronDown aria-hidden="true" /> : <ChevronRight aria-hidden="true" />}
                      <span>{group.title}</span>
                      <small>{group.list.length}</small>
                    </button>
                    {isOpen && (
                      <div className={styles.bookletItems}>
                        {group.list.map((course) => {
                          const href = courseIntroPath(course);
                          const active = pathname.startsWith(`/docs/${course.docs_path}/`);
                          return (
                            <Link
                              key={course.code}
                              to={href}
                              className={active ? styles.active : undefined}
                              aria-current={active ? 'page' : undefined}
                              onClick={onNavigate}>
                              <BookOpen aria-hidden="true" />
                              <span>{course.title}</span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {!isSearching && (
                <div className={styles.group}>
                  <button
                    type="button"
                    className={styles.groupToggle}
                    aria-expanded={openGroups.has('free')}
                    onClick={() => toggleGroup('free')}>
                    {openGroups.has('free') ? <ChevronDown aria-hidden="true" /> : <ChevronRight aria-hidden="true" />}
                    <span>免费公开指南</span>
                    <small>{FREE_GUIDE_LINKS.length}</small>
                  </button>
                  {openGroups.has('free') && (
                    <div className={styles.bookletItems}>
                      {FREE_GUIDE_LINKS.map(({label, href, icon: Icon, match}) => {
                        const active = match(pathname);
                        return (
                          <Link
                            key={href}
                            to={href}
                            className={active ? styles.active : undefined}
                            aria-current={active ? 'page' : undefined}
                            onClick={onNavigate}>
                            <Icon aria-hidden="true" />
                            <span>{label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {!grouped.length && <p className={styles.emptyText}>无匹配的小册</p>}
            </>
          )}
        </div>
      </section>
    </>
  );
}

const WORKSHOP_MODE_TABS = [
  {
    label: '工坊目录',
    href: '/workshop/',
    icon: LayoutGrid,
    match: (path: string) =>
      (path === '/workshop' || path === '/workshop/'),
    preserveWorkshop: false,
  },
  {
    label: '我的任务',
    href: '/workshop/tasks/',
    icon: ClipboardCheck,
    match: (path: string) => path.startsWith('/workshop/tasks'),
    preserveWorkshop: true,
  },
  {
    label: '社区打卡',
    href: '/workshop/results/',
    icon: UsersRound,
    match: (path: string) => path.startsWith('/workshop/results'),
    preserveWorkshop: true,
  },
];

function WorkshopModeNav({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}): ReactNode {
  const queryCode = useWorkshopSelection();
  const docCode = pathname.startsWith('/docs/workshops/')
    ? pathname.slice('/docs/workshops/'.length).split('/')[0] || ''
    : '';
  const selected = docCode || queryCode || '';

  return (
    <section className={clsx(styles.navGroup, styles.sectionDivider)} aria-label="Workshop 导航">
      <h2>Workshop</h2>
      <div>
        {WORKSHOP_MODE_TABS.map(({label, href, icon: Icon, match, preserveWorkshop}) => {
          const active = match(pathname);
          const target = preserveWorkshop && selected ? `${href}?workshop=${encodeURIComponent(selected)}` : href;
          return (
            <Link
              key={href}
              to={target}
              className={active ? styles.active : undefined}
              aria-current={active ? 'page' : undefined}
              onClick={onNavigate}>
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function WorkshopSystemNav({
  items,
  status,
  onReload,
  pathname,
  search,
  onNavigate,
}: {
  items: Workshop[];
  status: 'loading' | 'ready' | 'error';
  onReload: () => void;
  pathname: string;
  search: string;
  onNavigate?: () => void;
}): ReactNode {
  const queryCode = useWorkshopSelection();
  const [filter, setFilter] = useState('');
  const docCode = pathname.startsWith('/docs/workshops/')
    ? pathname.slice('/docs/workshops/'.length).split('/')[0] || ''
    : '';
  const selected = docCode || queryCode || (pathname.startsWith('/workshop/tasks') ? items[0]?.code || '' : '');

  const urlCategory = useMemo(() => {
    const cat = new URLSearchParams(search || '').get('category') || '';
    return cat && cat !== 'all' ? cat : '';
  }, [search]);

  const grouped = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const groups = new Map<string, Array<Workshop & {order: number}>>();
    items.forEach((item, index) => {
      if (q && ![item.title, item.category, item.code, item.summary, item.difficulty].some((f) => String(f || '').toLowerCase().includes(q))) {
        return;
      }
      const cat = item.category || '实战任务';
      const list = groups.get(cat) || [];
      list.push({...item, order: index + 1});
      groups.set(cat, list);
    });
    return Array.from(groups.entries()).map(([name, list]) => ({name, list}));
  }, [items, filter]);

  const activeCategory = useMemo(() => {
    if (urlCategory && grouped.some((group) => group.name === urlCategory)) return urlCategory;
    const current = items.find((item) => item.code === selected);
    return current?.category || grouped[0]?.name || '';
  }, [items, selected, grouped, urlCategory]);

  const [openCategories, setOpenCategories] = useState<Set<string>>(() => {
    if (items.length <= 20) {
      return new Set(items.map((item) => item.category || '实战任务'));
    }
    return new Set(activeCategory ? [activeCategory] : []);
  });

  useEffect(() => {
    if (items.length <= 20) {
      setOpenCategories((prev) => {
        const allCats = items.map((item) => item.category || '实战任务');
        if (prev.size === 0 && allCats.length > 0) return new Set(allCats);
        return prev;
      });
    }
  }, [items]);

  useEffect(() => {
    if (!activeCategory) return;
    setOpenCategories((prev) => {
      if (prev.has(activeCategory)) return prev;
      const next = new Set(prev);
      next.add(activeCategory);
      return next;
    });
  }, [activeCategory]);

  const toggleCategory = (name: string) => {
    setOpenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const itemHref = (item: Workshop) => {
    if (pathname.startsWith('/workshop/tasks')) return `/workshop/tasks/?workshop=${encodeURIComponent(item.code)}`;
    if (pathname.startsWith('/workshop/results')) return `/workshop/results/?workshop=${encodeURIComponent(item.code)}`;
    return workshopDocsURL(item.docs_path);
  };

  const isSearching = Boolean(filter.trim());
  const isResultsPage = pathname.startsWith('/workshop/results');
  const matchedCount = grouped.reduce((sum, group) => sum + group.list.length, 0);

  return (
    <section className={styles.systemNav} aria-label="Workshop 列表">
      <div className={styles.systemNavHead}>
        <h2>Workshop 列表</h2>
        <span>{status === 'loading' && !items.length ? '…' : isSearching ? matchedCount : items.length}</span>
      </div>

      {isResultsPage && (
        <Link
          to="/workshop/results/"
          className={clsx(styles.allItemsLink, !queryCode && styles.active)}
          onClick={onNavigate}>
          <LayoutGrid aria-hidden="true" />
          <span>全部工坊打卡</span>
        </Link>
      )}

      <label className={styles.filterBox}>
        <Search aria-hidden="true" />
        <input
          type="search"
          aria-label="筛选 Workshop"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="筛选标题、分类或场景…"
        />
        {filter && (
          <button type="button" aria-label="清空筛选" onClick={() => setFilter('')}>
            <X aria-hidden="true" />
          </button>
        )}
      </label>

      <div className={styles.groupList}>
        {status === 'loading' && !items.length ? (
          <p className={styles.emptyText}>正在加载 Workshop 列表…</p>
        ) : status === 'error' && !items.length ? (
          <div className={styles.errorBox}>
            <p>Workshop 列表加载失败</p>
            <button type="button" onClick={onReload}>重新加载</button>
          </div>
        ) : (
          <>
            {grouped.map((group) => {
              const isOpen = isSearching || openCategories.has(group.name);
              return (
                <div key={group.name} className={styles.group}>
                  <button
                    type="button"
                    className={styles.groupToggle}
                    aria-expanded={isOpen}
                    onClick={() => toggleCategory(group.name)}>
                    {isOpen ? <ChevronDown aria-hidden="true" /> : <ChevronRight aria-hidden="true" />}
                    <span>{group.name}</span>
                    <small>{group.list.length}</small>
                  </button>
                  {isOpen && (
                    <div className={styles.workshopItems}>
                      {group.list.map((item) => (
                        <Link
                          key={item.code}
                          to={itemHref(item)}
                          className={selected === item.code ? styles.active : undefined}
                          aria-current={selected === item.code ? 'page' : undefined}
                          onClick={onNavigate}>
                          <span className={styles.workshopNumber}>{formatWorkshopNumber(item.order - 1)}</span>
                          <span className={styles.workshopCopy}>
                            <strong>{item.title}</strong>
                            <small>{item.difficulty || '入门'} · 约 {item.estimated_minutes || 60} 分钟</small>
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {!grouped.length && <p className={styles.emptyText}>无匹配的 Workshop</p>}
          </>
        )}
      </div>
    </section>
  );
}

type ContextNavItem = {
  readonly label: string;
  readonly href: string;
  readonly icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  readonly isActive: (pathname: string, search: string) => boolean;
};

function ContextNav({
  title,
  items,
  divider = false,
  onNavigate,
}: {
  title: string;
  items: readonly ContextNavItem[];
  divider?: boolean;
  onNavigate?: () => void;
}): ReactNode {
  const {pathname, search} = useLocation();

  return (
    <section className={clsx(styles.navGroup, divider && styles.sectionDivider)} aria-label={title}>
      <h2>{title}</h2>
      <div>
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.isActive(pathname, search);
          return (
            <Link
              key={item.label}
              to={item.href}
              className={active ? styles.active : undefined}
              aria-current={active ? 'page' : undefined}
              onClick={onNavigate}>
              <Icon aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

const COMMUNITY_NAV: readonly ContextNavItem[] = [
  {
    label: '全部动态',
    href: '/community/',
    icon: UsersRound,
    isActive: (pathname, search) => (pathname === '/community' || pathname === '/community/') && !new URLSearchParams(search).get('kind'),
  },
  {
    label: 'Workshop 打卡',
    href: '/community/?kind=checkin',
    icon: ClipboardCheck,
    isActive: (pathname, search) => (pathname === '/community' || pathname === '/community/') && new URLSearchParams(search).get('kind') === 'checkin',
  },
  {
    label: '小册评论',
    href: '/community/?kind=comment',
    icon: BookOpen,
    isActive: (pathname, search) => (pathname === '/community' || pathname === '/community/') && new URLSearchParams(search).get('kind') === 'comment',
  },
  {
    label: '通知与文章',
    href: '/community/?kind=official',
    icon: Sparkles,
    isActive: (pathname, search) => (pathname === '/community' || pathname === '/community/') && new URLSearchParams(search).get('kind') === 'official',
  },
  {
    label: '我的帖子',
    href: '/community/mine/?tab=posts',
    icon: MessageSquare,
    isActive: (pathname, search) => pathname.startsWith('/community/mine') && new URLSearchParams(search).get('tab') === 'posts',
  },
  {
    label: '我的评论',
    href: '/community/mine/?tab=comments',
    icon: MessageCircle,
    isActive: (pathname, search) => pathname.startsWith('/community/mine') && new URLSearchParams(search).get('tab') === 'comments',
  },
  {
    label: '我的收藏',
    href: '/community/mine/?tab=favorites',
    icon: Bookmark,
    isActive: (pathname, search) => {
      if (!pathname.startsWith('/community/mine')) return false;
      const tab = new URLSearchParams(search).get('tab');
      return !tab || tab === 'favorites';
    },
  },
];

const COMMUNITY_EXTRA_NAV: readonly ContextNavItem[] = [
  {
    label: '资源导航',
    href: '/resources/?category=modeling',
    icon: Boxes,
    isActive: (pathname) => pathname.startsWith('/resources'),
  },
  {
    label: '技术交流群',
    href: '/qrcode',
    icon: MessageCircle,
    isActive: (pathname) => pathname === '/qrcode' || pathname === '/qrcode/',
  },
];

const MEMBERSHIP_NAV: readonly ContextNavItem[] = [
  {
    label: '永久会员服务',
    href: '/membership/',
    icon: Crown,
    isActive: (pathname) => pathname.startsWith('/membership'),
  },
  {
    label: '会员中心',
    href: '/account/',
    icon: ClipboardCheck,
    isActive: (pathname) => pathname.startsWith('/account'),
  },
  {
    label: '个人资料',
    href: '/profile/',
    icon: UserRound,
    isActive: (pathname) => pathname.startsWith('/profile'),
  },
];

const MEMBERSHIP_EXTRA_NAV: readonly ContextNavItem[] = [
  {
    label: '我的社区',
    href: '/community/mine/?tab=posts',
    icon: MessageSquare,
    isActive: () => false,
  },
  {
    label: '我的收藏',
    href: '/community/mine/?tab=favorites',
    icon: Bookmark,
    isActive: () => false,
  },
  {
    label: '技术交流群',
    href: '/qrcode',
    icon: MessageCircle,
    isActive: () => false,
  },
];

type AnchorNavItem = {
  readonly id: string;
  readonly label: string;
  readonly icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

const BOT_MAP_SECTIONS: readonly AnchorNavItem[] = [
  {id: 'bot-matrix-title', label: '01 顶配 Agent 与 Bot 横评', icon: Compass},
  {id: 'scenario-guide', label: '02 按 6 大场景配工具链', icon: Layers},
  {id: 'quick-path-title', label: '03 周末速通路线', icon: Route},
];

function integrationItemIcon(icon: IntegrationIconKey) {
  switch (icon) {
    case 'zap':
      return Zap;
    case 'monitor':
      return Monitor;
    case 'key':
      return KeyRound;
    case 'download':
      return Download;
    case 'sliders':
      return SlidersHorizontal;
    case 'check':
      return CheckCircle2;
    case 'smartphone':
      return Smartphone;
    case 'shield':
      return ShieldAlert;
    default:
      return Sparkles;
  }
}

function IntegrationNav({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}): ReactNode {
  const normalizedPath = normalizeIntegrationPath(pathname);
  const [openGroups, setOpenGroups] = useState<Set<string>>(
    () => new Set(INTEGRATION_MENU_GROUPS.map((group) => group.key)),
  );

  const activeGroupKey = useMemo(() => {
    for (const group of INTEGRATION_MENU_GROUPS) {
      if (group.items.some((item) => item.href === normalizedPath)) {
        return group.key;
      }
    }
    return '';
  }, [normalizedPath]);

  useEffect(() => {
    if (!activeGroupKey) return;
    setOpenGroups((prev) => {
      if (prev.has(activeGroupKey)) return prev;
      const next = new Set(prev);
      next.add(activeGroupKey);
      return next;
    });
  }, [activeGroupKey]);

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <section className={styles.systemNav} aria-label="API 接入教程目录">
      <div className={styles.systemNavHead}>
        <h2>API 接入教程</h2>
        <span>{INTEGRATION_MENU_GROUPS.reduce((sum, g) => sum + g.items.length, 0)}</span>
      </div>

      <div className={styles.groupList}>
        {INTEGRATION_MENU_GROUPS.map((group) => {
          const isOpen = openGroups.has(group.key);
          const hasActiveChild = group.items.some((item) => item.href === normalizedPath);
          return (
            <div key={group.key} className={styles.group}>
              <button
                type="button"
                className={clsx(styles.groupToggle, hasActiveChild && styles.groupToggleActive)}
                aria-expanded={isOpen}
                onClick={() => toggleGroup(group.key)}>
                {isOpen ? <ChevronDown aria-hidden="true" /> : <ChevronRight aria-hidden="true" />}
                <span>{group.title}</span>
                <small>{group.items.length}</small>
              </button>
              {isOpen && (
                <div className={styles.bookletItems}>
                  {group.items.map((item) => {
                    const Icon = integrationItemIcon(item.icon);
                    const active = item.href === normalizedPath;
                    return (
                      <Link
                        key={item.href}
                        to={item.href}
                        className={active ? styles.active : undefined}
                        aria-current={active ? 'page' : undefined}
                        onClick={onNavigate}>
                        <Icon aria-hidden="true" />
                        <span>{item.shortLabel}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function AnchorSectionNav({
  title,
  sections,
  onNavigate,
}: {
  title: string;
  sections: readonly AnchorNavItem[];
  onNavigate?: () => void;
}): ReactNode {
  const {hash} = useLocation();
  const [activeId, setActiveId] = useState<string>(() => (hash || '').replace(/^#/, '') || sections[0]?.id || '');

  useEffect(() => {
    const clean = (hash || '').replace(/^#/, '');
    if (clean && sections.some((item) => item.id === clean)) {
      setActiveId(clean);
    }
  }, [hash, sections]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return undefined;
    const targets = sections
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {rootMargin: '-88px 0px -60% 0px', threshold: 0},
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  function handleJump(event: React.MouseEvent<HTMLAnchorElement>, id: string) {
    event.preventDefault();
    setActiveId(id);
    if (onNavigate) onNavigate();
    if (typeof window !== 'undefined') {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
      if (window.history?.replaceState) {
        window.history.replaceState(null, '', `#${id}`);
      }
    }
  }

  return (
    <section className={styles.navGroup} aria-label={title}>
      <h2>{title}</h2>
      <div>
        {sections.map(({id, label, icon: Icon}) => {
          const active = activeId === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              className={active ? styles.active : undefined}
              aria-current={active ? 'location' : undefined}
              onClick={(event) => handleJump(event, id)}>
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

function ResourcesNav({
  search,
  onNavigate,
}: {
  search: string;
  onNavigate?: () => void;
}): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const skillsApiUrl = typeof siteConfig.customFields?.skillsApiUrl === 'string' ? siteConfig.customFields.skillsApiUrl : '';
  const params = new URLSearchParams(search || '');
  const activeCategory = params.get('category') === 'skills' ? 'skills' : 'modeling';
  const activeSubcategory = params.get('subcategory') || '';

  const [openGroups, setOpenGroups] = useState<Set<string>>(() => new Set([activeCategory]));
  const [skillCategories, setSkillCategories] = useState<SkillCategory[]>(() => getCachedSkillCategories());
  const [skillsLoading, setSkillsLoading] = useState(false);

  useEffect(() => {
    setOpenGroups((prev) => {
      if (prev.has(activeCategory)) return prev;
      const next = new Set(prev);
      next.add(activeCategory);
      return next;
    });
  }, [activeCategory]);

  useEffect(() => {
    const unsubscribe = subscribeSkillCategories((next) => {
      setSkillCategories(next);
    });
    return unsubscribe;
  }, []);

  const shouldLoadSkills = openGroups.has('skills') || activeCategory === 'skills';

  useEffect(() => {
    if (!shouldLoadSkills || !skillsApiUrl || skillCategories.length > 0) return undefined;
    let mounted = true;
    setSkillsLoading(true);
    void loadSkillCategories(skillsApiUrl)
      .then((list) => {
        if (mounted && list.length > 0) setSkillCategories(list);
      })
      .finally(() => {
        if (mounted) setSkillsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [shouldLoadSkills, skillCategories.length, skillsApiUrl]);

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <section className={styles.systemNav} aria-label="资源导航">
      <div className={styles.systemNavHead}>
        <h2>资源导航</h2>
        <span>{resourceCategories.length}</span>
      </div>

      <div className={styles.groupList}>
        <div className={styles.group}>
          <button
            type="button"
            className={clsx(styles.groupToggle, activeCategory === 'modeling' && styles.groupToggleActive)}
            aria-expanded={openGroups.has('modeling')}
            onClick={() => toggleGroup('modeling')}>
            {openGroups.has('modeling') ? <ChevronDown aria-hidden="true" /> : <ChevronRight aria-hidden="true" />}
            <CodeXml aria-hidden="true" />
            <span>AI 实战案例</span>
            <small>{modelingSubcategories.length}</small>
          </button>
          {openGroups.has('modeling') && (
            <div className={styles.bookletItems}>
              <Link
                to="/resources/?category=modeling"
                className={activeCategory === 'modeling' && !activeSubcategory ? styles.active : undefined}
                aria-current={activeCategory === 'modeling' && !activeSubcategory ? 'page' : undefined}
                onClick={onNavigate}>
                <LayoutGrid aria-hidden="true" />
                <span>全部案例</span>
              </Link>
              {modelingSubcategories.map((sub) => {
                const active = activeCategory === 'modeling' && activeSubcategory === sub;
                return (
                  <Link
                    key={sub}
                    to={`/resources/?category=modeling&subcategory=${encodeURIComponent(sub)}`}
                    className={active ? styles.active : undefined}
                    aria-current={active ? 'page' : undefined}
                    onClick={onNavigate}>
                    <Boxes aria-hidden="true" />
                    <span>{sub}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className={styles.group}>
          <button
            type="button"
            className={clsx(styles.groupToggle, activeCategory === 'skills' && styles.groupToggleActive)}
            aria-expanded={openGroups.has('skills')}
            onClick={() => toggleGroup('skills')}>
            {openGroups.has('skills') ? <ChevronDown aria-hidden="true" /> : <ChevronRight aria-hidden="true" />}
            <Puzzle aria-hidden="true" />
            <span>精选办公与效率技能</span>
            {skillCategories.length > 0 && <small>{skillCategories.length}</small>}
          </button>
          {openGroups.has('skills') && (
            <div className={styles.bookletItems}>
              <Link
                to="/resources/?category=skills"
                className={activeCategory === 'skills' && !activeSubcategory ? styles.active : undefined}
                aria-current={activeCategory === 'skills' && !activeSubcategory ? 'page' : undefined}
                onClick={onNavigate}>
                <LayoutGrid aria-hidden="true" />
                <span>全部技能</span>
              </Link>
              {skillsLoading && skillCategories.length === 0 && (
                <p className={styles.emptyText}>正在加载技能分类…</p>
              )}
              {skillCategories.map((cat) => {
                const active = activeCategory === 'skills' && activeSubcategory === cat.category_key;
                return (
                  <Link
                    key={cat.category_key}
                    to={`/resources/?category=skills&subcategory=${encodeURIComponent(cat.category_key)}`}
                    className={active ? styles.active : undefined}
                    aria-current={active ? 'page' : undefined}
                    onClick={onNavigate}>
                    <Sparkles aria-hidden="true" />
                    <span>{cat.category_name}</span>
                    <small>{cat.count}</small>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

type DrawerKind =
  | 'workshop-catalog'
  | 'workshop'
  | 'booklet'
  | 'community'
  | 'membership'
  | 'integration'
  | 'bot-map'
  | 'resources';

const DRAWER_META: Record<DrawerKind, {btn: string; title: string; desc: string}> = {
  'workshop-catalog': {
    btn: '工坊分类',
    title: 'Workshop 列表',
    desc: '搜索或按分类展开全部实战工坊',
  },
  workshop: {
    btn: '切换工坊',
    title: '切换 Workshop',
    desc: '选择后进入指南、任务打卡或社区成果',
  },
  booklet: {
    btn: '全部小册',
    title: '全部实战小册',
    desc: '搜索或按分类选择要查看的小册',
  },
  community: {
    btn: '社区导航',
    title: '社区导航',
    desc: '切换社区讨论、我的帖子、评论与收藏',
  },
  membership: {
    btn: '会员服务',
    title: '会员服务',
    desc: '切换永久会员、会员中心与个人资料',
  },
  integration: {
    btn: '教程目录',
    title: 'API 接入教程',
    desc: '按步骤完成 ChatGPT 桌面端与 CC Switch 接入',
  },
  'bot-map': {
    btn: '选型目录',
    title: 'AI Bot 选型地图',
    desc: '按维度查看横评、岗位组合与速通路线',
  },
  resources: {
    btn: '资源分类',
    title: '资源导航',
    desc: '切换 AI 职场实战案例与精选效率技能',
  },
};

function SidebarContent({
  kind,
  pathname,
  search,
  workshops,
  workshopsStatus,
  onReloadWorkshops,
  onNavigate,
}: {
  kind: DrawerKind;
  pathname: string;
  search: string;
  workshops: Workshop[];
  workshopsStatus: 'loading' | 'ready' | 'error';
  onReloadWorkshops: () => void;
  onNavigate?: () => void;
}): ReactNode {
  if (kind === 'workshop-catalog' || kind === 'workshop') {
    return (
      <>
        <WorkshopModeNav pathname={pathname} onNavigate={onNavigate} />
        <WorkshopSystemNav
          items={workshops}
          status={workshopsStatus}
          onReload={onReloadWorkshops}
          pathname={pathname}
          search={search}
          onNavigate={onNavigate}
        />
      </>
    );
  }
  if (kind === 'community') {
    return (
      <>
        <ContextNav title="社区空间" items={COMMUNITY_NAV} divider onNavigate={onNavigate} />
        <ContextNav title="常用入口" items={COMMUNITY_EXTRA_NAV} onNavigate={onNavigate} />
      </>
    );
  }
  if (kind === 'membership') {
    return (
      <>
        <ContextNav title="会员服务" items={MEMBERSHIP_NAV} divider onNavigate={onNavigate} />
        <ContextNav title="我的内容" items={MEMBERSHIP_EXTRA_NAV} onNavigate={onNavigate} />
      </>
    );
  }
  if (kind === 'integration') {
    return <IntegrationNav pathname={pathname} onNavigate={onNavigate} />;
  }
  if (kind === 'bot-map') {
    return <AnchorSectionNav title="选型地图导航" sections={BOT_MAP_SECTIONS} onNavigate={onNavigate} />;
  }
  if (kind === 'resources') {
    return <ResourcesNav search={search} onNavigate={onNavigate} />;
  }
  return <BookCatalogNav pathname={pathname} onNavigate={onNavigate} />;
}

function MobileTopHeader({
  drawerKind,
  pathname,
  search,
  hash,
  workshops,
  workshopsStatus,
  onReloadWorkshops,
}: {
  drawerKind: DrawerKind | null;
  pathname: string;
  search: string;
  hash: string;
  workshops: Workshop[];
  workshopsStatus: 'loading' | 'ready' | 'error';
  onReloadWorkshops: () => void;
}): ReactNode {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname, search, hash]);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const drawerMeta = drawerKind ? DRAWER_META[drawerKind] : null;

  return (
    <>
      <header className={styles.mobileTopbar} aria-label="移动端顶部导航">
        <div className={styles.mobileTopbarLeft}>
          {drawerMeta && (
            <button
              type="button"
              className={styles.mobileDrawerTrigger}
              aria-expanded={open}
              aria-controls="hs-mobile-context-drawer"
              onClick={() => setOpen(true)}>
              <PanelLeftOpen aria-hidden="true" />
              <span>{drawerMeta.btn}</span>
            </button>
          )}
          <Link to="/" className={styles.mobileLogoLink} aria-label="HackStart 首页">
            <img src="/img/hackstart.jpeg" alt="" />
            <span>HackStart</span>
          </Link>
        </div>
        <div className={styles.mobileTopbarRight}>
          <WorkspaceSearchButton compact />
          <WorkspaceThemeToggle compact />
        </div>
      </header>

      {open && drawerKind && drawerMeta && (
        <div className={styles.mobileDrawerBackdrop} onClick={() => setOpen(false)}>
          <aside
            id="hs-mobile-context-drawer"
            className={styles.mobileDrawer}
            role="dialog"
            aria-modal="true"
            aria-label={drawerMeta.title}
            onClick={(event) => event.stopPropagation()}>
            <header>
              <div>
                <strong>{drawerMeta.title}</strong>
                <span>{drawerMeta.desc}</span>
              </div>
              <button type="button" aria-label="关闭导航" onClick={() => setOpen(false)}>
                <X aria-hidden="true" />
              </button>
            </header>
            <div className={styles.mobileDrawerScroll}>
              <SidebarContent
                kind={drawerKind}
                pathname={pathname}
                search={search}
                workshops={workshops}
                workshopsStatus={workshopsStatus}
                onReloadWorkshops={onReloadWorkshops}
                onNavigate={() => setOpen(false)}
              />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

export default function AppShell({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}): ReactNode {
  const location = useLocation();
  const pathname = location.pathname;

  const isHomePage = pathname === '/';
  const isWorkshopCatalog = pathname === '/workshop' || pathname === '/workshop/';
  const isWorkshopArea =
    isWorkshopCatalog ||
    pathname.startsWith('/workshop/tasks') ||
    pathname.startsWith('/workshop/results') ||
    pathname.startsWith('/docs/workshops/');
  const {items: workshops, status: workshopsStatus, retry: reloadWorkshops} = usePublicWorkshops(isWorkshopArea);
  const isResourcesArea = pathname.startsWith('/resources');
  const isMembershipArea =
    pathname.startsWith('/membership') ||
    pathname.startsWith('/account') ||
    pathname.startsWith('/profile');
  const isCommunityArea = pathname.startsWith('/community');
  const isIntegrationArea = isIntegrationPath(pathname);
  const isBotMapArea = isBotMapPath(pathname);
  const isAuthArea = /^\/(login|qrcode|terms|privacy|refund)(\/|$)/.test(pathname);
  const hideSidebar = isHomePage || isAuthArea;

  const sidebarKind: DrawerKind | null = hideSidebar
    ? null
    : isResourcesArea
      ? 'resources'
      : isMembershipArea
        ? 'membership'
        : isCommunityArea
          ? 'community'
          : isIntegrationArea
            ? 'integration'
            : isBotMapArea
              ? 'bot-map'
              : isWorkshopCatalog
                ? 'workshop-catalog'
                : isWorkshopArea
                  ? 'workshop'
                  : 'booklet';

  return (
    <div className={clsx(styles.shell, 'hs-app-shell', hideSidebar && styles.noSidebarShell)}>
      <header className={clsx('navbar', 'hs-workspace-topbar', styles.topbar)}>
        <WorkspaceBrand />
        <WorkspacePrimaryNav />
        <div className={styles.topbarAccount}>
          <WorkspaceSearchButton />
          <WorkspaceThemeToggle />
          <WorkspaceAccountMenu />
        </div>
      </header>

      <MobileTopHeader
        drawerKind={sidebarKind}
        pathname={pathname}
        search={location.search}
        hash={location.hash}
        workshops={workshops}
        workshopsStatus={workshopsStatus}
        onReloadWorkshops={reloadWorkshops}
      />

      {sidebarKind && (
        <aside className={styles.sidebar} aria-label={DRAWER_META[sidebarKind].title}>
          <div className={styles.scrollArea}>
            <SidebarContent
              kind={sidebarKind}
              pathname={pathname}
              search={location.search}
              workshops={workshops}
              workshopsStatus={workshopsStatus}
              onReloadWorkshops={reloadWorkshops}
            />
          </div>
        </aside>
      )}

      <div className={styles.content}>
        <div className={styles.contentMain}>{children}</div>
        {footer}
      </div>
    </div>
  );
}
