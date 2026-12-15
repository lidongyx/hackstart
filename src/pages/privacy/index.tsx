import React, {type ReactNode} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

import {BRAND_NAME, SITE_DOMAIN, SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_WECHAT} from '@site/src/config/site-legal';
import styles from '@site/src/styles/legal-page.module.css';

export default function PrivacyPage(): ReactNode {
  return (
    <Layout title="隐私政策" description={`${BRAND_NAME}隐私政策与个人信息保护说明。`}>
      <main className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>PRIVACY POLICY</p>
          <h1>隐私政策</h1>
          <p className={styles.updated}>生效与更新日期：2026 年 12 月 · 适用平台：HackStart（{SITE_DOMAIN}）</p>
        </header>

        <section className={styles.section}>
          <h2>一、我们收集的信息</h2>
          <ul>
            <li><strong>账号与资料信息</strong>：您在注册、登录或完善资料时提供的邮箱地址、昵称、头像、城市、GitHub 用户名和个人网站链接。</li>
            <li><strong>学习与互动数据</strong>：您在站内阅读过的章节学习历史、Workshop 打卡记录与上传图片、社区发帖和评论内容。</li>
            <li><strong>交易与核销记录</strong>：订单号、商品名称、金额、支付状态、支付时间、第三方支付流水号及兑换码核销记录。我们<strong>不会</strong>收集或保存您的银行卡号、微信支付密码等敏感金融信息。</li>
            <li><strong>最小化运行与转化日志</strong>：用于排查前端报错、防范高频爬取、改进课程目录和统计页面访问的匿名访问路径与浏览器 User-Agent。</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>二、信息用途与第三方基础设施</h2>
          <p>我们仅将您的信息用于账号身份验证、邮箱验证码下发、会员开通与核验、学习历史同步及售后支持，绝不出售您的个人信息。站点依赖以下基础设施完成必要服务：</p>
          <ul>
            <li><strong>HackStart 统一账号服务（hackstart.org）</strong>：用于安全的账号注册、邮箱验证码验证与登录令牌签发。</li>
            <li><strong>虎皮椒 / 微信支付</strong>：用于会员订单收款与支付结果回调核验。</li>
            <li><strong>AWS Amplify / Cloudflare R2</strong>：用于站点页面分发与社区/打卡图片的安全存储。</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>三、本地存储（LocalStorage / SessionStorage）</h2>
          <p>
            浏览器本地存储仅用于保存您的登录令牌、明暗主题偏好、推荐来源标识及社区本地收藏列表。您可以随时通过退出登录或清除浏览器缓存删除这些本地数据。
          </p>
        </section>

        <section className={styles.section}>
          <h2>四、您的权利与账号注销</h2>
          <p>
            您可在 <Link to="/profile/">个人资料</Link> 页面随时修改昵称与头像。如需查询、导出个人数据或申请注销账号，请使用注册邮箱发信至{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> 或联系客服微信 <strong>{SUPPORT_WECHAT}</strong>（{SUPPORT_HOURS}），我们将在核验身份后 7 个工作日内处理完毕。
          </p>
        </section>

        <div className={styles.navRow}>
          <Link to="/terms/">查看用户服务协议</Link>
          <Link to="/refund/">查看退款与发票说明</Link>
          <Link to="/membership/">返回永久会员页</Link>
        </div>
      </main>
    </Layout>
  );
}
