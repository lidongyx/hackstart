import React, {useMemo, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Briefcase,
  Cable,
  CheckCircle2,
  Compass,
  Cpu,
  Layers,
  Megaphone,
  ShieldAlert,
  Sparkles,
  Video,
  Workflow,
  Wrench,
} from 'lucide-react';
import clsx from 'clsx';

import {TOTAL_BOOK_COUNT, TOTAL_CHAPTER_COUNT, TOTAL_PREVIEW_COUNT} from '@site/src/lib/bookCatalog';
import styles from './BotMapPage.module.css';

type ScenarioKey = 'all' | 'foundation' | 'office' | 'media' | 'agent' | 'ecommerce' | 'workflow';

type BotComparison = {
  name: string;
  badge: string;
  tagline: string;
  runtime: string;
  bestFor: string;
  domesticNote: string;
  bookLabel: string;
  bookHref: string;
};

type ScenarioPlaybook = {
  key: Exclude<ScenarioKey, 'all'>;
  categoryLabel: string;
  title: string;
  pain: string;
  stack: Array<{role: string; tools: string}>;
  pitfall: string;
  books: Array<{title: string; href: string}>;
  workshop?: {title: string; href: string};
};

const BOT_COMPARISONS: readonly BotComparison[] = [
  {
    name: 'OpenAI Codex（含最新 Skydive 实操电脑与浏览器）',
    badge: '桌面动手 + 浏览器首选',
    tagline: '基于 Sky 技术升级为 Skydive 实时屏幕与浏览器操控，同时具备内置浏览器、后台 Computer Use 与本地文件批处理能力',
    runtime: '本地 macOS / Windows 桌面端 + Codex Cloud',
    bestFor: '想让 AI 直接操作桌面软件与浏览器填表查数、批量处理本地文件夹/PDF/表格、封装外部音图视频 API 工具的职场人',
    domesticNote: '通过 HackStart API + CC Switch 即可稳定直连，配合基础装机工具链与 GitHub 高赞 Skill/MCP 战斗力倍增',
    bookLabel: '2026 顶配 AI Agent 与随身 Bot 实战',
    bookHref: '/docs/ai-nextgen-agents-bots/intro/',
  },
  {
    name: 'Gemini（Google Antigravity 多代理工作台）',
    badge: '多代理并行 + 交互验收',
    tagline: 'Agent-First 指挥中心，支持 Agent Manager 多代理并行分工、规划/执行双模型协作、内置浏览器验收与 Artifact 行内批注改稿',
    runtime: 'Antigravity 桌面应用 / IDE / CLI',
    bestFor: '需要把复杂汇报、方案、数据网页或音图视频工具拆成多路并行推进，并像老板批改方案一样随时审阅成品的人',
    domesticNote: '支持个人账号及 BYOK 自定义 API Key 接入；建议先配好本机 10 大基础软件以释放完整终端与浏览验收能力',
    bookLabel: '2026 顶配 AI Agent 与随身 Bot 实战',
    bookHref: '/docs/ai-nextgen-agents-bots/intro/',
  },
  {
    name: 'Meta Muse（独立 Secure VM 随身主动 Bot）',
    badge: '随身生活与小微业务 Bot',
    tagline: '运行在专属云端安全虚拟机里的个人主动代理，支持 WhatsApp/Messenger 与桌面手机端随时文字语音派活，内建 Sentinel 审批哨兵',
    runtime: '云端独立 Muse Secure VM（关闭电脑继续跑）',
    bestFor: '需要后台自动比价、理邮件、排日程、连接 Shopify/Canva/Notion 处理小微业务且重视凭证隔离的用户',
    domesticNote: '适合海外社媒与跨境小微业务场景；涉及发邮件、支付与对外发布时务必保留 Sentinel 强制人工审批闸门',
    bookLabel: '2026 顶配 AI Agent 与随身 Bot 实战',
    bookHref: '/docs/ai-nextgen-agents-bots/intro/',
  },
  {
    name: 'xAI Grok Bot（常驻云端电脑数字同事）',
    badge: '7×24 云端同事 + 定时 Routines',
    tagline: '为每位数字同事配备持久化云端 Linux 电脑、浏览器与文件空间，支持事件触发 Routines、多应用登录、参会与 Bot 间任务交接',
    runtime: 'xAI 持久化云端托管环境 + 桌面/手机端',
    bestFor: '需要跨时区 7×24 监控数据、自动跑定时例行巡检、自动进线上会议纪要与多 Bot 协同交接的团队与出海卖家',
    domesticNote: '云端长期保留登录态时切忌存超高敏财务主账号；优先搭配测试账号或只读权限并设置审批确认点',
    bookLabel: '2026 顶配 AI Agent 与随身 Bot 实战',
    bookHref: '/docs/ai-nextgen-agents-bots/intro/',
  },
  {
    name: 'Orca & T3 Code（桌面多 Agent 编排 + 手机远控台）',
    badge: '手机远程指挥家里电脑',
    tagline: '开源多 Agent 控制工作台：一个面板同时管 Codex、Claude Code 与 Gemini，并用手机端随时派活、看进度与点审批',
    runtime: '本机桌面/服务端 + iOS / Android / Web 远控端',
    bestFor: '通勤外出时也想让家里或办公室电脑继续跑批处理、巡店、生图视频脚本，并在手机实时收到完成提醒的人',
    domesticNote: 'Orca 强在桌面 Worktree 隔离与可视化 Diff；T3 Code 强在轻量多端同步与会话中途热切换模型',
    bookLabel: '2026 顶配 AI Agent 与随身 Bot 实战',
    bookHref: '/docs/ai-nextgen-agents-bots/intro/',
  },
  {
    name: '扣子空间 / Coze & OpenClaw（国内生态与微信/飞书 Bot）',
    badge: '国内直连 + 群聊落地',
    tagline: '扣子负责零代码可视化拖拽流水线，OpenClaw 负责自托管 7×24 心跳巡检，无缝接进飞书、企业微信与钉钉工作群',
    runtime: '云端零代码画布 / 本机或国内轻量云主机',
    bestFor: '主要在国内微信、企微、飞书、钉钉生态办公，希望零门槛搭早报、智能客服分流与待办催办的个人和中小团队',
    domesticNote: '国内网络直连最稳，配合 HackStart API 与每日预算上限可低成本长期稳定运行',
    bookLabel: 'AI Bot 与 7×24 随身数字员工实战',
    bookHref: '/docs/ai-bot-agents/intro/',
  },
];

