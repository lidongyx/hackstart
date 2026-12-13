export type DocLibrarySection = string;

export const docLibrarySections: Record<DocLibrarySection, {
  label: string;
  title: string;
  description: string;
  introPath: string;
}> = {
  integration: {
    label: '接入指引',
    title: 'HackStart API 接入指引',
    description: '从账号、API Key 到 Codex、聊天客户端、编辑器插件和本地 Agent，按你的使用方式选择文章。',
    introPath: '/docs/integration/intro/',
  },
  usecase: {
    label: 'Codex案例',
    title: 'Codex 官方教程与用户案例',
    description: '按能力主题和真实工作场景浏览 Codex 教程，找到适合当前任务的实践文章。',
    introPath: '/docs/usecase/intro/',
  },
  'plugin-skill-handbook': {
    label: '插件与技能小册',
    title: '插件与技能实践小册',
    description: '系统了解插件、技能、MCP、配置与常用工作流，并进入对应专题继续阅读。',
    introPath: '/docs/plugin-skill-handbook/intro/',
  },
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
