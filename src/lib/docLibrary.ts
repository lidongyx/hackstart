export type DocLibrarySection = string;

export const docLibrarySections: Record<DocLibrarySection, {
  label: string;
  title: string;
  description: string;
  introPath: string;
}> = {
  'ai-ppt': {
    label: 'AI 做 PPT 实战小册',
    title: 'AI 做 PPT 实战小册',
    description: '面向零编程基础的职场人士与学校老师，从主流 AI 工具与 GitHub 技能横评、精美排版方法、高复用提示词到真正可编辑 PPTX 交付的一站式实战指南。',
    introPath: '/docs/ai-ppt/intro/',
  },
  'ai-excel-data': {
    label: 'AI 表格与职场数据分析',
    title: 'AI 表格与职场数据分析',
    description: '面向零公式基础与不懂代码的职场人士，系统掌握 AI 洗表、跨表对账、大白话写公式、可视化简报与销售/HR/财务/市场四大岗位实战。',
    introPath: '/docs/ai-excel-data/intro/',
  },
  'codex-office': {
    label: 'AI 文档、会议与汇报提效',
    title: 'AI 文档、会议与汇报提效',
    description: '面向职场打工人、项目经理与管理者，用 AI 彻底搞定会议纪要、周报述职、长文档与合同速读、高情商邮件与可复用办公 SOP。',
    introPath: '/docs/codex-office/intro/',
  },
  'ai-feishu-cli': {
    label: 'AI 与飞书零基础办公自动化',
    title: 'AI 与飞书零基础办公自动化',
    description: '面向零代码基础的职场新人与办公人士，兼顾飞书多维表格零代码 AI 与官方 lark-cli 双路线，手把手打通多维表格、线上 HTML 可视化看板、私人飞书通知与 9 大真实办公自动化项目。',
    introPath: '/docs/ai-feishu-cli/intro/',
  },
  'codex-knowledge-base': {
    label: '打造个人 AI 知识库与工作台',
    title: '打造个人 AI 知识库与工作台',
    description: '告别吃灰收藏夹！面向职场人与自媒体创作者，用飞书知识库、NotebookLM、ima 与本地 Markdown + AI 搭出可检索、可溯源、能持续产出的第二大脑。',
    introPath: '/docs/codex-knowledge-base/intro/',
  },
  'ai-workflow': {
    label: '零代码 AI 工作流实战',
    title: '零代码 AI 工作流实战',
    description: '不会写代码也能搭自动化流水线！手把手用 Coze 扣子、Dify 与 n8n 搭建热点早报、自媒体一鱼多吃、智能售后分流、简历初筛与定制提案工作流。',
    introPath: '/docs/ai-workflow/intro/',
  },
  codexstart: {
    label: '零基础上手 AI Agent：数字员工实战',
    title: '零基础上手 AI Agent：数字员工实战',
    description: '面向非程序员与职场进阶者，从大白话理解 Agent、装机安全边界、四要素任务卡、Skill 与 MCP 扩展，到文件批处理、浏览器自动化与一人公司数字员工协作实战。',
    introPath: '/docs/codexstart/intro/',
  },
  'codex-mastery': {
    label: 'Codex 进阶实战与高频场景指南',
    title: 'Codex 进阶实战与高频场景指南',
    description: '手把手吃透 Codex 工作台、Worktree 并行开发、Review 审查、内置浏览器、权限护栏、Automations 定时与 Subagents 多代理协作，覆盖原型建站、代码工程与团队运营高频场景。',
    introPath: '/docs/codex-mastery/intro/',
  },
  'codex-plugins-skills': {
    label: 'Codex 插件、Skill 与 MCP 扩展实战',
    title: 'Codex 插件、Skill 与 MCP 扩展实战',
    description: '系统理清 Prompt、AGENTS.md、Skill、Plugin 与 MCP 的边界，掌握国内弱网环境本地 Zip 稳装方案、核心插件与王牌技能组合拳，并亲手打造自己的专属 Skill 与团队插件。',
    introPath: '/docs/codex-plugins-skills/intro/',
  },
  'ai-bot-agents': {
    label: '最新 AI Bot 全景与 7×24 随身数字员工实战',
    title: '最新 AI Bot 全景与 7×24 随身数字员工实战',
    description: '面向零技术基础的职场人、个体老板与效率玩家，讲透 OpenClaw、Manus、扣子空间与 Claude Cowork 等最新 AI Bot 选型，手把手接入微信、企微、飞书与钉钉，打造真正 7×24 主动干活的随身数字员工。',
    introPath: '/docs/ai-bot-agents/intro/',
  },
  'ai-nocode-tools': {
    label: '零代码用 AI 造业务小工具与营销落地页',
    title: '零代码用 AI 造业务小工具与营销落地页',
    description: '专为零编程基础的运营、销售、市场与小店老板打造，30 分钟用大白话做出交互式报价计算器、活动报名页、门店预约页、测评引流 H5 与内部巡检看板并一键免费上线。',
    introPath: '/docs/ai-nocode-tools/intro/',
  },
  'ai-ecommerce-ads': {
    label: 'AI 电商视觉、素材裂变与智能投流实战',
    title: 'AI 电商视觉、素材裂变与智能投流实战',
    description: '面向淘宝/抖店/小红书商家与独立站/TikTok/亚马逊运营，打通 AI 选品挖痛点、商品图与高转化详情页批量出图、广告素材 1 裂变 20 及含退货率真实 ROI 投流调优全链路。',
    introPath: '/docs/ai-ecommerce-ads/intro/',
  },
  'ai-ecommerce-matrix': {
    label: 'AI 电商多店矩阵：指纹浏览器与 RPA/Agent 自动化',
    title: 'AI 电商多店矩阵：指纹浏览器与 RPA/Agent 自动化',
    description: '在严守平台合规与防关联红线的前提下，手把手打通指纹浏览器环境隔离、AI 差异化铺货上架、影刀 RPA 与浏览器 Agent 巡检、多店库存价格监控与 ERP 自动对账。',
    introPath: '/docs/ai-ecommerce-matrix/intro/',
  },
  'ai-video-digital-human': {
    label: 'AI 短视频批量剪辑与数字人带货/IP 实战',
    title: 'AI 短视频批量剪辑与数字人带货/IP 实战',
    description: '面向不想频繁出镜的老板、个体 IP、本地门店与带货团队，打通爆款脚本拆解、合规数字人形象与声音克隆、剪映/CapCut AI 粗剪与 B-roll 混剪、长视频一键切片及多平台防限流日更工作流。',
    introPath: '/docs/ai-video-digital-human/intro/',
  },
  'ai-content-marketing': {
    label: 'AI 内容营销、小红书/公众号爆款与私域转化',
    title: 'AI 内容营销、小红书/公众号爆款与私域转化',
    description: '面向零技术新媒体运营、市场专员与本地商家，打通全网爆款选题雷达、去 AI 味小红书图文与公众号长文排版、高价值引流钩子制作，以及企微/微信私域 SOP 与 AI 线索成交闭环。',
    introPath: '/docs/ai-content-marketing/intro/',
  },
  'ai-education': {
    label: 'AI 高效教学、备课批改与家长辅导实战',
    title: 'AI 高效教学、备课批改与家长辅导实战',
    description: '面向中小学与高校教师、教培老师及家长，覆盖纸质试卷 OCR 数字化、分层教案与变式出题、作文作业批量诊断、断网可用 HTML 互动课堂教具制作、家校沟通与家长苏格拉底式 AI 辅导。',
    introPath: '/docs/ai-education/intro/',
  },
  'ai-business-management': {
    label: '老板与管理者的 AI 销售、招聘与日常管理',
    title: '老板与管理者的 AI 销售、招聘与日常管理',
    description: '面向中小企业老板、业务主管、销售总监与 HR/行政负责人，手把手用零代码 AI 落地销售复盘与销冠陪练、简历初筛与面试评估、团队 SOP 沉淀、日报自动汇总与现金流回款预警。',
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
