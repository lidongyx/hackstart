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
  Download,
  ExternalLink,
  KeyRound,
  MessageCircle,
  MessageSquare,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Wifi,
  Workflow,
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
        <CopyButton value={code} label="复制" className={styles.codeCopyBtn} />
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

const T3_INSTALL_CMD = `# macOS（桌面端）
brew install --cask t3-code

# Windows（桌面端）
winget install T3Tools.T3Code

# 通用浏览器控制台启动
npx t3@latest`;

const FIRST_TEST_PROMPT = `请用中文概括这个文件夹里有哪些文档、表格或 PDF，以及它们大概分别用于什么。先只看不改，不要修改任何文件。`;

const ENV_AUDIT_PROMPT = `请先以只读方式帮我体检当前电脑是否已安装以下 AI Agent 常用基础工具：
Homebrew/winget、git、node、npm、python3、uv、ffmpeg、soffice(LibreOffice)、pandoc、pdftotext(Poppler)、playwright。
请用中文表格输出“工具名称 / 是否已装 / 版本号 / 缺失会影响什么办公任务”，先不要擅自安装任何软件，等我确认后再分步引导我安装。`;

const SUPPORT_TEMPLATE = `使用的软件名称和版本（如 Cherry Studio / 桌面助手）：
电脑系统（Mac / Windows）：
填写的接口地址（Base URL）：
选择的模型名：
遇到的错误码或报错截图文字：
浏览器能否打开 https://ip2.hackstart.org/health：
HackStart 控制台是否出现调用记录：`;

