export type DocLibrarySection = string;

export const docLibrarySections: Record<DocLibrarySection, {
  label: string;
  title: string;
  description: string;
  introPath: string;
}> = {
  'agent-foundation-setup': {
    label: 'AI Agent 权限配置与必装基础软件实战指南',
    title: 'AI Agent 权限配置与必装基础软件实战指南',
    description: '零基础玩转 Codex、Antigravity 等 AI Agent 的必修底座课：讲透 Mac/Windows 系统权限授权、安全沙盒护栏，以及 10 大必装基础软件的一键装机与自检方法。',
    introPath: '/docs/agent-foundation-setup/intro/',
  },
  'ai-nextgen-agents-bots': {
    label: '2026 顶配 AI Agent 与随身 Bot 实战（Codex Skydive / Antigravity / Muse / Grok Bot / Orca / T3 Code）',
    title: '2026 顶配 AI Agent 与随身 Bot 实战（Codex Skydive / Antigravity / Muse / Grok Bot / Orca / T3 Code）',
    description: '一站式吃透 2026 最强 AI 动手软件与常驻 Bot 生态：涵盖 Codex（最新 Skydive 实时操作电脑与浏览器）、Gemini（Antigravity）、Meta Muse Bot、xAI Grok Bot 以及 Orca 与 T3 Code 远控工作台。',
    introPath: '/docs/ai-nextgen-agents-bots/intro/',
  },
  'github-skills-mcp-office': {
    label: 'GitHub 高赞 Skill 与 MCP 精选实战：办公、知识库与网页自动化',
    title: 'GitHub 高赞 Skill 与 MCP 精选实战：办公、知识库与网页自动化',
    description: '结合 GitHub 高赞开源 Skill 与 MCP 仓库，按办公 PPT/Office、写作去 AI 味、知识蒸馏、浏览器自动化与营销电商五大分类手把手教零基础职场人筛选、国内稳装与组合落地。',
    introPath: '/docs/github-skills-mcp-office/intro/',
  },
  codexstart: {
    label: '零基础 AI 桌面助手：本地文件、网页与浏览器批处理',
    title: '零基础 AI 桌面助手：本地文件、网页与浏览器批处理',
    description: '面向不懂技术的职场人士，把 AI 变成电脑桌面管家：批量重命名归档 500 份文件、PDF/Word 批处理、自动操作浏览器查资料截图及安装现成办公技能包。',
    introPath: '/docs/codexstart/intro/',
  },
  'ai-ppt': {
    label: 'AI 做可编辑 PPT 实战小册',
    title: 'AI 做可编辑 PPT 实战小册',
    description: '面向零设计基础的职场人士，从主流 AI 工具横评、精美排版方法、高复用提示词到真正可编辑 PPTX 交付的一站式实战指南。',
    introPath: '/docs/ai-ppt/intro/',
  },
  'ai-excel-data': {
    label: 'AI 表格与 Excel/WPS 数据分析实战',
    title: 'AI 表格与 Excel/WPS 数据分析实战',
    description: '面向零公式基础与不懂代码的职场人士，系统掌握 AI 洗表、跨表对账、大白话写公式、可视化简报与销售/HR/财务/市场四大岗位实战。',
    introPath: '/docs/ai-excel-data/intro/',
  },
  'codex-office': {
    label: 'AI 文档写作、会议纪要与汇报提效',
    title: 'AI 文档写作、会议纪要与汇报提效',
    description: '面向职场办公人士与团队主管，用 AI 彻底搞定会议纪要、周报述职、长方案与合同风险初筛、高情商邮件与可复用办公 SOP。',
    introPath: '/docs/codex-office/intro/',
  },
  'ai-pdf': {
    label: 'AI 处理 PDF 全攻略：OCR 识别、批量提数与百页精读',
    title: 'AI 处理 PDF 全攻略：OCR 识别、批量提数与百页精读',
    description: '彻底攻克职场 PDF 顽疾：扫描件与复杂表格无损还原 Word/Excel、100 份发票回单一键入表、百页研报与合同带页码溯源精读及保版式翻译。',
    introPath: '/docs/ai-pdf/intro/',
  },
  'ai-data-viz': {
    label: 'AI 数据可视化与商业图表实战',
    title: 'AI 数据可视化与商业图表实战',
    description: '零设计基础也能做出老板一眼看懂的商业图表、业务流程图、组织架构图、一页纸信息图，以及可筛选下钻的交互式 HTML 经营大屏。',
    introPath: '/docs/ai-data-viz/intro/',
  },
  'ai-visual-audio': {
    label: 'AI 商业视觉设计与零出镜职场音视频',
    title: 'AI 商业视觉设计与零出镜职场音视频',
    description: '面向不会 PS 和剪辑的职场人与运营，打通海报封面与信息图设计、智能抠图修图、会议/播客音频降噪配音及 PPT/录屏一键转讲解视频工作流。',
    introPath: '/docs/ai-visual-audio/intro/',
  },
  'ai-video-digital-human': {
    label: 'AI 短视频批量剪辑与数字人口播实战',
    title: 'AI 短视频批量剪辑与数字人口播实战',
    description: '面向不想频繁出镜的职场创作者、门店与运营团队，打通爆款脚本拆解、合规数字人克隆、剪映 AI 粗剪与 B-roll 混剪及长视频一键切片日更工作流。',
    introPath: '/docs/ai-video-digital-human/intro/',
  },
  'ai-media-api-dev': {
    label: '零代码用 AI 开发音/图/视频工具：外部 API 接入与批量生产工作台',
    title: '零代码用 AI 开发音/图/视频工具：外部 API 接入与批量生产工作台',
    description: '面向零编程基础的创作者、电商与小团队，用 Codex/Antigravity 对接音频、图像、视频外部 API，亲手做出批量配音字幕机、主图套图工坊与异步图生视频本地网页工作台。',
    introPath: '/docs/ai-media-api-dev/intro/',
  },
  'ai-gpu-model-deploy': {
    label: '零基础 GPU 采购/租赁与开源音图视频模型部署实战',
    title: '零基础 GPU 采购/租赁与开源音图视频模型部署实战',
    description: '算清调 API、租云 GPU 与买本地显卡/Mac 的真实成本账本，手把手教你租赁 AutoDL/RunPod/Vast.ai 并用 AI 一键部署 ComfyUI、Flux、Wan 与 CosyVoice 开源模型。',
    introPath: '/docs/ai-gpu-model-deploy/intro/',
  },
  'ai-workflow': {
    label: '零代码 AI 工作流实战（扣子 / Dify / n8n）',
    title: '零代码 AI 工作流实战（扣子 / Dify / n8n）',
    description: '不会写代码也能搭自动化流水线！手把手用 Coze 扣子、Dify 与 n8n 搭建热点早报、自媒体一鱼多吃、智能售后分流、简历初筛与定制提案工作流。',
    introPath: '/docs/ai-workflow/intro/',
  },
  'ai-bot-agents': {
    label: 'AI Bot 与 7×24 随身数字员工实战',
    title: 'AI Bot 与 7×24 随身数字员工实战',
    description: '面向零技术基础的职场人与效率玩家，讲透 OpenClaw、Manus、扣子空间与 Claude Cowork 等主流 AI Bot 选型，接入微信、企微、飞书与钉钉打造 7×24 主动干活的数字员工。',
    introPath: '/docs/ai-bot-agents/intro/',
  },
  'ai-nocode-tools': {
    label: '零代码用 AI 造业务小工具与营销落地页',
    title: '零代码用 AI 造业务小工具与营销落地页',
    description: '专为零编程基础的运营、销售、市场与业务团队打造，30 分钟用大白话做出交互式报价计算器、活动报名页、在线预约页、测评引流 H5 与离线数据分析器并免费上线。',
    introPath: '/docs/ai-nocode-tools/intro/',
  },
  'ai-ecommerce-fingerprint-browser': {
    label: '电商与社媒多账号 AI 实战：指纹浏览器 + Agent/MCP 自动化运营',
    title: '电商与社媒多账号 AI 实战：指纹浏览器 + Agent/MCP 自动化运营',
    description: '面向电商卖家、跨境店铺与多账号运营团队，讲透 AdsPower、比特浏览器、紫鸟等指纹浏览器隔离与代理配置，并用官方 MCP、Local API 与 RPA 让 AI 合规接管每日巡店、选品监控与草稿预填。',
    introPath: '/docs/ai-ecommerce-fingerprint-browser/intro/',
  },
  'ai-content-marketing': {
    label: 'AI 内容营销、小红书/公众号爆款与私域转化',
    title: 'AI 内容营销、小红书/公众号爆款与私域转化',
    description: '面向零技术市场、新媒体运营与业务增长团队，打通爆款选题雷达、去 AI 味小红书图文与公众号排版、高价值引流资料包及企微私域成交闭环。',
    introPath: '/docs/ai-content-marketing/intro/',
  },
  'ai-ecommerce-ads': {
    label: 'AI 广告视觉、素材裂变与投放 ROI 复盘实战',
    title: 'AI 广告视觉、素材裂变与投放 ROI 复盘实战',
    description: '面向品牌营销、商品运营与投放团队，打通评论差评挖痛点、商品主图与高转化详情页批量出图、广告素材 1 裂变 20 及含退货与成本的真实 ROI 调优。',
    introPath: '/docs/ai-ecommerce-ads/intro/',
  },
  'ai-feishu-cli': {
    label: 'AI 与飞书零代码协同与办公自动化',
    title: 'AI 与飞书零代码协同与办公自动化',
    description: '面向零代码基础的职场团队，优先讲透飞书多维表格 AI 与自动化推送，兼顾官方 lark-cli 进阶玩法，打通数据表、线上 HTML 看板与 9 大办公项目。',
    introPath: '/docs/ai-feishu-cli/intro/',
  },
  'codex-knowledge-base': {
    label: '打造个人与团队 AI 知识库工作台',
    title: '打造个人与团队 AI 知识库工作台',
    description: '告别吃灰收藏夹！用飞书知识库、NotebookLM、ima 与本地 Markdown + AI 搭出可检索、可溯源、能持续产出的个人第二大脑与团队经验百科。',
    introPath: '/docs/codex-knowledge-base/intro/',
  },
  'ai-business-management': {
    label: 'AI 团队管理、SOP 沉淀与经营效率实战',
    title: 'AI 团队管理、SOP 沉淀与经营效率实战',
    description: '面向团队主管、运营、HR 与业务负责人，用零代码 AI 跑通客户背调与通话复盘、简历评分与面试题单、岗位 SOP 沉淀、日报自动汇总与现金流回款预警。',
    introPath: '/docs/ai-business-management/intro/',
  },
};

export function getDocLibrarySection(value: string): DocLibrarySection | undefined {
  const normalized = value.replace(/^\/docs\//, '').replace(/^\/+/, '');
  const parts = normalized.replace(/\/$/, '').split('/');
  const section = parts[0] || '';
  // Workshop documents are a separate practice system. They must not inherit
  // the member-course sidebar or CourseAccessGate used by the course library.
  return docLibrarySections[section] ? section : undefined;
}

export function isDocLibraryIntro(id: string): boolean {
  const section = getDocLibrarySection(id);
  return section ? id === `${section}/intro` || id === `${section}/info` : false;
}
