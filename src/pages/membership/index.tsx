import React, {useCallback, useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {ArrowRight, BookOpenText, Check, Clock3, Copy, Crown, ExternalLink, KeyRound, LoaderCircle, MessageCircle, RefreshCw, Sparkles, Wrench} from 'lucide-react';

import {TOTAL_BOOK_COUNT, TOTAL_CHAPTER_COUNT, TOTAL_PREVIEW_COUNT} from '@site/src/lib/bookCatalog';
import {TOTAL_WORKSHOP_COUNT} from '@site/src/lib/workshops';
import {fetchCurrentSub2ApiUser, sub2ApiFetch, type Sub2ApiUser} from '@site/src/lib/sub2api-auth';
import ResourceSidebar from '@site/src/components/resources/ResourceSidebar';
import styles from './styles.module.css';

type Membership = {
  active: boolean;
  member: boolean;
  lifetime?: boolean;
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

type MembershipResponse = {
  product: {code: string; title: string; amount_cents: number; duration_days: number};
  membership: Membership;
  orders: Order[];
  provider_enabled: boolean;
};

type PaymentResponse = {order: Order; url_qrcode?: string; url?: string};

function formatDate(value: string | null | undefined) {
  return value ? new Date(value).toLocaleString('zh-CN', {hour12: false}) : '—';
}

function safeReturnPath(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '';
  return value;
}

export default function MembershipPage(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const {search, hash} = useLocation();
  const apiURL = String(siteConfig.customFields?.membershipApiUrl || '');
  const returnChapter = useMemo(() => safeReturnPath(new URLSearchParams(search).get('from')), [search]);
  const [session, setSession] = useState<Sub2ApiUser | null | undefined>(undefined);
  const [data, setData] = useState<MembershipResponse | null>(null);
  const [payment, setPayment] = useState<PaymentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState('');
  const [redeemCode, setRedeemCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [redeemError, setRedeemError] = useState('');
  const [redeemSuccess, setRedeemSuccess] = useState('');
  const [error, setError] = useState('');
  const pollTimer = useRef<number | undefined>(undefined);
  const paymentRef = useRef<HTMLElement | null>(null);
  const redeemRef = useRef<HTMLElement | null>(null);

  const load = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError('');
    try {
      const currentUser = await fetchCurrentSub2ApiUser();
      setSession(currentUser);
      if (!currentUser) {
        setData(null);
        return;
      }
      const response = await sub2ApiFetch(apiURL, {headers: {Accept: 'application/json'}});
      if (!response.ok) throw new Error('无法读取会员状态');
      setData(await response.json() as MembershipResponse);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '暂时无法读取会员状态');
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, [apiURL]);

  useEffect(() => {
    void load();
    return () => window.clearTimeout(pollTimer.current);
  }, [load]);

  useEffect(() => {
    if (hash === '#redeem') {
      window.setTimeout(() => redeemRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'}), 100);
    }
  }, [hash]);

  const currentPath = typeof window === 'undefined' ? '/membership/' : `${window.location.pathname}${window.location.search}`;
  const loginHref = useMemo(() => `/login/?redirect=${encodeURIComponent(currentPath)}`, [currentPath]);
  const redeemLoginHref = useMemo(() => `/login/?redirect=${encodeURIComponent(`${currentPath}#redeem`)}`, [currentPath]);
  const pendingOrder = data?.orders.find((order) => order.status === 'pending');
  const canBuy = Boolean(data?.provider_enabled && !pendingOrder && !data?.membership.active);
  const priceCents = data?.product.amount_cents || 6800;
  const payQr = payment?.url_qrcode || pendingOrder?.url_qrcode || '';
  const payUrl = payment?.url || pendingOrder?.url || '';

  async function cancelOrder(orderId: number) {
    setCancelling(true);
    setError('');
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

  async function createOrder() {
    setSubmitting(true);
    setError('');
    try {
      const response = await sub2ApiFetch(`${apiURL}/orders`, {method: 'POST', headers: {Accept: 'application/json'}});
      const body = await response.json() as PaymentResponse & {message?: string};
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

  return (
    <Layout title="HackStart 永久会员" description={`加入 HackStart 永久会员，畅读 ${TOTAL_BOOK_COUNT} 本 AI 办公、工作流、最新 Bot、电商、短视频数字人、内容营销、教育与管理实战小册及全部 Workshop。`}>
      <div className={styles.shell}>
        <ResourceSidebar membershipMode />
        <main className={styles.page}>
          <section className={styles.hero}>
            <div className={styles.heroCopy}>
              <p className={styles.kicker}>HACKSTART 永久会员</p>
              <Heading as="h1">一次加入，把 AI 办公、最新 Bot 与商业提效真正用起来</Heading>
              <p className={styles.lead}>全套 {TOTAL_BOOK_COUNT} 本零技术实战小册（{TOTAL_CHAPTER_COUNT} 节扎实教程，每本开放前 2~3 节免费试读）、{TOTAL_WORKSHOP_COUNT} 个真实办公与商业场景 Workshop，支持在线开通或兑换码秒激活。</p>
              <div className={styles.heroPoints}>
                <span><BookOpenText />{TOTAL_BOOK_COUNT} 套实战小册 · {TOTAL_PREVIEW_COUNT} 节试读</span>
                <span><Wrench />{TOTAL_WORKSHOP_COUNT} 个实战 Workshop</span>
                <span><KeyRound />支持在线支付 / 兑换码激活</span>
              </div>
            </div>
            <aside className={styles.priceCard}>
              <div className={styles.priceCardTop}><Crown /><span>永久会员</span></div>
              <div className={styles.price}>¥{(priceCents / 100).toFixed(0)}<small> / 永久</small></div>
              <p>开通后永久阅读全部会员课程、Workshop 指南与后续新增内容。</p>
              <div className={styles.priceCardCta}>
                {loading ? (
                  <span className={styles.priceCardHint}><LoaderCircle className={styles.spin} />读取账户状态中…</span>
                ) : !session ? (
                  <Link className={styles.heroCtaBtn} to={loginHref}>登录并开通永久会员 <ArrowRight /></Link>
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
                    onClick={() => void createOrder()}>
                    {submitting ? <LoaderCircle className={styles.spin} /> : null}
                    {submitting ? '正在创建订单' : data?.provider_enabled ? '立即开通永久会员' : '支付暂未开放'}
                    <ArrowRight />
                  </button>
                )}
              </div>
              <strong>内容越丰富，价格会持续上涨 · 早买永久锁定</strong>
            </aside>
          </section>

          <section className={styles.valueSection}>
            <div className={styles.sectionHeading}>
              <Heading as="h2">会员包含什么</Heading>
              <p>系统小册、实战工坊与社群支持全部打包，没有二次收费。</p>
            </div>
            <div className={styles.valueList}>
              <div><BookOpenText /><span><strong>{TOTAL_BOOK_COUNT} 套 AI 办公、最新 Bot 工作流与商业实战小册（{TOTAL_CHAPTER_COUNT} 节）</strong><small>覆盖 PPT/表格/文档汇报、飞书与零代码工作流、知识库、Codex 全套实战、OpenClaw/Manus/扣子 7×24 随身数字员工、零代码造业务小工具、电商投流与多店指纹浏览器自动化、短视频数字人、小红书私域营销、AI 教育与团队管理。</small></span></div>
              <div><Wrench /><span><strong>{TOTAL_WORKSHOP_COUNT} 个真实场景 Workshop 与打卡社区</strong><small>跟着步骤完成工作简报、飞书看板、跨境上新、每日情报 Bot、电商主图投流包、数字人短视频与互动公开课并提交复盘。</small></span></div>
              <div><Crown /><span><strong>一次开通，永久反复阅读与更新</strong><small>无需按年续费，当前 {TOTAL_BOOK_COUNT} 本小册与后续同系列升级更新均直接解锁。</small></span></div>
              <div><MessageCircle /><span><strong>技术交流群与实操答疑支持</strong><small>支持进入微信技术群交流办公、Bot 与业务落地心得，配合排错手册与社区发帖快速解决卡点。</small></span></div>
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
                  <span>请先登录你的 HackStart 账号，再输入兑换码激活永久会员。</span>
                  <Link className={styles.primary} to={redeemLoginHref}><KeyRound />登录后兑换 <ArrowRight /></Link>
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
                <Heading as="h2">登录后即可加入</Heading>
                <p>使用 HackStart 账号登录，支付完成后会自动开通永久会员{returnChapter ? '并支持一键回到刚才的章节' : ''}。</p>
              </div>
              <Link className={styles.primary} to={loginHref}>登录并继续 <ExternalLink /></Link>
            </section>
          )}
          {!loading && session && data && (
            <>
              <section className={styles.grid}>
                <article className={styles.panel}>
                  <p className={styles.eyebrow}>你的账户</p>
                  <Heading as="h2">{session.nickname || session.email || 'HackStart 用户'}</Heading>
                  <p>{session.email}</p>
                  <div className={styles.statusRow}><span>会员状态</span><strong className={data.membership.active ? styles.active : styles.muted}>{data.membership.active ? '永久会员有效' : '尚未开通'}</strong></div>
                  <div className={styles.statusRow}><span>有效期</span><strong>{data.membership.active ? '永久有效' : '—'}</strong></div>
                  <div className={styles.statusRow}><span>已购买</span><strong>{data.membership.purchase_count} 次</strong></div>
                </article>
                <article className={`${styles.panel} ${styles.offer}`}>
                  <p className={styles.eyebrow}>加入会员</p>
                  <Heading as="h2">HackStart 永久会员</Heading>
                  <p className={styles.offerLead}>一次开通，永久阅读会员课程、Workshop 和后续新增内容。</p>
                  <div className={styles.offerPrice}>¥{(data.product.amount_cents / 100).toFixed(0)}<small> / 永久</small></div>
                  {data.membership.active && <div className={styles.success}><Check />已开通永久会员，当前及后续更新永久可读</div>}
                  {!data.membership.active && pendingOrder && (
                    <div className={styles.pendingHint}>
                      <span>已有待支付订单，请在下方扫码或点击支付链接完成付款。</span>
                    </div>
                  )}
                  {!data.membership.active && !pendingOrder && (
                    <button className={styles.primary} disabled={!canBuy || submitting} onClick={() => void createOrder()}>
                      {submitting ? <LoaderCircle className={styles.spin} /> : <Clock3 />}
                      {submitting ? '正在创建订单' : data.provider_enabled ? '开通永久会员' : '支付暂未开放'}
                    </button>
                  )}
                  <small className={styles.hint}>会员费用只用于课程与 Workshop 阅读，不会增加或扣减 API 余额。</small>
                </article>
              </section>

              {pendingOrder && (
                <section ref={paymentRef} className={styles.paymentPanel}>
                  <div className={styles.paymentInfo}>
                    <p className={styles.eyebrow}>完成支付</p>
                    <Heading as="h2">扫码或直接打开支付页面</Heading>
                    <p>桌面端请用微信/支付宝扫码；手机端推荐直接点击下方“打开支付页面”。支付完成后系统每 5 秒自动检测，也可手动刷新。</p>
                    <div className={styles.paymentActions}>
                      {payUrl && (
                        <a className={styles.primary} href={payUrl} target="_blank" rel="noreferrer">
                          打开支付页面 <ExternalLink />
                        </a>
                      )}
                      <button className={styles.secondary} onClick={() => void refreshStatus()} disabled={refreshing || cancelling}>
                        {refreshing ? <LoaderCircle className={styles.spin} /> : <RefreshCw />}
                        {refreshing ? '刷新中' : '刷新支付状态'}
                      </button>
                      <button className={styles.secondary} onClick={() => void cancelOrder(pendingOrder.id)} disabled={cancelling || refreshing}>
                        {cancelling ? '取消中…' : '取消待支付订单'}
                      </button>
                    </div>
                  </div>
                  {payQr ? (
                    <div className={styles.qrBox}>
                      <img className={styles.qrcode} src={payQr} alt="支付二维码" />
                      <small>支持微信 / 支付宝扫码</small>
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
                  <Heading as="h2">购买记录</Heading>
                  <button className={styles.iconButton} title="刷新购买记录" aria-label="刷新购买记录" onClick={() => void refreshStatus()}><RefreshCw /></button>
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
                    <strong>¥{(order.amount_cents / 100).toFixed(0)}</strong>
                    <em className={styles[order.status]}>{order.status === 'paid' ? '已支付' : order.status === 'pending' ? '待支付' : order.status === 'failed' ? '失败' : '已取消'}</em>
                    <small>{formatDate(order.paid_at || order.created_at)}</small>
                  </div>
                )) : <p className={styles.hint}>还没有购买记录。</p>}
              </section>
            </>
          )}
          {error && <p className={styles.error} role="alert">{error}</p>}

          <section className={styles.faqSection} aria-label="常见问题">
            <Heading as="h2">常见问题</Heading>
            <div className={styles.faqList}>
              <details>
                <summary>永久会员与 HackStart API 余额有什么区别？</summary>
                <p>永久会员费用仅用于解锁 HackStart 全部系列小册、Workshop 实践指南和后续新增课程内容，不会增加也不会扣减你的 API 调用额度。</p>
              </details>
              <details>
                <summary>支付后多久生效？如果没自动刷新怎么办？</summary>
                <p>支付完成后通常在 3–10 秒内自动生效。如果长时间未更新，点击页面上的“刷新支付状态”即可；如仍有问题，可凭订单号在<Link to="/qrcode">技术交流群</Link>联系客服处理。</p>
              </details>
              <details>
                <summary>哪些内容是免费的，哪些需要永久会员？</summary>
                <p>《2026 AI 工具与 Bot 选型地图》、《HackStart API 一页接入教程》、每本付费小册前 2~3 节（共 {TOTAL_PREVIEW_COUNT} 节）免费试读以及资源导航、社区讨论完全免费开放；{TOTAL_BOOK_COUNT} 套全场景 AI 实战小册（{TOTAL_CHAPTER_COUNT} 节）完整正文与 {TOTAL_WORKSHOP_COUNT} 个实战 Workshop 面向永久会员开放。</p>
              </details>
              <details>
                <summary>在小红书或微信获取了兑换码怎么使用？</summary>
                <p>登录 HackStart 账号后，在本页「已有兑换码？3 秒激活永久会员」输入框中粘贴兑换码并点击激活即可立即开通永久会员，无需再次付款。</p>
              </details>
            </div>
          </section>

          <footer className={styles.footer}>
            <Link to="/book/">先浏览全部 {TOTAL_BOOK_COUNT} 本小册目录</Link>
            <span>选型地图、API 接入教程与 {TOTAL_PREVIEW_COUNT} 节精选章节免费阅读，会员正文开通即享。</span>
          </footer>
        </main>
      </div>
    </Layout>
  );
}
