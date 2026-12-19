import React, {type ReactNode} from 'react';
import {ExternalLink} from 'lucide-react';

import IntegrationPageShell, {
  Callout,
  integrationStyles as styles,
} from '@site/src/components/integration/IntegrationPageShell';

export default function Step1RegisterPage(): ReactNode {
  return (
    <IntegrationPageShell
      slug="step-1-register"
      title="第 1 步：注册 API 站点与创建 Key"
      description="注册登录 HackStart API 控制台，完成小额体验充值，并创建带正确分组的专属 API Key。"
      lead={
        <>
          这是整个接入流程的第一步。先在 <strong>HackStart API 控制台</strong>完成邮箱注册、小额充值并拿到一把属于你的 <code>sk-...</code> API Key，后面的桌面端配置都会用到它。
        </>
      }
      showEndpointBar>
      <section className={styles.card}>
        <h2>1. 邮箱注册并登录控制台</h2>
        <p>
          打开{' '}
          <a href="https://hackstart.org/login" target="_blank" rel="noreferrer">
            HackStart 控制台（https://hackstart.org/login）
          </a>
          ：
        </p>
        <ul>
          <li>支持国内常用邮箱直接注册，例如 <strong>QQ、163、126、Gmail、Outlook</strong> 等。</li>
          <li>请填写真实可用邮箱，系统会发送 <strong>6 位验证码</strong> 完成验证。</li>
          <li>登录成功后即可看到个人控制台，确认能看到「余额 / 充值」、「API Key」与「使用记录」入口。</li>
        </ul>
        <div className={styles.downloadLinks} style={{marginTop: '12px'}}>
          <a className={styles.primaryBtn} href="https://hackstart.org/login" target="_blank" rel="noreferrer">
            打开 HackStart API 控制台
            <ExternalLink aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className={styles.card}>
        <h2>2. 小额体验充值（Pro 20x 账号池按量计费）</h2>
        <p>
          进入控制台的「充值 / 账户余额」页面，按你的测试预算充值并确认余额已到账。
        </p>
        <ul>
          <li>底层接入 <strong>官方 ChatGPT Pro（20x 额度）高规格账号池</strong>，按实际使用的 Token 数量透明扣费，没有包月固定浪费。</li>
          <li><strong>10 元体验额度约 11M tokens（约 1000 万汉字）</strong>，建议新手第一次先充小额，跑通桌面端并看到控制台出现使用记录后再按需补充。</li>
          <li>注意：API 余额专门用于模型调用，与 HackStart 课程永久会员权益各自独立。</li>
        </ul>
      </section>

      <section className={styles.card}>
        <h2>3. 创建 API Key 并核对 3 个关键状态</h2>
        <ol>
          <li>在控制台进入 <strong>API Key</strong> 页面，点击「创建 / 新增密钥」。</li>
          <li>输入好记的用途名称（例如 <code>mac-chatgpt</code> 或 <code>office-desktop</code>）。</li>
          <li><strong>务必选择所属分组</strong>（漏选分组是最常见的 403 报错原因！）。</li>
          <li>如果是自用测试，额度、速率和过期时间保持默认即可；如果是给同事或特定项目使用，建议单独建 Key 并设好预算上限。</li>
          <li>创建完成后，检查该 Key 同时满足：<strong>已选分组 + 在有效期内 + 状态为“活跃”</strong>。</li>
        </ol>

        <Callout title="安全提醒：API Key 等同于账户余额密码" tone="warn">
          切勿把完整 API Key 截图发到微信群、公开帖子或提交到 GitHub 仓库。如果怀疑泄露，请立刻在控制台<strong>禁用并删除旧 Key</strong>，再重新创建新 Key 更新到 CC Switch。
        </Callout>
      </section>

      <section className={styles.card}>
        <h2>实操参考截图（4 张）</h2>
        <p>首次操作可对照下面 4 张界面截图确认每一步位置：</p>
        <div className={styles.shotGrid}>
          <figure className={styles.shotFigure}>
            <img
              src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0101.png"
              alt="HackStart 个人控制台界面"
              loading="lazy"
              decoding="async"
            />
            <figcaption>1. 邮箱验证登录后进入 HackStart 个人控制台</figcaption>
          </figure>
          <figure className={styles.shotFigure}>
            <img
              src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0102.png"
              alt="HackStart 充值界面"
              loading="lazy"
              decoding="async"
            />
            <figcaption>2. 余额充值与用量记录入口</figcaption>
          </figure>
          <figure className={styles.shotFigure}>
            <img
              src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0103.png"
              alt="创建 API Key 并选择分组"
              loading="lazy"
              decoding="async"
            />
            <figcaption>3. 创建 API Key 时务必选择所属分组</figcaption>
          </figure>
          <figure className={styles.shotFigure}>
            <img
              src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0104.png"
              alt="确认 API Key 活跃状态"
              loading="lazy"
              decoding="async"
            />
            <figcaption>4. 核对 Key 状态为活跃、分组正确、未过期</figcaption>
          </figure>
        </div>
      </section>
    </IntegrationPageShell>
  );
}