const SCENARIO_PLAYBOOKS: readonly ScenarioPlaybook[] = [
  {
    key: 'foundation',
    categoryLabel: 'AI Agent 底座、生态与 Skill/MCP',
    title: '让 AI 真正动手的第一课：系统权限、10 大基础软件、顶配软件矩阵与 GitHub 高赞 Skill/MCP',
    pain: '装了 Codex 或 Antigravity 却总是报错“找不到命令 / 没权限读写 / 打不开网页 / 输出浓浓机器味”，不知道该先装什么基础软件、哪些高赞 Skill 和 MCP 值得装。',
    stack: [
      {role: '权限与 10 大基础底座', tools: 'Mac/Win 系统权限 + Homebrew/Winget、Node.js、Python/uv、Git、FFmpeg、LibreOffice、Pandoc、Poppler、Playwright'},
      {role: '顶配软件矩阵', tools: 'Codex（Skydive 实操电脑与浏览器）+ Gemini Antigravity + Meta Muse / Grok Bot + Orca / T3 Code 手机远控'},
      {role: 'GitHub 高赞 Skill & MCP', tools: 'ppt-master / OfficeCLI + humanizer（去 AI 味）+ antvis 图表 MCP + playwright-mcp / Firecrawl + context7'},
    ],
    pitfall: '开放系统权限前务必先建立专用工作沙盒目录、开启命令审批与只读优先原则；安装任何 GitHub 开源 Skill/MCP 前先做 5 步安全体检，绝不直接粘贴来历不明脚本。',
    books: [
      {title: 'AI Agent 权限配置与必装基础软件', href: '/docs/agent-foundation-setup/intro/'},
      {title: '2026 顶配 AI Agent 与随身 Bot 实战', href: '/docs/ai-nextgen-agents-bots/intro/'},
      {title: 'GitHub 高赞 Skill 与 MCP 精选实战', href: '/docs/github-skills-mcp-office/intro/'},
      {title: '零基础 AI 桌面助手批处理', href: '/docs/codexstart/intro/'},
    ],
    workshop: {title: '15 分钟配齐 AI Agent 系统权限与 10 大必装基础软件', href: '/docs/workshops/agent-env-bootstrap-audit/intro/'},
  },
  {
    key: 'office',
    categoryLabel: 'Office 与 PDF 文档',
    title: '高频日常办公：PPT、Excel 洗表对账、Word 汇报与 PDF 批量处理',
    pain: '天天加班调 PPT 排版、手工合 50 张表对账、一张张抄 PDF 发票金额、读百页合同标书抓不住重点。',
    stack: [
      {role: '做可编辑 PPT', tools: 'WPS AI / Gamma / ppt-master Skill + 结论先行大纲与版式规范'},
      {role: 'Excel 清洗对账', tools: 'Excel / WPS + OfficeCLI / 大模型写公式与批量合表 + 总量守恒复核'},
      {role: 'PDF 批量提数精读', tools: 'MinerU / Poppler / WPS OCR 还原表格 + AI 批量提取发票入表 + 带页码合同风险初筛'},
    ],
    pitfall: '不要把含客户手机号、底价、身份证的原始表格或合同直接上传公网工具；先按脱敏清单替换敏感列再交给 AI。',
    books: [
      {title: 'AI 做可编辑 PPT 实战小册', href: '/docs/ai-ppt/intro/'},
      {title: 'AI 表格与 Excel/WPS 数据分析', href: '/docs/ai-excel-data/intro/'},
      {title: 'AI 文档写作、会议纪要与汇报', href: '/docs/codex-office/intro/'},
      {title: 'AI 处理 PDF 全攻略', href: '/docs/ai-pdf/intro/'},
    ],
    workshop: {title: '10 分钟批量提取 50 份 PDF 发票与回单入 Excel', href: '/docs/workshops/ai-pdf-invoice-batch/intro/'},
  },
  {
    key: 'media',
    categoryLabel: '视觉、音视频与模型算力',
    title: '视觉音视频全栈：商业图表剪辑 + 外部音图视频 API 工具开发 + GPU 采购租赁与开源部署',
    pain: '网页端生图生视频排队慢还按月交高额会员费；批量出几十条商品图/多语种配音只能手点；想自己部署 ComfyUI/Flux/Wan/CosyVoice 却不知道买显卡还是租云 GPU。',
    stack: [
      {role: '商业视觉与职场剪辑', tools: 'AntV 图表/信息图 + 即梦/GPT Image + PPT 转配音视频 + 剪映 AI 与合规数字人'},
      {role: '外部 API 批量工作台', tools: 'Codex/Antigravity 对接 Fish Audio/MiniMax/OpenAI Audio、GPT Image/Flux、可灵/即梦/Veo API + FFmpeg 自动合片'},
      {role: 'GPU 算力与开源部署', tools: 'API vs AutoDL/RunPod/Vast.ai 租卡 vs 买 4090/Mac 成本账本 + ComfyUI/Flux/Wan FP8/CosyVoice 一键部署'},
    ],
    pitfall: '声音克隆与数字人必须取得本人明确授权；调用外部生成 API 必须设置单日消费熔断上限；租云 GPU 务必区分 Stop 与 Terminate 并配置空闲自动关机看门狗。',
    books: [
      {title: '零代码用 AI 开发音/图/视频 API 工作台', href: '/docs/ai-media-api-dev/intro/'},
      {title: '零基础 GPU 采购/租赁与开源模型部署', href: '/docs/ai-gpu-model-deploy/intro/'},
      {title: 'AI 数据可视化与商业图表实战', href: '/docs/ai-data-viz/intro/'},
      {title: 'AI 商业视觉设计与零出镜音视频', href: '/docs/ai-visual-audio/intro/'},
      {title: 'AI 短视频批量剪辑与数字人口播', href: '/docs/ai-video-digital-human/intro/'},
    ],
    workshop: {title: '30 分钟用 AI 调外部 API 做一个批量生图与图生视频小工作台', href: '/docs/workshops/ai-media-api-batch-studio/intro/'},
  },
  {
    key: 'agent',
    categoryLabel: '工作流、Bot 与零代码造工具',
    title: '从手工搬运到自动运转：零代码工作流 + 7×24 AI Bot + 零代码业务小工具',
    pain: '每天在聊天框里重复贴同一段提示词，关掉网页 AI 就停工；想做个交互报价器或活动报名页还得找外包。',
    stack: [
      {role: '零代码工作流', tools: '扣子 Coze / Dify / n8n（配合 n8n-mcp）搭起早报、内容一鱼多吃与智能客服分流'},
      {role: '7×24 随身 Bot', tools: 'OpenClaw / Muse / Grok Bot + 飞书/企微/钉钉/WhatsApp 定时巡检与主动催办'},
      {role: '零代码造小工具', tools: '30 分钟零代码生成交互报价器、活动报名页与离线数据分析页并免费上线'},
    ],
    pitfall: '给 Bot 开通权限时必须坚持“先只读后写入、先测试群后正式群、先设每日预算上限”，绝不裸奔自动群发。',
    books: [
      {title: '零代码 AI 工作流实战', href: '/docs/ai-workflow/intro/'},
      {title: 'AI Bot 与 7×24 随身数字员工', href: '/docs/ai-bot-agents/intro/'},
      {title: '零代码用 AI 造业务小工具与落地页', href: '/docs/ai-nocode-tools/intro/'},
    ],
    workshop: {title: '配置 Muse / Grok Bot 与 Orca / T3 Code 手机远程派活工作流', href: '/docs/workshops/muse-grok-orca-remote-bot/intro/'},
  },
  {
    key: 'ecommerce',
    categoryLabel: '电商、营销与增长运营',
    title: '电商与增长提效：指纹浏览器 + AI MCP 多店合规运营、去 AI 味爆款内容与广告复盘',
    pain: '多店铺多账号切换易误关联、每日跨平台巡店查差评耗光精力、小红书公众号机器味重没流量、广告素材测不快算不清真实毛利 ROI。',
    stack: [
      {role: '指纹浏览器 + AI MCP', tools: 'AdsPower / 比特浏览器 / 紫鸟 + 独立纯净 IP + 官方 MCP / Local API / Playwright 合规巡店与草稿预填'},
      {role: '电商高赞 Skill 选品', tools: 'eCommerce-Skills / review-analyzer-skill 22 维评论拆解 + 主图详情页批量视觉素材 + 保本 ROI 测算'},
      {role: '内容营销与私域转化', tools: 'humanizer 去 AI 味 + guizang-social-card / gzh-design-skill + 高价值引流钩子与企微跟进 SOP'},
    ],
    pitfall: '指纹浏览器仅用于合法多店防误关联隔离与团队协同，严禁刷单违规或绕过验证码；登录验证、改价、付款与正式发布必须交接人工确认。',
    books: [
      {title: '电商与社媒多账号 AI 实战：指纹浏览器 + MCP', href: '/docs/ai-ecommerce-fingerprint-browser/intro/'},
      {title: 'AI 内容营销、小红书/公众号与私域', href: '/docs/ai-content-marketing/intro/'},
      {title: 'AI 广告视觉、素材裂变与投放复盘', href: '/docs/ai-ecommerce-ads/intro/'},
    ],
    workshop: {title: '用指纹浏览器 + AI MCP 搭一套多店铺隔离与每日合规巡检流程', href: '/docs/workshops/fingerprint-browser-mcp-audit/intro/'},
  },
  {
    key: 'workflow',
    categoryLabel: '协同、知识库与团队管理',
    title: '团队提效与经验沉淀：飞书多维表格自动化、可溯源知识库与管理 SOP',
    pain: '收藏夹几百篇文章全吃灰、团队经验全在老员工脑子里、每天催进度收日报累垮、客户跟进和回款总滞后。',
    stack: [
      {role: '飞书协同自动化', tools: '飞书多维表格 AI 字段（零代码首选）+ 逾期自动提醒卡片 + 线上看板'},
      {role: '可溯源知识库', tools: 'NotebookLM（配合 anything-to-notebooklm）/ Obsidian + obsidian-skills / ima / 飞书知识库'},
      {role: '管理 SOP 与复盘', tools: '通话/会议录音自动复盘 + 岗位评分卡与简历初筛 + 现金流与经营周报'},
    ],
    pitfall: '团队知识库与简历/财务数据必须按权限分级隔离，对外演示或打卡前一律脱敏处理真实姓名、手机号与报价。',
    books: [
      {title: 'AI 与飞书零代码协同与办公自动化', href: '/docs/ai-feishu-cli/intro/'},
      {title: '打造个人与团队 AI 知识库工作台', href: '/docs/codex-knowledge-base/intro/'},
      {title: 'AI 团队管理、SOP 沉淀与经营效率', href: '/docs/ai-business-management/intro/'},
    ],
    workshop: {title: '用飞书多维表格 + AI 搭轻量客户跟进与自动提醒', href: '/docs/workshops/feishu-bitable-crm/intro/'},
  },
];