export default function IntegrationGuidePage(): ReactNode {
  const [desktopOS, setDesktopOS] = useState<DesktopOS>('mac-arm');
  const [cliOS, setCliOS] = useState<CliOS>('unix');

  return (
    <Layout
      title="零技术 AI 工具箱与 HackStart API 一页配置指南"
      description="不懂代码也能 5 分钟配好高性价比 AI 办公底座：覆盖账号充值、API Key、Cherry Studio 多模型聊天客户端、桌面 AI 文件管家一键配置与常见问题排错，完全免费无需会员。">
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
                  零代码 5 分钟配齐职场 AI 底座
                </span>
              </div>
              <h1>零技术 AI 工具箱与 HackStart API 一页配置指南</h1>
              <p className={styles.heroLead}>
                不懂代码、没有海外信用卡也能在国内稳定用上顶级大模型！只需 1 个 HackStart API Key，即可一键接入 <strong>Cherry Studio 日常对话与画图</strong>、<strong>桌面 AI 助手批量处理本地文件/表格/PDF</strong>，以及 <strong>扣子 / OpenClaw 7×24 随身 Bot</strong>，按量计费省钱又省心。
              </p>
              <div className={styles.heroActions}>
                <a className={styles.primaryBtn} href="https://hackstart.org/login" target="_blank" rel="noreferrer">
                  打开 HackStart 控制台
                  <ExternalLink aria-hidden="true" />
                </a>
                <a className={styles.secondaryBtn} href="#chat-clients">
                  <MessageSquare aria-hidden="true" />
                  3 分钟配 Cherry Studio
                </a>
                <a className={styles.secondaryBtn} href="https://ip2.hackstart.org/health" target="_blank" rel="noreferrer">
                  <Activity aria-hidden="true" />
                  检测节点连通性
                </a>
              </div>
            </div>

            <aside className={styles.endpointBoard} aria-label="核心 API 地址速查">
              <div className={styles.endpointBoardHead}>
                <strong>2 个核心接口地址速查（最容易填错）</strong>
                <span>点右侧一键复制</span>
              </div>

              <div className={styles.endpointItem}>
                <div className={styles.endpointMeta}>
                  <strong>通用对话 / 工作流通道（90% 软件填这个）</strong>
                  <span className={styles.endpointTagAlt}>需要加 /v1</span>
                </div>
                <div className={styles.endpointCopyRow}>
                  <code>https://ip2.hackstart.org/v1</code>
                  <CopyButton value="https://ip2.hackstart.org/v1" label="复制" />
                </div>
                <p className={styles.endpointHint}>
                  适用于 Cherry Studio、OpenClaw、Dify、沉浸式翻译及绝大多数支持自定义 OpenAI 的办公软件。
                </p>
              </div>

              <div className={styles.endpointItem}>
                <div className={styles.endpointMeta}>
                  <strong>桌面 AI 助手专用通道（Codex / CC Switch）</strong>
                  <span className={styles.endpointTag}>不要加 /v1</span>
                </div>
                <div className={styles.endpointCopyRow}>
                  <code>https://ip2.hackstart.org</code>
                  <CopyButton value="https://ip2.hackstart.org" label="复制" />
                </div>
                <p className={styles.endpointHint}>
                  仅用于 Codex 桌面端、CC Switch 以及手机远控伴侣工具。
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Sticky Anchor Bar */}
        <nav className={styles.anchorBar} aria-label="本页快捷导航">
          <div className={styles.anchorBarInner}>
            <a className={clsx(styles.anchorChip, styles.anchorChipHighlight)} href="#recommended-stack">
              <Sparkles aria-hidden="true" />推荐软件矩阵
            </a>
            <a className={clsx(styles.anchorChip, styles.anchorChipHighlight)} href="#agent-prerequisites">
              <Terminal aria-hidden="true" />0. 权限与 10 大基础软件
            </a>
            <a className={styles.anchorChip} href="#account-key">
              <KeyRound aria-hidden="true" />1. 注册与 Key
            </a>
            <a className={styles.anchorChip} href="#chat-clients">
              <MessageSquare aria-hidden="true" />2. Cherry Studio
            </a>
            <a className={styles.anchorChip} href="#codex-desktop">
              <Monitor aria-hidden="true" />3. Codex 与 Skydive
            </a>
            <a className={styles.anchorChip} href="#troubleshooting">
              <AlertTriangle aria-hidden="true" />4. 排错与省钱
            </a>
            <a className={styles.anchorChip} href="#advanced-remote">
              <Smartphone aria-hidden="true" />进阶：CLI 与 Orca / T3 远控
            </a>
          </div>
        </nav>

        <main className={styles.container}>
          {/* Section 0: Recommended Non-Tech Workplace Stack */}
          <section id="recommended-stack" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><Sparkles aria-hidden="true" />RECOMMENDED FOR WORKPLACE</p>
                <h2>不懂技术的职场人，最推荐配哪 3 件 AI 工具？</h2>
                <p className={styles.sectionDesc}>
                  不用一口气装十几个软件。把 <strong>日常问答/写文案</strong>、<strong>本地批量处理文件/表格/做看板</strong>、<strong>定时自动跑工作流</strong> 三类需求对应到下面 3 个工具，就能覆盖 95% 的日常提效场景。
                </p>
              </div>
            </div>

            <div className={styles.comboGrid}>
              <article className={clsx(styles.comboCard, styles.comboCardFeatured)}>
                <div className={styles.comboTop}>
                  <span className={styles.comboIcon}><MessageSquare aria-hidden="true" /></span>
                  <span className={styles.comboRole}>新手第一站 · 零门槛</span>
                </div>
                <h3>Cherry Studio 多模型对话软件</h3>
                <p>像微信一样装在电脑上，一个窗口同时对比调用 GPT 与 DeepSeek，支持上传 PDF/Word、做个人知识库和直接出商业配图。</p>
                <ul className={styles.comboBullets}>
                  <li><CheckCircle2 aria-hidden="true" /><span>写周报、润色邮件、翻译长文档、画配图随开随用</span></li>
                  <li><CheckCircle2 aria-hidden="true" /><span>内置提示词助手库，把常用办公指令存成一键按钮</span></li>
                  <li><CheckCircle2 aria-hidden="true" /><span>全程鼠标点击填写地址和 Key，0 命令行操作</span></li>
                </ul>
              </article>

              <article className={styles.comboCard}>
                <div className={styles.comboTop}>
                  <span className={clsx(styles.comboIcon, styles.comboIconGreen)}><Monitor aria-hidden="true" /></span>
                  <span className={styles.comboRole}>桌面实操与浏览器控制</span>
                </div>
                <h3>Codex（含 Skydive）& Gemini Antigravity</h3>
                <p>Codex 最新 Skydive 可实时操作电脑桌面与控制浏览器，Antigravity 擅长多代理并行与 Artifact 交互验收，批量整理文件、做看板、写 API 音视频工具一步到位。</p>
                <ul className={styles.comboBullets}>
                  <li><CheckCircle2 aria-hidden="true" /><span>配合 CC Switch 30 秒接入 HackStart API，免手改配置</span></li>
                  <li><CheckCircle2 aria-hidden="true" /><span>可挂载 GitHub 高赞 Skill & MCP 与指纹浏览器 MCP</span></li>
                  <li><CheckCircle2 aria-hidden="true" /><span>搭配 Orca / T3 Code 即可用手机远程指挥家里电脑</span></li>
                </ul>
              </article>

              <article className={styles.comboCard}>
                <div className={styles.comboTop}>
                  <span className={clsx(styles.comboIcon, styles.comboIconAmber)}><Workflow aria-hidden="true" /></span>
                  <span className={styles.comboRole}>7×24 云端与群聊 Bot</span>
                </div>
                <h3>Muse / Grok Bot & 扣子 / OpenClaw</h3>
                <p>关掉电脑照样干活：海外与跨平台代办优先 Meta Muse（Secure VM）与 xAI Grok Bot（常驻云电脑）；国内微信/企微/飞书群巡检首选扣子与 OpenClaw。</p>
                <ul className={styles.comboBullets}>
                  <li><CheckCircle2 aria-hidden="true" /><span>定时巡检行业动态、店铺数据、催办会议待办</span></li>
                  <li><CheckCircle2 aria-hidden="true" /><span>内置人工审批闸门与每日预算上限，安全防失控</span></li>
                  <li><CheckCircle2 aria-hidden="true" /><span>人不在电脑前，手机聊天群照样定时收到成品简报</span></li>
                </ul>
              </article>
            </div>

            <div className={styles.calloutStrip}>
              <Wifi aria-hidden="true" />
              <div>
                <strong>职场省钱小技巧：“高端模型攻坚 + 高性价比模型跑批”混搭</strong>
                做重要汇报 PPT 大纲、复杂合同风险审查、高颜值可视化看板时用 HackStart 接入的 <strong>GPT 旗舰模型</strong>一次到位；日常短文案改写、会议逐字稿初筛与批量分类交给 <strong>DeepSeek / 轻量模型</strong>分担，个人每月 API 花费往往不到一杯咖啡钱。
              </div>
            </div>
          </section>

          {/* Section 0.5: Permissions & 10 Essential Foundation Tools */}
          <section id="agent-prerequisites" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><Terminal aria-hidden="true" />STEP 00 · PERMISSIONS &amp; ESSENTIAL TOOLS</p>
                <h2>最容易漏的第 0 步：给 AI Agent 开对权限 + 装齐 10 大基础软件</h2>
                <p className={styles.sectionDesc}>
                  很多人装完 Codex 或 Antigravity 后发现它“打不开 PDF、剪不了视频、转不了 Word、装不上 GitHub Skill”，其实不是 AI 变笨了，而是电脑缺少必要权限和基础工具链。零基础不用死背命令——先划好安全沙盒目录，再把下方体检指令发给 AI，让它一步步带你装齐即可。
                </p>
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>底座类别</th>
                      <th>建议开通的权限 / 安装的基础软件</th>
                      <th>装好后 AI 能直接替你做什么</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>系统安全权限</strong></td>
                      <td>独立工作沙盒目录读写；macOS 按需开启辅助功能、屏幕录制与自动化（供 Skydive / 浏览器操控）；Windows 开启脚本执行与杀毒白名单</td>
                      <td>安全限制 AI 只在指定文件夹干活，放行桌面操控与浏览器自动化且随时可一键接管</td>
                    </tr>
                    <tr>
                      <td><strong>装机与运行底座</strong></td>
                      <td><code>Homebrew</code>（Mac）/ <code>winget</code>（Win）、<code>Node.js</code>、<code>Python + uv</code>、<code>Git</code></td>
                      <td>一键安装 GitHub 高赞 Skill、运行 MCP 服务器、让 AI 自动帮你搭本地网页小工具与外部 API 工作台</td>
                    </tr>
                    <tr>
                      <td><strong>文档与 PDF 工具链</strong></td>
                      <td><code>LibreOffice</code>、<code>Pandoc</code>、<code>Poppler (pdftotext)</code></td>
                      <td>批量无损提取 PDF 文字表格、Word/PPT/PDF 自动互转与生成可编辑汇报文件</td>
                    </tr>
                    <tr>
                      <td><strong>音视频与浏览器引擎</strong></td>
                      <td><code>FFmpeg</code>、<code>ImageMagick</code>、<code>Chrome + Playwright</code></td>
                      <td>自动压制拼接短视频、音频降噪响度统一、批量裁图以及驱动浏览器/指纹浏览器巡检与留证</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <CodeCard title="复制发给 Codex / Antigravity：30 秒只读体检本机 10 大基础软件" code={ENV_AUDIT_PROMPT} />

              <div className={styles.calloutStrip}>
                <BookOpen aria-hidden="true" />
                <div>
                  <strong>想要 Mac / Windows 逐屏图文授权教程与一键装机排错？</strong>
                  前往必修小册{' '}
                  <Link to="/docs/agent-foundation-setup/intro/">《AI Agent 权限配置与必装基础软件实战指南》</Link>{' '}
                  或直接实操 45 分钟{' '}
                  <Link to="/docs/workshops/agent-env-bootstrap-audit/intro/">环境权限体检 Workshop</Link>
                  （前 3 节免费试读）。
                </div>
              </div>
            </div>
          </section>

          {/* Section 1: Account, Recharge & API Key */}
          <section id="account-key" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><KeyRound aria-hidden="true" />STEP 01 · ACCOUNT & KEY</p>
                <h2>第 1 步：2 分钟注册账号、小额充值与创建 API Key</h2>
                <p className={styles.sectionDesc}>
                  无论后面使用 Cherry Studio、桌面 AI 助手还是 OpenClaw 随身 Bot，都只需要先在这里拿一把专属钥匙（API Key）。
                </p>
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.gridThree}>
                <div className={styles.stepCard}>
                  <span className={styles.stepNum}>1</span>
                  <h3>邮箱注册登录控制台</h3>
                  <p>
                    打开 <a href="https://hackstart.org/login" target="_blank" rel="noreferrer">HackStart 控制台</a>，支持 QQ、163、126、Gmail、Outlook 等国内常用邮箱，收取 6 位验证码即可完成登录。
                  </p>
                </div>

                <div className={styles.stepCard}>
                  <span className={styles.stepNum}>2</span>
                  <h3>小额体验先测通</h3>
                  <p>
                    进入余额/充值页按需充值。按实际使用字数（Token）计费，<strong>10 元体验额度约 11M tokens（约 1000 万汉字）</strong>，建议先小额充通再按需加额。
                  </p>
                </div>

                <div className={styles.stepCard}>
                  <span className={styles.stepNum}>3</span>
                  <h3>创建专属 API Key</h3>
                  <ul>
                    <li>输入好记的用途名（如 <code>office-chat</code>），<strong>务必选择分组</strong></li>
                    <li>确认状态为“活跃”、分组正确、未过期</li>
                    <li>API Key 等同于余额密码，切勿截图发群或告诉他人</li>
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
                      <figcaption>2. 余额充值与用量查询入口</figcaption>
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

          {/* Section 2: Chat Clients (Cherry Studio) - Moved UP for Zero-Tech Users! */}
          <section id="chat-clients" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><MessageSquare aria-hidden="true" />STEP 02 · CHERRY STUDIO（新手必装）</p>
                <h2>第 2 步：3 分钟配置 Cherry Studio 桌面 AI 对话与办公软件</h2>
                <p className={styles.sectionDesc}>
                  全程点鼠标、零命令行！装好后即可直接对话写作、上传 PDF/Excel 总结、使用内置绘图与个人知识库，还可以把 HackStart 与 DeepSeek 放在同一界面切换对比。
                </p>
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.downloadRow}>
                <div className={styles.downloadInfo}>
                  <strong>Cherry Studio（免费开源多模型桌面办公软件）</strong>
                  <span>支持 macOS（苹果 M 芯片 / Intel 芯片）与 Windows 电脑，双击像安装微信一样完成安装</span>
                </div>
                <div className={styles.downloadLinks}>
                  <a className={styles.downloadLink} href="https://cherry-ai.com" target="_blank" rel="noreferrer">
                    官方网站下载 <ExternalLink aria-hidden="true" />
                  </a>
                  <a className={styles.downloadLinkSecondary} href="https://github.com/CherryHQ/cherry-studio/releases" target="_blank" rel="noreferrer">
                    备用下载地址 <ExternalLink aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>软件设置项（左下角设置 → 模型服务）</th>
                      <th>复制填写值</th>
                      <th>新手避坑提示</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>服务商类型 / 名称</strong></td>
                      <td>选 OpenAI 兼容，名称填 <code>HackStart</code></td>
                      <td>不用管其他陌生开关，保持默认即可</td>
                    </tr>
                    <tr>
                      <td><strong>API 密钥（API Key）</strong></td>
                      <td>粘贴第 1 步生成的 <code>sk-...</code></td>
                      <td>检查前后不要多出空格</td>
                    </tr>
                    <tr>
                      <td><strong>API 地址（Base URL）</strong></td>
                      <td><code>https://ip2.hackstart.org/v1</code></td>
                      <td>点“检测”如果提示路径出现 <code>/v1/v1</code>，把末尾 <code>/v1</code> 删掉重试即可</td>
                    </tr>
                    <tr>
                      <td><strong>推荐添加模型</strong></td>
                      <td><code>gpt-5.6</code> / <code>gpt-5.5</code> / <code>gpt-5.4-mini</code> / <code>gpt-image-2</code></td>
                      <td>以 HackStart 控制台当前分组可见模型为准；日常写周报推荐 <code>gpt-5.4-mini</code> 极省钱</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Section 3: Desktop File Assistant (Codex App + CC Switch) */}
          <section id="codex-desktop" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><Monitor aria-hidden="true" />STEP 03 · DESKTOP AI ASSISTANT</p>
                <h2>第 3 步：安装桌面 AI 文件管家（批量整理文件、表格与生成看板）</h2>
                <p className={styles.sectionDesc}>
                  当你需要让 AI 直接帮你重命名几百份文件、批量处理本地发票 PDF、合并 50 张 Excel 或生成一页纸 HTML 经营看板时，安装下面的桌面端并配合 CC Switch 30 秒一键配置，全程无需手改代码文件。
                </p>
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.tabRow} role="tablist" aria-label="选择你的电脑系统">
                <button
                  type="button"
                  role="tab"
                  aria-selected={desktopOS === 'mac-arm'}
                  className={clsx(styles.tabBtn, desktopOS === 'mac-arm' && styles.tabBtnActive)}
                  onClick={() => setDesktopOS('mac-arm')}>
                  苹果电脑 M 系列芯片 (M1–M4)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={desktopOS === 'mac-intel'}
                  className={clsx(styles.tabBtn, desktopOS === 'mac-intel' && styles.tabBtnActive)}
                  onClick={() => setDesktopOS('mac-intel')}>
                  苹果电脑 Intel 芯片
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={desktopOS === 'windows'}
                  className={clsx(styles.tabBtn, desktopOS === 'windows' && styles.tabBtnActive)}
                  onClick={() => setDesktopOS('windows')}>
                  Windows 10 / 11 电脑
                </button>
              </div>

              <div className={styles.downloadList}>
                {desktopOS === 'mac-arm' && (
                  <>
                    <div className={styles.downloadRow}>
                      <div className={styles.downloadInfo}>
                        <strong>Codex 桌面端（苹果 M 芯片安装包）</strong>
                        <span>双击打开后拖进 Applications 应用程序文件夹即可</span>
                      </div>
                      <div className={styles.downloadLinks}>
                        <a className={styles.downloadLink} href="https://codexapp.agentsmirror.com/latest/mac-arm64" target="_blank" rel="noreferrer">
                          <Download aria-hidden="true" />国内免代理加速版
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/codex/Codex-mac-arm64.dmg" target="_blank" rel="noreferrer">
                          腾讯云备用镜像
                        </a>
                      </div>
                    </div>
                    <div className={styles.downloadRow}>
                      <div className={styles.downloadInfo}>
                        <strong>CC Switch 一键配置助手（macOS 通用版）</strong>
                        <span>帮你自动填好 HackStart 接口配置，省去手工修改文件</span>
                      </div>
                      <div className={styles.downloadLinks}>
                        <a className={styles.downloadLink} href="https://downloads.hackstart.org/cc-switch/latest/CC-Switch-macOS-latest.dmg" target="_blank" rel="noreferrer">
                          <Download aria-hidden="true" />HackStart 镜像
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/cc-switch/CC-Switch-macOS-latest.dmg" target="_blank" rel="noreferrer">
                          腾讯云备用
                        </a>
                      </div>
                    </div>
                  </>
                )}

                {desktopOS === 'mac-intel' && (
                  <>
                    <div className={styles.downloadRow}>
                      <div className={styles.downloadInfo}>
                        <strong>Codex 桌面端（苹果 Intel 芯片安装包）</strong>
                        <span>点左上角苹果图标 → 关于本机显示 Intel 时选此版本</span>
                      </div>
                      <div className={styles.downloadLinks}>
                        <a className={styles.downloadLink} href="https://codexapp.agentsmirror.com/latest/mac-intel" target="_blank" rel="noreferrer">
                          <Download aria-hidden="true" />国内免代理加速版
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/codex/Codex-mac-intel.dmg" target="_blank" rel="noreferrer">
                          腾讯云备用镜像
                        </a>
                      </div>
                    </div>
                    <div className={styles.downloadRow}>
                      <div className={styles.downloadInfo}>
                        <strong>CC Switch 一键配置助手（macOS 通用版）</strong>
                        <span>首次打开如遇系统提示，请到 系统设置 → 隐私与安全性 允许打开</span>
                      </div>
                      <div className={styles.downloadLinks}>
                        <a className={styles.downloadLink} href="https://downloads.hackstart.org/cc-switch/latest/CC-Switch-macOS-latest.dmg" target="_blank" rel="noreferrer">
                          <Download aria-hidden="true" />HackStart 镜像
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://hackweek-1251009918.cos.ap-shanghai.myqcloud.com/cc-switch/CC-Switch-macOS-latest.dmg" target="_blank" rel="noreferrer">
                          腾讯云备用
                        </a>
                      </div>
                    </div>
                  </>
                )}

                {desktopOS === 'windows' && (
                  <>
                    <div className={styles.downloadRow}>
                      <div className={styles.downloadInfo}>
                        <strong>Codex 桌面端（Windows 安装包）</strong>
                        <span>适用于常见 Windows 10 / 11 64 位办公电脑</span>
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
                        <strong>CC Switch 一键配置助手（Windows 版）</strong>
                        <span>个人电脑优先选 MSI 安装版；公司电脑限权时选绿色便携 ZIP 免安装版</span>
                      </div>
                      <div className={styles.downloadLinks}>
                        <a className={styles.downloadLink} href="https://downloads.hackstart.org/cc-switch/latest/CC-Switch-Windows-latest.msi" target="_blank" rel="noreferrer">
                          <Download aria-hidden="true" />MSI 镜像
                        </a>
                        <a className={styles.downloadLinkSecondary} href="https://downloads.hackstart.org/cc-switch/latest/CC-Switch-Windows-Portable-latest.zip" target="_blank" rel="noreferrer">
                          免安装便携 ZIP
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
                    <li>首次打开 Codex 确认界面正常后，<strong>先不要登录官方账号</strong>，直接彻底退出软件（Windows 需退出右下角托盘图标）。</li>
                    <li>保持 CC Switch 在运行状态，回到 HackStart 控制台 API Key 页点 <strong>“导入 CCS”</strong> 并允许打开。</li>
                    <li>在 CC Switch 点确认切换到 HackStart，随后重新打开桌面端即可使用。</li>
                  </ul>
                </div>

                <div className={styles.stepCard}>
                  <span className={styles.stepNum}>B</span>
                  <h3>方式二：CC Switch 手动填 3 项</h3>
                  <ul>
                    <li>在 CC Switch 中先选中 <strong>OpenAI</strong> 分类，点击右上角 <code>+</code> 新建自定义服务商。</li>
                    <li>名称填 <code>HackStart</code>，粘贴 API Key，请求地址填 <code>https://ip2.hackstart.org</code>（<strong>不要加 /v1</strong>）。</li>
                    <li>保存启用后，<strong>完整退出并重启桌面端</strong>，发送下面这条只读指令验证联通。</li>
                  </ul>
                </div>
              </div>

              <CodeCard title="首次联通测试指令（只读测试，安全不改动你的任何文件）" code={FIRST_TEST_PROMPT} />

              <details className={styles.detailsBox}>
                <summary>
                  <span>查看 CC Switch 一键导入与手动配置实操截图（3 张）</span>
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

          {/* Section 4: Troubleshooting & Cost Control */}
          <section id="troubleshooting" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><AlertTriangle aria-hidden="true" />STEP 04 · TROUBLESHOOTING & BUDGET</p>
                <h2>第 4 步：5 分钟排错急救与省钱习惯</h2>
                <p className={styles.sectionDesc}>
                  配置报错时先别连续疯狂点重试。先在浏览器打开{' '}
                  <a href="https://ip2.hackstart.org/health" target="_blank" rel="noreferrer">
                    https://ip2.hackstart.org/health
                  </a>{' '}
                  确认网络畅通，再按下面 4 类高频原因 1 分钟解决。
                </p>
              </div>
            </div>

            <div className={styles.faqGrid}>
              <article className={styles.faqCard}>
                <h3><AlertTriangle aria-hidden="true" />401 / 认证失败</h3>
                <ul>
                  <li>检查 API Key 是否复制完整、首尾有没有不小心多粘了空格。</li>
                  <li>确认该 Key 在控制台处于“活跃”状态且未被误删。</li>
                  <li>确认 CC Switch 当前已点选激活 HackStart 配置。</li>
                </ul>
              </article>

              <article className={styles.faqCard}>
                <h3><AlertTriangle aria-hidden="true" />403 / 余额或权限受限</h3>
                <ul>
                  <li>创建 Key 时是否漏选了<strong>所属分组</strong>，或分组未包含该模型。</li>
                  <li>检查账户余额是否充足、是否给单把 Key 设了过低的消费上限。</li>
                  <li>检查是否误填了 IP 白名单导致换网络后被拦截。</li>
                </ul>
              </article>

              <article className={styles.faqCard}>
                <h3><AlertTriangle aria-hidden="true" />404 / 找不到模型</h3>
                <ul>
                  <li>Cherry Studio 填 <code>https://ip2.hackstart.org/v1</code>（报错出现 <code>/v1/v1</code> 则删掉末尾 <code>/v1</code>）。</li>
                  <li>Codex / CC Switch 必须填 <code>https://ip2.hackstart.org</code>（不要加 <code>/v1</code>）。</li>
                  <li>改完配置后务必<strong>彻底退出并重新打开软件</strong>才生效。</li>
                </ul>
              </article>

              <article className={styles.faqCard}>
                <h3><Zap aria-hidden="true" />职场人省钱 4 条好习惯</h3>
                <ul>
                  <li>给聊天软件、桌面助手、Bot 分别建独立 Key，并设置合理的月度预算上限。</li>
                  <li>批量整理几百份文档前，先拿 3 份样本试跑，确认格式满意再跑全量。</li>
                  <li>复杂方案先让 AI 输出大纲你点头后再写全文，少返工最省钱。</li>
                  <li>控制台没有调用记录 = 请求没发出去，优先检查接口地址与公司网络限制。</li>
                </ul>
              </article>
            </div>

            <div className={styles.panel}>
              <CodeCard title="进交流群求助时直接复制下面模板（切勿把 API Key 发群里）" code={SUPPORT_TEMPLATE} />
            </div>
          </section>

          {/* Section 5: Optional Advanced CLI & Mobile Remote Control (Collapsed by Default) */}
          <section id="advanced-remote" className={styles.section}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.stepLabel}><Smartphone aria-hidden="true" />OPTIONAL · ADVANCED WORKFLOWS</p>
                <h2>进阶选读：手机远程给家里电脑派活与命令行配置</h2>
                <p className={styles.sectionDesc}>
                  普通办公用户完成上面第 1~3 步已经足够顺手！如果你希望在通勤外出时用手机远程控制家里电脑干重活（T3 Code / Orca），或需要在终端里使用命令行版，可以展开下方进阶指南。
                </p>
              </div>
            </div>

            <div className={styles.panel}>
              <details className={styles.detailsBox}>
                <summary>
                  <span><Terminal size={16} aria-hidden="true" /> 展开查看：命令行底座（Codex CLI）配置步骤</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <div className={styles.detailsBody}>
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
                        title="1. 安装 Node.js 与命令行工具"
                        code={`# macOS 如未安装 Node.js：brew install node
npm install -g @openai/codex
codex --version
mkdir -p ~/.codex`}
                      />
                      <div className={styles.gridTwo}>
                        <CodeCard title="2. 编辑 ~/.codex/config.toml" code={CODEX_TOML_UNIX} />
                        <CodeCard
                          title="3. 编辑 ~/.codex/auth.json"
                          code={`${AUTH_JSON}\n\n# 或写入环境变量：\n# echo 'export OPENAI_API_KEY="sk-..."' >> ~/.zshrc && source ~/.zshrc`}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <CodeCard
                        title="1. 安装 Node.js 与命令行工具（PowerShell）"
                        code={`# 如未安装 Node.js：winget install OpenJS.NodeJS.LTS
npm install -g @openai/codex
codex --version
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\\.codex" | Out-Null`}
                      />
                      <div className={styles.gridTwo}>
                        <CodeCard title="2. 编辑 %userprofile%\\.codex\\config.toml" code={CODEX_TOML_WIN} />
                        <CodeCard
                          title="3. 编辑 %userprofile%\\.codex\\auth.json"
                          code={`${AUTH_JSON}\n\n# 或写入用户环境变量：\n# [Environment]::SetEnvironmentVariable("OPENAI_API_KEY", "sk-...", "User")`}
                        />
                      </div>
                    </>
                  )}
                </div>
              </details>

              <details className={styles.detailsBox}>
                <summary>
                  <span><Smartphone size={16} aria-hidden="true" /> 展开查看：用手机远程指挥家里电脑干活（T3 Code / Orca）</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <div className={styles.detailsBody}>
                  <p className={styles.sectionDesc}>
                    配好上方本机底座后，安装免费开源的 <strong>T3 Code</strong> 或 <strong>Orca</strong>，外出通勤时用手机扫码配对，就能随时给家里电脑派发批量整理文档、生成简报与定时巡检任务，完成时手机立刻收到提醒。
                  </p>
                  <div className={styles.gridTwo}>
                    <article className={styles.toolCard}>
                      <div className={styles.toolCardHead}>
                        <div>
                          <h4>T3 Code</h4>
                          <p>图形化多任务控制面板 + 手机/网页远控伴侣</p>
                        </div>
                      </div>
                      <CodeCard title="T3 Code 安装命令" code={T3_INSTALL_CMD} />
                      <div className={styles.toolFooter}>
                        <a className={styles.downloadLink} href="https://t3.codes/" target="_blank" rel="noreferrer">
                          访问 T3 Code 官网 <ExternalLink aria-hidden="true" />
                        </a>
                      </div>
                    </article>

                    <article className={styles.toolCard}>
                      <div className={styles.toolCardHead}>
                        <div>
                          <h4>Orca & Orca Mobile</h4>
                          <p>桌面多任务工作台 + 手机扫码远程监控提醒</p>
                        </div>
                      </div>
                      <CodeCard
                        title="Orca 上手 3 步"
                        code={`1. 前往 orca.dev 下载桌面端安装包
2. 打开工作目录，自动复用已配好的 HackStart 配置
3. 手机安装 Orca Mobile，扫描桌面端二维码即可远程派活`}
                      />
                      <div className={styles.toolFooter}>
                        <a className={styles.downloadLink} href="https://orca.dev/" target="_blank" rel="noreferrer">
                          访问 Orca 官网 <ExternalLink aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  </div>
                </div>
              </details>
            </div>

            {/* Bottom Next Steps */}
            <div className={styles.bottomCta}>
              <div>
                <h3>工具配好了，下一步立刻开始省时间！</h3>
                <p>
                  去浏览全套 {TOTAL_BOOK_COUNT} 本零技术实战小册（涵盖 Agent 权限与 10 大基础软件、Codex Skydive / Antigravity / Muse / Grok Bot / Orca / T3 Code、GitHub 高赞 Skill &amp; MCP、Office/PDF、电商指纹浏览器、外部音图视频 API 与 GPU 算力部署，每本均开放免费试读），或扫码进群获取安装答疑。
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
                  加入学员交流群
                </Link>
              </div>
            </div>
          </section>
        </main>
      </div>
    </Layout>
  );
}
