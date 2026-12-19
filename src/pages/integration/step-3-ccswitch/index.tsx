import React, {useState, type ReactNode} from 'react';
import clsx from 'clsx';
import {Download, ExternalLink} from 'lucide-react';

import IntegrationPageShell, {
  Callout,
  CopyButton,
  integrationStyles as styles,
} from '@site/src/components/integration/IntegrationPageShell';

type SwitchOS = 'macos' | 'windows';

export default function Step3CcSwitchPage(): ReactNode {
  const [os, setOs] = useState<SwitchOS>('macos');

  return (
    <IntegrationPageShell
      slug="step-3-ccswitch"
      title="第 3 步：CC Switch 的下载与配置"
      description="下载安装 CC Switch，并通过 HackStart 控制台一键“导入 CCS”或手动填 3 项，30 秒将 ChatGPT 桌面端接到 HackStart Pro 20x API。"
      lead={
        <>
          <strong>CC Switch</strong> 是专为桌面端大模型打造的 Provider 配置切换工具。装好它之后，无需手找隐藏配置目录、无需懂代码，点击一下即可把第 1 步生成的 HackStart API Key 接入 ChatGPT 桌面端。
        </>
      }
      showEndpointBar>
      <section className={styles.card}>
        <h2>1. 下载并安装 CC Switch</h2>
        <div className={styles.tabRow} role="tablist" aria-label="选择 CC Switch 系统">
          <button
            type="button"
            role="tab"
            aria-selected={os === 'macos'}
            className={clsx(styles.tabBtn, os === 'macos' && styles.tabBtnActive)}
            onClick={() => setOs('macos')}>
            macOS（通用版，不分芯片）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={os === 'windows'}
            className={clsx(styles.tabBtn, os === 'windows' && styles.tabBtnActive)}
            onClick={() => setOs('windows')}>
            Windows 10 / 11
          </button>
        </div>

        <div className={styles.downloadList}>
          {os === 'macos' ? (
            <div className={styles.downloadRow}>
              <div className={styles.downloadInfo}>
                <strong>CC Switch for macOS（M 系列与 Intel 通用）</strong>
                <span>国内优先点 HackStart 镜像；若速度慢可切换腾讯云备用镜像</span>
              </div>
              <div className={styles.downloadLinks}>
                <a className={styles.primaryBtn} href="https://downloads.hackstart.org/cc-switch/latest/CC-Switch-macOS-latest.dmg" target="_blank" rel="noreferrer">
                  <Download aria-hidden="true" />
                  HackStart 镜像
                </a>
                <a className={styles.secondaryBtn} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/cc-switch/CC-Switch-macOS-latest.dmg" target="_blank" rel="noreferrer">
                  腾讯云备用
                </a>
                <a className={styles.secondaryBtn} href="https://github.com/farion1231/cc-switch/releases/latest" target="_blank" rel="noreferrer">
                  GitHub Releases
                  <ExternalLink aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className={styles.downloadRow}>
                <div className={styles.downloadInfo}>
                  <strong>CC Switch Windows MSI 安装版（推荐个人电脑）</strong>
                  <span>支持自动注册 <code>ccswitch://</code> 协议，可配合控制台一键导入</span>
                </div>
                <div className={styles.downloadLinks}>
                  <a className={styles.primaryBtn} href="https://downloads.hackstart.org/cc-switch/latest/CC-Switch-Windows-latest.msi" target="_blank" rel="noreferrer">
                    <Download aria-hidden="true" />
                    HackStart MSI 镜像
                  </a>
                  <a className={styles.secondaryBtn} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/cc-switch/CC-Switch-Windows-latest.msi" target="_blank" rel="noreferrer">
                    腾讯云 MSI 备用
                  </a>
                </div>
              </div>

              <div className={styles.downloadRow}>
                <div className={styles.downloadInfo}>
                  <strong>CC Switch Windows 绿色便携 ZIP（适合受限公司电脑）</strong>
                  <span>免管理员权限安装，解压到固定目录即可运行</span>
                </div>
                <div className={styles.downloadLinks}>
                  <a className={styles.primaryBtn} href="https://downloads.hackstart.org/cc-switch/latest/CC-Switch-Windows-Portable-latest.zip" target="_blank" rel="noreferrer">
                    <Download aria-hidden="true" />
                    HackStart ZIP 镜像
                  </a>
                  <a className={styles.secondaryBtn} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/cc-switch/CC-Switch-Windows-Portable-latest.zip" target="_blank" rel="noreferrer">
                    腾讯云 ZIP 备用
                  </a>
                  <a className={styles.secondaryBtn} href="https://github.com/farion1231/cc-switch/releases/latest" target="_blank" rel="noreferrer">
                    GitHub Releases
                    <ExternalLink aria-hidden="true" />
                  </a>
                </div>
              </div>
            </>
          )}
        </div>

        <h3>安装注意</h3>
        {os === 'macos' ? (
          <ul>
            <li>打开 DMG 后将 CC Switch 拖入 <strong>Applications / 应用程序</strong> 文件夹。</li>
            <li>首次打开若系统提示无法验证开发者，前往「系统设置 → 隐私与安全性」点击「仍要打开」，若请求访问本机配置目录请点允许。</li>
          </ul>
        ) : (
          <ul>
            <li>个人电脑优先用 MSI 安装包；公司电脑无安装权限则解压 Portable ZIP 到固定文件夹。</li>
            <li>如系统询问是否注册 <code>ccswitch://</code> 协议处理程序，选择<strong>允许</strong>，这样网页端才能一键拉起 CC Switch。</li>
          </ul>
        )}
      </section>

      <section className={styles.card}>
        <h2>2. 将 HackStart API 接入 CC Switch（二选一）</h2>
        <div className={styles.gridTwo}>
          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>方式一 · 最推荐</span>
            <h3>控制台一键“导入 CCS”</h3>
            <p>
              1. 保持 <strong>CC Switch 处于打开运行状态</strong>。<br />
              2. 登录{' '}
              <a href="https://hackstart.org/login" target="_blank" rel="noreferrer">
                HackStart 控制台
              </a>{' '}
              进入 API Key 页面，找到第 1 步创建的 Key，点击 <strong>“导入 CCS”</strong>。<br />
              3. 浏览器弹出打开 <code>ccswitch://</code> 提示时点“允许”，在 CC Switch 内点确认导入并激活为当前 Provider。
            </p>
          </div>

          <div className={styles.miniCard}>
            <span className={styles.stepBadge}>方式二 · 手动 3 项</span>
            <h3>在 CC Switch 手动新建供应商</h3>
            <p>
              如果浏览器未能自动唤起 <code>ccswitch://</code>，手动填 3 项只需 20 秒：<br />
              1. 先选中左侧 <strong>OpenAI</strong> 分类，再点右上角 <code>+</code> 新建。<br />
              2. 供应商名称填 <code>HackStart</code>，粘贴你的 <code>sk-...</code> API Key。<br />
              3. API 请求地址填 <code>https://ip2.hackstart.org</code>（<strong>千万不要加 /v1</strong>），保存并选中启用。
            </p>
          </div>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>配置项</th>
                <th>标准填写值</th>
                <th>快捷复制 / 注意</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>所属分类</strong></td>
                <td>先选中 <code>OpenAI</code> 再点 <code>+</code></td>
                <td>不要误选到其他模型分类下</td>
              </tr>
              <tr>
                <td><strong>供应商名称</strong></td>
                <td><code>HackStart</code></td>
                <td>自定义好记名称即可</td>
              </tr>
              <tr>
                <td><strong>API Key</strong></td>
                <td>第 1 步生成的 <code>sk-...</code></td>
                <td>注意前后不要多粘空格</td>
              </tr>
              <tr>
                <td><strong>API 请求地址（Base URL）</strong></td>
                <td><code>https://ip2.hackstart.org</code></td>
                <td>
                  <CopyButton value="https://ip2.hackstart.org" label="复制地址" />{' '}
                  <strong>切勿在末尾加 /v1</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.card}>
        <h2>3. 配置实操参考截图（3 张）</h2>
        <div className={styles.shotGrid}>
          <figure className={styles.shotFigure}>
            <img
              src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0106.png"
              alt="HackStart 控制台一键导入 CCS"
              loading="lazy"
              decoding="async"
            />
            <figcaption>方式一：在 HackStart 控制台 API Key 页点击“导入 CCS”</figcaption>
          </figure>
          <figure className={styles.shotFigure}>
            <img
              src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0108.png"
              alt="CC Switch 选择 OpenAI 分类新建供应商"
              loading="lazy"
              decoding="async"
            />
            <figcaption>方式二：务必先选中 OpenAI 分类，再点 + 新建供应商</figcaption>
          </figure>
          <figure className={styles.shotFigure}>
            <img
              src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0107.png"
              alt="CC Switch 填写名称、API Key 和 Base URL"
              loading="lazy"
              decoding="async"
            />
            <figcaption>填写名称、API Key 与 https://ip2.hackstart.org（不要加 /v1）</figcaption>
          </figure>
        </div>
      </section>

      <Callout title="配置完成后的必做动作：彻底重启 ChatGPT 桌面端！" tone="warn">
        在 CC Switch 中启用 HackStart 配置后，如果 ChatGPT 桌面端之前还在后台运行，请<strong>彻底退出再重新打开</strong>（macOS 右键 Dock 退出；Windows 检查右下角系统托盘一并退出），软件重启后才会读取最新的 HackStart Provider 配置。
      </Callout>
    </IntegrationPageShell>
  );
}
