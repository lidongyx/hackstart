export type BookAccessMode = 'public' | 'member';

export type BookCategoryKey = 'office' | 'workflow' | 'agent';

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
    category: 'AI Agent 与数字员工',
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
    category: 'AI Agent 与数字员工',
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
    category: 'AI Agent 与数字员工',
    categoryKey: 'agent',
    position: 9,
    chapterCount: 18,
    previewCount: 2,
    accessMode: 'member',
  },
];

export const bookCategoryGroups = [
  {key: 'office' as const, label: 'AI 办公与职场提效'},
  {key: 'workflow' as const, label: 'AI 工作流与知识库'},
  {key: 'agent' as const, label: 'AI Agent 与数字员工'},
];

export function bookEntryPath(book: Pick<BookDefinition, 'docsPath'>) {
  return `/docs/${book.docsPath}/intro/`;
}
