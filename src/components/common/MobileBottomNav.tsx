import React, {useEffect, useRef, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {useColorMode} from '@docusaurus/theme-common';
import {
  Bookmark,
  BookOpen,
  BookOpenText,
  Boxes,
  Cable,
  ClipboardCheck,
  CodeXml,
  Crown,
  FileText,
  LogIn,
  LogOut,
  MessageCircle,
  MessagesSquare,
  Moon,
  Puzzle,
  Search,
  Sparkles,
  Sun,
  UserRound,
  UsersRound,
  Wrench,
  X,
} from 'lucide-react';
import clsx from 'clsx';

import {categories} from '@site/src/lib/resources';
import {courseIntroPath, useHackstartCourses} from '@site/src/lib/courses';
import {logoutRemote} from '@site/src/lib/api';
import {fetchCurrentSub2ApiUser, getStoredSub2ApiUser, subscribeToSub2ApiAuth, type Sub2ApiUser} from '@site/src/lib/sub2api-auth';
import CommunityAvatar, {communityDisplayName} from '@site/src/components/community/CommunityAvatar';
import {openSiteSearch} from '@site/src/components/common/SiteSearchModal';

type MenuKey = 'courses' | 'workshop' | 'resources' | 'account';

type MenuItem = {
  readonly label: string;
  readonly href: string;
  readonly icon: ReactNode;
  readonly badge?: string;
};

const PUBLIC_TUTORIAL_PREFIXES = ['/docs/integration', '/docs/usecase', '/docs/plugin-skill-handbook'];

function normalizePath(pathname: string) {
  return pathname === '/' ? pathname : pathname.replace(/\/$/, '');
}

export default function MobileBottomNav(): ReactNode {
  const {pathname, search} = useLocation();
  const {colorMode, setColorMode} = useColorMode();
  const normalizedPath = normalizePath(pathname);
  const courses = useHackstartCourses();
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [currentUser, setCurrentUser] = useState<Sub2ApiUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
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
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenMenu(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [openMenu]);

  useEffect(() => {
    setOpenMenu(null);
  }, [pathname, search]);

  const freeTutorialItems: MenuItem[] = [
    {label: 'API 接入指引', href: '/docs/integration/intro/', icon: <Cable />, badge: '17 篇'},
    {label: 'Codex 官方与用户案例', href: '/docs/usecase/intro/', icon: <Sparkles />, badge: '109 篇'},
    {label: '插件与技能实践小册', href: '/docs/plugin-skill-handbook/intro/', icon: <Puzzle />, badge: '47 篇'},
  ];

  const memberCourseItems: MenuItem[] = courses
    .filter((course) => !['integration', 'usecase', 'plugin-skill-handbook'].includes(course.docs_path))
    .map((course) => ({
      label: course.title,
      href: courseIntroPath(course),
      icon: <BookOpenText />,
    }));

  const resourceItems: MenuItem[] = categories.map((category) => ({
    label: category.label,
    href: `/resources/?category=${category.id}`,
    icon: category.id === 'modeling' ? <CodeXml /> : <Puzzle />,
  }));

  const workshopItems: MenuItem[] = [
    {label: 'Workshop 目录', href: '/workshop/', icon: <Wrench />},
    {label: '我的任务', href: '/workshop/tasks/', icon: <ClipboardCheck />},
    {label: '社区打卡', href: '/workshop/results/', icon: <UsersRound />},
  ];

  const isCoursesActive =
    normalizedPath === '/' ||
    normalizedPath === '/book' ||
    (normalizedPath.startsWith('/docs') && !normalizedPath.startsWith('/docs/workshops'));
  const isWorkshopActive = normalizedPath.startsWith('/workshop') || normalizedPath.startsWith('/docs/workshops');
  const isResourcesActive = normalizedPath.startsWith('/resources');
  const isCommunityActive = normalizedPath.startsWith('/community') && !normalizedPath.startsWith('/community/mine');
  const isAccountActive =
    normalizedPath.startsWith('/profile') ||
    normalizedPath.startsWith('/account') ||
    normalizedPath.startsWith('/membership') ||
    normalizedPath.startsWith('/community/mine') ||
    normalizedPath.startsWith('/qrcode');

  const loginHref = `/login/?redirect=${encodeURIComponent(pathname + search)}`;
  const closeMenu = () => setOpenMenu(null);
  const toggleMenu = (menu: MenuKey) => setOpenMenu((value) => (value === menu ? null : menu));

  async function handleLogout() {
    closeMenu();
    await logoutRemote();
    window.location.assign('/');
  }

  const renderMenuItems = (items: MenuItem[]) => (
    <div className="hs-mobile-bottom-nav__menu-list">
      {items.map((item) => (
        <Link
          key={`${item.href}-${item.label}`}
          className="hs-mobile-bottom-nav__menu-item"
          to={item.href}
          onClick={closeMenu}>
          <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true">{item.icon}</span>
          <span>{item.label}</span>
          {item.badge && <em className="hs-mobile-bottom-nav__badge">{item.badge}</em>}
        </Link>
      ))}
    </div>
  );

  return (
    <>
      <header className="hs-mobile-topbar" aria-label="移动端顶部栏">
        <Link className="hs-mobile-topbar__brand" to="/">
          <img src="/img/hackstart.jpeg" alt="" />
          <span>HackStart</span>
        </Link>
        <div className="hs-mobile-topbar__actions">
          <button
            type="button"
            className="hs-mobile-topbar__btn"
            aria-label="搜索课程与文档"
            onClick={openSiteSearch}>
            <Search aria-hidden="true" />
          </button>
          <button
            type="button"
            className="hs-mobile-topbar__btn"
            aria-label={colorMode === 'dark' ? '切换亮色主题' : '切换暗色主题'}
            onClick={() => setColorMode(nextColorMode)}>
            {colorMode === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </button>
        </div>
      </header>

      {openMenu && <div className="hs-mobile-bottom-nav__backdrop" aria-hidden="true" onClick={closeMenu} />}

      <div className="hs-mobile-bottom-nav-shell" ref={rootRef}>
        {openMenu && (
          <div
            id="hs-mobile-bottom-nav-menu"
            className={clsx('hs-mobile-bottom-nav__panel', openMenu === 'account' && 'hs-mobile-bottom-nav__panel--account')}
            role="dialog"
            aria-label={
              openMenu === 'account'
                ? '我的菜单'
                : openMenu === 'courses'
                  ? '课程与教程菜单'
                  : openMenu === 'workshop'
                    ? 'Workshop 菜单'
                    : '资源菜单'
            }>
            <div className="hs-mobile-bottom-nav__panel-head">
              <strong>
                {openMenu === 'courses'
                  ? '系列课程与免费教程'
                  : openMenu === 'workshop'
                    ? 'Workshop 实践工坊'
                    : openMenu === 'resources'
                      ? '资源导航'
                      : '我的 HackStart'}
              </strong>
              <button type="button" className="hs-mobile-bottom-nav__panel-close" aria-label="关闭菜单" onClick={closeMenu}>
                <X aria-hidden="true" />
              </button>
            </div>
            <div className="hs-mobile-bottom-nav__panel-body">
              {openMenu === 'courses' && (
                <div className="hs-mobile-bottom-nav__menu-list">
                  <Link className="hs-mobile-bottom-nav__menu-item" to="/" onClick={closeMenu}>
                    <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true"><BookOpen /></span>
                    <span>全部系列课程首页</span>
                  </Link>
                  <div className="hs-mobile-bottom-nav__section-label">免费教程库</div>
                  {freeTutorialItems.map((item) => (
                    <Link key={item.href} className="hs-mobile-bottom-nav__menu-item" to={item.href} onClick={closeMenu}>
                      <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true">{item.icon}</span>
                      <span>{item.label}</span>
                      {item.badge && <em className="hs-mobile-bottom-nav__badge">{item.badge}</em>}
                    </Link>
                  ))}
                  <div className="hs-mobile-bottom-nav__section-label">Codex 系列小册</div>
                  {memberCourseItems.map((item) => (
                    <Link key={item.href} className="hs-mobile-bottom-nav__menu-item" to={item.href} onClick={closeMenu}>
                      <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true">{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              )}

              {openMenu === 'workshop' && renderMenuItems(workshopItems)}
              {openMenu === 'resources' && renderMenuItems(resourceItems)}

              {openMenu === 'account' && (
                <div className="hs-mobile-bottom-nav__account-menu">
                  <div className="hs-mobile-bottom-nav__account-identity">
                    {currentUser ? (
                      <>
                        <CommunityAvatar className="hs-mobile-bottom-nav__account-avatar" user={currentUser} />
                        <span>
                          <strong>{communityDisplayName(currentUser)}</strong>
                          <small>{currentUser.email || '已登录'}</small>
                        </span>
                      </>
                    ) : (
                      <span>
                        <strong>未登录</strong>
                        <small>登录后同步学习记录与会员权益</small>
                      </span>
                    )}
                  </div>

                  <Link className="hs-mobile-bottom-nav__menu-item" to="/membership/" onClick={closeMenu}>
                    <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true"><Crown /></span>
                    <span>永久会员服务</span>
                  </Link>

                  {authReady && currentUser ? (
                    <>
                      <Link className="hs-mobile-bottom-nav__menu-item" to="/account/" onClick={closeMenu}>
                        <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true"><BookOpen /></span>
                        <span>会员中心与学习历史</span>
                      </Link>
                      <Link className="hs-mobile-bottom-nav__menu-item" to="/profile/" onClick={closeMenu}>
                        <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true"><UserRound /></span>
                        <span>个人资料</span>
                      </Link>
                      <Link className="hs-mobile-bottom-nav__menu-item" to="/community/mine/?tab=favorites" onClick={closeMenu}>
                        <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true"><Bookmark /></span>
                        <span>我的收藏</span>
                      </Link>
                      <Link className="hs-mobile-bottom-nav__menu-item" to="/community/mine/?tab=posts" onClick={closeMenu}>
                        <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true"><FileText /></span>
                        <span>我的帖子</span>
                      </Link>
                      <Link className="hs-mobile-bottom-nav__menu-item" to="/community/mine/?tab=comments" onClick={closeMenu}>
                        <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true"><MessageCircle /></span>
                        <span>我的评论</span>
                      </Link>
                    </>
                  ) : (
                    <Link className="hs-mobile-bottom-nav__menu-item" to={loginHref} onClick={closeMenu}>
                      <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true"><LogIn /></span>
                      <span>登录 / 注册</span>
                      <span className="hs-mobile-bottom-nav__external" aria-hidden="true">↗</span>
                    </Link>
                  )}

                  <Link className="hs-mobile-bottom-nav__menu-item" to="/qrcode" onClick={closeMenu}>
                    <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true"><UsersRound /></span>
                    <span>技术交流群 & 远程协助</span>
                  </Link>

                  {currentUser && (
                    <button
                      type="button"
                      className="hs-mobile-bottom-nav__menu-item hs-mobile-bottom-nav__menu-item--danger"
                      onClick={() => void handleLogout()}>
                      <span className="hs-mobile-bottom-nav__menu-icon" aria-hidden="true"><LogOut /></span>
                      <span>退出登录</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <nav className="hs-mobile-bottom-nav" aria-label="移动端底部导航">
          <button
            type="button"
            className={clsx(
              'hs-mobile-bottom-nav__item',
              isCoursesActive && 'hs-mobile-bottom-nav__item--active',
              openMenu === 'courses' && 'hs-mobile-bottom-nav__item--expanded',
            )}
            aria-current={isCoursesActive ? 'page' : undefined}
            aria-expanded={openMenu === 'courses'}
            aria-controls="hs-mobile-bottom-nav-menu"
            onClick={() => toggleMenu('courses')}>
            <span className="hs-mobile-bottom-nav__icon"><BookOpenText aria-hidden="true" /></span>
            <span>课程</span>
          </button>

          <button
            type="button"
            className={clsx(
              'hs-mobile-bottom-nav__item',
              isWorkshopActive && 'hs-mobile-bottom-nav__item--active',
              openMenu === 'workshop' && 'hs-mobile-bottom-nav__item--expanded',
            )}
            aria-current={isWorkshopActive ? 'page' : undefined}
            aria-expanded={openMenu === 'workshop'}
            aria-controls="hs-mobile-bottom-nav-menu"
            onClick={() => toggleMenu('workshop')}>
            <span className="hs-mobile-bottom-nav__icon"><Wrench aria-hidden="true" /></span>
            <span>工坊</span>
          </button>

          <button
            type="button"
            className={clsx(
              'hs-mobile-bottom-nav__item',
              isResourcesActive && 'hs-mobile-bottom-nav__item--active',
              openMenu === 'resources' && 'hs-mobile-bottom-nav__item--expanded',
            )}
            aria-current={isResourcesActive ? 'page' : undefined}
            aria-expanded={openMenu === 'resources'}
            aria-controls="hs-mobile-bottom-nav-menu"
            onClick={() => toggleMenu('resources')}>
            <span className="hs-mobile-bottom-nav__icon"><Boxes aria-hidden="true" /></span>
            <span>资源</span>
          </button>

          <Link
            className={clsx('hs-mobile-bottom-nav__item', isCommunityActive && 'hs-mobile-bottom-nav__item--active')}
            to="/community/"
            aria-current={isCommunityActive ? 'page' : undefined}
            onClick={closeMenu}>
            <span className="hs-mobile-bottom-nav__icon"><MessagesSquare aria-hidden="true" /></span>
            <span>社区</span>
          </Link>

          <button
            type="button"
            className={clsx(
              'hs-mobile-bottom-nav__item',
              isAccountActive && 'hs-mobile-bottom-nav__item--active',
              openMenu === 'account' && 'hs-mobile-bottom-nav__item--expanded',
            )}
            aria-current={isAccountActive ? 'page' : undefined}
            aria-expanded={openMenu === 'account'}
            aria-controls="hs-mobile-bottom-nav-menu"
            onClick={() => toggleMenu('account')}>
            <span className="hs-mobile-bottom-nav__icon"><UserRound aria-hidden="true" /></span>
            <span>我的</span>
          </button>
        </nav>
      </div>
    </>
  );
}
