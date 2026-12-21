import React, {useCallback, useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {useHistory, useLocation} from '@docusaurus/router';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {
  AlertCircle,
  ArrowRight,
  BookOpenText,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Crown,
  ExternalLink,
  KeyRound,
  LoaderCircle,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Wrench,
} from 'lucide-react';

import {TOTAL_BOOK_COUNT, TOTAL_CHAPTER_COUNT, TOTAL_PREVIEW_COUNT} from '@site/src/lib/bookCatalog';
import {TOTAL_WORKSHOP_COUNT} from '@site/src/lib/workshops';
import {fetchCurrentSub2ApiUser, sub2ApiFetch, type Sub2ApiUser} from '@site/src/lib/sub2api-auth';
import {buildAttributedSourcePage, trackHackstartEvent} from '@site/src/lib/telemetry';
import {SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_WECHAT} from '@site/src/config/site-legal';
import styles from './styles.module.css';

type Membership = {
  active: boolean;
  member: boolean;
  lifetime?: boolean;
  admin_override?: 'none' | 'granted' | 'revoked';
  purchase_count: number;
  started_at: string | null;
  expires_at: string | null;
};

type Order = {
  id: number;
  trade_order_id: string;
  title: string;
  amount_cents: number;
  status: 'pending' | 'paid' | 'failed' | 'cancelled';
  provider: string;
  url_qrcode?: string;
  url?: string;
  paid_at?: string | null;
  created_at: string;
};

type OfferInfo = {
  code: string;
  title: string;
  amount_cents: number;
  lifetime?: boolean;
  duration_days: number;
  provider_enabled?: boolean;
};

type MembershipResponse = {
  product: OfferInfo;
  membership: Membership;
  contact?: {wechat?: string; phone?: string};
  orders: Order[];
  pending_order?: Order | null;
  provider_enabled: boolean;
};

type PaymentResponse = {order: Order; url_qrcode?: string; url?: string};

const MAX_RETURN_POLL_ATTEMPTS = 12;

function formatDate(value: string | null | undefined) {
  return value ? new Date(value).toLocaleString('zh-CN', {hour12: false}) : '—';
}

function formatCents(amountCents: number | null | undefined): string {
  if (!amountCents || amountCents <= 0) return '';
  const yuan = amountCents / 100;
  return Number.isInteger(yuan) ? `¥${yuan}` : `¥${yuan.toFixed(2)}`;
}

function safeReturnPath(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '';
  return value;
}

export default function MembershipPage(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const history = useHistory();
  const {search, hash} = useLocation();
  const apiURL = String(siteConfig.customFields?.membershipApiUrl || '');
  const offerApiURL = String(
    siteConfig.customFields?.membershipOfferApiUrl ||
      (apiURL ? `${apiURL.replace(/\/$/, '')}-offer` : ''),
  );

  const searchParams = useMemo(() => new URLSearchParams(search), [search]);
  const returnChapter = useMemo(() => safeReturnPath(searchParams.get('from')), [searchParams]);
  const isPayReturn = useMemo(() => searchParams.get('referrer') === 'pay', [searchParams]);

  const [session, setSession] = useState<Sub2ApiUser | null | undefined>(undefined);
  const [offer, setOffer] = useState<OfferInfo | null>(null);
  const [offerLoading, setOfferLoading] = useState(true);
  const [data, setData] = useState<MembershipResponse | null>(null);
  const [payment, setPayment] = useState<PaymentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [contactWechat, setContactWechat] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [syncingOrderId, setSyncingOrderId] = useState<number | null>(null);
  const [syncMessage, setSyncMessage] = useState('');
  const [copiedOrderId, setCopiedOrderId] = useState('');
  const [redeemCode, setRedeemCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [redeemError, setRedeemError] = useState('');
  const [redeemSuccess, setRedeemSuccess] = useState('');
  const [payVerifyState, setPayVerifyState] = useState<'idle' | 'polling' | 'confirmed' | 'timeout'>('idle');
  const [pollAttempts, setPollAttempts] = useState(0);
  const [error, setError] = useState('');

  const pollTimer = useRef<number | undefined>(undefined);
  const paymentRef = useRef<HTMLElement | null>(null);
  const offerRef = useRef<HTMLElement | null>(null);
  const wechatInputRef = useRef<HTMLInputElement | null>(null);
  const redeemRef = useRef<HTMLElement | null>(null);

  const loadOffer = useCallback(async () => {
    if (!offerApiURL) {
      setOfferLoading(false);
      return;
    }
    setOfferLoading(true);
    try {
      const response = await fetch(offerApiURL, {headers: {Accept: 'application/json'}});
      if (response.ok) {
        const body = await response.json() as OfferInfo;
        if (body && Number(body.amount_cents) > 0) setOffer(body);
      }
    } catch {
      // Fall back to authenticated membership payload if public offer fails transiently.
    } finally {
      setOfferLoading(false);
    }
  }, [offerApiURL]);

  const load = useCallback(async (showSpinner = true): Promise<MembershipResponse | null> => {
    if (showSpinner) setLoading(true);
    setError('');
    try {
      const currentUser = await fetchCurrentSub2ApiUser();
      setSession(currentUser);
      if (!currentUser) {
        setData(null);
        return null;
      }
      const response = await sub2ApiFetch(apiURL, {headers: {Accept: 'application/json'}});
      if (!response.ok) throw new Error('无法读取会员状态');
      const result = await response.json() as MembershipResponse;
      setData(result);
      if (result.contact?.wechat) {
        setContactWechat((prev) => prev || result.contact?.wechat || '');
      }
      if (result.contact?.phone) {
        setContactPhone((prev) => prev || result.contact?.phone || '');
      }
      if (result.product?.amount_cents > 0) {
        setOffer((prev) => ({
          ...prev,
          ...result.product,
          provider_enabled: result.provider_enabled,
        }));
      }
      return result;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '暂时无法读取会员状态');
      return null;
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, [apiURL]);

  useEffect(() => {
    void loadOffer();
    void load();
    return () => window.clearTimeout(pollTimer.current);
  }, [load, loadOffer]);

  useEffect(() => {
    if (hash === '#redeem') {
      window.setTimeout(() => redeemRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'}), 100);
    }
  }, [hash]);

  const currentPath = typeof window === 'undefined' ? '/membership/' : `${window.location.pathname}${window.location.search}`;
  const loginHref = useMemo(() => `/login/?redirect=${encodeURIComponent(currentPath)}`, [currentPath]);
  const registerHref = useMemo(() => `/login/?mode=register&redirect=${encodeURIComponent(currentPath)}`, [currentPath]);
  const redeemLoginHref = useMemo(() => `/login/?redirect=${encodeURIComponent(`${currentPath}#redeem`)}`, [currentPath]);

  const pendingOrder = data?.pending_order || data?.orders.find((order) => order.status === 'pending') || null;
  const providerEnabled = data ? data.provider_enabled : (offer?.provider_enabled ?? true);
  const resolvedPriceCents = data?.product.amount_cents || offer?.amount_cents || null;
  const displayPrice = formatCents(resolvedPriceCents);
  const canBuy = Boolean(providerEnabled && !pendingOrder && !data?.membership.active && resolvedPriceCents);
  const payQr = payment?.url_qrcode || pendingOrder?.url_qrcode || '';
  const payUrl = payment?.url || pendingOrder?.url || '';

  // Handle ?referrer=pay confirmation polling after returning from WeChat Pay H5.
  useEffect(() => {
    if (!isPayReturn || loading || !session) return undefined;
    if (data?.membership.active) {
      setPayVerifyState('confirmed');
      return undefined;
    }
    let cancelled = false;
    let attempt = 0;
    setPayVerifyState('polling');
    setPollAttempts(1);
    const interval = window.setInterval(async () => {
      if (cancelled) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      attempt += 1;
      setPollAttempts(attempt + 1);
      const next = await load(false);
      if (cancelled) return;
      if (next?.membership.active) {
        window.clearInterval(interval);
        setPayVerifyState('confirmed');
        history.replace(returnChapter ? `/membership/?from=${encodeURIComponent(returnChapter)}` : '/membership/');
        return;
      }
      if (attempt >= MAX_RETURN_POLL_ATTEMPTS) {
        window.clearInterval(interval);
        setPayVerifyState('timeout');
      }
    }, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [data?.membership.active, history, isPayReturn, load, loading, returnChapter, session]);

  async function cancelOrder(orderId: number) {
    setCancelling(true);
    setError('');
    setSyncMessage('');
    try {
      const response = await sub2ApiFetch(`${apiURL}/orders/${orderId}`, {method: 'DELETE', headers: {Accept: 'application/json'}});
      if (!response.ok) {
        const body = await response.json().catch(() => ({})) as {message?: string};
        throw new Error(body.message || '取消订单失败');
      }
      setPayment(null);
      await load(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '取消订单失败');
    } finally {
      setCancelling(false);
    }
  }

  async function syncOrder(orderId: number) {
    if (syncingOrderId !== null) return;
    setSyncingOrderId(orderId);
    setError('');
    setSyncMessage('');
    try {
      const response = await sub2ApiFetch(`${apiURL}/orders/${orderId}/sync`, {
        method: 'POST',
        headers: {Accept: 'application/json'},
      });
      const body = await response.json().catch(() => ({})) as {
        message?: string;
        provider_status?: string;
        membership?: Membership;
      };
      if (!response.ok) throw new Error(body.message || '向支付网关核验订单失败，请稍后重试');
      await load(false);
      if (body.membership?.active || body.provider_status === 'OD') {
        setPayment(null);
        setPayVerifyState('confirmed');
        setSyncMessage('已核验到账，HackStart 永久会员现已生效！');
      } else {
        setSyncMessage('暂未检测到微信支付到账记录；若你刚刚完成付款，请等待 5 秒后再次点击核验。');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '核验订单失败');
    } finally {
      setSyncingOrderId(null);
    }
  }

  async function createOrder(fromHero = false) {
    const wechat = contactWechat.trim();
    const phone = contactPhone.trim();
    if (!wechat || wechat.length < 2) {
      setError('请先填写你的微信号（用于开通后邀请进入学员群与答疑联系）。');
      if (fromHero) {
        offerRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'});
        window.setTimeout(() => wechatInputRef.current?.focus(), 350);
      }
      return;
    }
    if (!/^\+?[\d\s\-()]{7,20}$/.test(phone) || phone.replace(/\D/g, '').length < 7) {
      setError('请填写有效的联系电话（11 位手机号或带国际区号的号码）。');
      if (fromHero) {
        offerRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'});
      }
      return;
    }
    if (!agreedTerms) {
      setError('请先勾选并同意《用户服务协议》《隐私政策》及《退款与发票说明》。');
      if (fromHero) {
        offerRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'});
      }
      return;
    }
    setSubmitting(true);
    setError('');
    setSyncMessage('');
    trackHackstartEvent('checkout_start', {path: currentPath});
    try {
      const response = await sub2ApiFetch(`${apiURL}/orders`, {
        method: 'POST',
        headers: {Accept: 'application/json', 'Content-Type': 'application/json'},
        body: JSON.stringify({
          source_page: buildAttributedSourcePage(currentPath),
          pathname: currentPath,
          from: returnChapter,
          contact_wechat: wechat,
          contact_phone: phone,
        }),
      });
      const body = await response.json().catch(() => ({})) as PaymentResponse & {
        message?: string;
        pending_order?: Order;
      };
      if (response.status === 409 && body.pending_order) {
        setPayment({
          order: body.pending_order,
          url_qrcode: body.pending_order.url_qrcode,
          url: body.pending_order.url,
        });
        await load(false);
        window.setTimeout(() => paymentRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'}), 120);
        return;
      }
      if (!response.ok) throw new Error(body.message || '创建支付订单失败');
      setPayment(body);
      await load(false);
      window.setTimeout(() => paymentRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'}), 120);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '创建支付订单失败');
    } finally {
      setSubmitting(false);
    }
  }

  async function submitRedeem(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = redeemCode.trim();
    if (!trimmed || redeeming) return;
    setRedeeming(true);
    setRedeemError('');
    setRedeemSuccess('');
    trackHackstartEvent('redeem_attempt', {path: currentPath});
    try {
      const response = await sub2ApiFetch(`${apiURL}/redeem`, {
        method: 'POST',
        headers: {Accept: 'application/json', 'Content-Type': 'application/json'},
        body: JSON.stringify({code: trimmed}),
      });
      const body = await response.json().catch(() => ({})) as {message?: string; code?: string};
      if (!response.ok) throw new Error(body.message || '兑换失败，请核对兑换码后重试');
      setRedeemCode('');
      setRedeemSuccess(body.message || '兑换成功，HackStart 永久会员已立即生效');
      setPayment(null);
      await load(false);
    } catch (cause) {
      setRedeemError(cause instanceof Error ? cause.message : '兑换失败，请稍后重试');
    } finally {
      setRedeeming(false);
    }
  }

  async function refreshStatus() {
    setRefreshing(true);
    await load(false);
    setRefreshing(false);
  }

  async function copyOrderId(tradeId: string) {
    try {
      await navigator.clipboard?.writeText(tradeId);
      setCopiedOrderId(tradeId);
      window.setTimeout(() => setCopiedOrderId(''), 1600);
    } catch {
      // Ignore clipboard failures.
    }
  }

  useEffect(() => {
    if (!pendingOrder) return;
    pollTimer.current = window.setTimeout(() => void refreshStatus(), 5000);
    return () => window.clearTimeout(pollTimer.current);
  }, [pendingOrder, refreshing]);

  const latestSyncableOrder = useMemo(
    () => pendingOrder || data?.orders.find((order) => order.provider === 'hupi' && order.status === 'cancelled') || null,
    [data?.orders, pendingOrder],
  );

  return (
    <Layout title="HackStart 永久会员" description={`加入 HackStart 永久会员，畅读 ${TOTAL_BOOK_COUNT} 本零技术 AI 实战小册（Agent 底座、GitHub Skill/MCP、Office/PDF、音视频与 GPU 算力、工作流与 Bot、电商指纹浏览器与团队管理）及全部 ${TOTAL_WORKSHOP_COUNT} 个 Workshop。`}>
      <div className={styles.shell}>
        <main className={styles.page}>
          <section className={styles.hero}>
            <div className={styles.heroCopy}>
              <p className={styles.kicker}>HACKSTART 永久会员</p>
              <Heading as="h1">一次加入，把 AI 办公、音视频、工作流与 Bot 真正用到日常工作里</Heading>
              <p className={styles.lead}>全套 {TOTAL_BOOK_COUNT} 本零技术实战小册（{TOTAL_CHAPTER_COUNT} 节扎实教程，每本开放前 2~3 节免费试读）、{TOTAL_WORKSHOP_COUNT} 个真实职场效率 Workshop，支持微信支付在线开通或兑换码 3 秒激活。</p>
              <div className={styles.heroPoints}>
                <span><BookOpenText />{TOTAL_BOOK_COUNT} 套实战小册 · {TOTAL_PREVIEW_COUNT} 节试读</span>
                <span><Wrench />{TOTAL_WORKSHOP_COUNT} 个实战 Workshop</span>
                <span><KeyRound />支持微信支付 / 兑换码激活</span>
              </div>
            </div>
            <aside className={styles.priceCard}>
              <div className={styles.priceCardTop}><Crown /><span>永久会员 · 一次开通</span></div>
              <div className={styles.price}>
                {offerLoading && !displayPrice ? (
                  <span className={styles.priceLoading}>读取中…</span>
                ) : displayPrice ? (
                  <>{displayPrice}<small> / 永久</small></>
                ) : (
                  <span className={styles.priceLoading}>价格加载失败</span>
                )}
              </div>
              <p>开通后永久阅读全部会员课程、Workshop 指南与后续同系列更新内容。</p>
              <div className={styles.priceCardCta}>
                {loading ? (
                  <span className={styles.priceCardHint}><LoaderCircle className={styles.spin} />读取账户状态中…</span>
                ) : !session ? (
                  <div className={styles.heroGuestBtns}>
                    <Link
                      className={styles.heroCtaBtn}
                      to={registerHref}
                      onClick={() => trackHackstartEvent('cta_click', {path: '/membership/#hero-register'})}>
                      30 秒注册并开通 <ArrowRight />
                    </Link>
                    <Link className={styles.heroSubLink} to={loginHref}>已有账号？直接登录</Link>
                  </div>
                ) : data?.membership.active ? (
                  <Link className={styles.heroCtaBtn} to={returnChapter || '/docs/ai-ppt/intro/'}>
                    {returnChapter ? '继续阅读刚才的章节' : '永久会员已生效 · 开始学习'} <ArrowRight />
                  </Link>
                ) : pendingOrder ? (
                  <button
                    type="button"
                    className={styles.heroCtaBtn}
                    onClick={() => paymentRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'})}>
                    前往完成待支付订单 <ArrowRight />
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.heroCtaBtn}
                    disabled={!canBuy || submitting}
                    onClick={() => void createOrder(true)}>
                    {submitting ? <LoaderCircle className={styles.spin} /> : null}
                    {submitting ? '正在创建订单' : providerEnabled ? '微信支付开通永久会员' : '支付暂未开放'}
                    <ArrowRight />
                  </button>
                )}
              </div>
              <strong>阶梯定价，随课程库扩充持续上调 · 早买永久锁定</strong>
            </aside>
          </section>

          {isPayReturn && !data?.membership.active && payVerifyState === 'polling' && (
            <section className={styles.verifyBanner} role="status" aria-live="polite">
              <div className={styles.verifyCopy}>
                <LoaderCircle className={styles.spin} aria-hidden="true" />
                <div>
                  <strong>正在同步微信支付结果…</strong>
                  <span>第 {Math.min(pollAttempts, MAX_RETURN_POLL_ATTEMPTS)}/{MAX_RETURN_POLL_ATTEMPTS} 次检测，通常 3–10 秒自动开通。</span>
                </div>
              </div>
              {latestSyncableOrder && (
                <button
                  type="button"
                  className={styles.secondary}
                  disabled={syncingOrderId !== null}
                  onClick={() => void syncOrder(latestSyncableOrder.id)}>
                  <CheckCircle2 aria-hidden="true" />
                  {syncingOrderId === latestSyncableOrder.id ? '核验中…' : '立即核验补单'}
                </button>
              )}
            </section>
          )}

          {isPayReturn && !data?.membership.active && payVerifyState === 'timeout' && (
            <section className={styles.verifyWarnBanner} role="status">
              <div className={styles.verifyCopy}>
                <AlertCircle aria-hidden="true" />
                <div>
                  <strong>暂未收到微信支付自动回调</strong>
                  <span>如果你已完成扣款，点击右侧“我已完成支付”向网关主动查单并实时补发权益；如仍未到账请联系客服微信 {SUPPORT_WECHAT}。</span>
                </div>
              </div>
              {latestSyncableOrder && (
                <button
                  type="button"
                  className={styles.primary}
                  disabled={syncingOrderId !== null}
                  onClick={() => void syncOrder(latestSyncableOrder.id)}>
                  <CheckCircle2 aria-hidden="true" />
                  {syncingOrderId === latestSyncableOrder.id ? '正在核验…' : '我已完成支付 · 立即核验'}
                </button>
              )}
            </section>
          )}

          <section className={styles.valueSection}>
            <div className={styles.sectionHeading}>
              <Heading as="h2">会员包含什么</Heading>
              <p>系统小册、实战工坊与社群交流全部打包，按需自助学习，没有二次阅读收费。</p>
            </div>
            <div className={styles.valueList}>
              <div><BookOpenText /><span><strong>{TOTAL_BOOK_COUNT} 套全场景 AI 实战小册（{TOTAL_CHAPTER_COUNT} 节）</strong><small>覆盖 Agent 权限与 10 大基础装机、Codex Skydive / Antigravity / Muse / Grok Bot / Orca / T3 Code、GitHub 高赞 Skill &amp; MCP、PPT/Excel/Word/PDF、音视频与外部 API 工具开发、GPU 采购租赁与开源部署、电商指纹浏览器运营、飞书协同与团队管理 SOP。</small></span></div>
              <div><Wrench /><span><strong>{TOTAL_WORKSHOP_COUNT} 个 45–75 分钟实战 Workshop 与打卡社区</strong><small>跟着步骤配齐本机权限与基础软件、用 Codex Skydive 操控桌面浏览器、精选安装 GitHub 高赞 Skill/MCP、用指纹浏览器 + MCP 巡店、自建外部音图视频 API 工作台、租赁云端 GPU 部署 ComfyUI 并提交复盘。</small></span></div>
              <div><Crown /><span><strong>一次开通，永久反复阅读与同系列更新</strong><small>无需按年续费，当前 {TOTAL_BOOK_COUNT} 本小册与后续持续新增的职场效率专题均直接解锁。</small></span></div>
              <div><MessageCircle /><span><strong>学员交流群与社区排错支持</strong><small>可进入学员交流群交流办公、工作流与工具落地心得，配合社区发帖排查常见问题（不含无限次 1v1 远程代操作）。</small></span></div>
            </div>
          </section>

          <section ref={redeemRef} className={styles.redeemPanel} aria-label="兑换码激活会员">
            <div className={styles.redeemIntro}>
              <p className={styles.eyebrow}>REDEEM CODE</p>
              <Heading as="h2" id="redeem">已有兑换码？3 秒激活永久会员</Heading>
              <p>如果你在小红书店铺、微信私域或团队团购中获取了 HackStart 永久会员兑换码，输入下方即可立即解锁全套 {TOTAL_BOOK_COUNT} 本实战小册与 Workshop。</p>
            </div>
            <div className={styles.redeemBody}>
              {loading ? (
                <span className={styles.hint}><LoaderCircle className={styles.spin} /> 正在读取账户状态…</span>
              ) : !session ? (
                <div className={styles.redeemGuest}>
                  <span>请先登录或站内 30 秒注册 HackStart 账号，再输入兑换码激活永久会员。</span>
                  <Link className={styles.primary} to={redeemLoginHref}><KeyRound />登录 / 注册后兑换 <ArrowRight /></Link>
                </div>
              ) : data?.membership.active ? (
                <div className={styles.success}>
                  <Check />
                  <span>{redeemSuccess || '你的账号已是 HackStart 永久会员，无需重复兑换；多余兑换码可转赠朋友使用。'}</span>
                </div>
              ) : (
                <form className={styles.redeemForm} onSubmit={(event) => void submitRedeem(event)}>
                  <div className={styles.redeemInputRow}>
                    <input
                      type="text"
                      className={styles.redeemInput}
                      value={redeemCode}
                      onChange={(event) => setRedeemCode(event.target.value.toUpperCase())}
                      placeholder="请输入兑换码，例如：HS-A7K9-M2P4-Q8X3"
                      maxLength={64}
                      autoComplete="off"
                      spellCheck={false}
                      disabled={redeeming}
                      aria-label="会员兑换码"
                    />
                    <button type="submit" className={styles.primary} disabled={redeeming || !redeemCode.trim()}>
                      {redeeming ? <LoaderCircle className={styles.spin} /> : <KeyRound />}
                      {redeeming ? '正在兑换…' : '立即激活会员'}
                    </button>
                  </div>
                  {redeemError && <p className={styles.redeemError} role="alert">{redeemError}</p>}
                  {redeemSuccess && <p className={styles.success} role="status"><Check />{redeemSuccess}</p>}
                  <small className={styles.hint}>兑换码不区分大小写，单个兑换码仅限使用一次，核销后永久生效。</small>
                </form>
              )}
            </div>
          </section>

          {loading && <section className={styles.state}><LoaderCircle className={styles.spin} /><span>正在读取会员状态</span></section>}
          {!loading && !session && (
            <section className={styles.actionPanel}>
              <div>
                <Heading as="h2">站内注册或登录后即可加入</Heading>
                <p>无需跳转外站，站内验证邮箱即可完成注册，微信支付成功后自动开通永久会员{returnChapter ? '并支持一键回到刚才的章节' : ''}。</p>
              </div>
              <div className={styles.guestActionBtns}>
                <Link className={styles.primary} to={registerHref}>立即注册账号 <ArrowRight /></Link>
                <Link className={styles.secondary} to={loginHref}>已有账号登录</Link>
              </div>
            </section>
          )}
          {!loading && session && data && (
            <>
              <section ref={offerRef} className={styles.grid}>
                <article className={styles.panel}>
                  <p className={styles.eyebrow}>你的账户</p>
                  <Heading as="h2">{session.nickname || session.email || 'HackStart 用户'}</Heading>
                  <p>{session.email}</p>
                  <div className={styles.statusRow}>
                    <span>会员状态</span>
                    <strong className={data.membership.active ? styles.active : styles.muted}>
                      {data.membership.admin_override === 'revoked'
                        ? '权益已撤销'
                        : data.membership.active
                          ? '永久会员有效'
                          : '尚未开通'}
                    </strong>
                  </div>
                  <div className={styles.statusRow}><span>有效期</span><strong>{data.membership.active ? '永久有效' : '—'}</strong></div>
                  <div className={styles.statusRow}><span>已开通次数</span><strong>{data.membership.purchase_count} 次</strong></div>
                </article>
                <article className={`${styles.panel} ${styles.offer}`}>
                  <p className={styles.eyebrow}>加入会员</p>
                  <Heading as="h2">HackStart 永久会员</Heading>
                  <p className={styles.offerLead}>一次开通，永久阅读会员课程、Workshop 和后续同系列新增内容。</p>
                  <div className={styles.offerPrice}>{displayPrice || '—'}<small> / 永久</small></div>
                  {data.membership.active && <div className={styles.success}><Check />已开通永久会员，当前及后续更新永久可读</div>}
                  {!data.membership.active && pendingOrder && (
                    <div className={styles.pendingHint}>
                      <span>已有待支付订单（30 分钟内有效），请在下方扫码或点击支付链接完成微信付款。</span>
                    </div>
                  )}
                  {!data.membership.active && !pendingOrder && (
                    <>
                      <div className={styles.contactBox}>
                        <p className={styles.contactHint}>开通前请填写联系方式（必填，用于邀请进群与会员服务）</p>
                        <div className={styles.contactGrid}>
                          <label className={styles.contactField}>
                            <span>微信号 <em>*</em></span>
                            <input
                              ref={wechatInputRef}
                              type="text"
                              value={contactWechat}
                              onChange={(event) => {
                                setContactWechat(event.target.value);
                                if (error) setError('');
                              }}
                              placeholder="请输入你的微信号"
                              maxLength={64}
                              autoComplete="off"
                              disabled={submitting}
                              required
                            />
                          </label>
                          <label className={styles.contactField}>
                            <span>联系电话 <em>*</em></span>
                            <input
                              type="tel"
                              value={contactPhone}
                              onChange={(event) => {
                                setContactPhone(event.target.value);
                                if (error) setError('');
                              }}
                              placeholder="请输入 11 位手机号"
                              maxLength={32}
                              autoComplete="tel"
                              disabled={submitting}
                              required
                            />
                          </label>
                        </div>
                      </div>
                      <label className={styles.termsConsent}>
                        <input
                          type="checkbox"
                          checked={agreedTerms}
                          onChange={(event) => {
                            setAgreedTerms(event.target.checked);
                            if (event.target.checked) setError('');
                          }}
                        />
                        <span>
                          我已阅读并同意
                          <Link to="/terms/">《用户服务协议》</Link>、
                          <Link to="/privacy/">《隐私政策》</Link>及
                          <Link to="/refund/">《退款与发票说明》</Link>
                          ，知晓虚拟教程权益一经开通不支持无理由退款。
                        </span>
                      </label>
                      <button className={styles.primary} disabled={!canBuy || submitting} onClick={() => void createOrder(false)}>
                        {submitting ? <LoaderCircle className={styles.spin} /> : <Clock3 />}
                        {submitting ? '正在创建微信支付订单' : providerEnabled ? `微信支付开通永久会员（${displayPrice || ''}）` : '支付暂未开放'}
                      </button>
                    </>
                  )}
                  <small className={styles.hint}>
                    <ShieldCheck size={13} className={styles.inlineIcon} aria-hidden="true" />
                    仅支持微信支付 · 权益仅限 HackStart 课程与 Workshop，与 API 余额及 HackWork/HackWeek 各自独立。
                  </small>
                </article>
              </section>

              {pendingOrder && (
                <section ref={paymentRef} className={styles.paymentPanel}>
                  <div className={styles.paymentInfo}>
                    <p className={styles.eyebrow}>完成微信支付</p>
                    <Heading as="h2">微信扫码或直接拉起微信支付</Heading>
                    <p>桌面端请用微信扫右侧二维码；手机端推荐直接点击下方“打开微信支付页面”。支付完成后系统每 5 秒自动检测，如已扣款未自动跳转请点击“我已完成支付 · 核验状态”。</p>
                    <div className={styles.paymentActions}>
                      {payUrl && (
                        <a className={styles.primary} href={payUrl} target="_blank" rel="noreferrer">
                          打开微信支付页面 <ExternalLink />
                        </a>
                      )}
                      <button
                        type="button"
                        className={styles.secondary}
                        onClick={() => void syncOrder(pendingOrder.id)}
                        disabled={syncingOrderId !== null || cancelling}>
                        {syncingOrderId === pendingOrder.id ? <LoaderCircle className={styles.spin} /> : <CheckCircle2 />}
                        {syncingOrderId === pendingOrder.id ? '正在向网关核验…' : '我已完成支付 · 核验状态'}
                      </button>
                      <button
                        type="button"
                        className={styles.secondary}
                        onClick={() => void cancelOrder(pendingOrder.id)}
                        disabled={cancelling || syncingOrderId !== null}>
                        {cancelling ? '取消中…' : '取消待支付订单'}
                      </button>
                    </div>
                  </div>
                  {payQr ? (
                    <div className={styles.qrBox}>
                      <img className={styles.qrcode} src={payQr} alt="微信支付二维码" />
                      <small>请使用微信扫码付款</small>
                    </div>
                  ) : !payUrl ? (
                    <span className={styles.hint}>订单已创建，请稍候加载支付信息。</span>
                  ) : null}
                </section>
              )}

              {data.membership.active && (
                <section className={styles.successPanel}>
                  <Check />
                  <div>
                    <Heading as="h2">会员已生效</Heading>
                    <p>现在可以畅读全套 {TOTAL_BOOK_COUNT} 本 AI 实战小册与全部 Workshop 指南。</p>
                  </div>
                  <Link className={styles.primary} to={returnChapter || '/docs/ai-ppt/intro/'}>
                    {returnChapter ? '回到刚才的章节' : '开始阅读课程'} <ArrowRight />
                  </Link>
                </section>
              )}

              <section className={styles.orders}>
                <div className={styles.ordersHeading}>
                  <Heading as="h2">购买与核销记录</Heading>
                  <button className={styles.iconButton} title="刷新购买记录" aria-label="刷新购买记录" onClick={() => void refreshStatus()}><RefreshCw className={refreshing ? styles.spin : undefined} /></button>
                </div>
                {data.orders.length ? data.orders.slice(0, 10).map((order) => (
                  <div className={styles.order} key={order.id}>
                    <div className={styles.orderTitle}>
                      <span>{order.title}</span>
                      {order.trade_order_id && (
                        <button type="button" className={styles.orderIdBtn} onClick={() => void copyOrderId(order.trade_order_id)}>
                          <span>{order.trade_order_id}</span>
                          {copiedOrderId === order.trade_order_id ? <Check /> : <Copy />}
                        </button>
                      )}
                    </div>
                    <strong>{formatCents(order.amount_cents) || '¥0'}</strong>
                    <em className={styles[order.status]}>{order.status === 'paid' ? '已支付' : order.status === 'pending' ? '待支付' : order.status === 'failed' ? '失败' : '已取消'}</em>
                    <div className={styles.orderMeta}>
                      <small>{formatDate(order.paid_at || order.created_at)}</small>
                      {!data.membership.active && order.provider === 'hupi' && (order.status === 'pending' || order.status === 'cancelled') && (
                        <button
                          type="button"
                          className={styles.orderSyncBtn}
                          disabled={syncingOrderId !== null}
                          onClick={() => void syncOrder(order.id)}>
                          {syncingOrderId === order.id ? '核验中…' : '已付？点此补单'}
                        </button>
                      )}
                    </div>
                  </div>
                )) : <p className={styles.hint}>还没有购买记录。</p>}
              </section>
            </>
          )}
          {syncMessage && <p className={styles.syncNotice} role="status">{syncMessage}</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}

          <section className={styles.faqSection} aria-label="常见问题">
            <Heading as="h2">常见问题与售后保障</Heading>
            <div className={styles.faqList}>
              <details>
                <summary>永久会员与 HackStart API 余额、HackWork 会员互通吗？</summary>
                <p>不互通。永久会员费用仅用于解锁 HackStart（i.hackstart.org）全部系列小册、Workshop 实践指南和后续同系列更新，不会增加也不会扣减你的 HackStart API 调用额度，且与 HackWork / HackWeek 付费会员各自独立。</p>
              </details>
              <details>
                <summary>微信已扣款但页面未自动开通（掉单）怎么办？</summary>
                <p>支付完成后通常在 3–10 秒内自动开通。如遇网络延迟或超时关闭导致未刷新，点击页面上的“我已完成支付 · 核验状态”或订单旁的“已付？点此补单”即可主动向网关查单并立即补发；如仍有问题，请发邮件至 <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> 或联系客服微信 <strong>{SUPPORT_WECHAT}</strong>（{SUPPORT_HOURS}），凭订单号人工极速处理。</p>
              </details>
              <details>
                <summary>哪些内容是免费的，哪些需要永久会员？</summary>
                <p>《HackStart API 接入教程》、每本付费小册前 2~3 节（共 {TOTAL_PREVIEW_COUNT} 节）免费试读、精选 Workshop 成果预览以及资源导航、社区讨论完全免费开放；{TOTAL_BOOK_COUNT} 套全场景职场 AI 实战小册（{TOTAL_CHAPTER_COUNT} 节）完整正文与 {TOTAL_WORKSHOP_COUNT} 个实战 Workshop 面向永久会员开放。</p>
              </details>
              <details>
                <summary>在小红书或微信获取了兑换码怎么使用？</summary>
                <p>登录（或站内 30 秒邮箱注册）HackStart 账号后，在本页「已有兑换码？3 秒激活永久会员」输入框中粘贴兑换码并点击激活即可立即开通永久会员，无需再次付款。</p>
              </details>
              <details>
                <summary>支持退款或企业/团队批量采购开票吗？</summary>
                <p>在线虚拟教程开通后不支持 7 天无理由退款（重复扣款或技术故障除外）。如需 3 人以上团队批量兑换码或报销发票咨询，请邮件联系 <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> 或微信 {SUPPORT_WECHAT}，详见<Link to="/refund/">《退款与发票说明》</Link>。</p>
              </details>
            </div>
          </section>

          <footer className={styles.footer}>
            <Link to="/book/">先浏览全部 {TOTAL_BOOK_COUNT} 本小册目录</Link>
            <span>
              <Link to="/terms/">服务协议</Link> · <Link to="/privacy/">隐私政策</Link> · <Link to="/refund/">退款与发票</Link>
            </span>
          </footer>
        </main>
      </div>
    </Layout>
  );
}