const QUICK_PATHS = [
  {
    tag: '第 1 步 · 装机与顶配底座',
    time: '今晚 1 小时配齐环境',
    route: '权限与 10 大基础软件 → Codex Skydive / Antigravity / Muse / Grok Bot → GitHub 高赞 Skill & MCP',
    cta: '先读《AI Agent 权限与基础软件》试读',
    href: '/docs/agent-foundation-setup/intro/',
  },
  {
    tag: '电商与多账号运营提效',
    time: '首周末直接跑通巡店与选品',
    route: '指纹浏览器 + AI MCP 隔离巡店 → 广告视觉与投放复盘 → 小红书/公众号私域转化',
    cta: '先读《指纹浏览器 + AI 自动化》试读',
    href: '/docs/ai-ecommerce-fingerprint-browser/intro/',
  },
  {
    tag: '音图视频 API 开发与 GPU 算力',
    time: '摆脱网页排队与高额订阅费',
    route: '音/图/视频外部 API 批量工作台 → GPU 采购租赁与 ComfyUI/Flux/Wan/CosyVoice 部署',
    cta: '先读《外部 API 音图视频工具开发》试读',
    href: '/docs/ai-media-api-dev/intro/',
  },
  {
    tag: 'Office 日常办公与团队协同',
    time: '明早立刻省下 2 小时加班',
    route: 'AI 做可编辑 PPT → AI 表格对账 / PDF 提数 → 飞书自动化与可溯源知识库',
    cta: '先读《AI 处理 PDF 全攻略》试读',
    href: '/docs/ai-pdf/intro/',
  },
] as const;

