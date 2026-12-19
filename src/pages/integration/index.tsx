import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {Activity, ArrowRight, ExternalLink} from 'lucide-react';

import IntegrationPageShell, {
  Callout,
  integrationStyles as styles,
} from '@site/src/components/integration/IntegrationPageShell';

const FOUR_STEPS = [
  {
    step: 'STEP 01',
    title: '注册 API 站点与创建 Key',
    desc: '支持国内常用邮箱 6 位验证码注册，小额体验充值，生成并检查所属分组的专属 API Key。',
    to: '/integration/step-1-register/',
  },
  {
    step: 'STEP 02',
    title: '下载与安装 ChatGPT 桌面端',
    desc: 'ChatGPT 已与 Codex 合并为同一个桌面软件；提供 macOS / Windows 国内免代理每日同步镜像。',
    to: '/integration/step-2-download-chatgpt/',
  },
  {
    step: 'STEP 03',
    title: 'CC Switch 的下载与配置',
    desc: '通过控制台一键“导入 CCS”或在图形界面填 3 项，零命令行、无破坏完成接口接入。',
    to: '/integration/step-3-ccswitch/',
  },
  {
    step: 'STEP 04',
    title: 'ChatGPT 的配置与基础事项',
    desc: '首次启动等待说明、只读连通性测试、目录权限护栏、用量核查与常见报错 1 分钟排错。',
    to: '/integration/step-4-chatgpt-setup/',
  },
] as const;

export default function IntegrationOverviewPage(): ReactNode {
  return (
    <IntegrationPageShell
      slug="index"
      title="HackStart API 接入总览"
      description="5 分钟完成 HackStart 中转 API（官方 Pro 20x 账号池）+ ChatGPT 桌面端 + CC Switch 接入，涵盖四步安装配置、国内远程控制桌面端 Agent 与工具避坑指南。"
      lead={
        <>
          本指南采用纯静态页面直出，无需登录鉴权，国内打开即看。全套流程只聚焦最稳、最省心的黄金组合：
          <strong>HackStart 中转 API（官方 Pro 20x 高规格账号池） + ChatGPT 桌面端（已与 Codex 合并） + CC Switch 一键配置助手</strong>。
        </>
      }
      showEndpointBar>
      <section className={styles.card}>
        <h2>4 步完成接入（建议按顺序操作）</h2>
        <p>
          全程鼠标点击完成，不需要折腾海外信用卡，也不需要手写复杂配置文件。按下面 4 步操作，通常 5 分钟内即可跑通：
        </p>
        <div className={styles.gridFour}>
          {FOUR_STEPS.map((item) => (
            <Link key={item.to} className={styles.miniCard} to={item.to}>
              <span className={styles.stepBadge}>{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <span className={styles.miniCardLink}>
                <span>进入本步</span>
                <ArrowRight aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.card}>
        <h2>先搞懂为什么这样选（少走 90% 弯路）</h2>
        <div className={styles.gridTwo}>
          <Link className={styles.miniCard} to="/integration/why-relay-api/">
            <span className={styles.stepBadge}>PRO 20X</span>
            <h3>为什么推荐中转 API（强调官方 Pro 20x 账号）</h3>
            <p>
              解释为什么单人直接买 $200/月官方 Pro 或 $20 Plus 容易卡额度、风控封号，以及 HackStart 底层 Pro 20x 账号池按量计费的稳定性与性价比优势。
            </p>
            <span className={styles.miniCardLink}>
              <span>查看详细对比</span>
              <ArrowRight aria-hidden="true" />
            </span>
          </Link>

          <Link className={styles.miniCard} to="/integration/why-desktop-ccswitch/">
            <span className={styles.stepBadge}>DESKTOP + CCS</span>
            <h3>为什么推荐 ChatGPT 桌面端与 CC Switch</h3>
            <p>
              说明为什么 ChatGPT 合并 Codex 后的桌面端远强于网页聊天框，以及为什么要用 CC Switch 替代手工修改配置文件。
            </p>
            <span className={styles.miniCardLink}>
              <span>了解选型原因</span>
              <ArrowRight aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      <section className={styles.card}>
        <h2>进阶远控与工具避坑专题</h2>
        <div className={styles.gridTwo}>
          <Link className={styles.miniCard} to="/integration/remote-control/">
            <span className={styles.stepBadge}>REMOTE</span>
            <h3>T3 Code / Orca：国内远程控制桌面端 Agent</h3>
            <p>
              家里或办公室电脑接好 ChatGPT 桌面端后，出门通勤在国内也能用手机远程派活、实时看执行进度并一键审批。
            </p>
            <span className={styles.miniCardLink}>
              <span>查看远控指南</span>
              <ArrowRight aria-hidden="true" />
            </span>
          </Link>

          <Link className={styles.miniCard} to="/integration/why-not-vscode-plugin/">
            <span className={styles.stepBadge}>AVOID</span>
            <h3>为什么不推荐通过 VS Code 插件方式使用 GPT</h3>
            <p>
              拆解编辑器第三方插件的协议折损、Token 虚耗翻倍、配置频繁失效与工作区权限边界风险。
            </p>
            <span className={styles.miniCardLink}>
              <span>看清避坑原因</span>
              <ArrowRight aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      <Callout title="常用快捷入口" tone="success">
        <div className={styles.downloadLinks} style={{marginTop: '8px'}}>
          <a className={styles.primaryBtn} href="https://hackstart.org/login" target="_blank" rel="noreferrer">
            打开 HackStart API 控制台
            <ExternalLink aria-hidden="true" />
          </a>
          <a className={styles.secondaryBtn} href="https://ip2.hackstart.org/health" target="_blank" rel="noreferrer">
            <Activity aria-hidden="true" />
            检测节点连通性
          </a>
        </div>
      </Callout>
    </IntegrationPageShell>
  );
}
