import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {useColorMode} from '@docusaurus/theme-common';
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Boxes,
  Cable,
  ChevronDown,
  Compass,
  Crown,
  LogOut,
  MessageCircle,
  MessagesSquare,
  Moon,
  Search,
  Sun,
  UserRound,
  Wrench,
} from 'lucide-react';

import CommunityAvatar, {communityDisplayName} from '@site/src/components/community/CommunityAvatar';
import {openSiteSearch} from '@site/src/components/common/SiteSearchModal';
import {logoutRemote} from '@site/src/lib/api';
import {fetchCurrentSub2ApiUser, getStoredSub2ApiUser, subscribeToSub2ApiAuth, type Sub2ApiUser} from '@site/src/lib/sub2api-auth';

const isIntegrationPath = (path: string) =>
  path.startsWith('/docs/integration') || path === '/integration' || path.startsWith('/integration/');

const isBotMapPath = (path: string) =>
  path.startsWith('/docs/bot-map') || path === '/bot-map' || path.startsWith('/bot-map/');

const primaryItems = [
  {
    label: '系列课程',
    href: '/',
    icon: BookOpen,
    match: (path: string) =>
      path === '/' ||
      path === '/book' ||
      path === '/book/' ||
      (path.startsWith('/docs/') &&
        !path.startsWith('/docs/workshops/') &&
        !isIntegrationPath(path) &&
        !isBotMapPath(path)),
  },
  {
    label: '选型地图',
    href: '/docs/bot-map/intro/',
    icon: Compass,
    match: isBotMapPath,
  },
  {
    label: '接入教程',
    href: '/docs/integration/intro/',
    icon: Cable,
    match: isIntegrationPath,
  },
  {
    label: 'Workshop',
    href: '/workshop/',
    icon: Wrench,
    match: (path: string) => path.startsWith('/workshop') || path.startsWith('/docs/workshops/'),
  },
  {
    label: '资源导航',
    href: '/resources/?category=modeling',
    icon: Boxes,
    match: (path: string) => path.startsWith('/resources'),
  },
  {
    label: '社区',
    href: '/community/',
    icon: MessagesSquare,
    match: (path: string) => path.startsWith('/community'),
  },
  {
    label: '永久会员',
    href: '/membership/',
    icon: Crown,
    match: (path: string) => path.startsWith('/membership'),
  },
];

export default function Navbar(): React.ReactNode {
  const {pathname, search} = useLocation();
  const {colorMode, setColorMode} = useColorMode();
  const [user, setUser] = useState<Sub2ApiUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mounted = true;
    const initial = getStoredSub2ApiUser();
    if (initial) {
      setUser(initial);
      setAuthReady(true);
    }
    const sync = () => {
      const cached = getStoredSub2ApiUser();
      void fetchCurrentSub2ApiUser()
        .then((next) => {
          if (!mounted) return;
          setUser(next || cached);
          setAuthReady(true);
        })
        .catch(() => {
          if (!mounted) return;
          setUser(cached);
          setAuthReady(true);
        });
    };
    sync();
    const unsubscribe = subscribeToSub2ApiAuth(sync);
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    setAccountOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    if (!accountOpen) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (accountOpen && !accountRef.current?.contains(target)) setAccountOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [accountOpen]);

  async function handleLogout() {
    setAccountOpen(false);
    await logoutRemote();
    window.location.assign('/');
  }

  const nextColorMode = colorMode === 'dark' ? 'light' : 'dark';
  const loginHref = `/login/?redirect=${encodeURIComponent(pathname + search)}`;
  const isAccountActive = pathname.startsWith('/account') || pathname.startsWith('/profile');

  return (
    <header className="navbar hs-top-navbar">
      <div className="hs-top-navbar__inner">
        <Link className="hs-top-navbar__brand" to="/" aria-label="HackStart 首页">
          <img src="/img/hackstart.jpeg" alt="" />
          <span>HackStart<small>学习与实践</small></span>
        </Link>

        <nav className="hs-top-navbar__links" aria-label="主导航">
          {primaryItems.map(({label, href, icon: Icon, match}) => (
            <Link
              key={label}
              className={`hs-top-navbar__link ${match(pathname) ? 'is-active' : ''}`}
              to={href}
              aria-current={match(pathname) ? 'page' : undefined}>
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="hs-top-navbar__actions">
          <button
            type="button"
            className="hs-top-navbar__search-btn"
            title="搜索课程与文档 (⌘K)"
            aria-label="搜索课程与文档"
            onClick={openSiteSearch}>
            <Search aria-hidden="true" />
            <span className="hs-top-navbar__search-label">搜索</span>
            <kbd>⌘K</kbd>
          </button>

          <button
            type="button"
            className="hs-top-navbar__icon-btn"
            title={colorMode === 'dark' ? '切换亮色主题' : '切换暗色主题'}
            aria-label={colorMode === 'dark' ? '切换亮色主题' : '切换暗色主题'}
            onClick={() => setColorMode(nextColorMode)}>
            {colorMode === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </button>

          {authReady && (user ? (
            <div className="hs-top-navbar__dropdown" ref={accountRef}>
              <button
                type="button"
                className={`hs-top-navbar__account ${isAccountActive || accountOpen ? 'is-active' : ''}`}
                aria-haspopup="menu"
                aria-expanded={accountOpen}
                onClick={() => {
                  setAccountOpen((value) => !value);
                }}>
                <CommunityAvatar className="hs-top-navbar__account-avatar" user={user} />
                <span className="hs-top-navbar__account-name">{communityDisplayName(user)}</span>
                <ChevronDown className={`hs-top-navbar__chevron ${accountOpen ? 'is-open' : ''}`} aria-hidden="true" />
              </button>
              {accountOpen && (
                <div className="hs-top-navbar__popover hs-top-navbar__popover--right" role="menu" aria-label="账号菜单">
                  <div className="hs-top-navbar__popover-head">
                    <strong>{communityDisplayName(user)}</strong>
                    <small>{user.email || '已登录'}</small>
                  </div>
                  <Link role="menuitem" className="hs-top-navbar__menu-link" to="/account/" onClick={() => setAccountOpen(false)}>
                    <Crown aria-hidden="true" /><span>会员中心与学习记录</span>
                  </Link>
                  <Link role="menuitem" className="hs-top-navbar__menu-link" to="/profile/" onClick={() => setAccountOpen(false)}>
                    <UserRound aria-hidden="true" /><span>个人资料</span>
                  </Link>
                  <Link role="menuitem" className="hs-top-navbar__menu-link" to="/community/mine/" onClick={() => setAccountOpen(false)}>
                    <MessagesSquare aria-hidden="true" /><span>我的社区</span>
                  </Link>
                  <Link role="menuitem" className="hs-top-navbar__menu-link" to="/community/mine/?tab=favorites" onClick={() => setAccountOpen(false)}>
                    <Bookmark aria-hidden="true" /><span>我的收藏</span>
                  </Link>
                  <Link role="menuitem" className="hs-top-navbar__menu-link" to="/qrcode" onClick={() => setAccountOpen(false)}>
                    <MessageCircle aria-hidden="true" /><span>技术交流群</span>
                  </Link>
                  <div className="hs-top-navbar__menu-divider" />
                  <button type="button" role="menuitem" className="hs-top-navbar__menu-link hs-top-navbar__menu-link--danger" onClick={() => void handleLogout()}>
                    <LogOut aria-hidden="true" /><span>退出登录</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link className="hs-top-navbar__cta" to={loginHref}>
              <span>登录</span>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
