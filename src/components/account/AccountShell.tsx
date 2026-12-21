import React, {useEffect, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import Layout from '@theme/Layout';
import {ExternalLink, KeyRound, LoaderCircle, LogOut} from 'lucide-react';
import {API_CONSOLE_LOGIN_URL} from '@site/src/components/WorkspaceNavigation';
import {getMe, logoutRemote} from '@site/src/lib/api';
import {getSub2ApiToken, subscribeToSub2ApiAuth} from '@site/src/lib/sub2api-auth';
import type {User} from '@site/src/lib/types';
import styles from './styles.module.css';

type Props = {title: string; children: (user: User, updateUser: (user: User) => void) => ReactNode};

export default function AccountShell({title, children}: Props): ReactNode {
  const {pathname} = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);
  useEffect(() => {
    let active = true;
    const load = async (showSpinner = true) => {
      if (showSpinner) setLoading(true); setError('');
      try { const current = getSub2ApiToken() ? await getMe() : null; if (active) setUser(current); }
      catch (cause) { if (active) { setUser(null); setError(cause instanceof Error ? cause.message : '读取账户失败'); } }
      finally { if (active) setLoading(false); }
    };
    void load();
    const unsubscribe = subscribeToSub2ApiAuth(() => void load(false));
    return () => { active = false; unsubscribe(); };
  }, [revision]);
  const loginURL = `/login/?redirect=${encodeURIComponent(typeof window === 'undefined' ? '/account/' : window.location.pathname + window.location.search)}`;
  return <Layout title={title}><div className={styles.shell}>
    <main className={styles.page}>
      <header className={styles.header}><h1>{title}</h1>{user && <button className={styles.secondary} disabled={loggingOut} onClick={async () => {
        setLoggingOut(true); await logoutRemote(); setUser(null); setLoggingOut(false);
      }}><LogOut size={15} />退出登录</button>}</header>
      <nav className={styles.tabs} aria-label="账户导航">
        <Link to="/account/" data-active={pathname.startsWith('/account') ? 'true' : undefined}>会员中心</Link>
        <Link to="/profile/" data-active={pathname.startsWith('/profile') ? 'true' : undefined}>个人资料</Link>
        <Link to="/membership/" data-active={pathname.startsWith('/membership') ? 'true' : undefined}>永久会员</Link>
        <a href={API_CONSOLE_LOGIN_URL} target="_blank" rel="noreferrer" style={{display: 'inline-flex', alignItems: 'center', gap: '4px'}}>
          登录 API 控制台 <ExternalLink size={13} aria-hidden="true" />
        </a>
      </nav>
      {loading ? <div className={styles.state}><LoaderCircle className={styles.spin} />正在读取账户</div>
        : error ? <div className={styles.state} role="alert"><p>{error}</p><button className={styles.secondary} onClick={() => setRevision(value => value + 1)}>重试</button><Link to={loginURL}>重新登录</Link></div>
        : user ? children(user, setUser) : <div className={styles.state}><h2>登录 HackStart</h2><p>登录后管理你的永久会员、学习记录和个人资料。</p><div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px'}}><Link className={styles.primary} to={loginURL}>登录并继续</Link><a className={styles.secondary} href={API_CONSOLE_LOGIN_URL} target="_blank" rel="noreferrer"><KeyRound size={15} aria-hidden="true" />登录 API 控制台<ExternalLink size={14} aria-hidden="true" /></a></div></div>}
    </main>
  </div></Layout>;
}
