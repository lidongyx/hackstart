export type BookAccessMode = 'public' | 'member';

export type BookCategoryKey =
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
  {
    code: 'ai-ppt',
    docsPath: 'ai-ppt',
    title: 'AI 做可编辑 PPT 实战小册',
    summary: '零设计基础也能做出老板满意的汇报 PPT：涵盖主流 AI 工具横评、排版配色铁律、高复用提示词库与真正可编辑 PPTX 全链路交付。',
    category: 'Office 与 PDF 文档',
    categoryKey: 'office',
    position: 1,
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
    position: 2,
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
    position: 3,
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
    position: 4,
    chapterCount: 15,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'ai-data-viz',
    docsPath: 'ai-data-viz',
    title: 'AI 数据可视化与商业图表实战',
    summary: '把枯燥数字变成一页看懂的汇报大屏：覆盖图表选型与高级配色、AI 一键画业务流程图/架构图/信息图，以及零代码生成交互式 HTML 经营看板。',
    category: '视觉、图表与音视频',
    categoryKey: 'media',
    position: 5,
    chapterCount: 15,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'ai-visual-audio',
    docsPath: 'ai-visual-audio',
    title: 'AI 商业视觉设计与零出镜职场音视频',
    summary: '不会 PS 和剪辑也能出大片：公众号/小红书封面与海报批量出图、高清修复抠图、会议/播客音频降噪配音，以及 15 分钟把 PPT/录屏做成讲解视频。',
    category: '视觉、图表与音视频',
    categoryKey: 'media',
    position: 6,
    chapterCount: 15,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'ai-video-digital-human',
    docsPath: 'ai-video-digital-human',
    title: 'AI 短视频批量剪辑与数字人口播实战',
    summary: '解决不敢出镜与剪片太慢！覆盖爆款脚本去 AI 味、合规数字人克隆与多语种口型同步、剪映 AI 粗剪与 40:60 实景混剪及长视频一键切片。',
    category: '视觉、图表与音视频',
    categoryKey: 'media',
    position: 7,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-workflow',
    docsPath: 'ai-workflow',
    title: '零代码 AI 工作流实战（扣子 / Dify / n8n）',
    summary: '不会写代码也能搭自动化流水线！手把手用 Coze 扣子、Dify 与 n8n 搭建热点早报、自媒体一鱼多吃、智能售后分流、简历初筛与定制提案工作流。',
    category: '工作流、Bot 与自动化',
    categoryKey: 'agent',
    position: 8,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-bot-agents',
    docsPath: 'ai-bot-agents',
    title: 'AI Bot 与 7×24 随身数字员工实战',
    summary: '零技术吃透 OpenClaw、Manus、扣子空间与 Claude Cowork 选型与落地，接入微信/企微/飞书/钉钉，打造全天候定时巡检、主动汇报的随身数字员工。',
    category: '工作流、Bot 与自动化',
    categoryKey: 'agent',
    position: 9,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'codexstart',
    docsPath: 'codexstart',
    title: '零基础 AI 桌面助手：本地文件、网页与浏览器批处理',
    summary: '把 AI 从网页聊天框升级为电脑桌面管家：1 分钟批量重命名归档 500 份文件、批量处理本地文档、自动操作浏览器查资料填表与安装现成办公技能包。',
    category: '工作流、Bot 与自动化',
    categoryKey: 'agent',
    position: 10,
    chapterCount: 22,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'ai-nocode-tools',
    docsPath: 'ai-nocode-tools',
    title: '零代码用 AI 造业务小工具与营销落地页',
    summary: '不会写代码也能做线上工具！30 分钟用大白话做出交互式报价计算器、活动报名页、门店预约页、测评引流 H5 与离线数据分析器并一键免费上线。',
    category: '工作流、Bot 与自动化',
    categoryKey: 'agent',
    position: 11,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-content-marketing',
    docsPath: 'ai-content-marketing',
    title: 'AI 内容营销、小红书/公众号爆款与私域转化',
    summary: '零技术市场与运营增长手册：搭建爆款选题雷达、去 AI 味小红书图文与公众号长文排版、1 小时做出高价值引流钩子，跑通企微私域成交 SOP。',
    category: '营销、运营与增长',
    categoryKey: 'ecommerce',
    position: 12,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-ecommerce-ads',
    docsPath: 'ai-ecommerce-ads',
    title: 'AI 广告视觉、素材裂变与投放 ROI 复盘实战',
    summary: '面向品牌营销、商品运营与投放团队，打通评论差评挖卖点、主图与详情页批量出图、广告素材 1 裂变 20 及含退货与成本的真实 ROI 投放调优。',
    category: '营销、运营与增长',
    categoryKey: 'ecommerce',
    position: 13,
    chapterCount: 20,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-feishu-cli',
    docsPath: 'ai-feishu-cli',
    title: 'AI 与飞书零代码协同与办公自动化',
    summary: '优先零代码飞书多维表格 AI 与自动化推送，兼顾官方 lark-cli 进阶玩法，打通数据表、线上 HTML 可视化看板、私人早报通知与 9 大办公自动化项目。',
    category: '协同、知识库与管理',
    categoryKey: 'workflow',
    position: 14,
    chapterCount: 31,
    previewCount: 3,
    accessMode: 'member',
  },
  {
    code: 'codex-knowledge-base',
    docsPath: 'codex-knowledge-base',
    title: '打造个人与团队 AI 知识库工作台',
    summary: '告别吃灰收藏夹！用飞书知识库、NotebookLM、ima 与本地 Markdown + AI 搭建可检索、带出处溯源、持续复用的个人第二大脑与团队经验库。',
    category: '协同、知识库与管理',
    categoryKey: 'workflow',
    position: 15,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
  {
    code: 'ai-business-management',
    docsPath: 'ai-business-management',
    title: 'AI 团队管理、SOP 沉淀与经营效率实战',
    summary: '面向团队主管、运营与业务负责人：用零代码 AI 跑通客户背调与通话复盘、简历评分与面试题单、岗位 SOP 沉淀、团队日报汇总与现金流回款预警。',
    category: '协同、知识库与管理',
    categoryKey: 'workflow',
    position: 16,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
];

export const bookCategoryGroups = [
  {key: 'office' as const, label: 'Office 与 PDF 文档'},
  {key: 'media' as const, label: '视觉、图表与音视频'},
  {key: 'agent' as const, label: '工作流、Bot 与自动化'},
  {key: 'ecommerce' as const, label: '营销、运营与增长'},
  {key: 'workflow' as const, label: '协同、知识库与管理'},
];

export const TOTAL_BOOK_COUNT = bookCatalog.length;
export const TOTAL_CHAPTER_COUNT = bookCatalog.reduce((sum, book) => sum + book.chapterCount, 0);
export const TOTAL_PREVIEW_COUNT = bookCatalog.reduce((sum, book) => sum + book.previewCount, 0);

export function bookEntryPath(book: Pick<BookDefinition, 'docsPath'>) {
  return `/docs/${book.docsPath}/intro/`;
}
