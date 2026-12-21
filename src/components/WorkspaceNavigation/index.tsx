import React, {useEffect, useRef, useState, type ReactNode} from 'react';
import clsx from 'clsx';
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
  Crown,
  ExternalLink,
  KeyRound,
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
import {
  fetchCurrentSub2ApiUser,
  getStoredSub2ApiUser,
  subscribeToSub2ApiAuth,
  type Sub2ApiUser,
} from '@site/src/lib/sub2api-auth';
import styles from './styles.module.css';

export const isIntegrationPath = (path: string): boolean =>
  path.startsWith('/docs/integration') || path === '/integration' || path.startsWith('/integration/');

export const API_CONSOLE_LOGIN_URL = 'https://hackstart.org/login';

export type WorkspaceNavItem = {
  readonly label: string;
  readonly href: string;
  readonly icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  readonly featured?: boolean;
  readonly isActive: (pathname: string) => boolean;
};

export const WORKSPACE_NAV_ITEMS: readonly WorkspaceNavItem[] = [
  {
    label: '系列课程',
    href: '/book/',
    icon: BookOpen,
    isActive: (path) =>
      path === '/book' ||
      path === '/book/' ||
      (path.startsWith('/docs/') &&
        !path.startsWith('/docs/workshops/') &&
        !isIntegrationPath(path)),
  },
  {
    label: '接入教程',
    href: '/integration/',
    icon: Cable,
    isActive: isIntegrationPath,
  },
  {
    label: 'Workshop',
    href: '/workshop/',
    icon: Wrench,
    isActive: (path) => path.startsWith('/workshop') || path.startsWith('/docs/workshops/'),
  },
  {
    label: '资源导航',
    href: '/resources/?category=modeling',
    icon: Boxes,
    isActive: (path) => path.startsWith('/resources'),
  },
  {
    label: '社区',
    href: '/community/',
    icon: MessagesSquare,
    isActive: (path) => path.startsWith('/community'),
  },
  {
    label: '永久会员',
    href: '/membership/',
    icon: Crown,
    featured: true,
    isActive: (path) => path.startsWith('/membership') || path.startsWith('/account'),
  },
];

export function WorkspaceBrand({className}: {className?: string}): ReactNode {
  return (
    <Link to="/" className={clsx(styles.brand, className)} aria-label="HackStart 首页">
      <img src="/img/hackstart.jpeg" alt="" />
      <span className={styles.brandCopy}>
        <strong>HackStart</strong>
        <small>学习与实践</small>
      </span>
    </Link>
  );
}

