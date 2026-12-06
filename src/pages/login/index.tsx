import React, {useEffect, useMemo, useState, type FormEvent} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {ArrowRight, ExternalLink, Eye, EyeOff, LoaderCircle, LockKeyhole, LogOut, Mail, UserRound} from 'lucide-react';

import {logoutRemote} from '@site/src/lib/api';
import {fetchCurrentSub2ApiUser, loginWithSub2Api, type Sub2ApiUser} from '@site/src/lib/sub2api-auth';
import styles from './styles.module.css';

const REGISTER_URL = 'https://hackstart.org/register';
const FORGOT_PASSWORD_URL = 'https://hackstart.org/forgot-password';

function safeRedirect(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\') || value.includes('\\')) return '/';
  if (typeof window !== 'undefined') {
    try {
      const parsed = new URL(value, window.location.origin);
      if (parsed.origin !== window.location.origin) return '/';
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      return '/';
    }
  }
  return value;
}

export default function LoginPage(): React.ReactNode {
  const {search} = typeof window === 'undefined' ? {search: ''} : window.location;
  const redirect = useMemo(() => safeRedirect(new URLSearchParams(search).get('redirect')), [search]);
  const [existingUser, setExistingUser] = useState<Sub2ApiUser | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    void fetchCurrentSub2ApiUser()
      .then((user) => {
        if (active && user) setExistingUser(user);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await loginWithSub2Api(email.trim(), password);
      if (response.user) window.localStorage.setItem('auth_user', JSON.stringify(response.user));
      await fetchCurrentSub2ApiUser().catch(() => null);
      window.location.replace(redirect);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '登录失败，请稍后重试');
    } finally {
      setBusy(false);
    }
  }

  async function switchAccount() {
    setBusy(true);
    await logoutRemote();
    setExistingUser(null);
    setBusy(false);
  }

  return (
    <Layout title="登录 HackStart" description="登录 HackStart 账号，继续 Workshop、课程和社区体验">
      <main className={styles.page}>
        <section className={styles.panel}>
          <div className={styles.heading}>
            <span className={styles.icon}><UserRound /></span>
            <p>HACKSTART ACCOUNT</p>
            <h1>{existingUser ? '你已登录 HackStart' : '登录 HackStart'}</h1>
            <span>
              {existingUser
                ? `当前登录账号：${existingUser.nickname || existingUser.username || existingUser.email || '已登录用户'}`
                : '登录后可以继续系列课程、Workshop 打卡和社区讨论。'}
            </span>
          </div>

          {existingUser ? (
            <div className={styles.signedInActions}>
              <Link className={styles.continueBtn} to={redirect}>
                <span>继续前往</span>
                <ArrowRight aria-hidden="true" />
              </Link>
              <button type="button" className={styles.switchBtn} disabled={busy} onClick={() => void switchAccount()}>
                <LogOut aria-hidden="true" />
                <span>{busy ? '正在退出...' : '退出并切换其他账号'}</span>
              </button>
            </div>
          ) : (
            <>
              <form onSubmit={submit} className={styles.form}>
                <label>
                  <span>邮箱地址</span>
                  <div className={styles.input}>
                    <Mail aria-hidden="true" />
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                    />
                  </div>
                </label>
                <label>
                  <span className={styles.labelRow}>
                    <span>密码</span>
                    <a className={styles.forgotLink} href={FORGOT_PASSWORD_URL} target="_blank" rel="noreferrer">
                      忘记密码？
                    </a>
                  </span>
                  <div className={styles.input}>
                    <LockKeyhole aria-hidden="true" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="current-password"
                      required
                      placeholder="请输入密码"
                    />
                    <button
                      type="button"
                      className={styles.togglePassword}
                      aria-label={showPassword ? '隐藏密码' : '显示密码'}
                      onClick={() => setShowPassword((value) => !value)}>
                      {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                    </button>
                  </div>
                </label>
                {error && <p className={styles.error} role="alert">{error}</p>}
                <button type="submit" className={styles.submitBtn} disabled={busy || !email.trim() || !password}>
                  <span>{busy ? <LoaderCircle className={styles.spin} /> : null}{busy ? '登录中' : '登录'}</span>
                  <ArrowRight aria-hidden="true" />
                </button>
              </form>

              <div className={styles.registerBox}>
                <span>还没有 HackStart 账号？</span>
                <a className={styles.registerLink} href={REGISTER_URL} target="_blank" rel="noreferrer">
                  立即注册并验证邮箱 <ExternalLink aria-hidden="true" />
                </a>
              </div>
            </>
          )}

          <Link className={styles.back} to={redirect}>返回上一页</Link>
        </section>
      </main>
    </Layout>
  );
}
