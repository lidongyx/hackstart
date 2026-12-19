import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {ArrowRight, ExternalLink} from 'lucide-react';

import IntegrationPageShell, {
  Callout,
  integrationStyles as styles,
} from '@site/src/components/integration/IntegrationPageShell';

export default function WhyRelayApiPage(): ReactNode {
  return (
    <IntegrationPageShell
      slug="why-relay-api"
      title="为什么推荐中转 API（官方 Pro 20x 账号池）"
      description="为什么职场人与团队优先使用 HackStart 中转 API：底层采用官方 ChatGPT Pro 20x 高规格账号池，国内直连免海外卡、按量透明计费、稳定不撞额度上限。"
      lead={
        <>
          想在国内长期稳定地用上满血旗舰 GPT 与桌面端 Agent，真正卡住绝大多数人的不是技术，而是<strong>账号规格、网络风控与付费门槛</strong>。
          HackStart 中转 API 底层全部依托<strong>官方 ChatGPT Pro（20x 额度）高规格账号池</strong>，让你无需每月自掏 200 美元也能按需用上同级能力。
        </>
      }
      showEndpointBar>
      <section className={styles.card}>
        <h2>核心亮点：为什么特别强调底层是 Pro 20x 账号？</h2>
        <p>
          市面上很多低价中转或共享号池，底层用的是普通 Plus 甚至高风控低配账号，一跑长文档分析或桌面端多轮 Agent 任务就会疯狂降智、限流报错。
          <strong>HackStart 中转通道坚持使用官方 ChatGPT Pro（20x 配额规格）账号池</strong>，直接带来 4 个决定性差异：
        </p>
        <div className={styles.gridTwo}>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>01 · 20x 高额度余量</span>
            <h3>长任务与多轮 Agent 不易撞限流</h3>
            <p>
              桌面端 Agent 处理几十份 PDF、改多页方案或连续执行多步任务时，请求密度远高于普通聊天。Pro 20x 级别账号的配额余量是普通 Plus 的 20 倍，长流程推进更稳、不易中途卡断。
            </p>
          </div>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>02 · 原生满血推理</span>
            <h3>官方旗舰模型，非阉割替代</h3>
            <p>
              完整支持 ChatGPT / Codex 桌面端原生 Responses 协议与深度推理档位，不用担心被悄悄替换成弱模型，复杂汇报、表格对账与项目交付质量稳定在线。
            </p>
          </div>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>03 · 按量计费不浪费</span>
            <h3>不用硬扛 $200/月固定成本</h3>
            <p>
              官方单人 Pro 订阅高达 200 美元/月（约 ¥1,450/月），大多数人一个月根本用不完。通过 HackStart 中转 API 按实际 Token 用量计费，<strong>10 元体验额度约 11M tokens（约 1000 万汉字）</strong>，用多少付多少。
            </p>
          </div>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>04 · 国内直连免风控</span>
            <h3>省去海外卡、代充与封号焦虑</h3>
            <p>
              不用办海外信用卡、不用折腾住宅 IP，也不用担心节点跳变导致官方账号被封余额打水漂。支持 QQ / 163 / Gmail / Outlook 等国内常用邮箱注册，随时随地国内直连调用。
            </p>
          </div>
        </div>
      </section>

      <section className={styles.card}>
        <h2>对比一目了然：官方直购 vs HackStart Pro 20x 中转 API</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>对比维度</th>
                <th>官方 Plus（$20/月）</th>
                <th>官方 Pro（$200/月）</th>
                <th>HackStart 中转 API（Pro 20x 池）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>底层规格与额度</strong></td>
                <td>基础额度，高频桌面 Agent 很快触顶限流</td>
                <td>Pro 20x 顶配额度与满血推理</td>
                <td><strong>同为官方 Pro 20x 高规格账号池</strong>，高并发稳定</td>
              </tr>
              <tr>
                <td><strong>月度成本门槛</strong></td>
                <td>固定约 ¥145/月（不用也扣费）</td>
                <td>固定约 ¥1,450/月（个人负担极重）</td>
                <td><strong>按实际 Token 计费</strong>，支持 10 元小额充值先测通</td>
              </tr>
              <tr>
                <td><strong>网络与注册门槛</strong></td>
                <td>需海外支付方式 + 稳定海外洁净节点</td>
                <td>需海外信用卡 + 严格防风控环境</td>
                <td><strong>国内常用邮箱注册 + 国内直连节点</strong></td>
              </tr>
              <tr>
                <td><strong>多端 / 团队管理</strong></td>
                <td>单账号难以分场景限额与审计</td>
                <td>单账号共用易触发风控封号</td>
                <td><strong>可按设备/项目创建独立 API Key</strong>，单独设消费上限与查账</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <Callout title="注册与使用思路：先小额充通，再按需扩容" tone="success">
        首次使用无需一次充大额。前往{' '}
        <a href="https://hackstart.org/login" target="_blank" rel="noreferrer">
          HackStart 控制台 <ExternalLink size={13} style={{verticalAlign: '-2px'}} aria-hidden="true" />
        </a>{' '}
        用邮箱收 6 位验证码注册，先充值小额体验额度创建 API Key，按后续步骤接好 ChatGPT 桌面端并看到控制台有正常调用记录后，再按实际消耗补充即可。
        <div style={{marginTop: '10px'}}>
          <Link className={styles.primaryBtn} to="/integration/step-1-register/">
            直接去第 1 步：注册 API 站点
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </Callout>
    </IntegrationPageShell>
  );
}