export function WorkspacePrimaryNav({className}: {className?: string}): ReactNode {
  const {pathname} = useLocation();

  return (
    <nav className={clsx(styles.primaryNav, className)} aria-label="主导航">
      {WORKSPACE_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = item.isActive(pathname);
        return (
          <Link
            key={item.label}
            to={item.href}
            className={clsx(
              styles.navItem,
              item.featured && styles.membershipNav,
              active && styles.active,
            )}
            aria-current={active ? 'page' : undefined}>
            <Icon aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function WorkspaceSearchButton({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}): ReactNode {
  return (
    <button
      type="button"
      className={clsx(compact ? styles.compactIconBtn : styles.searchBtn, className)}
      title="搜索课程与文档 (⌘K)"
      aria-label="搜索课程与文档"
      onClick={openSiteSearch}>
      <Search aria-hidden="true" />
      {!compact && (
        <>
          <span className={styles.searchLabel}>搜索</span>
          <kbd>⌘K</kbd>
        </>
      )}
    </button>
  );
}

export function WorkspaceThemeToggle({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}): ReactNode {
  const {colorMode, setColorMode} = useColorMode();
  const isDark = colorMode === 'dark';
  const nextColorMode = isDark ? 'light' : 'dark';
  const label = isDark ? '切换到亮色模式' : '切换到暗色模式';

  return (
    <button
      type="button"
      className={clsx(compact ? styles.compactIconBtn : styles.themeToggle, className)}
      title={label}
      aria-label={label}
      onClick={() => setColorMode(nextColorMode)}>
      {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>
  );
}

export function WorkspaceAccountMenu(): ReactNode {
  const {pathname, search} = useLocation();
  const [user, setUser] = useState<Sub2ApiUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement | null>(null);

  const isPublicIntegration = isIntegrationPath(pathname);

  useEffect(() => {
    let mounted = true;
    const initial = getStoredSub2ApiUser();
    if (isPublicIntegration) {
      setUser(initial);
      setAuthReady(true);
      return undefined;
    }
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
  }, [isPublicIntegration]);

  useEffect(() => {
    setAccountOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    if (!accountOpen) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!accountRef.current?.contains(target)) setAccountOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false);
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

  const loginHref = `/login/?redirect=${encodeURIComponent(pathname + search)}`;
  const isAccountActive = pathname.startsWith('/account') || pathname.startsWith('/profile');

  if (!authReady) {
    return null;
  }

  if (!user) {
    return (
      <Link className={styles.cta} to={loginHref}>
        <span>登录</span>
        <ArrowUpRight aria-hidden="true" />
      </Link>
    );
  }

  return (
    <div className={styles.dropdown} ref={accountRef}>
      <button
        type="button"
        className={clsx(styles.accountBtn, (isAccountActive || accountOpen) && styles.accountActive)}
        aria-haspopup="menu"
        aria-expanded={accountOpen}
        onClick={() => setAccountOpen((value) => !value)}>
        <CommunityAvatar className={styles.accountAvatar} user={user} />
        <span className={styles.accountName}>{communityDisplayName(user)}</span>
        <ChevronDown className={clsx(styles.chevron, accountOpen && styles.chevronOpen)} aria-hidden="true" />
      </button>

      {accountOpen && (
        <div className={styles.popover} role="menu" aria-label="账号菜单">
          <div className={styles.popoverHead}>
            <strong>{communityDisplayName(user)}</strong>
            <small>{user.email || '已登录'}</small>
          </div>
          <Link role="menuitem" className={styles.menuLink} to="/account/" onClick={() => setAccountOpen(false)}>
            <Crown aria-hidden="true" />
            <span>会员中心与学习记录</span>
          </Link>
          <Link role="menuitem" className={styles.menuLink} to="/profile/" onClick={() => setAccountOpen(false)}>
            <UserRound aria-hidden="true" />
            <span>个人资料</span>
          </Link>
          <Link role="menuitem" className={styles.menuLink} to="/community/mine/" onClick={() => setAccountOpen(false)}>
            <MessagesSquare aria-hidden="true" />
            <span>我的社区</span>
          </Link>
          <Link role="menuitem" className={styles.menuLink} to="/community/mine/?tab=favorites" onClick={() => setAccountOpen(false)}>
            <Bookmark aria-hidden="true" />
            <span>我的收藏</span>
          </Link>
          <Link role="menuitem" className={styles.menuLink} to="/qrcode" onClick={() => setAccountOpen(false)}>
            <MessageCircle aria-hidden="true" />
            <span>技术交流群</span>
          </Link>
          <a
            role="menuitem"
            className={styles.menuLink}
            href={API_CONSOLE_LOGIN_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() => setAccountOpen(false)}>
            <KeyRound aria-hidden="true" />
            <span>登录 API 控制台</span>
            <ExternalLink size={13} style={{marginLeft: 'auto', opacity: 0.65}} aria-hidden="true" />
          </a>
          <div className={styles.menuDivider} />
          <button
            type="button"
            role="menuitem"
            className={clsx(styles.menuLink, styles.menuLinkDanger)}
            onClick={() => void handleLogout()}>
            <LogOut aria-hidden="true" />
            <span>退出登录</span>
          </button>
        </div>
      )}
    </div>
  );
}
