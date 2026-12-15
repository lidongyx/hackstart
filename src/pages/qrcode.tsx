import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import {TOTAL_BOOK_COUNT} from '@site/src/lib/bookCatalog';
import {SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_WECHAT} from '@site/src/config/site-legal';
import styles from './qrcode.module.css';

const groupQrcodeUrl =
  'https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/wechatgroup.jpg';

const supportItems = [
  {
    title: '课程学习与社群答疑',
    description:
      '进群一起交流 AI 办公、飞书自动化、OpenClaw / Codex 数字员工与电商/短视频落地经验，配合站内社区排查高频卡点。',
  },
  {
    title: '会员订单与兑换码售后',
    description:
      `如遇掉单补发、兑换码咨询、企业/团队批量团购或开票需求，请联系客服微信 ${SUPPORT_WECHAT} 或发邮件至 ${SUPPORT_EMAIL}（${SUPPORT_HOURS}）。`,
  },
  {
    title: 'HackStart API 售后支持',
    description:
      'HackStart API（hackstart.org）的充值、额度、桌面端配置与模型调用等问题，均可在群内或联系客服微信号沟通处理。',
  },
] as const;

export default function QrcodePage(): ReactNode {
  return (
    <Layout
      title="HackStart 技术交流群与售后客服"
      description="扫码加入 HackStart 技术交流群，或通过官方微信客服与售后邮箱获取课程交流、订单补单与 API 售后支持。">
      <main className={styles.supportPage}>
        <section className={styles.hero}>
          <div className={styles.intro}>
            <span className={styles.kicker}>HACKSTART SUPPORT</span>
            <Heading as="h1">技术交流群与官方售后客服</Heading>
            <p className={styles.lead}>
              微信扫码加入交流群，一起交流 AI 实战与工作流落地；如群二维码过期或有订单、兑换码、团购开票问题，请直接添加官方客服微信 <strong>{SUPPORT_WECHAT}</strong> 或发送邮件至 <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>。
            </p>
          </div>

          <div className={styles.qrWrap}>
            <aside className={styles.qrCard} aria-label="HackStart 微信群二维码">
              <div className={styles.qrFrame}>
                <img className={styles.qrImage} src={groupQrcodeUrl} alt="HackStart 微信群二维码" />
              </div>
              <p className={styles.qrCaption}>
                微信扫码进群。如群满 200 人或二维码过期，请添加客服微信 <strong>{SUPPORT_WECHAT}</strong> 备注「HackStart」拉群。
              </p>
            </aside>
          </div>

          <div className={styles.supportIntro}>
            <Heading as="h2">官方支持范围与服务渠道</Heading>
          </div>

          <div className={styles.supportList}>
            {supportItems.map((item) => (
              <article key={item.title} className={styles.supportItem}>
                <Heading as="h3">{item.title}</Heading>
                <p>{item.description}</p>
              </article>
            ))}
          </div>

          <div className={styles.actions}>
            <Link className={styles.primaryButton} to="/membership/">
              了解永久会员与兑换码
            </Link>
            <Link className={styles.secondaryButton} to="/book/">
              浏览 {TOTAL_BOOK_COUNT} 本实战小册
            </Link>
            <Link className={styles.secondaryButton} to="/refund/">
              查看掉单补单与退款说明
            </Link>
          </div>
        </section>
      </main>
    </Layout>
  );
}
