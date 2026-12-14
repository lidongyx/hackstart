import React, {useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  KeyRound,
  Layers,
  MessageCircle,
  MessageSquare,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Wifi,
  Zap,
} from 'lucide-react';
import clsx from 'clsx';

import {TOTAL_BOOK_COUNT} from '@site/src/lib/bookCatalog';
import styles from './IntegrationGuidePage.module.css';

type DesktopOS = 'mac-arm' | 'mac-intel' | 'windows';
type CliOS = 'unix' | 'windows';

function CopyButton({
  value,
  label = '复制',
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard?.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  }

  return (
    <button
      type="button"
      className={className || styles.inlineCopyBtn}
      onClick={() => void handleCopy()}
      aria-label={`复制 ${label}`}>
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      <span>{copied ? '已复制' : label}</span>
    </button>
  );
}

function CodeCard({title, code}: {title: string; code: string}) {
  return (
    <div className={styles.codeCard}>
      <div className={styles.codeHead}>
        <span className={styles.codeTitle}>{title}</span>
        <CopyButton value={code} label="复制代码" className={styles.codeCopyBtn} />
      </div>
      <pre className={styles.codePre}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

const CODEX_TOML_UNIX = `model_provider = "OpenAI"
model = "gpt-5.6"
review_model = "gpt-5.6"
model_reasoning_effort = "medium"
disable_response_storage = true
network_access = "enabled"
model_context_window = 1000000
model_auto_compact_token_limit = 900000

[model_providers.OpenAI]
name = "OpenAI"
base_url = "https://ip2.hackstart.org"
wire_api = "responses"
requires_openai_auth = true`;

const CODEX_TOML_WIN = `model_provider = "OpenAI"
model = "gpt-5.6"
review_model = "gpt-5.6"
model_reasoning_effort = "medium"
disable_response_storage = true
network_access = "enabled"
windows_wsl_setup_acknowledged = true
model_context_window = 1000000
model_auto_compact_token_limit = 900000

[model_providers.OpenAI]
name = "OpenAI"
base_url = "https://ip2.hackstart.org"
wire_api = "responses"
requires_openai_auth = true`;

const AUTH_JSON = `{
  "OPENAI_API_KEY": "sk-替换为你的HackStart密钥"
}`;

const T3_INSTALL_CMD = `# macOS（Homebrew 桌面端）
brew install --cask t3-code

# Windows（Winget 桌面端）
winget install T3Tools.T3Code

# 任意系统（CLI / Web 控制台极速启动）
npx t3@latest`;

const DSH_QUICKSTART_CMD = `# 1. 一键启动 DeepSeek Harness 本地 Web 工作台
npx @deepseek-ai/dsh web

# 2. 命令行直接执行单次自动化任务（无头模式）
dsh --profile headless "检查当前项目依赖与构建脚本，输出排查摘要"`;

const DSH_ENV_CMD = `# 方案 A：接入 DeepSeek 官方高性价比模型（高频问答 / 批量整理）
export DEEPSEEK_API_KEY="sk-你的DeepSeek官方Key"

# 方案 B：同时挂载 HackStart OpenAI Compatible 通道（调用 GPT / 协同 Codex）
export OPENAI_BASE_URL="https://ip2.hackstart.org/v1"
export OPENAI_API_KEY="sk-你的HackStart密钥"`;

const FIRST_TEST_PROMPT = `请用中文概括这个目录里有哪些文件、它们大概分别用于什么。先不要修改任何文件。`;

const SUPPORT_TEMPLATE = `客户端名称和版本：
操作系统：
使用的 Base URL：
模型名：
错误码与报错信息：
浏览器能否打开 https://ip2.hackstart.org/health：
HackStart 控制台是否出现请求记录：`;

export default function IntegrationGuidePage(): ReactNode {
  const [desktopOS, setDesktopOS] = useState<DesktopOS>('mac-arm');
  const [cliOS, setCliOS] = useState<CliOS>('unix');

  return (
    <Layout
      title="HackStart API 接入教程 · Codex / T3 Code / Orca / DeepSeek Harness"
      description="一页搞定 HackStart API 接入：国内最推荐的 Codex + GPT + DeepSeek 黄金搭配，覆盖 Codex 桌面端与 CLI、T3 Code 与 Orca 手机远程控制桌面端开发、DeepSeek Harness 及聊天客户端配置，完全免费无需会员。">
      <div className={styles.page}>
        {/* Hero */}
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <div className={styles.heroBadgeRow}>
                <span className={styles.freePill}>
                  <ShieldCheck aria-hidden="true" />
                  公开免费 · 无需会员与登录
                </span>
                <span className={styles.stackPill}>
                  <Sparkles aria-hidden="true" />
                  国内推荐：Codex + GPT + DeepSeek
                </span>
              </div>
              <h1>一页搞定 HackStart API 与国内最强 AI 开发工作流</h1>
              <p className={styles.heroLead}>
                国内开发与效率办公最推荐的方案是 <strong>Codex + GPT + DeepSeek 三者协同</strong>：高难架构与代码重构交给 Codex / GPT，高频执行与长文清洗交给 DeepSeek；搭配 <strong>T3 Code / Orca</strong> 还能在中国国内直接用手机远程指挥电脑桌面端写代码。
              </p>
              <div className={styles.heroActions}>
                <a className={styles.primaryBtn} href="https://hackstart.org/login" target="_blank" rel="noreferrer">
                  打开 HackStart 控制台
                  <ExternalLink aria-hidden="true" />
                </a>
                <a className={styles.secondaryBtn} href="#mobile-control">
                  <Smartphone aria-hidden="true" />
                  手机遥控桌面端开发
                </a>
                <a className={styles.secondaryBtn} href="https://ip2.hackstart.org/health" target="_blank" rel="noreferrer">
                  <Activity aria-hidden="true" />
                  检测节点连通性
                </a>
              </div>
            </div>

            <aside className={styles.endpointBoard} aria-label="核心 API 地址速查">
              <div className={styles.endpointBoardHead}>
                <strong>核心 API 地址速查（最容易填错）</strong>
                <span>点右侧一键复制</span>
              </div>

              <div className={styles.endpointItem}>
                <div className={styles.endpointMeta}>
                  <strong>Codex / Responses 通道</strong>
                  <span className={styles.endpointTag}>不要加 /v1</span>
                </div>
                <div className={styles.endpointCopyRow}>
                  <code>https://ip2.hackstart.org</code>
                  <CopyButton value="https://ip2.hackstart.org" label="复制" />
                </div>
                <p className={styles.endpointHint}>
                  适用于 Codex 桌面端、CC Switch、Codex CLI、T3 Code、Orca（复用本机 Codex）。
                </p>
              </div>

              <div className={styles.endpointItem}>
                <div className={styles.endpointMeta}>
                  <strong>OpenAI Compatible 通用通道</strong>
                  <span className={styles.endpointTagAlt}>需要加 /v1</span>
                </div>
                <div className={styles.endpointCopyRow}>
                  <code>https://ip2.hackstart.org/v1</code>
                  <CopyButton value="https://ip2.hackstart.org/v1" label="复制" />
                </div>
                <p className={styles.endpointHint}>
                  适用于 DeepSeek Harness、Cherry Studio 以及各类通用 OpenAI 兼容客户端。
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Sticky Anchor Bar */}
        <nav className={styles.anchorBar} aria-label="本页快捷导航">
          <div className={styles.anchorBarInner}>
            <a className={clsx(styles.anchorChip, styles.anchorChipHighlight)} href="#recommended-stack">
              <Sparkles aria-hidden="true" />黄金搭配
            </a>
            <a className={styles.anchorChip} href="#account-key">
              <KeyRound aria-hidden="true" />1. 注册与 Key
            </a>
            <a className={styles.anchorChip} href="#codex-desktop">
              <Monitor aria-hidden="true" />2. Codex 桌面端
            </a>
            <a className={styles.anchorChip} href="#codex-cli">
              <Terminal aria-hidden="true" />3. Codex CLI
            </a>
            <a className={clsx(styles.anchorChip, styles.anchorChipHighlight)} href="#mobile-control">
              <Smartphone aria-hidden="true" />4. T3 Code & Orca
            </a>
            <a className={styles.anchorChip} href="#deepseek-harness">
              <Layers aria-hidden="true" />5. DeepSeek Harness
            </a>
            <a className={styles.anchorChip} href="#chat-clients">
              <MessageSquare aria-hidden="true" />6. 聊天客户端
            </a>
            <a className={styles.anchorChip} href="#troubleshooting">
              <AlertTriangle aria-hidden="true" />7. 排错与用量
            </a>
          </div>
        </nav>

        <main className={styles.container}>
          {/* Section 0: Recommended China Solution */}
          <section id="recommended-stack" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><Sparkles aria-hidden="true" />RECOMMENDED IN CHINA</p>
                <h2>国内最推荐方案：Codex + GPT + DeepSeek 黄金组合</h2>
                <p className={styles.sectionDesc}>
                  单靠一个模型很难同时兼顾“顶级代码深度推理”与“日常高频低成本”。在国内网络环境下，将 <strong>Codex（执行引擎）+ GPT（攻坚主力模型）+ DeepSeek（高性价比模型与 Harness）</strong> 搭配起来，是目前综合体验最稳、成本最可控的解决方案。
                </p>
              </div>
            </div>

            <div className={styles.comboGrid}>
              <article className={clsx(styles.comboCard, styles.comboCardFeatured)}>
                <div className={styles.comboTop}>
                  <span className={styles.comboIcon}><Cpu aria-hidden="true" /></span>
                  <span className={styles.comboRole}>主力攻坚引擎</span>
                </div>
                <h3>Codex + GPT 系列</h3>
                <p>通过 HackStart 稳定直连 GPT-5.6 / GPT-5.5 等主力模型，不折腾海外信用卡，也没有封号停摆焦虑。</p>
                <ul className={styles.comboBullets}>
                  <li><CheckCircle2 aria-hidden="true" /><span>大型代码库理解、跨文件重构与复杂 Bug 根因定位</span></li>
                  <li><CheckCircle2 aria-hidden="true" /><span>配合 Worktree / Review / Skill 直接交付可运行成品</span></li>
                  <li><CheckCircle2 aria-hidden="true" /><span>一次配好本机 Codex，T3 Code 与 Orca 直接复用</span></li>
                </ul>
              </article>

              <article className={styles.comboCard}>
                <div className={styles.comboTop}>
                  <span className={clsx(styles.comboIcon, styles.comboIconGreen)}><Zap aria-hidden="true" /></span>
                  <span className={styles.comboRole}>高性价比底座</span>
                </div>
                <h3>DeepSeek 模型 + Harness</h3>
                <p>国内原生超低延迟、成本极具优势，搭配开源 DeepSeek Harness 插件化运行时，专治高频长任务消耗焦虑。</p>
                <ul className={styles.comboBullets}>
                  <li><CheckCircle2 aria-hidden="true" /><span>中文理解、长文档初筛、日常问答与批量改写极省钱</span></li>
                  <li><CheckCircle2 aria-hidden="true" /><span>DeepSeek Harness 原生沙盒隔离，且支持跨模型委派给 Codex</span></li>
                  <li><CheckCircle2 aria-hidden="true" /><span>复杂架构用 GPT，高频跑批用 DeepSeek，账单直降</span></li>
                </ul>
              </article>

              <article className={styles.comboCard}>
                <div className={styles.comboTop}>
                  <span className={clsx(styles.comboIcon, styles.comboIconAmber)}><Smartphone aria-hidden="true" /></span>
                  <span className={styles.comboRole}>国内手机远控</span>
                </div>
                <h3>T3 Code & Orca 协同</h3>
                <p>彻底打破“必须坐在电脑前”的限制：桌面端跑本地项目，中国国内用手机 App 随时远程审代码、发指令。</p>
                <ul className={styles.comboBullets}>
                  <li><CheckCircle2 aria-hidden="true" /><span>国内直连配对，通勤、外出时用手机推进开发任务</span></li>
                  <li><CheckCircle2 aria-hidden="true" /><span>多任务独立 Git Worktree，同时开 3 个需求互不冲突</span></li>
                  <li><CheckCircle2 aria-hidden="true" /><span>任务完成或等待确认时手机推送提醒，审批一步到位</span></li>
                </ul>
              </article>
            </div>

            <div className={styles.calloutStrip}>
              <Wifi aria-hidden="true" />
              <div>
                <strong>为什么强烈建议“Codex + GPT + DeepSeek”混搭？</strong>
                写核心架构、难修的 Bug、高质量前端设计时切到 HackStart 的 <strong>GPT-5.6（Medium / High）</strong> 一次到位；日常代码解释、日志整理、中文文案与多轮探索交给 <strong>DeepSeek</strong> 分担成本。这样既保证了上限不妥协，又让个人与小团队的月度费用保持在极低水平。
              </div>
            </div>
          </section>

          {/* Section 1: Account, Recharge & API Key */}
          <section id="account-key" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><KeyRound aria-hidden="true" />STEP 01 · ACCOUNT & KEY</p>
                <h2>第 1 步：注册充值与创建 API Key</h2>
                <p className={styles.sectionDesc}>
                  无论后面使用 Codex 桌面端、Codex CLI、T3 Code、Orca、DeepSeek Harness 还是 Cherry Studio，都只需要先花 2 分钟完成这一步。
                </p>
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.gridThree}>
                <div className={styles.stepCard}>
                  <span className={styles.stepNum}>1</span>
                  <h3>注册并登录控制台</h3>
                  <p>
                    打开 <a href="https://hackstart.org/login" target="_blank" rel="noreferrer">HackStart 控制台</a>，支持 QQ、163、126、Gmail、Outlook 等国内常用邮箱，填写真实邮箱收取 6 位验证码即可完成登录。
                  </p>
                </div>

                <div className={styles.stepCard}>
                  <span className={styles.stepNum}>2</span>
                  <h3>小额充值先测通</h3>
                  <p>
                    进入余额/充值页按需充值。按实际 Token 计费，<strong>10 元体验额度约 11M tokens（约 1000 万汉字）</strong>，建议先充小额确认客户端跑通后再加额。
                  </p>
                </div>

                <div className={styles.stepCard}>
                  <span className={styles.stepNum}>3</span>
                  <h3>创建并检查 API Key</h3>
                  <ul>
                    <li>输入清晰用途名称（如 <code>codex-desktop</code>），<strong>务必选择分组</strong></li>
                    <li>确认状态为“活跃”、分组正确、未过期</li>
                    <li>不要发群里、截图公开或提交到 Git 仓库</li>
                  </ul>
                </div>
              </div>

              <details className={styles.detailsBox}>
                <summary>
                  <span>查看控制台注册、充值与创建 API Key 实操截图（4 张）</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <div className={styles.detailsBody}>
                  <div className={styles.shotGrid}>
                    <figure className={styles.shotFigure}>
                      <img src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0101.png" alt="HackStart 个人控制台界面" loading="lazy" />
                      <figcaption>1. 登录后进入 HackStart 个人控制台</figcaption>
                    </figure>
                    <figure className={styles.shotFigure}>
                      <img src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0102.png" alt="HackStart 充值界面" loading="lazy" />
                      <figcaption>2. 余额充值与 Token 用量入口</figcaption>
                    </figure>
                    <figure className={styles.shotFigure}>
                      <img src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0103.png" alt="创建 API Key 并选择分组" loading="lazy" />
                      <figcaption>3. 创建 API Key 时务必选择所属分组</figcaption>
                    </figure>
                    <figure className={styles.shotFigure}>
                      <img src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0104.png" alt="确认 API Key 活跃状态" loading="lazy" />
                      <figcaption>4. 确认 Key 状态活跃且分组正确</figcaption>
                    </figure>
                  </div>
                </div>
              </details>
            </div>
          </section>

          {/* Section 2: Codex Desktop & CC Switch */}
          <section id="codex-desktop" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><Monitor aria-hidden="true" />STEP 02 · CODEX DESKTOP + CC SWITCH</p>
                <h2>第 2 步：Codex 桌面端下载与 CC Switch 一键配置</h2>
                <p className={styles.sectionDesc}>
                  ChatGPT 与 Codex 已合并为同一个桌面软件。下方提供每日同步更新的国内免代理加速安装包，配合 CC Switch 30 秒完成配置，零手动改文件。
                </p>
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.tabRow} role="tablist" aria-label="选择操作系统">
                <button
                  type="button"
                  role="tab"
                  aria-selected={desktopOS === 'mac-arm'}
                  className={clsx(styles.tabBtn, desktopOS === 'mac-arm' && styles.tabBtnActive)}
                  onClick={() => setDesktopOS('mac-arm')}>
                  macOS Apple Silicon (M1–M4)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={desktopOS === 'mac-intel'}
                  className={clsx(styles.tabBtn, desktopOS === 'mac-intel' && styles.tabBtnActive)}
                  onClick={() => setDesktopOS('mac-intel')}>
                  macOS Intel 芯片
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={desktopOS === 'windows'}
                  className={clsx(styles.tabBtn, desktopOS === 'windows' && styles.tabBtnActive)}
                  onClick={() => setDesktopOS('windows')}>
                  Windows 10 / 11 (x64)
                </button>
              </div>

              <div className={styles.downloadList}>
                {desktopOS === 'mac-arm' && (
                  <>
                    <div className={styles.downloadRow}>
                      <div className={styles.downloadInfo}>
                        <strong>Codex 桌面端（Apple Silicon DMG）</strong>
                        <span>适用于 M1 / M2 / M3 / M4 Mac · 拖入 Applications 即可</span>
                      </div>
                      <div className={styles.downloadLinks}>
                        <a className={styles.downloadLink} href="https://codexapp.agentsmirror.com/latest/mac-arm64" target="_blank" rel="noreferrer">
                          <Download aria-hidden="true" />国内免代理加速版
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/codex/Codex-mac-arm64.dmg" target="_blank" rel="noreferrer">
                          腾讯云备用镜像
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://persistent.oaistatic.com/codex-app-prod/Codex.dmg" target="_blank" rel="noreferrer">
                          OpenAI 官方
                        </a>
                      </div>
                    </div>
                    <div className={styles.downloadRow}>
                      <div className={styles.downloadInfo}>
                        <strong>CC Switch（macOS 通用版）</strong>
                        <span>一键写入 HackStart Provider 配置，不区分 M/Intel 芯片</span>
                      </div>
                      <div className={styles.downloadLinks}>
                        <a className={styles.downloadLink} href="https://downloads.hackstart.org/cc-switch/latest/CC-Switch-macOS-latest.dmg" target="_blank" rel="noreferrer">
                          <Download aria-hidden="true" />HackStart 镜像
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/cc-switch/CC-Switch-macOS-latest.dmg" target="_blank" rel="noreferrer">
                          腾讯云备用
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://github.com/farion1231/cc-switch/releases/latest" target="_blank" rel="noreferrer">
                          GitHub Releases
                        </a>
                      </div>
                    </div>
                  </>
                )}

                {desktopOS === 'mac-intel' && (
                  <>
                    <div className={styles.downloadRow}>
                      <div className={styles.downloadInfo}>
                        <strong>Codex 桌面端（Intel Mac DMG）</strong>
                        <span>左上角 Apple 图标 → 关于本机显示 Intel Processor 时选此版本</span>
                      </div>
                      <div className={styles.downloadLinks}>
                        <a className={styles.downloadLink} href="https://codexapp.agentsmirror.com/latest/mac-intel" target="_blank" rel="noreferrer">
                          <Download aria-hidden="true" />国内免代理加速版
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/codex/Codex-mac-intel.dmg" target="_blank" rel="noreferrer">
                          腾讯云备用镜像
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://persistent.oaistatic.com/codex-app-prod/Codex-latest-x64.dmg" target="_blank" rel="noreferrer">
                          OpenAI 官方
                        </a>
                      </div>
                    </div>
                    <div className={styles.downloadRow}>
                      <div className={styles.downloadInfo}>
                        <strong>CC Switch（macOS 通用版）</strong>
                        <span>首次打开如遇安全拦截，请到 系统设置 → 隐私与安全性 允许打开</span>
                      </div>
                      <div className={styles.downloadLinks}>
                        <a className={styles.downloadLink} href="https://downloads.hackstart.org/cc-switch/latest/CC-Switch-macOS-latest.dmg" target="_blank" rel="noreferrer">
                          <Download aria-hidden="true" />HackStart 镜像
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/cc-switch/CC-Switch-macOS-latest.dmg" target="_blank" rel="noreferrer">
                          腾讯云备用
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://github.com/farion1231/cc-switch/releases/latest" target="_blank" rel="noreferrer">
                          GitHub Releases
                        </a>
                      </div>
                    </div>
                  </>
                )}

                {desktopOS === 'windows' && (
                  <>
                    <div className={styles.downloadRow}>
                      <div className={styles.downloadInfo}>
                        <strong>Codex 桌面端（Windows x64 安装包）</strong>
                        <span>适用于常见 Intel / AMD 64 位 Windows 10/11 电脑</span>
                      </div>
                      <div className={styles.downloadLinks}>
                        <a className={styles.downloadLink} href="https://codexapp.agentsmirror.com/latest/win-x64" target="_blank" rel="noreferrer">
                          <Download aria-hidden="true" />国内免代理加速版
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/codex/Codex-Windows-x64.msix" target="_blank" rel="noreferrer">
                          腾讯云备用镜像
                        </a>
                      </div>
                    </div>
                    <div className={styles.downloadRow}>
                      <div className={styles.downloadInfo}>
                        <strong>CC Switch（Windows MSI / 便携 ZIP）</strong>
                        <span>普通电脑优先 MSI；公司电脑限制安装软件时选 Portable ZIP</span>
                      </div>
                      <div className={styles.downloadLinks}>
                        <a className={styles.downloadLink} href="https://downloads.hackstart.org/cc-switch/latest/CC-Switch-Windows-latest.msi" target="_blank" rel="noreferrer">
                          <Download aria-hidden="true" />MSI 镜像
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/cc-switch/CC-Switch-Windows-latest.msi" target="_blank" rel="noreferrer">
                          腾讯云 MSI
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://downloads.hackstart.org/cc-switch/latest/CC-Switch-Windows-Portable-latest.zip" target="_blank" rel="noreferrer">
                          便携 ZIP
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://github.com/farion1231/cc-switch/releases/latest" target="_blank" rel="noreferrer">
                          GitHub
                        </a>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className={styles.gridTwo}>
                <div className={styles.stepCard}>
                  <span className={styles.stepNum}>A</span>
                  <h3>方式一：控制台一键“导入 CCS”（最推荐）</h3>
                  <ul>
                    <li>首次打开 Codex 确认能进入界面后，<strong>先不要登录官方账号</strong>，直接彻底退出 Codex（Windows 需同步退出托盘图标）。</li>
                    <li>保持 CC Switch 运行，在 HackStart 控制台 API Key 页点击 <strong>“导入 CCS”</strong> 并允许打开 <code>ccswitch://</code>。</li>
                    <li>在 CC Switch 确认导入并切换至 HackStart，随后重新打开 Codex 即可使用。</li>
                  </ul>
                </div>

                <div className={styles.stepCard}>
                  <span className={styles.stepNum}>B</span>
                  <h3>方式二：CC Switch 手动填 3 项</h3>
                  <ul>
                    <li>在 CC Switch 中先选中 <strong>OpenAI</strong>，点击右上角 <code>+</code> 新建自定义供应商。</li>
                    <li>名称填 <code>HackStart</code>，粘贴你的 API Key，请求地址填 <code>https://ip2.hackstart.org</code>（<strong>不要加 /v1</strong>）。</li>
                    <li>保存切换后，<strong>完整退出并重启 Codex 桌面端</strong>，推荐选用 <code>GPT-5.6 · Medium</code> 模型发第一条测试指令。</li>
                  </ul>
                </div>
              </div>

              <CodeCard title="首次联通测试指令（只读测试，不修改文件）" code={FIRST_TEST_PROMPT} />

              <details className={styles.detailsBox}>
                <summary>
                  <span>查看 CC Switch 一键导入与手动配置截图（3 张）</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <div className={styles.detailsBody}>
                  <div className={styles.shotGrid}>
                    <figure className={styles.shotFigure}>
                      <img src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0106.png" alt="HackStart 控制台导入到 CC Switch" loading="lazy" />
                      <figcaption>控制台点击“导入 CCS”一键导入</figcaption>
                    </figure>
                    <figure className={styles.shotFigure}>
                      <img src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0108.png" alt="CC Switch 选择 OpenAI 分类新建" loading="lazy" />
                      <figcaption>手动配置时务必先选中 OpenAI 再点 +</figcaption>
                    </figure>
                    <figure className={styles.shotFigure}>
                      <img src="https://md-1251009918.cos.ap-shanghai.myqcloud.com/hackstart/0107.png" alt="CC Switch 填写名称、Key 和 Base URL" loading="lazy" />
                      <figcaption>填写名称、API Key 与 https://ip2.hackstart.org（不加 /v1）</figcaption>
                    </figure>
                  </div>
                </div>
              </details>
            </div>
          </section>

          {/* Section 3: Codex CLI */}
          <section id="codex-cli" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><Terminal aria-hidden="true" />STEP 03 · CODEX CLI</p>
                <h2>第 3 步：Codex CLI 终端配置（也是 T3 Code / Orca 的底座）</h2>
                <p className={styles.sectionDesc}>
                  在终端配好 Codex CLI 后，不仅能在任意项目目录或远程服务器直接跑任务，下面的 <strong>T3 Code</strong> 和 <strong>Orca</strong> 也会自动继承这套 HackStart 配置，免去重复填写。
                </p>
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.tabRow} role="tablist" aria-label="选择终端系统">
                <button
                  type="button"
                  role="tab"
                  aria-selected={cliOS === 'unix'}
                  className={clsx(styles.tabBtn, cliOS === 'unix' && styles.tabBtnActive)}
                  onClick={() => setCliOS('unix')}>
                  macOS / Linux
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={cliOS === 'windows'}
                  className={clsx(styles.tabBtn, cliOS === 'windows' && styles.tabBtnActive)}
                  onClick={() => setCliOS('windows')}>
                  Windows PowerShell
                </button>
              </div>

              {cliOS === 'unix' ? (
                <>
                  <CodeCard
                    title="1. 安装 Node.js 与 Codex CLI 并验证版本"
                    code={`# macOS 如未安装 Node.js：brew install node
npm install -g @openai/codex
codex --version
mkdir -p ~/.codex`}
                  />
                  <div className={styles.gridTwo}>
                    <CodeCard title="2. 编辑 ~/.codex/config.toml" code={CODEX_TOML_UNIX} />
                    <CodeCard
                      title="3. 编辑 ~/.codex/auth.json（或写入 ~/.zshrc）"
                      code={`${AUTH_JSON}\n\n# 或者改用环境变量：\n# echo 'export OPENAI_API_KEY="sk-..."' >> ~/.zshrc && source ~/.zshrc`}
                    />
                  </div>
                </>
              ) : (
                <>
                  <CodeCard
                    title="1. 安装 Node.js 与 Codex CLI 并创建目录（PowerShell）"
                    code={`# 如未安装 Node.js：winget install OpenJS.NodeJS.LTS
npm install -g @openai/codex
codex --version
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\\.codex" | Out-Null`}
                  />
                  <div className={styles.gridTwo}>
                    <CodeCard title="2. 编辑 %userprofile%\.codex\config.toml" code={CODEX_TOML_WIN} />
                    <CodeCard
                      title="3. 编辑 %userprofile%\.codex\auth.json（或用户环境变量）"
                      code={`${AUTH_JSON}\n\n# 或者 PowerShell 写入用户级环境变量：\n# [Environment]::SetEnvironmentVariable("OPENAI_API_KEY", "sk-...", "User")`}
                    />
                  </div>
                </>
              )}

              <div className={styles.calloutStrip}>
                <CheckCircle2 aria-hidden="true" />
                <div>
                  <strong>CLI 最重要的一条铁律：</strong>
                  Codex Responses 协议必须填 <code>base_url = "https://ip2.hackstart.org"</code> 且 <code>wire_api = "responses"</code>，<strong>绝对不要加 <code>/v1</code></strong>。配置改完后重新打开终端，进入测试目录运行 <code>codex</code> 即可验证。
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: T3 Code & Orca Spotlight */}
          <section id="mobile-control" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><Smartphone aria-hidden="true" />STEP 04 · MOBILE REMOTE DEVELOPMENT</p>
                <h2>第 4 步：T3 Code & Orca — 国内用手机控制电脑桌面端开发</h2>
                <p className={styles.sectionDesc}>
                  写代码不再被锁在工位前。只要电脑端按上一步配好了 HackStart + Codex，安装开源免费控制面板 <strong>T3 Code</strong> 或 <strong>Orca</strong>，在中国国内即可通过手机 App 远程驱动家里/公司电脑全速开发！
                </p>
              </div>
            </div>

            <div className={styles.spotlightWrap}>
              <div className={styles.spotlightHero}>
                <div>
                  <span className={styles.spotlightBadge}>
                    <Smartphone aria-hidden="true" />
                    国内手机遥控电脑写代码 · 零重复配置
                  </span>
                  <h3>手机下达指令，电脑在本地跑测试、改代码、交 PR</h3>
                  <p>
                    无论是外出通勤、开会间隙还是躺在沙发上，T3 Code 与 Orca 都能把你的手机变成桌面端 Codex 的随身遥控器：任务跑完或需要确认权限时手机立刻提醒，点一下就能批准执行或继续追问，全程运行在你自己的电脑与 HackStart API 通道上，<strong>中国国内网络环境直接可用</strong>。
                  </p>
                </div>
              </div>

              <div className={styles.remoteFlow}>
                <div className={styles.remoteStep}>
                  <Terminal aria-hidden="true" />
                  <div>
                    <strong>1. 电脑端复用 Codex</strong>
                    <span>沿用第 3 步配好的 <code>~/.codex</code> 与 HackStart API，无需再买海外订阅。</span>
                  </div>
                </div>
                <div className={styles.remoteStep}>
                  <Smartphone aria-hidden="true" />
                  <div>
                    <strong>2. 手机 App 安全配对</strong>
                    <span>桌面端生成配对码/二维码，iOS 或 Android 手机一扫即连，端到端加密通信。</span>
                  </div>
                </div>
                <div className={styles.remoteStep}>
                  <CheckCircle2 aria-hidden="true" />
                  <div>
                    <strong>3. 随时审批与验收</strong>
                    <span>国内随时看 Diff、回消息、审批命令或切换 Worktree，回到电脑直接收获成品。</span>
                  </div>
                </div>
              </div>

              <div className={styles.gridTwo}>
                {/* T3 Code Card */}
                <article className={styles.toolCard}>
                  <div className={styles.toolCardHead}>
                    <div>
                      <h4>T3 Code</h4>
                      <p>多 Agent 统一图形化控制面板（桌面 + Web + 手机伴侣）</p>
                    </div>
                  </div>
                  <div className={styles.toolTags}>
                    <span>MIT 开源免费</span>
                    <span>iOS / Android 伴侣 App</span>
                    <span>独立 Git Worktree</span>
                    <span>一键 Diff & PR</span>
                  </div>
                  <ul className={styles.toolFeatures}>
                    <li>
                      <CheckCircle2 aria-hidden="true" />
                      <span><strong>国内手机远程指挥桌面端：</strong>配套移动端与 Web 界面，外出也能实时查看 Codex 线程进度、调整思路、远程批准操作。</span>
                    </li>
                    <li>
                      <CheckCircle2 aria-hidden="true" />
                      <span><strong>统一聊天流 + 多工具编排：</strong>直接调用本机已认证的 Codex CLI，支持在同一界面流畅切换模型与多任务线程。</span>
                    </li>
                    <li>
                      <CheckCircle2 aria-hidden="true" />
                      <span><strong>隔离工作树与一键 PR：</strong>每个需求自动分配独立 Git Worktree，内置行内 Diff 审查、提交与发起 PR，多任务并行零冲突。</span>
                    </li>
                  </ul>
                  <CodeCard title="T3 Code 极速安装命令" code={T3_INSTALL_CMD} />
                  <div className={styles.toolFooter}>
                    <a className={styles.downloadLink} href="https://t3.codes/" target="_blank" rel="noreferrer">
                      访问 T3 Code 官网 <ExternalLink aria-hidden="true" />
                    </a>
                    <a className={styles.downloadLinkSecondary} href="https://github.com/pingdotgg/t3code" target="_blank" rel="noreferrer">
                      GitHub 仓库 <ExternalLink aria-hidden="true" />
                    </a>
                  </div>
                </article>

                {/* Orca Card */}
                <article className={styles.toolCard}>
                  <div className={styles.toolCardHead}>
                    <div>
                      <h4>Orca & Orca Mobile</h4>
                      <p>专为并发 Agent 打造的桌面开发环境 + 手机实时遥控器</p>
                    </div>
                  </div>
                  <div className={styles.toolTags}>
                    <span>MIT 开源免费</span>
                    <span>Orca Mobile 实时终端镜像</span>
                    <span>二维码加密配对</span>
                    <span>空闲/审批推送提醒</span>
                  </div>
                  <ul className={styles.toolFeatures}>
                    <li>
                      <CheckCircle2 aria-hidden="true" />
                      <span><strong>中国国内手机实时镜像桌面终端：</strong>安装 iOS / Android 版 Orca Mobile，扫描桌面端一次性二维码配对后，手机直接镜像电脑里的 Codex 开发会话。</span>
                    </li>
                    <li>
                      <CheckCircle2 aria-hidden="true" />
                      <span><strong>完整移动操控与主动通知：</strong>提供全功能终端键盘、Tab 补全与 Ctrl/Alt 快捷键；Agent 跑完或卡在审批时手机立即推送通知，不错过任何节点。</span>
                    </li>
                    <li>
                      <CheckCircle2 aria-hidden="true" />
                      <span><strong>全功能 ADE 工作台：</strong>自动为每个任务建独立 Git Worktree，内置 Diff 审查器、内置浏览器调试模式，且原生支持共享依赖目录与远程 SSH 主机。</span>
                    </li>
                  </ul>
                  <CodeCard
                    title="Orca 上手 3 步（零重复配置）"
                    code={`1. 从 orca.dev 或 GitHub Releases 下载 macOS / Windows / Linux 桌面端
2. 打开项目后新建 Worktree 线程，直接启动已配好 HackStart 的 codex
3. 安装 Orca Mobile（iOS / Android），扫描桌面端配对二维码即可远程控制`}
                  />
                  <div className={styles.toolFooter}>
                    <a className={styles.downloadLink} href="https://orca.dev/" target="_blank" rel="noreferrer">
                      访问 Orca 官网 <ExternalLink aria-hidden="true" />
                    </a>
                    <a className={styles.downloadLinkSecondary} href="https://github.com/stablyai/orca" target="_blank" rel="noreferrer">
                      GitHub 仓库 <ExternalLink aria-hidden="true" />
                    </a>
                  </div>
                </article>
              </div>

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
                      <td><strong>交互风格</strong></td>
                      <td>偏现代统一聊天界面，阅读对话与审 Diff 极其顺手</td>
                      <td>偏原生多终端 ADE 工作台，完整保留 CLI 原汁原味操控</td>
                    </tr>
                    <tr>
                      <td><strong>国内手机远控亮点</strong></td>
                      <td>手机/Web 端远程发消息、审 Diff、切模型与审批线程</td>
                      <td>二维码加密直连，实时终端镜像 + 快捷修饰键 + 空闲推送提醒</td>
                    </tr>
                    <tr>
                      <td><strong>多任务隔离</strong></td>
                      <td>内置独立 Git Worktree + 一键 Commit / Push / PR</td>
                      <td>内置独立 Git Worktree + 内置浏览器设计调试 + 远程 SSH</td>
                    </tr>
                    <tr>
                      <td><strong>推荐人群</strong></td>
                      <td>偏好清爽图形化对话体验、频繁审 PR 的开发者与产品经理</td>
                      <td>习惯多开终端并行跑 Codex / CLI、需要通勤随时掌控终端的开发者</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Section 5: DeepSeek Harness */}
          <section id="deepseek-harness" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><Layers aria-hidden="true" />STEP 05 · DEEPSEEK HARNESS</p>
                <h2>第 5 步：DeepSeek Harness (`dsh`) 接入与三模型搭配实战</h2>
                <p className={styles.sectionDesc}>
                  <strong>DeepSeek Harness</strong>（CLI 命令 <code>dsh</code>）是 DeepSeek 官方开源的“万物皆插件”架构 Agent 运行时。它不绑定单一模型，既能直连国内极致性价比的 DeepSeek 模型，也能同时接入 HackStart GPT 通道并把复杂子任务委派给 Codex！
                </p>
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.gridThree}>
                <div className={styles.stepCard}>
                  <span className={styles.stepNum}>01</span>
                  <h3>万物皆插件（Cordis 架构）</h3>
                  <p>界面、工具注册、上下文注入、沙盒与核心循环均可按需插拔，还内置 Creator 模式用自然语言直接定制自己的插件。</p>
                </div>
                <div className={styles.stepCard}>
                  <span className={styles.stepNum}>02</span>
                  <h3>原生 OS 级安全沙盒</h3>
                  <p>开箱自带系统级隔离（macOS Seatbelt / Linux Bubblewrap / Windows 受限 ACL），SQLite 全程记录会话轨迹方便回溯审计。</p>
                </div>
                <div className={styles.stepCard}>
                  <span className={styles.stepNum}>03</span>
                  <h3>多模型 & 跨 Agent 编排</h3>
                  <p>同时配置 DeepSeek 官方模型与 HackStart OpenAI Compatible 通道，并支持把高难编程子任务直接委派给 Codex 协同完成。</p>
                </div>
              </div>

              <div className={styles.gridTwo}>
                <CodeCard title="快速启动 DeepSeek Harness（需 Node.js 20+）" code={DSH_QUICKSTART_CMD} />
                <CodeCard title="同时配置 DeepSeek 与 HackStart（黄金混搭）" code={DSH_ENV_CMD} />
              </div>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>任务类型</th>
                      <th>国内推荐模型与工具分配</th>
                      <th>核心收益</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>复杂架构设计 / 跨文件重构 / 疑难 Bug</strong></td>
                      <td>Codex + HackStart <code>gpt-5.6</code>（Medium / High）</td>
                      <td>推理深度与代码一次通过率最高，减少反复返工</td>
                    </tr>
                    <tr>
                      <td><strong>高频对话 / 文档清洗 / 日志总结 / 批量跑批</strong></td>
                      <td>DeepSeek Harness + DeepSeek 官方模型</td>
                      <td>国内原生极速响应，Token 成本大幅降低</td>
                    </tr>
                    <tr>
                      <td><strong>外出远程推进开发与审批</strong></td>
                      <td>桌面端 Codex + 手机端 T3 Code / Orca Mobile</td>
                      <td>国内随时用手机控电脑，碎片时间也能稳定交付</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className={styles.heroActions}>
                <a className={styles.downloadLink} href="https://github.com/deepseek-ai/deepseek-harness" target="_blank" rel="noreferrer">
                  DeepSeek Harness GitHub 仓库 <ExternalLink aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>

          {/* Section 6: Chat Clients */}
          <section id="chat-clients" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><MessageSquare aria-hidden="true" />STEP 06 · CHAT CLIENTS</p>
                <h2>第 6 步：桌面聊天客户端接入（Cherry Studio & OpenAI Compatible）</h2>
                <p className={styles.sectionDesc}>
                  用于日常问答、长文翻译润色、多模型同屏对比（比如把 HackStart GPT 与 DeepSeek 放一起对比回答）和图片生成。这类客户端统一使用带 <code>/v1</code> 的地址。
                </p>
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.downloadRow}>
                <div className={styles.downloadInfo}>
                  <strong>Cherry Studio（推荐开源多模型桌面客户端）</strong>
                  <span>支持 macOS（区分 Apple Silicon / Intel）、Windows 与 Linux，可在设置中同时配置 HackStart 与 DeepSeek 服务商</span>
                </div>
                <div className={styles.downloadLinks}>
                  <a className={styles.downloadLink} href="https://cherry-ai.com" target="_blank" rel="noreferrer">
                    官方网站 <ExternalLink aria-hidden="true" />
                  </a>
                  <a className={styles.downloadLinkSecondary} href="https://github.com/CherryHQ/cherry-studio/releases" target="_blank" rel="noreferrer">
                    GitHub Releases <ExternalLink aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>配置项</th>
                      <th>填写值</th>
                      <th>注意事项</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Provider 名称</strong></td>
                      <td><code>HackStart</code></td>
                      <td>新增服务商时选 OpenAI Compatible / 自定义 OpenAI</td>
                    </tr>
                    <tr>
                      <td><strong>API Key</strong></td>
                      <td>HackStart 控制台生成的 <code>sk-...</code></td>
                      <td>建议专门建一个 <code>cherry-studio</code> 独立 Key</td>
                    </tr>
                    <tr>
                      <td><strong>Base URL / API Host</strong></td>
                      <td><code>https://ip2.hackstart.org/v1</code></td>
                      <td>如报错出现 <code>/v1/v1</code>，说明软件自动补了 <code>/v1</code>，改成不带 <code>/v1</code> 即可</td>
                    </tr>
                    <tr>
                      <td><strong>常用模型名参考</strong></td>
                      <td><code>gpt-5.6</code> / <code>gpt-5.5</code> / <code>gpt-5.4-mini</code> / <code>gpt-image-2</code></td>
                      <td>以 HackStart 控制台当前分组可见模型为准，Organization ID 留空</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Section 7: Troubleshooting & Quota */}
          <section id="troubleshooting" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><AlertTriangle aria-hidden="true" />STEP 07 · TROUBLESHOOTING & QUOTA</p>
                <h2>第 7 步：5 分钟排错急救与用量控制</h2>
                <p className={styles.sectionDesc}>
                  接入报错时不要连续点重试（失败请求也可能产生消耗）。先在浏览器打开{' '}
                  <a href="https://ip2.hackstart.org/health" target="_blank" rel="noreferrer">
                    https://ip2.hackstart.org/health
                  </a>{' '}
                  确认网络畅通，再按下面 4 类高频原因一秒定位。
                </p>
              </div>
            </div>

            <div className={styles.faqGrid}>
              <article className={styles.faqCard}>
                <h3><AlertTriangle aria-hidden="true" />401 / Unauthorized</h3>
                <ul>
                  <li>检查 API Key 是否复制完整、前后有无多余空格或中文引号。</li>
                  <li>确认该 Key 在控制台未被禁用或删除。</li>
                  <li>确认 CC Switch 当前激活的 Provider 已切到 HackStart。</li>
                </ul>
              </article>

              <article className={styles.faqCard}>
                <h3><AlertTriangle aria-hidden="true" />403 / Quota Exceeded</h3>
                <ul>
                  <li>创建 Key 时是否漏选了<strong>分组</strong>，或该分组不支持当前模型。</li>
                  <li>检查账户余额是否充足、单 Key 是否设置了过低的额度/速率上限。</li>
                  <li>检查是否给 Key 配置了 IP 白名单导致当前网络被拦截。</li>
                </ul>
              </article>

              <article className={styles.faqCard}>
                <h3><AlertTriangle aria-hidden="true" />model not found / 404</h3>
                <ul>
                  <li>Codex 误填了 <code>/v1</code>（应为 <code>https://ip2.hackstart.org</code>），或聊天客户端重复出现 <code>/v1/v1</code>。</li>
                  <li>模型名拼写不对或已下线，请直接从 HackStart 控制台复制可见模型名。</li>
                  <li>修改 <code>config.toml</code> 或切换 CC Switch 后，务必<strong>完整退出并重启</strong>客户端。</li>
                </ul>
              </article>

              <article className={styles.faqCard}>
                <h3><Zap aria-hidden="true" />省钱与防失控 4 条习惯</h3>
                <ul>
                  <li>不同客户端（桌面端、CLI、DeepSeek Harness、聊天软件）分开建 Key 并设合理上限。</li>
                  <li>复杂任务先让 Agent 输出计划再动手，避免死循环重试烧额度。</li>
                  <li>控制台没有请求记录 = 请求未发出，优先查 Base URL 与本机代理/防火墙。</li>
                  <li>高频简单任务分流给 DeepSeek，关键代码与复杂推理再上 GPT 高推理档。</li>
                </ul>
              </article>
            </div>

            <div className={styles.panel}>
              <CodeCard title="向技术交流群求助时可直接复制此排查模板（切勿粘贴 API Key）" code={SUPPORT_TEMPLATE} />
            </div>

            {/* Bottom Next Steps */}
            <div className={styles.bottomCta}>
              <div>
                <h3>接入完成后，下一步怎么快速把效率拉满？</h3>
                <p>
                  配置跑通只是起点。去浏览全套 {TOTAL_BOOK_COUNT} 本零基础 AI 办公、最新 Bot 工作流、电商、短视频数字人、教育与团队管理实战小册（每本均开放免费试读），或扫码加入技术交流群获取安装协助。
                </p>
              </div>
              <div className={styles.heroActions}>
                <Link className={styles.primaryBtn} to="/book/">
                  <BookOpen aria-hidden="true" />
                  浏览 {TOTAL_BOOK_COUNT} 本实战小册
                  <ArrowRight aria-hidden="true" />
                </Link>
                <Link className={styles.secondaryBtn} to="/qrcode">
                  <MessageCircle aria-hidden="true" />
                  加入技术交流群
                </Link>
              </div>
            </div>
          </section>
        </main>
      </div>
    </Layout>
  );
}
