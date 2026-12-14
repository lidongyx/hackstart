import React, {useEffect, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {useColorMode} from '@docusaurus/theme-common';
import {
  Bookmark,
  BookOpen,
  BookOpenText,
  Bot,
  Briefcase,
  Cable,
  ChevronRight,
  ClipboardCheck,
  CodeXml,
  Compass,
  Crown,
  FileText,
  GraduationCap,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  MessageCircle,
  MessagesSquare,
  Moon,
  Puzzle,
  Search,
  ShoppingBag,
  Sun,
  UserRound,
  UsersRound,
  Video,
  Workflow,
  Wrench,
  X,
} from 'lucide-react';
import clsx from 'clsx';

import {TOTAL_BOOK_COUNT} from '@site/src/lib/bookCatalog';
import {courseIntroPath, isPublicTutorialCourse, useHackstartCourses} from '@site/src/lib/courses';
import {logoutRemote} from '@site/src/lib/api';
import {fetchCurrentSub2ApiUser, getStoredSub2ApiUser, subscribeToSub2ApiAuth, type Sub2ApiUser} from '@site/src/lib/sub2api-auth';
import CommunityAvatar, {communityDisplayName} from '@site/src/components/community/CommunityAvatar';
import {openSiteSearch} from '@site/src/components/common/SiteSearchModal';
import styles from './MobileBottomNav.module.css';

type TabId = 'home' | 'books' | 'workshop' | 'community' | 'account';

type SheetCardItem = {
  readonly label: string;
  readonly detail: string;
  readonly href: string;
  readonly icon: ReactNode;
};

function normalizePath(pathname: string) {
  return pathname === '/' ? pathname : pathname.replace(/\/$/, '');
}

function isTabActive(normalizedPath: string, id: TabId): boolean {
  if (id === 'home') {
    return (
      normalizedPath === '/' ||
      normalizedPath.startsWith('/docs/integration') ||
      normalizedPath === '/integration' ||
      normalizedPath === '/qrcode'
    );
  }
  if (id === 'books') {
    return (
      normalizedPath === '/book' ||
      (normalizedPath.startsWith('/docs/') &&
        !normalizedPath.startsWith('/docs/workshops') &&
        !normalizedPath.startsWith('/docs/integration'))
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

const SHEET_META: Record<TabId, {title: string; description: string}> = {
  home: {
    title: '首页与常用页面',
    description: '快速进入 HackStart 首页、免费一页接入教程与核心入口。',
  },
  books: {
    title: 'AI 实战小册',
    description: '按办公提效、工作流知识库与 AI Agent 三个方向循序学习。',
  },
  workshop: {
    title: 'Workshop 实战工坊',
    description: '把 AI 能力落到可验证的真实办公与项目实践中。',
  },
  community: {
    title: '社区与资源导航',
    description: '在社区交流复盘，或从资源库挑选 Codex 案例与精选技能。',
  },
  account: {
    title: '我的',
    description: '管理账号、永久会员进度、个人资料与收藏。',
  },
};

export default function MobileBottomNav(): ReactNode {
  const {pathname, search} = useLocation();
  const {colorMode, setColorMode} = useColorMode();
  const normalizedPath = normalizePath(pathname);
  const courses = useHackstartCourses();
  const [openMenu, setOpenMenu] = useState<TabId | null>(null);
  const [currentUser, setCurrentUser] = useState<Sub2ApiUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const nextColorMode = colorMode === 'dark' ? 'light' : 'dark';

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
  }, [pathname, search]);

  const memberCourses = courses.filter((course) => !isPublicTutorialCourse(course));
  const loginHref = `/login/?redirect=${encodeURIComponent(pathname + search)}`;
  const closeMenu = () => setOpenMenu(null);
  const toggleMenu = (menu: TabId) => setOpenMenu((value) => (value === menu ? null : menu));

  async function handleLogout() {
    closeMenu();
    await logoutRemote();
    window.location.assign('/');
  }

  const homeCards: SheetCardItem[] = [
    {
      label: 'HackStart 首页',
      detail: '回到首页，浏览全部 6 大方向与核心内容入口',
      href: '/',
      icon: <Home aria-hidden="true" />,
    },
    {
      label: '2026 AI Bot 选型地图',
      detail: '30 秒对比 OpenClaw、Manus、扣子与电商/视频/教育工具（免费）',
      href: '/docs/bot-map/intro/',
      icon: <Compass aria-hidden="true" />,
    },
    {
      label: 'API 接入教程',
      detail: '一页搞定 Codex、T3 Code、Orca 与 DeepSeek Harness（免费）',
      href: '/docs/integration/intro/',
      icon: <Cable aria-hidden="true" />,
    },
    {
      label: '永久会员服务',
      detail: `一次开通，永久畅读全部 ${TOTAL_BOOK_COUNT} 本实战小册与工坊`,
      href: '/membership/',
      icon: <Crown aria-hidden="true" />,
    },
    {
      label: '技术交流群',
      detail: '微信扫码进群，获取安装协助与售后支持',
      href: '/qrcode',
      icon: <MessageCircle aria-hidden="true" />,
    },
  ];

  const bookCategoryCards: SheetCardItem[] = [
    {
      label: `全部 ${TOTAL_BOOK_COUNT} 本实战小册`,
      detail: '按推荐顺序浏览全部会员小册与免费试读章节',
      href: '/book/',
      icon: <LayoutGrid aria-hidden="true" />,
    },
    {
      label: 'AI 办公与职场提效',
      detail: 'PPT、表格数据分析、文档会议与汇报提效',
      href: '/book/?category=office',
      icon: <Briefcase aria-hidden="true" />,
    },
    {
      label: 'AI 工作流与知识库',
      detail: '飞书办公自动化、个人 AI 知识库与零代码工作流',
      href: '/book/?category=workflow',
      icon: <Workflow aria-hidden="true" />,
    },
    {
      label: 'AI Agent 与最新 Bot',
      detail: '数字员工、OpenClaw/Manus/扣子、Codex 进阶与零代码造工具',
      href: '/book/?category=agent',
      icon: <Bot aria-hidden="true" />,
    },
    {
      label: 'AI 电商与跨境运营',
      detail: '商品视觉与智能投流、多店指纹浏览器与 RPA 自动化',
      href: '/book/?category=ecommerce',
      icon: <ShoppingBag aria-hidden="true" />,
    },
    {
      label: 'AI 视频与内容营销',
      detail: '短视频批量剪辑与数字人、小红书/公众号与私域转化',
      href: '/book/?category=media',
      icon: <Video aria-hidden="true" />,
    },
    {
      label: 'AI 教育与团队管理',
      detail: '教师备课批改与家长辅导、老板 AI 销售招聘与管理',
      href: '/book/?category=industry',
      icon: <GraduationCap aria-hidden="true" />,
    },
  ];

  const workshopCards: SheetCardItem[] = [
    {
      label: 'Workshop 目录',
      detail: '挑选真实办公与运营场景任务，动手做出成品',
      href: '/workshop/',
      icon: <LayoutGrid aria-hidden="true" />,
    },
    {
      label: '我的任务',
      detail: '继续当前实践任务，提交复盘记录与截图',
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
      label: '技术交流社区',
      detail: '发起讨论、查看帖子与 AI 工具实践复盘',
      href: '/community/',
      icon: <MessagesSquare aria-hidden="true" />,
    },
    {
      label: 'Codex 实战案例',
      detail: '精选 Codex 实战案例与工作流资源导航',
      href: '/resources/?category=modeling',
      icon: <CodeXml aria-hidden="true" />,
    },
    {
      label: '精选技能 Skill Atlas',
      detail: '可复用的开源技能、工具与中文说明',
      href: '/resources/?category=skills',
      icon: <Puzzle aria-hidden="true" />,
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
          label: '会员中心与学习记录',
          detail: '查看已解锁小册与最近阅读进度',
          href: '/account/',
          icon: <ClipboardCheck aria-hidden="true" />,
        },
        {
          label: '永久会员服务',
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
        {
          label: '技术交流群',
          detail: '微信扫码进群，获取安装协助与答疑',
          href: '/qrcode',
          icon: <UsersRound aria-hidden="true" />,
        },
      ]
    : [
        {
          label: '登录 / 注册',
          detail: '登录后同步学习历史与永久会员权益',
          href: loginHref,
          icon: <LogIn aria-hidden="true" />,
        },
        {
          label: '永久会员服务',
          detail: `了解 ${TOTAL_BOOK_COUNT} 本实战小册权益或使用兑换码激活`,
          href: '/membership/',
          icon: <Crown aria-hidden="true" />,
        },
        {
          label: '技术交流群',
          detail: '微信扫码进群，获取交流答疑与远程协助',
          href: '/qrcode',
          icon: <UsersRound aria-hidden="true" />,
        },
      ];

  const tabs: Array<{id: TabId; label: string; icon: ReactNode}> = [
    {id: 'home', label: '首页', icon: <Home aria-hidden="true" />},
    {id: 'books', label: '小册', icon: <BookOpen aria-hidden="true" />},
    {id: 'workshop', label: '工坊', icon: <Wrench aria-hidden="true" />},
    {id: 'community', label: '社区', icon: <UsersRound aria-hidden="true" />},
    {id: 'account', label: '我的', icon: <UserRound aria-hidden="true" />},
  ];

  const renderCardGrid = (items: SheetCardItem[]) => (
    <div className={styles.sheetList}>
      {items.map((item) => (
        <Link key={`${item.href}-${item.label}`} className={styles.sheetCard} to={item.href} onClick={closeMenu}>
          <span className={styles.sheetCardIcon}>{item.icon}</span>
          <span className={styles.sheetCardCopy}>
            <strong>{item.label}</strong>
            <small>{item.detail}</small>
          </span>
          <ChevronRight className={styles.sheetCardArrow} aria-hidden="true" />
        </Link>
      ))}
    </div>
  );

  return (
    <>
      <header className={styles.topbar} aria-label="移动端顶部栏">
        <Link className={styles.brand} to="/">
          <img src="/img/hackstart.jpeg" alt="" />
          <span>HackStart</span>
        </Link>
        <div className={styles.topbarActions}>
          <button
            type="button"
            className={styles.topbarBtn}
            aria-label="搜索课程与文档"
            onClick={openSiteSearch}>
            <Search aria-hidden="true" />
          </button>
          <button
            type="button"
            className={styles.topbarBtn}
            aria-label={colorMode === 'dark' ? '切换亮色主题' : '切换暗色主题'}
            onClick={() => setColorMode(nextColorMode)}>
            {colorMode === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </button>
        </div>
      </header>

      <nav className={styles.mobileNav} aria-label="移动端主导航">
        {tabs.map((tab) => {
          const active = openMenu ? openMenu === tab.id : isTabActive(normalizedPath, tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              className={clsx(active && styles.mobileActive)}
              aria-label={tab.label}
              aria-pressed={active}
              aria-expanded={openMenu === tab.id}
              aria-controls="hs-mobile-sheet"
              onClick={() => toggleMenu(tab.id)}>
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
              {openMenu === 'home' && renderCardGrid(homeCards)}

              {openMenu === 'books' && (
                <>
                  {renderCardGrid(bookCategoryCards)}
                  {memberCourses.length > 0 && (
                    <>
                      <div className={styles.sheetSectionTitle}>直达单本小册（{memberCourses.length} 本）</div>
                      <div className={styles.bookCompactList}>
                        {memberCourses.map((course) => (
                          <Link
                            key={course.code}
                            className={styles.bookCompactItem}
                            to={courseIntroPath(course)}
                            onClick={closeMenu}>
                            <BookOpenText aria-hidden="true" />
                            <span>{course.title}</span>
                          </Link>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}

              {openMenu === 'workshop' && renderCardGrid(workshopCards)}

              {openMenu === 'community' && renderCardGrid(communityResourceCards)}

              {openMenu === 'account' && (
                <>
                  <div className={styles.accountIdentity}>
                    {currentUser ? (
                      <>
                        <CommunityAvatar className={styles.accountAvatar} user={currentUser} />
                        <span className={styles.accountCopy}>
                          <strong>{communityDisplayName(currentUser)}</strong>
                          <small>{currentUser.email || '已登录'}</small>
                        </span>
                      </>
                    ) : (
                      <span className={styles.accountCopy}>
                        <strong>未登录</strong>
                        <small>登录后同步学习历史与永久会员权益</small>
                      </span>
                    )}
                  </div>
                  {renderCardGrid(accountCards)}
                  {currentUser && (
                    <div className={styles.sheetList}>
                      <button
                        type="button"
                        className={clsx(styles.sheetCard, styles.sheetCardDanger)}
                        onClick={() => void handleLogout()}>
                        <span className={styles.sheetCardIcon}><LogOut aria-hidden="true" /></span>
                        <span className={styles.sheetCardCopy}>
                          <strong>退出登录</strong>
                          <small>退出当前 HackStart 账号</small>
                        </span>
                        <ChevronRight className={styles.sheetCardArrow} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