const FILTER_TABS: Array<{key: ScenarioKey; label: string; icon: React.ComponentType<React.SVGProps<SVGSVGElement>>}> = [
  {key: 'all', label: '全部场景', icon: Compass},
  {key: 'foundation', label: '底座与 Skill/MCP', icon: Cpu},
  {key: 'office', label: 'Office 与 PDF', icon: Briefcase},
  {key: 'media', label: '音视频与 GPU 算力', icon: Video},
  {key: 'agent', label: '工作流与 Bot', icon: Bot},
  {key: 'ecommerce', label: '电商与增长', icon: Megaphone},
  {key: 'workflow', label: '协同与管理', icon: Workflow},
];

export default function BotMapPage(): ReactNode {
  const [activeTab, setActiveTab] = useState<ScenarioKey>('all');

  const visiblePlaybooks = useMemo(
    () => (activeTab === 'all' ? SCENARIO_PLAYBOOKS : SCENARIO_PLAYBOOKS.filter((item) => item.key === activeTab)),
    [activeTab],
  );

  return (
    <Layout
      title="2026 职场 AI 工具与 Bot 选型地图（公开免费）"
      description="面向零技术职场人与业务运营的免费选型地图：横评 Codex Skydive、Gemini Antigravity、Meta Muse、xAI Grok Bot、Orca/T3 Code、扣子与 OpenClaw，覆盖 GitHub 高赞 Skill/MCP、指纹浏览器、外部音图视频 API 与 GPU 算力。">
      <div className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <div className={styles.heroBadgeRow}>
                <span className={styles.freePill}>
                  <Sparkles aria-hidden="true" />
                  公开免费 · 零技术速查
                </span>
                <span className={styles.stackPill}>
                  <Compass aria-hidden="true" />
                  2026 顶配 AI Agent 与 Bot 全景
                </span>
              </div>
              <h1>2026 职场 AI 工具与 Bot 选型地图</h1>
              <p className={styles.heroLead}>
                市面上的 AI 工具每天都在更新：<strong>Codex（最新 Skydive 实操电脑与浏览器）、Gemini（Antigravity）、Meta Muse、xAI Grok Bot、Orca / T3 Code、扣子与 OpenClaw</strong>，还有 GitHub 高赞 Skill/MCP、电商指纹浏览器、外部音图视频 API 与云端 GPU 到底怎么搭配才不花冤枉钱？这一页按 6 大核心场景帮你 30 秒配齐黄金组合，直连全站 {TOTAL_BOOK_COUNT} 本实战小册（开放 {TOTAL_PREVIEW_COUNT} 节免费试读）。
              </p>
              <div className={styles.heroActions}>
                <a className={styles.primaryBtn} href="#scenario-guide">
                  按 6 大场景配工具
                  <ArrowRight aria-hidden="true" />
                </a>
                <Link className={styles.secondaryBtn} to="/docs/integration/intro/">
                  <Cable aria-hidden="true" />
                  权限/装机与 API 配置
                </Link>
                <Link className={styles.secondaryBtn} to="/book/">
                  <BookOpen aria-hidden="true" />
                  浏览全部 {TOTAL_BOOK_COUNT} 本小册
                </Link>
              </div>
            </div>

            <aside className={styles.heroCard} aria-label="选型三原则">
              <h2>零基础配齐 AI 工具栈的 3 条铁律</h2>
              <ul>
                <li>
                  <CheckCircle2 aria-hidden="true" />
                  <span><strong>先打好权限与基础软件底座：</strong>想让 Codex / Antigravity 真正替你处理 PDF、剪视频、开网页，先开好安全沙盒权限并装齐 10 大基础工具链。</span>
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" />
                  <span><strong>桌面动手 + 云端常驻 + 手机远控合理分工：</strong>本地批处理与操控电脑用 Codex Skydive / Antigravity，7×24 云端待命用 Muse / Grok Bot / OpenClaw，手机派活用 Orca / T3 Code。</span>
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" />
                  <span><strong>预算限额与人工审批放第一位：</strong>指纹浏览器运营、API 批量生成与云 GPU 租赁务必设消费上限、自动关机与人工放行闸门。</span>
                </li>
              </ul>
            </aside>
          </div>
        </section>

        <main className={styles.main}>
          <section className={styles.section} aria-labelledby="bot-matrix-title">
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.sectionEyebrow}>01 · 2026 顶配 AI AGENT 与随身 BOT 横评</p>
                <h2 id="bot-matrix-title">六大推荐 AI 软件与 Bot 怎么选、怎么搭？</h2>
              </div>
              <p className={styles.sectionDesc}>
                不要问“哪一个 AI 能通吃全部”，关键看你需要操控本机桌面浏览器、多代理并行交付、云端 7×24 自动待命，还是手机随时指挥家里电脑。
              </p>
            </div>

            <div className={styles.botGrid}>
              {BOT_COMPARISONS.map((bot) => (
                <article className={styles.botCard} key={bot.name}>
                  <div className={styles.botCardHead}>
                    <h3>{bot.name}</h3>
                    <span className={styles.botBadge}>{bot.badge}</span>
                  </div>
                  <p className={styles.botTagline}>{bot.tagline}</p>
                  <dl className={styles.botMeta}>
                    <div>
                      <dt>运行位置</dt>
                      <dd>{bot.runtime}</dd>
                    </div>
                    <div>
                      <dt>最适合谁</dt>
                      <dd>{bot.bestFor}</dd>
                    </div>
                    <div>
                      <dt>落地与避坑提示</dt>
                      <dd>{bot.domesticNote}</dd>
                    </div>
                  </dl>
                  <Link className={styles.botLink} to={bot.bookHref}>
                    <BookOpen aria-hidden="true" />
                    <span>配套小册：{bot.bookLabel}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </section>

          <section className={styles.section} id="scenario-guide" aria-labelledby="scenario-guide-title">
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.sectionEyebrow}>02 · 按 6 大核心场景配工具链</p>
                <h2 id="scenario-guide-title">对号入座：你的工作与业务该怎么搭 AI 组合拳？</h2>
              </div>
              <p className={styles.sectionDesc}>
                点击下方能力模块筛选，直接拿走现成的软件与 Skill/MCP 搭配清单、避坑红线、对应小册与实战 Workshop。
              </p>
            </div>

            <div className={styles.filterBar} role="tablist" aria-label="职场效率场景筛选">
              {FILTER_TABS.map(({key, label, icon: Icon}) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === key}
                  className={clsx(styles.filterBtn, activeTab === key && styles.filterBtnActive)}
                  onClick={() => setActiveTab(key)}>
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className={styles.playbookList}>
              {visiblePlaybooks.map((item) => (
                <article className={styles.playbookCard} data-group={item.key} key={item.key}>
                  <div className={styles.playbookTop}>
                    <span className={styles.playbookTag}>{item.categoryLabel}</span>
                    <h3>{item.title}</h3>
                    <p className={styles.playbookPain}><strong>典型痛点：</strong>{item.pain}</p>
                  </div>

                  <div className={styles.stackGrid}>
                    {item.stack.map((slot) => (
                      <div className={styles.stackBox} key={slot.role}>
                        <span>{slot.role}</span>
                        <p>{slot.tools}</p>
                      </div>
                    ))}
                  </div>

                  <div className={styles.pitfallBox}>
                    <ShieldAlert aria-hidden="true" />
                    <div>
                      <strong>安全、合规与防踩坑提醒：</strong>
                      <span>{item.pitfall}</span>
                    </div>
                  </div>

                  <div className={styles.playbookFooter}>
                    <div className={styles.bookPills}>
                      {item.books.map((book) => (
                        <Link key={book.href} className={styles.bookPill} to={book.href}>
                          <BookOpen aria-hidden="true" />
                          <span>{book.title}</span>
                          <ArrowUpRight aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                    {item.workshop && (
                      <Link className={styles.workshopPill} to={item.workshop.href}>
                        <Wrench aria-hidden="true" />
                        <span>配套 Workshop：{item.workshop.title}</span>
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className={styles.section} aria-labelledby="quick-path-title">
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.sectionEyebrow}>03 · 30 秒决定今天先看哪一本</p>
                <h2 id="quick-path-title">4 条零基础周末速通路线</h2>
              </div>
              <p className={styles.sectionDesc}>
                全站共 {TOTAL_BOOK_COUNT} 本实战小册（{TOTAL_CHAPTER_COUNT} 节），每本前 2~3 节均免费开放试读，不用焦虑学不完，先挑最能立刻省时间的那一条线开干。
              </p>
            </div>

            <div className={styles.pathGrid}>
              {QUICK_PATHS.map((path) => (
                <Link className={styles.pathCard} key={path.tag} to={path.href}>
                  <div className={styles.pathMeta}>
                    <span>{path.tag}</span>
                    <small>{path.time}</small>
                  </div>
                  <p className={styles.pathRoute}>{path.route}</p>
                  <span className={styles.pathCta}>
                    {path.cta}
                    <ArrowRight aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className={styles.bottomCta} aria-label="下一步行动">
            <div>
              <h2>选好路线了？现在就免费跑通第一步</h2>
              <p>
                先花 5 分钟看一页装机与配置指南把权限、基础软件和 API 配好，或直接进小册目录试读 {TOTAL_PREVIEW_COUNT} 节免费实操章节；遇到安装问题可扫码进交流群。
              </p>
            </div>
            <div className={styles.bottomCtaActions}>
              <Link className={styles.primaryBtn} to="/book/">
                <Layers aria-hidden="true" />
                浏览全部 {TOTAL_BOOK_COUNT} 本实战小册
              </Link>
              <Link className={styles.secondaryBtn} to="/docs/integration/intro/">
                <Workflow aria-hidden="true" />
                免费装机与 API 配置指南
              </Link>
            </div>
          </section>
        </main>
      </div>
    </Layout>
  );
}
