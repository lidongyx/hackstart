import React, {type ReactNode} from 'react';
import {ExternalLink} from 'lucide-react';

import IntegrationPageShell, {
  Callout,
  CodeCard,
  integrationStyles as styles,
} from '@site/src/components/integration/IntegrationPageShell';

const T3_INSTALL_CMD = `# macOS 安装 T3 Code 桌面端
brew install --cask t3-code

# Windows 安装 T3 Code 桌面端
winget install T3Tools.T3Code

# 通用方式：直接启动网页控制台
npx t3@latest`;

const ORCA_QUICK_STEPS = `1. 在电脑上打开 https://orca.dev/ 下载并安装 Orca 桌面端
2. 在 Orca 中打开你的工作目录，它会自动复用电脑上通过 CC Switch 配好的 HackStart API 配置
3. 手机下载安装 Orca Mobile，扫描桌面端配对二维码
4. 出门在外即可在国内网络下通过手机查看进度、发送新任务并点选审批`;

export default function RemoteControlPage(): ReactNode {
  return (
    <IntegrationPageShell
      slug="remote-control"
      title="T3 Code / Orca：国内远程控制桌面端 Agent"
      description="如何在国内网络环境下，用 T3 Code 或 Orca 远程控制家里/办公室电脑上的 ChatGPT/Codex 桌面端 Agent，实现通勤手机派活、看进度与一键审批。"
      lead={
        <>
          很多人配好 ChatGPT 桌面端后都会遇到一个真实场景：<strong>文件、资料库和环境全在家里或办公室的电脑上，出门通勤、出差或开会时怎么让它继续帮我干活？</strong>
          搭配 <strong>T3 Code</strong> 或 <strong>Orca</strong>，不用折腾复杂公网穿透，在国内就能随时随地远程指挥你的桌面端 Agent。
        </>
      }>
      <section className={styles.card}>
        <h2>核心原理：为什么“本地电脑 + 远程控制台”最适合国内用户？</h2>
        <ul>
          <li><strong>复用本机已配好的 HackStart Pro 20x 通道：</strong>无需在手机端重复配置 Key，也无需另买昂贵的海外云主机。</li>
          <li><strong>文件不离本机，安全可控：</strong>你的资料文件夹、Excel、PDF 和本地工具链依然留在自己的电脑里，手机端只下发指令、查看实时执行进度和点击审批。</li>
          <li><strong>把碎片时间变成产出时间：</strong>地铁上发一句“把今天新放进文件夹的 30 份发票整理成汇总表”，回到工位直接验收成品。</li>
        </ul>
      </section>

      <section className={styles.card}>
        <h2>方案一：T3 Code（多端同步 + 轻量控制工作台）</h2>
        <p>
          <strong>T3 Code</strong> 是非常轻量、好用的开源 Agent 图形编排工作台。它可以直接驱动你本机已配置好的 ChatGPT / Codex 底层环境，并支持通过桌面端、浏览器及远端链接管理多个并行会话。
        </p>
        <ul>
          <li><strong>多任务清晰编排：</strong>同时开启多个独立线程处理不同文档、分析或项目，互不干扰。</li>
          <li><strong>灵活切换模型与推理档位：</strong>同一个会话里可以按任务难度随时切换模型，复杂步骤用高推理、收尾整理用轻档位。</li>
          <li><strong>跨端访问顺手：</strong>支持桌面 App 与 Web 控制台模式，适合习惯同时在电脑和移动设备查看进度的用户。</li>
        </ul>
        <CodeCard title="T3 Code 快速安装与启动命令" code={T3_INSTALL_CMD} />
        <div className={styles.downloadLinks} style={{marginTop: '12px'}}>
          <a className={styles.primaryBtn} href="https://t3.codes/" target="_blank" rel="noreferrer">
            访问 T3 Code 官网
            <ExternalLink aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className={styles.card}>
        <h2>方案二：Orca & Orca Mobile（桌面多 Agent + 手机扫码远控）</h2>
        <p>
          如果你最看重<strong>手机 App 体验与即时推送提醒</strong>，<strong>Orca</strong> 搭配 <strong>Orca Mobile</strong> 是目前非常成熟的一套桌面 + 手机远控组合。
        </p>
        <ul>
          <li><strong>原生手机伴侣 App：</strong>扫码配对后，出门在外打开手机就能看到家里电脑每个任务的实时输出、文件改动 Diff 与待确认弹窗。</li>
          <li><strong>任务隔离安全：</strong>支持按工作区 / Worktree 隔离不同任务，避免多个 AI 同时改乱同一份文件。</li>
          <li><strong>完成即时提醒：</strong>跑长任务（如批量分析、多文件整理、巡检汇报）不用守在电脑前，跑完手机会第一时间通知你回来验收。</li>
        </ul>
        <CodeCard title="Orca 上手 4 步流程" code={ORCA_QUICK_STEPS} />
        <div className={styles.downloadLinks} style={{marginTop: '12px'}}>
          <a className={styles.primaryBtn} href="https://orca.dev/" target="_blank" rel="noreferrer">
            访问 Orca 官网
            <ExternalLink aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className={styles.card}>
        <h2>T3 Code vs Orca 怎么选？</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>对比维度</th>
                <th>T3 Code</th>
                <th>Orca + Orca Mobile</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>最突出优势</strong></td>
                <td>轻量顺滑、会话中途灵活切模型、多端工作流清爽</td>
                <td>手机 App 扫码配对省心、任务完成推送与移动端审批体验极佳</td>
              </tr>
              <tr>
                <td><strong>网络与底层要求</strong></td>
                <td>直接复用本机 CC Switch 配好的 HackStart API，无需重复填 Key</td>
                <td>直接复用本机 CC Switch 配好的 HackStart API，扫码即配对</td>
              </tr>
              <tr>
                <td><strong>适合人群</strong></td>
                <td>习惯多任务并发、常在电脑/浏览器/移动端切换管理的效率用户</td>
                <td>经常外出通勤、希望像发微信一样在手机派活并收提醒的用户</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <Callout title="远程控制安全与防休眠提醒" tone="warn">
        1. 家用/办公电脑需要保持开机与不断网状态（macOS 可在电源设置里关闭“合盖/空闲自动休眠”，Windows 可将接通电源时睡眠设为“从不”）。<br />
        2. 远程派活同样遵守“专用工作目录 + 危险操作人工审批”原则，不要把网银、核心生产服务器密钥暴露在远程工作目录里。
      </Callout>
    </IntegrationPageShell>
  );
}
