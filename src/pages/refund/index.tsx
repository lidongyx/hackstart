import React, {type ReactNode} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

import {TOTAL_PREVIEW_COUNT} from '@site/src/lib/bookCatalog';
import {BRAND_NAME, SITE_DOMAIN, SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_WECHAT} from '@site/src/config/site-legal';
import styles from '@site/src/styles/legal-page.module.css';

export default function RefundPage(): ReactNode {
  return (
    <Layout title="退款与发票说明" description={`${BRAND_NAME}虚拟教程退款政策、掉单核验流程及发票与团购说明。`}>
      <main className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>REFUND &amp; BILLING POLICY</p>
          <h1>退款、掉单处理与发票说明</h1>
          <p className={styles.updated}>生效与更新日期：2026 年 12 月 · 适用平台：HackStart（{SITE_DOMAIN}）</p>
        </header>

        <div className={styles.highlight}>
          HackStart 永久会员属于<strong>在线数字化虚拟教程服务</strong>，开通或核销兑换码后全站系列小册正文与 Workshop 指南即刻全量解锁。请在支付前先体验公开免费的 API 接入教程与 {TOTAL_PREVIEW_COUNT} 节免费试读章节，确认符合您的需求后再下单。
        </div>

        <section className={styles.section}>
          <h2>一、退款规则</h2>
          <ul>
            <li><strong>无理由退款限制</strong>：鉴于数字化图文教程的特殊性质，在线支付成功或兑换码核销后即视为交付完成，<strong>不支持 7 天无理由退款</strong>。</li>
            <li><strong>异常扣款全额退还</strong>：如因网络异常导致同一账号发生<strong>重复扣款</strong>，或付款后因平台技术故障连续 48 小时无法开通且无法修复，经核实后我们将为您全额原路退还异常款项。</li>
            <li><strong>未支付订单取消</strong>：创建订单但尚未付款前，可随时在 <Link to="/membership/">永久会员页</Link> 取消待支付订单；未支付订单也会在 30 分钟后自动关闭。</li>
            <li><strong>第三方平台兑换码</strong>：在小红书店铺、微信小店或团购渠道购买的兑换码，未核销前按原购买平台规则处理；一经核销激活即视为已消费。</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>二、已扣款但页面未自动开通（掉单自助核验）</h2>
          <ul>
            <li><strong>第一步：一键自助核验补单</strong> — 回到 <Link to="/membership/">永久会员页</Link>，点击订单旁的<strong>“我已完成支付 / 核验补单”</strong>按钮，系统会主动向支付网关查询到账状态并立即补发永久会员权益（即使本地待支付订单已超时自动关闭也可自动恢复）。</li>
            <li><strong>第二步：联系人工售后补单</strong> — 如自助核验后仍未生效，请勿在公开社区发订单号，直接发邮件至{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> 或添加客服微信 <strong>{SUPPORT_WECHAT}</strong>，附上<strong>注册邮箱 + 微信支付账单截图（含商户单号/交易单号）</strong>，我们将在 {SUPPORT_HOURS} 内核实并手动补发。</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>三、购买凭证、团队团购与发票咨询</h2>
          <p>
            您可在 <Link to="/membership/">永久会员页 → 购买记录</Link> 中随时复制订单号留存。如需企业报销凭证、发票咨询或 3 人以上团队批量采购（支持专属批次兑换码），请在支付前或支付后 30 日内联系{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> 或微信 <strong>{SUPPORT_WECHAT}</strong> 确认抬头与开票方式。
          </p>
        </section>

        <div className={styles.navRow}>
          <Link to="/terms/">查看用户服务协议</Link>
          <Link to="/privacy/">查看隐私政策</Link>
          <Link to="/membership/">返回永久会员页</Link>
          <Link to="/qrcode">联系客服与交流群</Link>
        </div>
      </main>
    </Layout>
  );
}
