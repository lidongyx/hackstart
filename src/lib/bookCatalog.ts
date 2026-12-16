export type BookAccessMode = 'public' | 'member';

export type BookCategoryKey =
  | 'foundation'
  | 'office'
  | 'media'
  | 'agent'
  | 'ecommerce'
  | 'workflow';

export type BookDefinition = {
  code: string;
  docsPath: string;
  title: string;
  summary: string;
  category: string;
  categoryKey: BookCategoryKey;
  position: number;
  chapterCount: number;
  previewCount: number;
  accessMode: BookAccessMode;
};

export const RETIRED_COURSE_CODES = new Set([
  'codex-video-editing',
  'codex-image-generation',
  'codex-video-production',
  'codex-3d-modeling',
  'codex-game-development',
  'codex-mastery',
  'codex-plugins-skills',
  'ai-education',
  'ai-ecommerce-matrix',
  'integration',
  'usecase',
  'plugin-skill-handbook',
]);

export const bookCatalog: readonly BookDefinition[] = [
  // 1. AI Agent 底座、生态与 Skill/MCP（4 本）
  {
    code: 'agent-foundation-setup',
    docsPath: 'agent-foundation-setup',
    title: 'AI Agent 权限配置与必装基础软件实战指南',
    summary: '发挥 Codex、Antigravity 等 AI Agent 动手能力的第一课：讲透 Mac/Win 系统权限授权、安全沙盒护栏，以及 Homebrew/Node/Python/FFmpeg/LibreOffice/Playwright 等 10 大基础软件一键装机与自检。',
    category: 'AI Agent 底座、生态与 Skill/MCP',
    categoryKey: 'foundation',
    position: 1,
    chapterCount: 15,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'ai-nextgen-agents-bots',
    docsPath: 'ai-nextgen-agents-bots',
    title: '2026 顶配 AI Agent 与随身 Bot 实战（Codex Skydive / Antigravity / Muse / Grok Bot / Orca / T3 Code）',
    summary: '吃透 2026 最强 AI 软件矩阵：Codex（最新 Skydive 实时操盘电脑与控制浏览器）、Gemini（Google Antigravity 多代理工作台）、Meta Muse Bot、xAI Grok Bot 以及 Orca 与 T3 Code 桌面/手机远控闭环。',
    category: 'AI Agent 底座、生态与 Skill/MCP',
    categoryKey: 'foundation',
    position: 2,
    chapterCount: 15,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'github-skills-mcp-office',
    docsPath: 'github-skills-mcp-office',
    title: 'GitHub 高赞 Skill 与 MCP 精选实战：办公、知识库与网页自动化',
    summary: '基于 GitHub 高赞开源 Skill 与 MCP 分类精选，覆盖 PPT/Office、去 AI 味写作、Obsidian/NotebookLM 知识蒸馏、Playwright/Firecrawl 网页自动化与营销电商技能包的国内稳装与组合实战。',
    category: 'AI Agent 底座、生态与 Skill/MCP',
    categoryKey: 'foundation',
    position: 3,
    chapterCount: 15,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'codexstart',
    docsPath: 'codexstart',
    title: '零基础 AI 桌面助手：本地文件、网页与浏览器批处理',
    summary: '把 AI 从网页聊天框升级为电脑桌面管家：1 分钟批量重命名归档 500 份文件、批量处理本地文档、自动操作浏览器查资料填表与安装现成办公技能包。',
    category: 'AI Agent 底座、生态与 Skill/MCP',
    categoryKey: 'foundation',
    position: 4,
    chapterCount: 22,
    previewCount: 3,
    accessMode: 'member',
  },

  // 2. Office 与 PDF 文档（4 本）
  {
    code: 'ai-ppt',
    docsPath: 'ai-ppt',
    title: 'AI 做可编辑 PPT 实战小册',
    summary: '零设计基础也能做出老板满意的汇报 PPT：涵盖主流 AI 工具横评、排版配色铁律、高复用提示词库与真正可编辑 PPTX 全链路交付。',
    category: 'Office 与 PDF 文档',
    categoryKey: 'office',
    position: 5,
    chapterCount: 32,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'ai-excel-data',
    docsPath: 'ai-excel-data',
    title: 'AI 表格与 Excel/WPS 数据分析实战',
    summary: '不用背复杂函数！从脏数据清洗、批量合表、大白话写公式、跨表自动对账到经营简报，附销售、HR、财务、市场四大岗位端到端实战。',
    category: 'Office 与 PDF 文档',
    categoryKey: 'office',
    position: 6,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'codex-office',
    docsPath: 'codex-office',
    title: 'AI 文档写作、会议纪要与汇报提效',
    summary: '告别空洞“机器味”文案！覆盖会议录音转行动项、高分周报与季度述职、长方案与合同风险初筛、高情商职场邮件与可复用办公 SOP。',
    category: 'Office 与 PDF 文档',
    categoryKey: 'office',
    position: 7,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-pdf',
    docsPath: 'ai-pdf',
    title: 'AI 处理 PDF 全攻略：OCR 识别、批量提数与百页精读',
    summary: '彻底攻克职场 PDF 顽疾：扫描件与复杂表格无损还原 Word/Excel、100 份发票回单一键入表、百页研报合同带页码溯源精读与保版式翻译。',
    category: 'Office 与 PDF 文档',
    categoryKey: 'office',
    position: 8,
    chapterCount: 15,
    previewCount: 3,
    accessMode: 'member',
  },

  // 3. 视觉、音视频与模型算力（5 本）
  {
    code: 'ai-data-viz',
    docsPath: 'ai-data-viz',
    title: 'AI 数据可视化与商业图表实战',
    summary: '把枯燥数字变成一页看懂的汇报大屏：覆盖图表选型与高级配色、AI 一键画业务流程图/架构图/信息图，以及零代码生成交互式 HTML 经营看板。',
    category: '视觉、音视频与模型算力',
    categoryKey: 'media',
    position: 9,
    chapterCount: 15,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'ai-visual-audio',
    docsPath: 'ai-visual-audio',
    title: 'AI 商业视觉设计与零出镜职场音视频',
    summary: '不会 PS 和剪辑也能出大片：公众号/小红书封面与海报批量出图、高清修复抠图、会议/播客音频降噪配音，以及 15 分钟把 PPT/录屏做成讲解视频。',
    category: '视觉、音视频与模型算力',
    categoryKey: 'media',
    position: 10,
    chapterCount: 15,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'ai-video-digital-human',
    docsPath: 'ai-video-digital-human',
    title: 'AI 短视频批量剪辑与数字人口播实战',
    summary: '解决不敢出镜与剪片太慢！覆盖爆款脚本去 AI 味、合规数字人克隆与多语种口型同步、剪映 AI 粗剪与 40:60 实景混剪及长视频一键切片。',
    category: '视觉、音视频与模型算力',
    categoryKey: 'media',
    position: 11,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-media-api-dev',
    docsPath: 'ai-media-api-dev',
    title: '零代码用 AI 开发音/图/视频工具：外部 API 接入与批量生产工作台',
    summary: '告别网页端排队与逐条点选！让 Codex 与 Antigravity 帮你对接音频、图像、视频外部 API，30 分钟搭出批量配音字幕机、主图套图工坊与异步图生视频本地网页工作台。',
    category: '视觉、音视频与模型算力',
    categoryKey: 'media',
    position: 12,
    chapterCount: 15,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'ai-gpu-model-deploy',
    docsPath: 'ai-gpu-model-deploy',
    title: '零基础 GPU 采购/租赁与开源音图视频模型部署实战',
    summary: '算清调 API、租云 GPU 与买本地显卡/Mac 的真实成本账本！手把手教你选 AutoDL/RunPod/Vast.ai，用 AI 一键部署 ComfyUI、Flux、Wan 视频与 CosyVoice 语音并配齐防忘记关机护栏。',
    category: '视觉、音视频与模型算力',
    categoryKey: 'media',
    position: 13,
    chapterCount: 15,
    previewCount: 3,
    accessMode: 'member',
  },

  // 4. 工作流、Bot 与零代码造工具（3 本）
  {
    code: 'ai-workflow',
    docsPath: 'ai-workflow',
    title: '零代码 AI 工作流实战（扣子 / Dify / n8n）',
    summary: '不会写代码也能搭自动化流水线！手把手用 Coze 扣子、Dify 与 n8n 搭建热点早报、自媒体一鱼多吃、智能售后分流、简历初筛与定制提案工作流。',
    category: '工作流、Bot 与零代码造工具',
    categoryKey: 'agent',
    position: 14,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-bot-agents',
    docsPath: 'ai-bot-agents',
    title: 'AI Bot 与 7×24 随身数字员工实战',
    summary: '零技术吃透 OpenClaw、Manus、扣子空间与 Claude Cowork 选型与落地，接入微信/企微/飞书/钉钉，打造全天候定时巡检、主动汇报的随身数字员工。',
    category: '工作流、Bot 与零代码造工具',
    categoryKey: 'agent',
    position: 15,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-nocode-tools',
    docsPath: 'ai-nocode-tools',
    title: '零代码用 AI 造业务小工具与营销落地页',
    summary: '不会写代码也能做线上工具！30 分钟用大白话做出交互式报价计算器、活动报名页、门店预约页、测评引流 H5 与离线数据分析器并一键免费上线。',
    category: '工作流、Bot 与零代码造工具',
    categoryKey: 'agent',
    position: 16,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },

  // 5. 电商、营销与增长运营（3 本）
  {
    code: 'ai-ecommerce-fingerprint-browser',
    docsPath: 'ai-ecommerce-fingerprint-browser',
    title: '电商与社媒多账号 AI 实战：指纹浏览器 + Agent/MCP 自动化运营',
    summary: '面向电商卖家、跨境店铺与多账号运营团队：讲透 AdsPower/比特/紫鸟等指纹浏览器环境隔离与纯净 IP 配置，通过官方 MCP、Local API 与 RPA 让 AI 合规接管每日巡店、选品分析与草稿预填。',
    category: '电商、营销与增长运营',
    categoryKey: 'ecommerce',
    position: 17,
    chapterCount: 15,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'ai-content-marketing',
    docsPath: 'ai-content-marketing',
    title: 'AI 内容营销、小红书/公众号爆款与私域转化',
    summary: '零技术市场与运营增长手册：搭建爆款选题雷达、去 AI 味小红书图文与公众号长文排版、1 小时做出高价值引流钩子，跑通企微私域成交 SOP。',
    category: '电商、营销与增长运营',
    categoryKey: 'ecommerce',
    position: 18,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-ecommerce-ads',
    docsPath: 'ai-ecommerce-ads',
    title: 'AI 广告视觉、素材裂变与投放 ROI 复盘实战',
    summary: '面向品牌营销、商品运营与投放团队，打通评论差评挖卖点、主图与详情页批量出图、广告素材 1 裂变 20 及含退货与成本的真实 ROI 投放调优。',
    category: '电商、营销与增长运营',
    categoryKey: 'ecommerce',
    position: 19,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },

  // 6. 协同、知识库与团队管理（3 本）
  {
    code: 'ai-feishu-cli',
    docsPath: 'ai-feishu-cli',
    title: 'AI 与飞书零代码协同与办公自动化',
    summary: '优先零代码飞书多维表格 AI 与自动化推送，兼顾官方 lark-cli 进阶玩法，打通数据表、线上 HTML 可视化看板、私人早报通知与 9 大办公自动化项目。',
    category: '协同、知识库与团队管理',
    categoryKey: 'workflow',
    position: 20,
    chapterCount: 31,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'codex-knowledge-base',
    docsPath: 'codex-knowledge-base',
    title: '打造个人与团队 AI 知识库工作台',
    summary: '告别吃灰收藏夹！用飞书知识库、NotebookLM、ima 与本地 Markdown + AI 搭建可检索、带出处溯源、持续复用的个人第二大脑与团队经验库。',
    category: '协同、知识库与团队管理',
    categoryKey: 'workflow',
    position: 21,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-business-management',
    docsPath: 'ai-business-management',
    title: 'AI 团队管理、SOP 沉淀与经营效率实战',
    summary: '面向团队主管、运营与业务负责人：用零代码 AI 跑通客户背调与通话复盘、简历评分与面试题单、岗位 SOP 沉淀、团队日报汇总与现金流回款预警。',
    category: '协同、知识库与团队管理',
    categoryKey: 'workflow',
    position: 22,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
];

export const bookCategoryGroups = [
  {key: 'foundation' as const, label: 'AI Agent 底座、生态与 Skill/MCP'},
  {key: 'office' as const, label: 'Office 与 PDF 文档'},
  {key: 'media' as const, label: '视觉、音视频与模型算力'},
  {key: 'agent' as const, label: '工作流、Bot 与零代码造工具'},
  {key: 'ecommerce' as const, label: '电商、营销与增长运营'},
  {key: 'workflow' as const, label: '协同、知识库与团队管理'},
];

export const TOTAL_BOOK_COUNT = bookCatalog.length;
export const TOTAL_CHAPTER_COUNT = bookCatalog.reduce((sum, book) => sum + book.chapterCount, 0);
export const TOTAL_PREVIEW_COUNT = bookCatalog.reduce((sum, book) => sum + book.previewCount, 0);

export function bookEntryPath(book: Pick<BookDefinition, 'docsPath'>) {
  return `/docs/${book.docsPath}/intro/`;
}
