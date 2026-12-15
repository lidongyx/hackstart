import React, {useEffect, useMemo, useState, type FormEvent} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Mail,
  UserPlus,
  UserRound,
} from 'lucide-react';

import {logoutRemote} from '@site/src/lib/api';
import {
  fetchCurrentSub2ApiUser,
  loginWithSub2Api,
  registerWithSub2Api,
  sendSub2ApiVerifyCode,
  type Sub2ApiUser,
} from '@site/src/lib/sub2api-auth';
import {getCapturedAffCode, trackHackstartEvent} from '@site/src/lib/telemetry';
import styles from './styles.module.css';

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
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const redirect = useMemo(() => safeRedirect(params.get('redirect')), [params]);
  const initialMode = params.get('mode') === 'register' ? 'register' : 'login';

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [existingUser, setExistingUser] = useState<Sub2ApiUser | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [codeMessage, setCodeMessage] = useState('');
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

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const timer = window.setTimeout(() => setCountdown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  function switchMode(next: 'login' | 'register') {
    setMode(next);
    setError('');
    setCodeMessage('');
    if (next === 'register') {
      trackHackstartEvent('register_start', {path: '/login/?mode=register'});
    }
  }

  async function handleSendCode() {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('请先填写有效的邮箱地址');
      return;
    }
    if (sendingCode || countdown > 0) return;
    setSendingCode(true);
    setError('');
    setCodeMessage('');
    try {
      const result = await sendSub2ApiVerifyCode(trimmedEmail);
      setCountdown(result.countdown || 60);
      setCodeMessage('验证码已发送到你的邮箱，如未收到请检查垃圾邮件箱。');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '发送验证码失败，请稍后重试');
    } finally {
      setSendingCode(false);
    }
  }

  async function submitLogin(event: FormEvent) {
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

  async function submitRegister(event: FormEvent) {
    event.preventDefault();
    if (!agreedTerms) {
      setError('请先勾选并同意《用户服务协议》与《隐私政策》');
      return;
    }
    if (password.length < 6) {
      setError('密码长度至少为 6 位');
      return;
    }
    if (!verifyCode.trim()) {
      setError('请先获取并填写邮箱验证码');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const response = await registerWithSub2Api({
        email: email.trim(),
        password,
        verifyCode: verifyCode.trim(),
        affCode: getCapturedAffCode(),
      });
      if (response.user) window.localStorage.setItem('auth_user', JSON.stringify(response.user));
      trackHackstartEvent('register_success', {path: redirect});
      await fetchCurrentSub2ApiUser().catch(() => null);
      window.location.replace(redirect);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '注册失败，请检查验证码后重试');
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
    <Layout
      title={mode === 'register' ? '注册 HackStart 账号' : '登录 HackStart'}
      description="站内一步登录或注册 HackStart 账号，立即继续阅读系列课程、开通永久会员或核销兑换码">
      <main className={styles.page}>
        <section className={styles.panel}>
          <div className={styles.heading}>
            <span className={styles.icon}>
              {mode === 'register' && !existingUser ? <UserPlus /> : <UserRound />}
            </span>
            <p>HACKSTART ACCOUNT</p>
            <h1>
              {existingUser
                ? '你已登录 HackStart'
                : mode === 'register'
                  ? '30 秒注册 HackStart'
                  : '登录 HackStart'}
            </h1>
            <span>
              {existingUser
                ? `当前登录账号：${existingUser.nickname || existingUser.username || existingUser.email || '已登录用户'}`
                : mode === 'register'
                  ? '站内直接验证邮箱注册，完成后自动登录并回到刚才的页面（账号同时支持 HackStart API）。'
                  : '登录后可继续阅读会员小册、开通永久会员、核销兑换码与参与 Workshop 打卡。'}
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
              <div className={styles.modeTabs} role="tablist" aria-label="登录或注册">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={mode === 'login' ? styles.modeTabActive : styles.modeTab}
                  onClick={() => switchMode('login')}>
                  账号登录
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={mode === 'register' ? styles.modeTabActive : styles.modeTab}
                  onClick={() => switchMode('register')}>
                  邮箱注册
                </button>
              </div>

              {mode === 'login' ? (
                <form onSubmit={submitLogin} className={styles.form}>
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
                    <span>{busy ? <LoaderCircle className={styles.spin} /> : null}{busy ? '登录中' : '登录并继续'}</span>
                    <ArrowRight aria-hidden="true" />
                  </button>
                </form>
              ) : (
                <form onSubmit={submitRegister} className={styles.form}>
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
                        placeholder="建议使用常用 QQ / 163 / Gmail 邮箱"
                      />
                    </div>
                  </label>
                  <label>
                    <span>邮箱验证码</span>
                    <div className={styles.verifyRow}>
                      <div className={styles.input}>
                        <KeyRound aria-hidden="true" />
                        <input
                          type="text"
                          value={verifyCode}
                          onChange={(event) => setVerifyCode(event.target.value)}
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          required
                          placeholder="输入 6 位验证码"
                        />
                      </div>
                      <button
                        type="button"
                        className={styles.sendCodeBtn}
                        disabled={sendingCode || countdown > 0 || !email.trim()}
                        onClick={() => void handleSendCode()}>
                        {sendingCode ? '发送中…' : countdown > 0 ? `${countdown}s 后重发` : '获取验证码'}
                      </button>
                    </div>
                  </label>
                  {codeMessage && (
                    <p className={styles.successNotice} role="status">
                      <CheckCircle2 aria-hidden="true" />
                      <span>{codeMessage}</span>
                    </p>
                  )}
                  <label>
                    <span>设置密码（至少 6 位）</span>
                    <div className={styles.input}>
                      <LockKeyhole aria-hidden="true" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        autoComplete="new-password"
                        minLength={6}
                        required
                        placeholder="请输入至少 6 位登录密码"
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
                  <label className={styles.agreementRow}>
                    <input
                      type="checkbox"
                      checked={agreedTerms}
                      onChange={(event) => setAgreedTerms(event.target.checked)}
                    />
                    <span>
                      我已阅读并同意 <Link to="/terms/">《用户服务协议》</Link> 与 <Link to="/privacy/">《隐私政策》</Link>
                    </span>
                  </label>
                  {error && <p className={styles.error} role="alert">{error}</p>}
                  <button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={busy || !email.trim() || !verifyCode.trim() || password.length < 6}>
                    <span>{busy ? <LoaderCircle className={styles.spin} /> : null}{busy ? '正在创建账号…' : '注册并自动登录'}</span>
                    <ArrowRight aria-hidden="true" />
                  </button>
                </form>
              )}

              <div className={styles.registerBox}>
                {mode === 'login' ? (
                  <>
                    <span>还没有 HackStart 账号？无需跳转外站，站内直接注册</span>
                    <button type="button" className={styles.registerSwitchBtn} onClick={() => switchMode('register')}>
                      立即邮箱注册（30 秒完成）
                    </button>
                  </>
                ) : (
                  <>
                    <span>已有 HackStart / API 账号？</span>
                    <button type="button" className={styles.registerSwitchBtn} onClick={() => switchMode('login')}>
                      直接用已有账号登录
                    </button>
                  </>
                )}
              </div>
            </>
          )}

          <Link className={styles.back} to={redirect}>返回上一页</Link>
        </section>
      </main>
    </Layout>
  );
}
