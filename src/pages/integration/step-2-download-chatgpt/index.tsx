import React, {useState, type ReactNode} from 'react';
import clsx from 'clsx';
import {Download, ExternalLink} from 'lucide-react';

import IntegrationPageShell, {
  Callout,
  integrationStyles as styles,
} from '@site/src/components/integration/IntegrationPageShell';

type DesktopOS = 'mac-arm' | 'mac-intel' | 'windows';

export default function Step2DownloadChatgptPage(): ReactNode {
  const [os, setOs] = useState<DesktopOS>('mac-arm');

  return (
    <IntegrationPageShell
      slug="step-2-download-chatgpt"
      title="第 2 步：下载与安装 ChatGPT 桌面端"
      description="macOS（Apple Silicon M 系列 / Intel）与 Windows 10/11 ChatGPT（与 Codex 合并版）桌面端国内免代理高速镜像下载与安装说明。"
      lead={
        <>
          <strong>ChatGPT 已与 Codex 合并为同一个桌面端软件</strong>。本页提供每天同步更新的国内免代理高速镜像与腾讯云备用链接，选对你的电脑系统版本即可快速装好。
        </>
      }>
      <section className={styles.card}>
        <h2>1. 先确认你的电脑系统与芯片类型</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>电脑系统</th>
                <th>怎么快速判断</th>
                <th>应该选哪个包</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>macOS Apple Silicon</strong></td>
                <td>点左上角苹果图标 →「关于本机」，显示 Apple M1 / M2 / M3 / M4 等</td>
                <td>Apple Silicon DMG（<code>mac-arm64</code>）</td>
              </tr>
              <tr>
                <td><strong>macOS Intel</strong></td>
                <td>点左上角苹果图标 →「关于本机」，显示 Intel Processor</td>
                <td>Intel DMG（<code>mac-intel</code>）</td>
              </tr>
              <tr>
                <td><strong>Windows 10 / 11</strong></td>
                <td>常见 64 位 Intel / AMD 台式机与笔记本</td>
                <td>Windows x64 安装包（<code>win-x64</code>）</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.card}>
        <h2>2. 选择系统并下载安装包（每日自动同步新版）</h2>
        <div className={styles.tabRow} role="tablist" aria-label="选择你的电脑系统">
          <button
            type="button"
            role="tab"
            aria-selected={os === 'mac-arm'}
            className={clsx(styles.tabBtn, os === 'mac-arm' && styles.tabBtnActive)}
            onClick={() => setOs('mac-arm')}>
            macOS 苹果 M 芯片 (M1–M4)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={os === 'mac-intel'}
            className={clsx(styles.tabBtn, os === 'mac-intel' && styles.tabBtnActive)}
            onClick={() => setOs('mac-intel')}>
            macOS Intel 芯片
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={os === 'windows'}
            className={clsx(styles.tabBtn, os === 'windows' && styles.tabBtnActive)}
            onClick={() => setOs('windows')}>
            Windows 10 / 11 (64 位)
          </button>
        </div>

        <div className={styles.downloadList}>
          {os === 'mac-arm' && (
            <div className={styles.downloadRow}>
              <div className={styles.downloadInfo}>
                <strong>ChatGPT / Codex 桌面端（Apple Silicon M 芯片）</strong>
                <span>优先使用第一个国内免代理加速版；如下载慢可切腾讯云备用镜像</span>
              </div>
              <div className={styles.downloadLinks}>
                <a className={styles.primaryBtn} href="https://codexapp.agentsmirror.com/latest/mac-arm64" target="_blank" rel="noreferrer">
                  <Download aria-hidden="true" />
                  国内免代理加速版
                </a>
                <a className={styles.secondaryBtn} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/codex/Codex-mac-arm64.dmg" target="_blank" rel="noreferrer">
                  腾讯云备用镜像
                </a>
                <a className={styles.secondaryBtn} href="https://persistent.oaistatic.com/codex-app-prod/Codex.dmg" target="_blank" rel="noreferrer">
                  OpenAI 官方直链
                  <ExternalLink aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          {os === 'mac-intel' && (
            <div className={styles.downloadRow}>
              <div className={styles.downloadInfo}>
                <strong>ChatGPT / Codex 桌面端（macOS Intel 芯片）</strong>
                <span>切勿在 Intel Mac 上装 M 芯片版本，否则会闪退或提示架构不匹配</span>
              </div>
              <div className={styles.downloadLinks}>
                <a className={styles.primaryBtn} href="https://codexapp.agentsmirror.com/latest/mac-intel" target="_blank" rel="noreferrer">
                  <Download aria-hidden="true" />
                  国内免代理加速版
                </a>
                <a className={styles.secondaryBtn} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/codex/Codex-mac-intel.dmg" target="_blank" rel="noreferrer">
                  腾讯云备用镜像
                </a>
                <a className={styles.secondaryBtn} href="https://persistent.oaistatic.com/codex-app-prod/Codex-latest-x64.dmg" target="_blank" rel="noreferrer">
                  OpenAI 官方直链
                  <ExternalLink aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          {os === 'windows' && (
            <div className={styles.downloadRow}>
              <div className={styles.downloadInfo}>
                <strong>ChatGPT / Codex 桌面端（Windows 10 / 11 64 位）</strong>
                <span>双击按向导完成安装，若弹出系统安全提示请确认来源后允许</span>
              </div>
              <div className={styles.downloadLinks}>
                <a className={styles.primaryBtn} href="https://codexapp.agentsmirror.com/latest/win-x64" target="_blank" rel="noreferrer">
                  <Download aria-hidden="true" />
                  国内免代理加速版
                </a>
                <a className={styles.secondaryBtn} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/codex/Codex-Windows-x64.msix" target="_blank" rel="noreferrer">
                  腾讯云备用镜像
                </a>
              </div>
            </div>
          )}
        </div>

        <h3>安装步骤要点</h3>
        {os === 'windows' ? (
          <ul>
            <li>下载完成后直接双击安装包，按系统向导完成安装。</li>
            <li>如公司电脑杀毒软件提示放行，确认来源无误后选择允许。</li>
          </ul>
        ) : (
          <ul>
            <li>下载 <code>.dmg</code> 后请勿改名成中文或放到含特殊字符的文件夹里。</li>
            <li>双击打开 DMG，将应用图标拖入 <strong>Applications / 应用程序</strong> 文件夹后从应用程序启动。</li>
            <li>首次启动如被系统拦截，请到「系统设置 → 隐私与安全性」底部点击「仍要打开」。</li>
          </ul>
        )}
      </section>

      <Callout title="极其重要：安装后第一次打开千万别急着登录！" tone="warn">
        首次打开软件，只要确认能正常弹出“登录官方账号 / 选择 API”的初始界面即可——<strong>先不要登录任何官方账号，也不要在这里手工选 API</strong>！
        请直接<strong>彻底退出软件</strong>（macOS 右键底部 Dock 图标点“退出”；Windows 既要关窗口，也要在右下角系统托盘右键彻底退出），然后立刻进入第 3 步用 CC Switch 一键完成接入。
      </Callout>
    </IntegrationPageShell>
  );
}
