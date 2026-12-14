export type BookAccessMode = 'public' | 'member';

export type BookCategoryKey =
  | 'office'
  | 'workflow'
  | 'agent'
  | 'ecommerce'
  | 'media'
  | 'industry';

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
  'integration',
  'usecase',
  'plugin-skill-handbook',
]);

export const bookCatalog: readonly BookDefinition[] = [
  {
    code: 'ai-ppt',
    docsPath: 'ai-ppt',
    title: 'AI 做 PPT 实战小册',
    summary: '面向零编程基础的职场人士与学校老师，涵盖主流 AI 工具与 GitHub PPT 技能横评、零基础美学排版、高复用提示词库与真正可编辑 PPTX 全链路方案。',
    category: 'AI 办公与职场提效',
    categoryKey: 'office',
    position: 1,
    chapterCount: 32,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'ai-excel-data',
    docsPath: 'ai-excel-data',
    title: 'AI 表格与职场数据分析',
    summary: '不用背复杂函数！从脏数据清洗、批量合表、大白话写公式、跨表自动对账到可视化经营简报，附销售、HR、财务、市场四大岗位端到端实战。',
    category: 'AI 办公与职场提效',
    categoryKey: 'office',
    position: 2,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'codex-office',
    docsPath: 'codex-office',
    title: 'AI 文档、会议与汇报提效',
    summary: '告别空洞“机器味”文案！覆盖会议纪要转行动项、高分周报与季度述职、100 页长文档与合同风险速读、高情商职场邮件与可复用办公 SOP。',
    category: 'AI 办公与职场提效',
    categoryKey: 'office',
    position: 3,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-feishu-cli',
    docsPath: 'ai-feishu-cli',
    title: 'AI 与飞书零基础办公自动化',
    summary: '兼顾零代码飞书多维表格 AI 与官方 lark-cli 双路线，手把手打通多维表格、线上 HTML 可视化看板、私人飞书定时通知与 9 大真实办公自动化项目。',
    category: 'AI 工作流与知识库',
    categoryKey: 'workflow',
    position: 4,
    chapterCount: 31,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'codex-knowledge-base',
    docsPath: 'codex-knowledge-base',
    title: '打造个人 AI 知识库与工作台',
    summary: '告别吃灰收藏夹！用飞书知识库、NotebookLM、ima 与本地 Markdown + AI 搭建可检索、有出处、可持续复用的第二大脑与内容生产弹药库。',
    category: 'AI 工作流与知识库',
    categoryKey: 'workflow',
    position: 5,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-workflow',
    docsPath: 'ai-workflow',
    title: '零代码 AI 工作流实战',
    summary: '不会写代码也能搭自动化流水线！手把手用 Coze 扣子、Dify 与 n8n 搭建热点早报、自媒体一鱼多吃、智能售后分流、简历初筛与定制提案工作流。',
    category: 'AI 工作流与知识库',
    categoryKey: 'workflow',
    position: 6,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'codexstart',
    docsPath: 'codexstart',
    title: '零基础上手 AI Agent：数字员工实战',
    summary: '从把 AI 当聊天框升级为指挥数字员工：涵盖工具选型与安全边界、四要素任务卡、Skill 与 MCP 技能扩展、文件与浏览器批处理及一人公司实战。',
    category: 'AI Agent 与最新 Bot',
    categoryKey: 'agent',
    position: 7,
    chapterCount: 22,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'codex-mastery',
    docsPath: 'codex-mastery',
    title: 'Codex 进阶实战与高频场景指南',
    summary: '面向已上手 Codex 的开发者与职场效率玩家，吃透 Worktree 并行、Review 审查、内置浏览器、Automations 定时、Subagents 协作与产品/代码/运营高频实战案例。',
    category: 'AI Agent 与最新 Bot',
    categoryKey: 'agent',
    position: 8,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'codex-plugins-skills',
    docsPath: 'codex-plugins-skills',
    title: 'Codex 插件、Skill 与 MCP 扩展实战',
    summary: '告别碎片文档！从生态全景、国内弱网本地 Zip 稳装、必备插件与王牌 Skill 组合拳，到亲手用 skill-creator / plugin-creator 打造团队可复用资产。',
    category: 'AI Agent 与最新 Bot',
    categoryKey: 'agent',
    position: 9,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-bot-agents',
    docsPath: 'ai-bot-agents',
    title: '最新 AI Bot 全景与 7×24 随身数字员工实战',
    summary: '零技术吃透 OpenClaw、Manus、扣子空间与 Claude Cowork 选型与落地，接入微信/企微/飞书/钉钉并配合 HackStart API，打造全天候主动干活的随身数字员工。',
    category: 'AI Agent 与最新 Bot',
    categoryKey: 'agent',
    position: 10,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-nocode-tools',
    docsPath: 'ai-nocode-tools',
    title: '零代码用 AI 造业务小工具与营销落地页',
    summary: '不会写代码也能做线上产品！30 分钟用大白话做出交互式报价计算器、活动报名页、门店预约页、测评引流 H5 与内部巡检看板并一键免费上线。',
    category: 'AI Agent 与最新 Bot',
    categoryKey: 'agent',
    position: 11,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-ecommerce-ads',
    docsPath: 'ai-ecommerce-ads',
    title: 'AI 电商视觉、素材裂变与智能投流实战',
    summary: '面向淘宝/抖店/小红书与独立站/TikTok/亚马逊卖家，打通差评挖痛点、商品图与高转化详情页批量出图、广告素材 1 裂变 20 及含退货率真实 ROI 投流调优。',
    category: 'AI 电商与跨境运营',
    categoryKey: 'ecommerce',
    position: 12,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-ecommerce-matrix',
    docsPath: 'ai-ecommerce-matrix',
    title: 'AI 电商多店矩阵：指纹浏览器与 RPA/Agent 自动化',
    summary: '严守平台合规与防关联红线，手把手打通 AdsPower/比特/紫鸟指纹浏览器隔离、AI 差异化多店铺货、影刀 RPA 与浏览器 Agent 巡检及多店库存与 ERP 自动对账。',
    category: 'AI 电商与跨境运营',
    categoryKey: 'ecommerce',
    position: 13,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-video-digital-human',
    docsPath: 'ai-video-digital-human',
    title: 'AI 短视频批量剪辑与数字人带货/IP 实战',
    summary: '解决不敢出镜与剪片太慢！覆盖爆款脚本拆解、合规数字人克隆与多语种口型同步、剪映 AI 粗剪与 40:60 实景混剪、长视频一键切片及多平台防限流日更。',
    category: 'AI 视频与内容营销',
    categoryKey: 'media',
    position: 14,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-content-marketing',
    docsPath: 'ai-content-marketing',
    title: 'AI 内容营销、小红书/公众号爆款与私域转化',
    summary: '零技术运营与商家增长手册：搭建爆款选题雷达、去 AI 味小红书图文与公众号长文排版、1 小时做出高价值引流钩子，并跑通企微/微信私域 SOP 与成交话术。',
    category: 'AI 视频与内容营销',
    categoryKey: 'media',
    position: 15,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-education',
    docsPath: 'ai-education',
    title: 'AI 高效教学、备课批改与家长辅导实战',
    summary: '面向学校老师、教培与家长：纸质试卷 OCR 数字化、分层教案与变式出题、作文批量三色批注、断网可用 HTML 互动课堂教具，以及家长苏格拉底式 AI 辅导。',
    category: 'AI 教育与团队管理',
    categoryKey: 'industry',
    position: 16,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-business-management',
    docsPath: 'ai-business-management',
    title: '老板与管理者的 AI 销售、招聘与日常管理',
    summary: '面向中小企业老板与业务主管：用 AI 跑通客户背调与通话复盘、24 小时销冠陪练、批量简历初筛与面试题单、团队 SOP 沉淀、日报自动汇总与回款现金流预警。',
    category: 'AI 教育与团队管理',
    categoryKey: 'industry',
    position: 17,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
];

export const bookCategoryGroups = [
  {key: 'office' as const, label: 'AI 办公与职场提效'},
  {key: 'workflow' as const, label: 'AI 工作流与知识库'},
  {key: 'agent' as const, label: 'AI Agent 与最新 Bot'},
  {key: 'ecommerce' as const, label: 'AI 电商与跨境运营'},
  {key: 'media' as const, label: 'AI 视频与内容营销'},
  {key: 'industry' as const, label: 'AI 教育与团队管理'},
];

export const TOTAL_BOOK_COUNT = bookCatalog.length;
export const TOTAL_CHAPTER_COUNT = bookCatalog.reduce((sum, book) => sum + book.chapterCount, 0);
export const TOTAL_PREVIEW_COUNT = bookCatalog.reduce((sum, book) => sum + book.previewCount, 0);

export function bookEntryPath(book: Pick<BookDefinition, 'docsPath'>) {
  return `/docs/${book.docsPath}/intro/`;
}
