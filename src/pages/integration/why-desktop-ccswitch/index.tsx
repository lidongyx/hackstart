import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {ArrowRight} from 'lucide-react';

import IntegrationPageShell, {
  Callout,
  integrationStyles as styles,
} from '@site/src/components/integration/IntegrationPageShell';

export default function WhyDesktopCcSwitchPage(): ReactNode {
  return (
    <IntegrationPageShell
      slug="why-desktop-ccswitch"
      title="为什么推荐 ChatGPT 桌面端与 CC Switch"
      description="为什么放弃纯网页聊天框，改用 ChatGPT（已与 Codex 合并）桌面端软件配合 CC Switch 一键管理 API 配置。"
      lead={
        <>
          OpenAI 已经将 <strong>ChatGPT 与 Codex 合并为同一个桌面端软件</strong>。
          配合轻量级图形配置助手 <strong>CC Switch</strong>，零基础用户也能把 AI 从“只能聊天复制粘贴的网页框”，升级为能直接操作本地文件夹与工具的桌面级 Agent 工作台。
        </>
      }>
      <Callout title="先说明一个容易混淆的事实" tone="info">
        以前很多人分不清 ChatGPT App 和 Codex App。现在<strong>ChatGPT 与 Codex 已经合并为同一个官方桌面端软件</strong>，后续教程中提到的下载与配置，装好这一款软件即可同时获得完整对话、本地文件批处理与原生 Agent 能力。
      </Callout>

      <section className={styles.card}>
        <h2>一、为什么强烈推荐 ChatGPT 桌面端软件，而不是只用网页版？</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>使用维度</th>
                <th>传统网页版聊天框</th>
                <th>ChatGPT 桌面端软件（原生 Agent）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>处理本地文件</strong></td>
                <td>必须手动一个个上传，处理完再手动下载改名</td>
                <td><strong>直接授权指定工作文件夹</strong>，一次批量整理 500 份文件、读取多张 Excel 与 PDF</td>
              </tr>
              <tr>
                <td><strong>执行真实任务</strong></td>
                <td>只能给文字建议或代码片段，你还得自己复制去跑</td>
                <td><strong>可直接生成真实成品文件</strong>（PPTX、Excel、Markdown、网页看板等）并自动校验</td>
              </tr>
              <tr>
                <td><strong>长任务与多任务</strong></td>
                <td>切网页易断连，多任务互相打架</td>
                <td><strong>独立多线程任务管理</strong>，支持审批确认与过程回看，干重活稳得多</td>
              </tr>
              <tr>
                <td><strong>接入中转 API 体验</strong></td>
                <td>网页版无法自定义中转 API，必须绑定官方订阅号</td>
                <td><strong>原生支持自定义 OpenAI Responses Provider</strong>，配合 CC Switch 30 秒直连 HackStart Pro 20x 通道</td>
              </tr>
              <tr>
                <td><strong>手机远程控制</strong></td>
                <td>关掉浏览器就没法操作家里电脑文件</td>
                <td><strong>可配合 T3 Code / Orca</strong>，出门在外用手机远程指挥家里电脑继续干活</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.card}>
        <h2>二、为什么强烈推荐搭配 CC Switch？</h2>
        <p>
          如果不装 CC Switch，你要自己打开隐藏目录（macOS 的 <code>~/.codex/config.toml</code> 与 <code>auth.json</code>，或 Windows 的 <code>%userprofile%\.codex\</code>），手动新建文件、核对 TOML 语法、还要提防中文引号、多余空格或误加 <code>/v1</code> 导致的报错。
        </p>
        <div className={styles.gridThree}>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>1. 一键导入</span>
            <h3>控制台点一下自动配齐</h3>
            <p>
              在 HackStart 控制台点击“导入 CCS”，CC Switch 自动写入正确的 Provider、Base URL 与 API Key，零手打错误。
            </p>
          </div>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>2. 安全无损</span>
            <h3>不破坏桌面端软件本体</h3>
            <p>
              CC Switch 只按官方规范管理 Provider 配置文件，不改软件二进制、不注入破解补丁，后续官方升级软件依然稳定可用。
            </p>
          </div>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>3. 随时切换</span>
            <h3>多 Key / 多服务商秒切</h3>
            <p>
              个人 Key、团队 Key、测试 Key 或不同中转线路全部存在列表里，点一下即可切换，再也不用反复改文件。
            </p>
          </div>
        </div>
        <div style={{marginTop: '16px'}}>
          <Link className={styles.primaryBtn} to="/integration/step-1-register/">
            明白了，开始第 1 步：注册 API 站点
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    </IntegrationPageShell>
  );
}
