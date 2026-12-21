import React, {useEffect, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {
  Bookmark,
  BookOpen,
  Bot,
  Boxes,
  Briefcase,
  Cable,
  ChevronRight,
  ClipboardCheck,
  Cpu,
  Crown,
  ExternalLink,
  FileText,
  Home,
  KeyRound,
  LayoutGrid,
  LogIn,
  LogOut,
  Megaphone,
  MessageCircle,
  MessagesSquare,
  UserRound,
  UsersRound,
  Video,
  Workflow,
  Wrench,
  X,
} from 'lucide-react';
import clsx from 'clsx';

import {
  bookCatalog,
  bookCategoryGroups,
  TOTAL_BOOK_COUNT,
  type BookCategoryKey,
} from '@site/src/lib/bookCatalog';
import {logoutRemote} from '@site/src/lib/api';
import {
  fetchCurrentSub2ApiUser,
  getStoredSub2ApiUser,
  subscribeToSub2ApiAuth,
  type Sub2ApiUser,
} from '@site/src/lib/sub2api-auth';
import CommunityAvatar, {communityDisplayName} from '@site/src/components/community/CommunityAvatar';
import {API_CONSOLE_LOGIN_URL} from '@site/src/components/WorkspaceNavigation';
import styles from './MobileBottomNav.module.css';

type TabId = 'home' | 'books' | 'workshop' | 'community' | 'account';
type SheetTabId = Exclude<TabId, 'home'>;

type SheetCardItem = {
  readonly label: string;
  readonly detail: string;
  readonly href: string;
  readonly icon: ReactNode;
  readonly external?: boolean;
};

function normalizePath(pathname: string) {
  return pathname === '/' ? pathname : pathname.replace(/\/$/, '');
}

function isTabActive(normalizedPath: string, id: TabId): boolean {
  if (id === 'home') {
    return normalizedPath === '/' || normalizedPath === '/qrcode';
  }
  if (id === 'books') {
    return (
      normalizedPath === '/book' ||
      normalizedPath === '/integration' ||
      normalizedPath.startsWith('/integration/') ||
      (normalizedPath.startsWith('/docs/') && !normalizedPath.startsWith('/docs/workshops'))
    );
  }
  if (id === 'workshop') {
    return normalizedPath.startsWith('/workshop') || normalizedPath.startsWith('/docs/workshops');
  }
  if (id === 'community') {
    return normalizedPath.startsWith('/community') || normalizedPath.startsWith('/resources');
  }
  return (
    normalizedPath.startsWith('/profile') ||
    normalizedPath.startsWith('/account') ||
    normalizedPath.startsWith('/membership') ||
    normalizedPath.startsWith('/login')
  );
}

const SHEET_META: Record<SheetTabId, {title: string; description: string}> = {
  books: {
    title: '学习路径与小册',
    description: '按 6 大方向快速跳转，单本检索请点左上角「全部小册」。',
  },
  workshop: {
    title: 'Workshop 实战工坊',
    description: '把 AI 能力落到可验证的真实办公与项目交付。',
  },
  community: {
    title: '社区与资源导航',
    description: '在社区交流复盘，或从资源库挑选案例与精选技能。',
  },
  account: {
    title: '我的',
    description: '管理账号、永久会员进度、个人资料与收藏。',
  },
};

function categoryIcon(key: BookCategoryKey): ReactNode {
  if (key === 'foundation') return <Cpu aria-hidden="true" />;
  if (key === 'office') return <Briefcase aria-hidden="true" />;
  if (key === 'media') return <Video aria-hidden="true" />;
  if (key === 'agent') return <Bot aria-hidden="true" />;
  if (key === 'ecommerce') return <Megaphone aria-hidden="true" />;
  return <Workflow aria-hidden="true" />;
}

const CATEGORY_COUNTS: Record<BookCategoryKey, number> = bookCatalog.reduce(
  (acc, book) => {
    acc[book.categoryKey] = (acc[book.categoryKey] || 0) + 1;
    return acc;
  },
  {foundation: 0, office: 0, media: 0, agent: 0, ecommerce: 0, workflow: 0},
);

export default function MobileBottomNav(): ReactNode {
  const {pathname, search, hash} = useLocation();
  const normalizedPath = normalizePath(pathname);
  const [openMenu, setOpenMenu] = useState<SheetTabId | null>(null);
  const [currentUser, setCurrentUser] = useState<Sub2ApiUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    const initial = getStoredSub2ApiUser();
    if (initial) {
      setCurrentUser(initial);
      setAuthReady(true);
    }
    const syncAuth = () => {
      const cached = getStoredSub2ApiUser();
      void fetchCurrentSub2ApiUser()
        .then((user) => {
          if (!mounted) return;
          setCurrentUser(user || cached);
          setAuthReady(true);
        })
        .catch(() => {
          if (!mounted) return;
          setCurrentUser(cached);
          setAuthReady(true);
        });
    };

    syncAuth();
    const unsubscribe = subscribeToSub2ApiAuth(syncAuth);
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!openMenu) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [openMenu]);

  useEffect(() => {
    setOpenMenu(null);
  }, [pathname, search, hash]);

  const loginHref = `/login/?redirect=${encodeURIComponent(pathname + search)}`;
  const closeMenu = () => setOpenMenu(null);
  const toggleMenu = (menu: SheetTabId) => setOpenMenu((value) => (value === menu ? null : menu));

  function handleSectionJump(sectionId: string) {
    closeMenu();
    if (typeof document !== 'undefined' && normalizedPath === '/book') {
      window.setTimeout(() => {
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
      }, 40);
    }
  }

  async function handleLogout() {
    closeMenu();
    await logoutRemote();
    window.location.assign('/');
  }

  const workshopCards: SheetCardItem[] = [
    {
      label: '工坊目录',
      detail: '挑选真实办公与运营任务，动手做出成品',
      href: '/workshop/',
      icon: <LayoutGrid aria-hidden="true" />,
    },
    {
      label: '我的任务',
      detail: '继续当前实践任务，提交复盘与截图',
      href: '/workshop/tasks/',
      icon: <ClipboardCheck aria-hidden="true" />,
    },
    {
      label: '社区打卡',
      detail: '查看其他学习者的 Workshop 实战成果',
      href: '/workshop/results/',
      icon: <UsersRound aria-hidden="true" />,
    },
  ];

  const communityResourceCards: SheetCardItem[] = [
    {
      label: '实战交流社区',
      detail: '发起讨论、查看帖子与 AI 效率实践复盘',
      href: '/community/',
      icon: <MessagesSquare aria-hidden="true" />,
    },
    {
      label: '资源导航库',
      detail: 'AI 实战案例与可复用精选办公效率技能',
      href: '/resources/?category=modeling',
      icon: <Boxes aria-hidden="true" />,
    },
    {
      label: '我的帖子',
      detail: '查看你在社区发起的提问与分享',
      href: '/community/mine/?tab=posts',
      icon: <FileText aria-hidden="true" />,
    },
    {
      label: '我的评论',
      detail: '查看你参与过的社区交流回复',
      href: '/community/mine/?tab=comments',
      icon: <MessageCircle aria-hidden="true" />,
    },
  ];

  const accountCards: SheetCardItem[] = authReady && currentUser
    ? [
        {
          label: '登录 API 控制台',
          detail: '前往 hackstart.org 管理余额、Key 与用量',
          href: API_CONSOLE_LOGIN_URL,
          icon: <KeyRound aria-hidden="true" />,
          external: true,
        },
        {
          label: '会员中心',
          detail: '查看已解锁小册与最近阅读进度',
          href: '/account/',
          icon: <ClipboardCheck aria-hidden="true" />,
        },
        {
          label: '永久会员',
          detail: '查看会员权益或输入兑换码激活',
          href: '/membership/',
          icon: <Crown aria-hidden="true" />,
        },
        {
          label: '个人资料',
          detail: '修改昵称、头像与个人主页信息',
          href: '/profile/',
          icon: <UserRound aria-hidden="true" />,
        },
        {
          label: '我的收藏',
          detail: '查看收藏的社区帖子与实用内容',
          href: '/community/mine/?tab=favorites',
          icon: <Bookmark aria-hidden="true" />,
        },
      ]
    : [
        {
          label: '登录 API 控制台',
          detail: '前往 hackstart.org 管理余额、Key 与用量',
          href: API_CONSOLE_LOGIN_URL,
          icon: <KeyRound aria-hidden="true" />,
          external: true,
        },
        {
          label: '永久会员',
          detail: `了解 ${TOTAL_BOOK_COUNT} 本实战小册权益或兑换码激活`,
          href: '/membership/',
          icon: <Crown aria-hidden="true" />,
        },
        {
          label: '学员交流群',
          detail: '微信扫码进群，获取交流答疑与协助',
          href: '/qrcode',
          icon: <UsersRound aria-hidden="true" />,
        },
      ];

  const tabs: Array<{id: TabId; label: string; icon: ReactNode; directHref?: string}> = [
    {id: 'home', label: '首页', icon: <Home aria-hidden="true" />, directHref: '/'},
    {id: 'books', label: '小册', icon: <BookOpen aria-hidden="true" />},
    {id: 'workshop', label: '工坊', icon: <Wrench aria-hidden="true" />},
    {id: 'community', label: '社区', icon: <UsersRound aria-hidden="true" />},
    {id: 'account', label: '我的', icon: <UserRound aria-hidden="true" />},
  ];

  const renderCardGrid = (items: SheetCardItem[]) => (
    <div className={styles.sheetList}>
      {items.map((item) =>
        item.external ? (
          <a
            key={`${item.href}-${item.label}`}
            className={styles.sheetCard}
            href={item.href}
            target="_blank"
            rel="noreferrer"
            onClick={closeMenu}>
            <span className={styles.sheetCardIcon}>{item.icon}</span>
            <span className={styles.sheetCardCopy}>
              <strong>{item.label}</strong>
              <small>{item.detail}</small>
            </span>
            <ExternalLink className={styles.sheetCardArrow} aria-hidden="true" />
          </a>
        ) : (
          <Link key={`${item.href}-${item.label}`} className={styles.sheetCard} to={item.href} onClick={closeMenu}>
            <span className={styles.sheetCardIcon}>{item.icon}</span>
            <span className={styles.sheetCardCopy}>
              <strong>{item.label}</strong>
              <small>{item.detail}</small>
            </span>
            <ChevronRight className={styles.sheetCardArrow} aria-hidden="true" />
          </Link>
        ),
      )}
    </div>
  );

  return (
    <>
      <nav className={styles.mobileNav} aria-label="移动端主导航">
        {tabs.map((tab) => {
          const active = openMenu ? openMenu === tab.id : isTabActive(normalizedPath, tab.id);
          if (tab.directHref) {
            return (
              <Link
                key={tab.id}
                to={tab.directHref}
                className={clsx(active && styles.mobileActive)}
                aria-label={tab.label}
                aria-current={active ? 'page' : undefined}
                onClick={closeMenu}>
                {tab.icon}
                <span>{tab.label}</span>
              </Link>
            );
          }
          const sheetTabId = tab.id as SheetTabId;
          return (
            <button
              key={tab.id}
              type="button"
              className={clsx(active && styles.mobileActive)}
              aria-label={tab.label}
              aria-pressed={active}
              aria-expanded={openMenu === sheetTabId}
              aria-controls="hs-mobile-sheet"
              onClick={() => toggleMenu(sheetTabId)}>
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {openMenu && (
        <div className={styles.sheetBackdrop} onClick={closeMenu}>
          <section
            id="hs-mobile-sheet"
            className={styles.sheet}
            role="dialog"
            aria-modal="true"
            aria-label={SHEET_META[openMenu].title}
            onClick={(event) => event.stopPropagation()}>
            <header className={styles.sheetHeader}>
              <div>
                <strong>{SHEET_META[openMenu].title}</strong>
                <span>{SHEET_META[openMenu].description}</span>
              </div>
              <button type="button" className={styles.sheetClose} aria-label="关闭" onClick={closeMenu}>
                <X aria-hidden="true" />
              </button>
            </header>

            <div className={styles.sheetBody}>
              {openMenu === 'books' && (
                <div className={styles.booksSheetContent}>
                  <Link className={styles.sheetCard} to="/book/" onClick={closeMenu}>
                    <span className={styles.sheetCardIcon}><LayoutGrid aria-hidden="true" /></span>
                    <span className={styles.sheetCardCopy}>
                      <strong>全部 {TOTAL_BOOK_COUNT} 本实战小册</strong>
                      <small>一览 6 大方向全目录、免费试读与 30 秒选路指南</small>
                    </span>
                    <ChevronRight className={styles.sheetCardArrow} aria-hidden="true" />
                  </Link>

                  <div className={styles.categoryGrid}>
                    {bookCategoryGroups.map((group) => (
                      <Link
                        key={group.key}
                        className={styles.categoryTile}
                        to={`/book/#${group.key}`}
                        onClick={() => handleSectionJump(group.key)}>
                        <span className={styles.categoryTileIcon}>{categoryIcon(group.key)}</span>
                        <span className={styles.categoryTileCopy}>
                          <strong>{group.shortLabel}</strong>
                          <small>{CATEGORY_COUNTS[group.key]} 本小册</small>
                        </span>
                      </Link>
                    ))}
                  </div>

                  <div className={styles.quickGuideRow}>
                    <Link className={styles.quickGuidePill} to="/integration/" onClick={closeMenu}>
                      <Cable aria-hidden="true" />
                      <span>API 接入教程</span>
                    </Link>
                  </div>
                </div>
              )}

              {openMenu === 'workshop' && renderCardGrid(workshopCards)}

              {openMenu === 'community' && renderCardGrid(communityResourceCards)}

              {openMenu === 'account' && (
                <>
                  <div className={styles.accountCard}>
                    {authReady && currentUser ? (
                      <div className={styles.accountUserRow}>
                        <CommunityAvatar className={styles.accountAvatar} user={currentUser} />
                        <span className={styles.accountCopy}>
                          <strong>{communityDisplayName(currentUser)}</strong>
                          <small>{currentUser.email || '已登录'}</small>
                        </span>
                        <button
                          type="button"
                          className={styles.accountLogoutBtn}
                          onClick={() => void handleLogout()}>
                          <LogOut aria-hidden="true" />
                          <span>退出</span>
                        </button>
                      </div>
                    ) : (
                      <div className={styles.accountAnonRow}>
                        <span className={styles.accountCopy}>
                          <strong>登录 / 注册</strong>
                          <small>同步学习进度与永久会员权益</small>
                        </span>
                        <Link className={styles.accountLoginBtn} to={loginHref} onClick={closeMenu}>
                          <LogIn aria-hidden="true" />
                          <span>立即登录</span>
                        </Link>
                      </div>
                    )}
                  </div>
                  {renderCardGrid(accountCards)}
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
