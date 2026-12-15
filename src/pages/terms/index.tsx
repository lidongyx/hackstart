import React, {type ReactNode} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

import {BRAND_NAME, SITE_DOMAIN, SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_WECHAT} from '@site/src/config/site-legal';
import styles from '@site/src/styles/legal-page.module.css';

export default function TermsPage(): ReactNode {
  return (
    <Layout title="用户服务协议" description={`${BRAND_NAME}用户服务协议、会员权益边界与反盗版规范。`}>
      <main className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>TERMS OF SERVICE</p>
          <h1>用户服务协议</h1>
          <p className={styles.updated}>生效与更新日期：2026 年 12 月 · 适用平台：HackStart（{SITE_DOMAIN}）</p>
        </header>

        <div className={styles.highlight}>
          注册账号、购买或通过兑换码激活 HackStart 永久会员前，请仔细阅读本协议及《隐私政策》《退款与发票说明》。继续注册、登录、支付或核销兑换码，即视为您已充分理解并同意接受本协议全部条款。
        </div>

        <section className={styles.section}>
          <h2>一、服务内容与会员权益边界</h2>
          <ul>
            <li><strong>永久内容权限</strong>：开通 HackStart 永久会员后，当前已上架及后续同系列更新的 HackStart 实战小册正文、Workshop 实践指南与站内打卡社区权限均长期有效，不按年续费。</li>
            <li><strong>与 API 余额完全独立</strong>：HackStart 永久会员费用仅用于解锁学习站（{SITE_DOMAIN}）的课程小册与 Workshop 内容，<strong>不包含也不扣减</strong> HackStart API（hackstart.org）的模型调用额度。</li>
            <li><strong>跨站会员权益独立</strong>：HackStart 与 HackWork、HackWeek 等站点分别提供不同方向的课程产品，<strong>各站点付费会员权益各自独立</strong>，本服务仅限 HackStart 站内使用。</li>
            <li><strong>交流群与答疑定位</strong>：技术交流群与社区用于学习讨论、常见问题排查和经验交流，不承诺不限次数的 1 对 1 远程代操作或定制开发服务。</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>二、账号使用、兑换码与反盗版规范</h2>
          <ul>
            <li>账号仅限本人学习与实践使用，<strong>禁止出租、出借、多人拼单共享或转售账号</strong>。</li>
            <li>兑换码为一次性核销凭证，一经激活绑定至当前账号即不可撤销、转让或拆分；请妥善保管未使用的兑换码。</li>
            <li><strong>严禁批量爬取与二次倒卖</strong>：禁止使用脚本、爬虫、自动化插件或录屏抓包工具批量抓取、镜像、搬运、公开转载或二次售卖本站会员正文、提示词库与实战案例。</li>
            <li>为保护原创内容，平台会对内容接口执行速率限制，并在阅读页展示与当前登录账号关联的轻量水印。如检测到异常高频抓取、账号共享倒卖或严重违规行为，平台有权限制访问速率或<strong>撤销违规账号的会员权益且不予退款</strong>。</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>三、知识产权</h2>
          <p>
            {BRAND_NAME}提供的全部系列小册正文、章节大纲、Workshop 实战任务设计、提示词模板及站点代码均受著作权法保护。您可以在个人学习与自身工作业务中自由应用课程方法与提示词，但未经书面许可，不得将课程全文打包分发、搬运至第三方付费/免费平台或用于商业培训转售。
          </p>
        </section>

        <section className={styles.section}>
          <h2>四、服务变更与免责声明</h2>
          <p>
            AI 工具与第三方平台接口迭代较快，平台会持续更新、修订或整合章节内容以保持实战有效性。因网络波动、第三方支付渠道维护或不可抗力引起的短暂中断，平台将尽快恢复并协助处理受影响的支付订单。
          </p>
        </section>

        <section className={styles.section}>
          <h2>五、联系方式</h2>
          <p>
            如对本协议或账号权益有任何疑问，请发送邮件至 <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> 或联系客服微信 <strong>{SUPPORT_WECHAT}</strong>（{SUPPORT_HOURS}）。
          </p>
        </section>

        <div className={styles.navRow}>
          <Link to="/privacy/">查看隐私政策</Link>
          <Link to="/refund/">查看退款与发票说明</Link>
          <Link to="/membership/">返回永久会员页</Link>
        </div>
      </main>
    </Layout>
  );
}
