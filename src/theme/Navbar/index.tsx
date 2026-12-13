import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {useColorMode} from '@docusaurus/theme-common';
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  BookOpenCheck,
  Boxes,
  Cable,
  ChevronDown,
  Crown,
  LogOut,
  MessageCircle,
  MessagesSquare,
  Moon,
  Puzzle,
  Search,
  Sparkles,
  Sun,
  UserRound,
  Wrench,
} from 'lucide-react';

import CommunityAvatar, {communityDisplayName} from '@site/src/components/community/CommunityAvatar';
import {openSiteSearch} from '@site/src/components/common/SiteSearchModal';
import {logoutRemote} from '@site/src/lib/api';
import {fetchCurrentSub2ApiUser, getStoredSub2ApiUser, subscribeToSub2ApiAuth, type Sub2ApiUser} from '@site/src/lib/sub2api-auth';

const PUBLIC_TUTORIAL_PREFIXES = ['/docs/integration/', '/docs/usecase/', '/docs/plugin-skill-handbook/'];

const tutorialItems = [
  {label: 'API 接入指引', desc: '17 篇 · 账号、Key、Codex 与编辑器配置', href: '/docs/integration/intro/', icon: Cable},
  {label: 'Codex 官方与用户案例', desc: '109 篇 · 真实场景与能力实践', href: '/docs/usecase/intro/', icon: Sparkles},
  {label: '插件与技能实践小册', desc: '47 篇 · MCP、插件与工作流指南', href: '/docs/plugin-skill-handbook/intro/', icon: Puzzle},
];

const primaryItems = [
  {
    label: '系列课程',
    href: '/',
    icon: BookOpen,
    match: (path: string) =>
      path === '/' ||
      path === '/book/' ||
      (path.startsWith('/docs/') &&
        !path.startsWith('/docs/workshops/') &&
        !PUBLIC_TUTORIAL_PREFIXES.some((prefix) => path.startsWith(prefix))),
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
  const [tutorialsOpen, setTutorialsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const tutorialsRef = useRef<HTMLDivElement | null>(null);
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
    setTutorialsOpen(false);
    setAccountOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    if (!tutorialsOpen && !accountOpen) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (tutorialsOpen && !tutorialsRef.current?.contains(target)) setTutorialsOpen(false);
      if (accountOpen && !accountRef.current?.contains(target)) setAccountOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setTutorialsOpen(false);
        setAccountOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [tutorialsOpen, accountOpen]);

  async function handleLogout() {
    setAccountOpen(false);
    await logoutRemote();
    window.location.assign('/');
  }

  const nextColorMode = colorMode === 'dark' ? 'light' : 'dark';
  const loginHref = `/login/?redirect=${encodeURIComponent(pathname + search)}`;
  const isTutorialActive = PUBLIC_TUTORIAL_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isAccountActive = pathname.startsWith('/account') || pathname.startsWith('/profile');

  return (
    <header className="navbar hs-top-navbar">
      <div className="hs-top-navbar__inner">
        <Link className="hs-top-navbar__brand" to="/" aria-label="HackStart 首页">
          <img src="/img/hackstart.jpeg" alt="" />
          <span>HackStart<small>学习与实践</small></span>
        </Link>

        <nav className="hs-top-navbar__links" aria-label="主导航">
          <Link
            className={`hs-top-navbar__link ${primaryItems[0].match(pathname) ? 'is-active' : ''}`}
            to={primaryItems[0].href}
            aria-current={primaryItems[0].match(pathname) ? 'page' : undefined}>
            <BookOpen aria-hidden="true" />
            <span>{primaryItems[0].label}</span>
          </Link>

          <div className="hs-top-navbar__dropdown" ref={tutorialsRef}>
            <button
              type="button"
              className={`hs-top-navbar__link ${isTutorialActive || tutorialsOpen ? 'is-active' : ''}`}
              aria-haspopup="menu"
              aria-expanded={tutorialsOpen}
              onClick={() => {
                setAccountOpen(false);
                setTutorialsOpen((value) => !value);
              }}>
              <BookOpenCheck aria-hidden="true" />
              <span>免费教程</span>
              <ChevronDown className={`hs-top-navbar__chevron ${tutorialsOpen ? 'is-open' : ''}`} aria-hidden="true" />
            </button>
            {tutorialsOpen && (
              <div className="hs-top-navbar__popover" role="menu" aria-label="免费教程库">
                {tutorialItems.map(({label, desc, href, icon: Icon}) => (
                  <Link
                    key={href}
                    to={href}
                    role="menuitem"
                    className={`hs-top-navbar__popover-item ${pathname.startsWith(href.replace(/intro\/$/, '')) ? 'is-active' : ''}`}
                    onClick={() => setTutorialsOpen(false)}>
                    <span className="hs-top-navbar__popover-icon" aria-hidden="true"><Icon /></span>
                    <span className="hs-top-navbar__popover-copy">
                      <strong>{label}</strong>
                      <small>{desc}</small>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {primaryItems.slice(1).map(({label, href, icon: Icon, match}) => (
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
                  setTutorialsOpen(false);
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
