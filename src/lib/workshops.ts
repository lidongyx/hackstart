import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useLocation} from '@docusaurus/router';
import {useEffect, useMemo, useState} from 'react';

import {sub2ApiFetch} from './sub2api-auth';

export type WorkshopSubmission = {
  id: number;
  content: string;
  screenshots: string[];
  completed: boolean;
  status: 'draft' | 'submitted' | 'approved' | 'changes_requested';
  admin_comment?: string;
  updated_at: string;
};

export type WorkshopTask = {
  id: number;
  title: string;
  instructions: string;
  chapter_path: string;
  position: number;
  required: boolean;
  published: boolean;
  submission?: WorkshopSubmission | null;
};

export type Workshop = {
  id: number;
  site_code: string;
  code: string;
  category: string;
  title: string;
  docs_path: string;
  cover_url: string;
  summary: string;
  description: string;
  difficulty: string;
  difficulty_score: number;
  estimated_minutes: number;
  position: number;
  published: boolean;
  tasks?: WorkshopTask[];
};

export type WorkshopResult = {
  id: number;
  content: string;
  screenshots: string[];
  status: WorkshopSubmission['status'];
  updated_at: string;
  user: {id: number; nickname?: string; email?: string; avatar_url?: string};
  workshop: Workshop;
};

export type WorkshopState = {items: Workshop[]; status: 'loading' | 'ready' | 'error'; error?: string; retry: () => void};
type WorkshopLoadState = Omit<WorkshopState, 'retry'>;

export const RETIRED_WORKSHOP_CODES = new Set([
  'ai-interactive-lesson',
  'ai-homework-grading',
  'ecommerce-matrix-sop',
  'remotion-hyperframes-video',
]);

export const WORKSHOP_CATEGORIES = [
  'Agent 底座与 Skill/MCP',
  'Office 与 PDF',
  '视觉与数据可视化',
  '音视频剪辑',
  '模型 API 与 GPU 算力',
  '工作流与 Bot',
  '电商、营销与团队管理',
] as const;

const LEGACY_WORKSHOP_CATEGORY_MAP: Record<string, string> = {
  办公效率: 'Office 与 PDF',
  内容视觉: '视觉与数据可视化',
  数据运营: '视觉与数据可视化',
  零代码产品: '视觉与数据可视化',
  视频创作: '音视频剪辑',
  数字人视频: '音视频剪辑',
  数字员工: '工作流与 Bot',
  知识工作流: '工作流与 Bot',
  内容营销: '电商、营销与团队管理',
  电商投流: '电商、营销与团队管理',
  外贸运营: '电商、营销与团队管理',
  团队管理: '电商、营销与团队管理',
  营销与团队管理: '电商、营销与团队管理',
};

const BUILTIN_WORKSHOP_COVERS: Record<string, string> = {
  'agent-env-bootstrap-audit': '/img/workshops/agent-env-bootstrap-audit.jpg',
  'codex-skydive-desktop-browser': '/img/workshops/codex-skydive-desktop-browser.jpg',
  'antigravity-multi-agent-delivery': '/img/workshops/antigravity-multi-agent-delivery.jpg',
  'github-skill-mcp-workbench': '/img/workshops/github-skill-mcp-workbench.jpg',
  'ai-local-files-organizer': '/img/workshops/ai-local-files-organizer.jpg',
  'custom-codex-skill': '/img/workshops/custom-codex-skill.jpg',
  'ai-ppt-pitch-deck': '/img/workshops/ai-ppt-pitch-deck.jpg',
  'ai-excel-reconcile': '/img/workshops/ai-excel-reconcile.jpg',
  'ai-pdf-invoice-batch': '/img/workshops/ai-pdf-invoice-batch.jpg',
  'ai-contract-doc-review': '/img/workshops/ai-contract-doc-review.jpg',
  'ai-meeting-minutes-sop': '/img/workshops/ai-meeting-minutes-sop.jpg',
  'codex-office-brief': '/img/workshops/codex-office-brief.jpg',
  'ai-infographic-flowchart': '/img/workshops/ai-infographic-flowchart.jpg',
  'feishu-data-dashboard': '/img/workshops/feishu-data-dashboard.jpg',
  'gpt-image-visual-kit': '/img/workshops/gpt-image-visual-kit.jpg',
  'nocode-quote-landing': '/img/workshops/nocode-quote-landing.jpg',
  'ai-ppt-to-video': '/img/workshops/ai-ppt-to-video.jpg',
  'digital-human-short-video': '/img/workshops/digital-human-short-video.jpg',
  'long-video-clip-matrix': '/img/workshops/long-video-clip-matrix.jpg',
  'ai-media-api-batch-studio': '/img/workshops/ai-media-api-batch-studio.jpg',
  'ai-audio-clone-dubbing-app': '/img/workshops/ai-audio-clone-dubbing-app.jpg',
  'cloud-gpu-comfyui-deploy': '/img/workshops/cloud-gpu-comfyui-deploy.jpg',
  'muse-grok-orca-remote-bot': '/img/workshops/muse-grok-orca-remote-bot.jpg',
  'bot-daily-radar': '/img/workshops/bot-daily-radar.jpg',
  'nocode-support-workflow': '/img/workshops/nocode-support-workflow.jpg',
  'boss-secretary-bot': '/img/workshops/boss-secretary-bot.jpg',
  'personal-ai-kb': '/img/workshops/personal-ai-kb.jpg',
  'fingerprint-browser-mcp-audit': '/img/workshops/fingerprint-browser-mcp-audit.jpg',
  'ecommerce-multi-store-radar': '/img/workshops/ecommerce-multi-store-radar.jpg',
  'ai-deep-research-report': '/img/workshops/ai-deep-research-report.jpg',
  'xiaohongshu-content-kit': '/img/workshops/xiaohongshu-content-kit.jpg',
  'ecommerce-ad-kit': '/img/workshops/ecommerce-ad-kit.jpg',
  'feishu-bitable-crm': '/img/workshops/feishu-bitable-crm.jpg',
  'ai-sales-playbook': '/img/workshops/ai-sales-playbook.jpg',
  'ai-hr-resume-screening': '/img/workshops/ai-hr-resume-screening.jpg',
  'cross-border-listing': '/img/workshops/cross-border-listing.jpg',
};

const WORKSHOP_ACCENTS = ['#2563eb', '#7c3aed', '#0d9488', '#ea580c', '#0284c7', '#4f46e5', '#d97706', '#db2777', '#059669'] as const;

export function isGenericWorkshopCover(value?: string): boolean {
  const normalized = String(value || '').trim().toLowerCase();
  if (!normalized) return true;
  return (
    normalized.includes('hackstart.jpeg') ||
    normalized.includes('hackstart.jpg') ||
    normalized.includes('hackstart-mark') ||
    normalized.endsWith('/favicon.jpg') ||
    normalized.endsWith('/favicon.ico')
  );
}

export function resolveWorkshopCover(
  workshop: Pick<Workshop, 'code' | 'cover_url'>,
  hackadminBase: string,
): string {
  const raw = String(workshop.cover_url || '').trim();
  if (raw && !isGenericWorkshopCover(raw)) {
    if (raw.startsWith('/img/')) return raw;
    return workshopAssetURL(hackadminBase, raw);
  }
  return BUILTIN_WORKSHOP_COVERS[workshop.code] || '';
}

export function formatWorkshopNumber(index: number): string {
  return String(Math.max(1, index + 1)).padStart(2, '0');
}

export function workshopAccentColor(index: number): string {
  return WORKSHOP_ACCENTS[index % WORKSHOP_ACCENTS.length];
}

export function useWorkshopApi() {
  const {siteConfig} = useDocusaurusContext();
  const apiBase = String(siteConfig.customFields?.hackstartWorkshopApiBaseUrl || 'https://hackadmin.hackweek.org/api/hackstart').replace(/\/$/, '');
  const hackadminBase = String(siteConfig.customFields?.hackadminApiBaseUrl || 'https://hackadmin.hackweek.org').replace(/\/$/, '');
  return useMemo(() => ({apiBase, hackadminBase}), [apiBase, hackadminBase]);
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await sub2ApiFetch(url, {headers: {Accept: 'application/json', ...(init?.headers || {})}, ...init});
  const body = await response.json().catch(() => ({})) as {message?: string} & T;
  if (!response.ok) {
    const error = new Error(body.message || `请求失败（${response.status}）`) as Error & {status?: number};
    error.status = response.status;
    throw error;
  }
  return body;
}

export function useWorkshopSelection(): string {
  const {search} = useLocation();
  return new URLSearchParams(search).get('workshop') || '';
}

export const fallbackWorkshops: readonly Workshop[] = [
  // 1. Agent 底座与 Skill/MCP（6 个）
  {
    id: 1,
    site_code: 'hackstart',
    code: 'agent-env-bootstrap-audit',
    category: 'Agent 底座与 Skill/MCP',
    title: '15 分钟配齐 AI Agent 系统权限与 10 大必装基础软件',
    docs_path: 'workshops/agent-env-bootstrap-audit',
    cover_url: '/img/workshops/agent-env-bootstrap-audit.jpg',
    summary: '零代码配齐 Mac/Windows 关键系统权限，并用一条体检指令让 Codex/Antigravity 自动安装验收 Node/Python/FFmpeg/LibreOffice/Playwright 等 10 大基础工具。',
    description: '',
    difficulty: '入门',
    difficulty_score: 1,
    estimated_minutes: 45,
    position: 10,
    published: true,
  },
  {
    id: 2,
    site_code: 'hackstart',
    code: 'codex-skydive-desktop-browser',
    category: 'Agent 底座与 Skill/MCP',
    title: '用 Codex + Skydive 接管电脑桌面与浏览器完成跨软件日报',
    docs_path: 'workshops/codex-skydive-desktop-browser',
    cover_url: '/img/workshops/codex-skydive-desktop-browser.jpg',
    summary: '划定只读与审批安全区，实战 Codex 内置浏览器与 Skydive 实时操作桌面能力，跑通跨网页采集公开数据并整理成本地汇报日报。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 20,
    published: true,
  },
  {
    id: 3,
    site_code: 'hackstart',
    code: 'antigravity-multi-agent-delivery',
    category: 'Agent 底座与 Skill/MCP',
    title: '用 Gemini Antigravity 多代理并行交付一份带交互网页的项目方案',
    docs_path: 'workshops/antigravity-multi-agent-delivery',
    cover_url: '/img/workshops/antigravity-multi-agent-delivery.jpg',
    summary: '上手 Google Antigravity 的 Agent Manager 与多代理并行分工，通过 Artifact 批注改稿与内置浏览器验收，交付完整方案与交互演示页。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 60,
    position: 30,
    published: true,
  },
  {
    id: 4,
    site_code: 'hackstart',
    code: 'github-skill-mcp-workbench',
    category: 'Agent 底座与 Skill/MCP',
    title: '从 GitHub 精选安装 5 个高赞 Skill 与 MCP 打造专属办公工作台',
    docs_path: 'workshops/github-skill-mcp-workbench',
    cover_url: '/img/workshops/github-skill-mcp-workbench.jpg',
    summary: '实战安全筛选与稳装 ppt-master、humanizer、antvis/mcp-server-chart、playwright-mcp 与 context7 五大高赞开源包，完成装前装后 A/B 验收。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 40,
    published: true,
  },
  {
    id: 5,
    site_code: 'hackstart',
    code: 'ai-local-files-organizer',
    category: 'Agent 底座与 Skill/MCP',
    title: '1 分钟批量重命名并分类归档电脑里 500 个杂乱文件',
    docs_path: 'workshops/ai-local-files-organizer',
    cover_url: '/img/workshops/ai-local-files-organizer.jpg',
    summary: '在安全沙盒里演练电脑文件自动大扫除：统一命名规范、先预演核对再批量归档合同/发票/素材并生成目录索引表。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 45,
    position: 50,
    published: true,
  },
  {
    id: 6,
    site_code: 'hackstart',
    code: 'custom-codex-skill',
    category: 'Agent 底座与 Skill/MCP',
    title: '亲手把高频工作 SOP 封装成可复用 AI 技能包',
    docs_path: 'workshops/custom-codex-skill',
    cover_url: '/img/workshops/custom-codex-skill.jpg',
    summary: '把每周重复执行的工作 SOP 写成标准技能指令卡、参考模板与红线清单，并用 2 组脱敏样例完成前后效果对比验收。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 60,
    position: 60,
    published: true,
  },

  // 2. Office 与 PDF（6 个）
  {
    id: 7,
    site_code: 'hackstart',
    code: 'ai-ppt-pitch-deck',
    category: 'Office 与 PDF',
    title: '60 分钟用 AI 做出可编辑汇报 PPT',
    docs_path: 'workshops/ai-ppt-pitch-deck',
    cover_url: '/img/workshops/ai-ppt-pitch-deck.jpg',
    summary: '从一份脱敏业务文档或项目复盘出发，完成结论先行大纲、视觉版式约束与 10-12 页可编辑 PPTX 汇报稿。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 70,
    published: true,
  },
  {
    id: 8,
    site_code: 'hackstart',
    code: 'ai-excel-reconcile',
    category: 'Office 与 PDF',
    title: '用 AI 搞定多表清洗、自动对账与经营周报',
    docs_path: 'workshops/ai-excel-reconcile',
    cover_url: '/img/workshops/ai-excel-reconcile.jpg',
    summary: '零函数基础跑通两张脱敏业务表的脏数据清洗、跨表差异自动对账、总量守恒复核与一页经营周报。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 80,
    published: true,
  },
  {
    id: 9,
    site_code: 'hackstart',
    code: 'ai-pdf-invoice-batch',
    category: 'Office 与 PDF',
    title: '10 分钟批量提取 50 份 PDF 发票与回单入 Excel',
    docs_path: 'workshops/ai-pdf-invoice-batch',
    cover_url: '/img/workshops/ai-pdf-invoice-batch.jpg',
    summary: '告别手工逐张抄录发票！用 AI 批量识别多份 PDF 发票/银行回单，一键汇总成规范报销台账并完成金额守恒与重号抽检。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 45,
    position: 90,
    published: true,
  },
  {
    id: 10,
    site_code: 'hackstart',
    code: 'ai-contract-doc-review',
    category: 'Office 与 PDF',
    title: '用 AI 速读百页长文档与合同风险清单',
    docs_path: 'workshops/ai-contract-doc-review',
    cover_url: '/img/workshops/ai-contract-doc-review.jpg',
    summary: '站在甲方或乙方立场拆解脱敏合同/标书，输出带原文条款号溯源的风险分级表、谈判修改建议与待法务复核清单。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 100,
    published: true,
  },
  {
    id: 11,
    site_code: 'hackstart',
    code: 'ai-meeting-minutes-sop',
    category: 'Office 与 PDF',
    title: '把 1 小时会议录音变成带责任人与截止日的行动纪要',
    docs_path: 'workshops/ai-meeting-minutes-sop',
    cover_url: '/img/workshops/ai-meeting-minutes-sop.jpg',
    summary: '把冗长会议逐字稿快速提炼为“已拍板结论 / 分歧待定 / 责任人行动台账”，同步生成群内 30 秒速览卡片。',
    description: '',
    difficulty: '入门',
    difficulty_score: 1,
    estimated_minutes: 45,
    position: 110,
    published: true,
  },
  {
    id: 12,
    site_code: 'hackstart',
    code: 'codex-office-brief',
    category: 'Office 与 PDF',
    title: '用 AI 桌面助手把杂乱资料变成工作简报',
    docs_path: 'workshops/codex-office-brief',
    cover_url: '/img/workshops/codex-office-brief.jpg',
    summary: '把散落多处的聊天记录、文档和表格一键整理成重点清晰、附行动项和待确认问题的一页纸工作简报。',
    description: '',
    difficulty: '入门',
    difficulty_score: 1,
    estimated_minutes: 60,
    position: 120,
    published: true,
  },

  // 3. 视觉与数据可视化（4 个）
  {
    id: 13,
    site_code: 'hackstart',
    code: 'ai-infographic-flowchart',
    category: '视觉与数据可视化',
    title: '20 分钟用 AI 画一套业务流程图、架构图与一页纸信息图',
    docs_path: 'workshops/ai-infographic-flowchart',
    cover_url: '/img/workshops/ai-infographic-flowchart.jpg',
    summary: '不会 Visio 和 PS 也能画出专业配图：用 AI 快速输出清晰业务流程图、泳道架构图与适合 PPT/公众号的一页纸信息图。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 45,
    position: 130,
    published: true,
  },
  {
    id: 14,
    site_code: 'hackstart',
    code: 'feishu-data-dashboard',
    category: '视觉与数据可视化',
    title: '用 AI + 飞书做一页数据可视化经营看板',
    docs_path: 'workshops/feishu-data-dashboard',
    cover_url: '/img/workshops/feishu-data-dashboard.jpg',
    summary: '把一份小型业务数据整理成飞书或交互 HTML 里可读、可复查、能推动行动的一页可视化报告。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 140,
    published: true,
  },
  {
    id: 15,
    site_code: 'hackstart',
    code: 'gpt-image-visual-kit',
    category: '视觉与数据可视化',
    title: '用 AI 批量做一套统一画风的商业视觉素材包',
    docs_path: 'workshops/gpt-image-visual-kit',
    cover_url: '/img/workshops/gpt-image-visual-kit.jpg',
    summary: '从视觉风格 brief 出发，零设计基础完成一套可用于活动海报、公众号封面或商品展示的多尺寸图片素材包。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 150,
    published: true,
  },
  {
    id: 16,
    site_code: 'hackstart',
    code: 'nocode-quote-landing',
    category: '视觉与数据可视化',
    title: '30 分钟零代码做一个交互式报价器与活动报名页',
    docs_path: 'workshops/nocode-quote-landing',
    cover_url: '/img/workshops/nocode-quote-landing.jpg',
    summary: '不用学前端代码，用大白话做出手机/电脑双端自适应的交互式报价计算器或活动落地页，并完成 5 组边界算例手算复核。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 160,
    published: true,
  },

  // 4. 音视频剪辑（3 个）
  {
    id: 17,
    site_code: 'hackstart',
    code: 'ai-ppt-to-video',
    category: '音视频剪辑',
    title: '15 分钟把一份 PPT 变成带自然 AI 配音与字幕的讲解视频',
    docs_path: 'workshops/ai-ppt-to-video',
    cover_url: '/img/workshops/ai-ppt-to-video.jpg',
    summary: '零出镜也能做专业培训课与产品演示！将 5-8 页 PPT 一键生成口语讲稿、自然 AI 配音、对齐字幕并合成高清讲解视频。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 45,
    position: 170,
    published: true,
  },
  {
    id: 18,
    site_code: 'hackstart',
    code: 'digital-human-short-video',
    category: '音视频剪辑',
    title: '30 分钟产出一条数字人口播短视频',
    docs_path: 'workshops/digital-human-short-video',
    cover_url: '/img/workshops/digital-human-short-video.jpg',
    summary: '完成去 AI 味口播脚本、合规数字人分身生成、剪映 AI 粗剪与 40:60 实景 B-roll 混剪验收。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 180,
    published: true,
  },
  {
    id: 19,
    site_code: 'hackstart',
    code: 'long-video-clip-matrix',
    category: '音视频剪辑',
    title: '把 1 小时直播/课程一键切片成 5 条高完播短视频',
    docs_path: 'workshops/long-video-clip-matrix',
    cover_url: '/img/workshops/long-video-clip-matrix.jpg',
    summary: '基于带时间戳逐字稿锁定 5 条高光切片时间码，设计前 3 秒倒装钩子、剪映精剪及抖音/视频号/小红书差异化包装。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 190,
    published: true,
  },

  // 5. 模型 API 与 GPU 算力（3 个）
  {
    id: 20,
    site_code: 'hackstart',
    code: 'ai-media-api-batch-studio',
    category: '模型 API 与 GPU 算力',
    title: '30 分钟用 AI 调外部 API 做一个批量生图与图生视频小工作台',
    docs_path: 'workshops/ai-media-api-batch-studio',
    cover_url: '/img/workshops/ai-media-api-batch-studio.jpg',
    summary: '零手写代码！让 Codex/Antigravity 调用图像与异步图生视频 API，做出带拖拽 CSV 上传、轮询重试、预算限额与费用台账的本地网页工具。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 60,
    position: 200,
    published: true,
  },
  {
    id: 21,
    site_code: 'hackstart',
    code: 'ai-audio-clone-dubbing-app',
    category: '模型 API 与 GPU 算力',
    title: '用外部音频 API 打造多语种播客配音与字幕批量生产工具',
    docs_path: 'workshops/ai-audio-clone-dubbing-app',
    cover_url: '/img/workshops/ai-audio-clone-dubbing-app.jpg',
    summary: '借助 AI 封装 Fish Audio/MiniMax/OpenAI Audio 与 FFmpeg 响度统一，把脱敏讲稿批量产出中英双语自然配音与精准对齐 SRT 字幕。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 210,
    published: true,
  },
  {
    id: 22,
    site_code: 'hackstart',
    code: 'cloud-gpu-comfyui-deploy',
    category: '模型 API 与 GPU 算力',
    title: '租一台云端 GPU 一键部署开源生图/语音模型并做算力成本测算',
    docs_path: 'workshops/cloud-gpu-comfyui-deploy',
    cover_url: '/img/workshops/cloud-gpu-comfyui-deploy.jpg',
    summary: '完成调 API vs 租 AutoDL/RunPod vs 买 4090/Mac 成本测算，一键起机部署 ComfyUI/Flux/CosyVoice 实测单张成本，并配好自动关机防烧钱看门狗。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 75,
    position: 220,
    published: true,
  },

  // 6. 工作流与 Bot（5 个）
  {
    id: 23,
    site_code: 'hackstart',
    code: 'muse-grok-orca-remote-bot',
    category: '工作流与 Bot',
    title: '配置 Muse / Grok Bot 与 Orca / T3 Code 手机远程派活工作流',
    docs_path: 'workshops/muse-grok-orca-remote-bot',
    cover_url: '/img/workshops/muse-grok-orca-remote-bot.jpg',
    summary: '演练云端常驻 Bot（Meta Muse / xAI Grok Bot Routines）与本机远控台（Orca Mobile / T3 Code），跑通通勤手机派活、审批放行与成果回传。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 60,
    position: 230,
    published: true,
  },
  {
    id: 24,
    site_code: 'hackstart',
    code: 'bot-daily-radar',
    category: '工作流与 Bot',
    title: '30 分钟搭一个 7×24 微信/飞书每日情报 Bot',
    docs_path: 'workshops/bot-daily-radar',
    cover_url: '/img/workshops/bot-daily-radar.jpg',
    summary: '用 OpenClaw 或扣子搭建自动采集行业热点与竞品动态、每日定时推送的随身情报 Bot。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 240,
    published: true,
  },
  {
    id: 25,
    site_code: 'hackstart',
    code: 'nocode-support-workflow',
    category: '工作流与 Bot',
    title: '用扣子/Dify 搭一条智能客服分流与工单工作流',
    docs_path: 'workshops/nocode-support-workflow',
    cover_url: '/img/workshops/nocode-support-workflow.jpg',
    summary: '零代码搭建“意图识别 + FAQ 知识库检索 + 异常投诉转人工工单”三分支工作流，并用 10 条边界用例完成压测验收。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 90,
    position: 250,
    published: true,
  },
  {
    id: 26,
    site_code: 'hackstart',
    code: 'boss-secretary-bot',
    category: '工作流与 Bot',
    title: '搭一个每日待办催办与会议纪要秘书 Bot',
    docs_path: 'workshops/boss-secretary-bot',
    cover_url: '/img/workshops/boss-secretary-bot.jpg',
    summary: '用 OpenClaw、扣子或飞书机器人把杂乱会议纪要自动拆成行动项台账，在测试群跑通低噪定时催办早报。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 90,
    position: 260,
    published: true,
  },
  {
    id: 27,
    site_code: 'hackstart',
    code: 'personal-ai-kb',
    category: '工作流与 Bot',
    title: '搭一个可溯源的个人与团队 AI 知识库工作台',
    docs_path: 'workshops/personal-ai-kb',
    cover_url: '/img/workshops/personal-ai-kb.jpg',
    summary: '用 NotebookLM、ima、飞书或本地 Markdown 整理专题资料，完成 5 类防幻觉溯源问答并产出带出处文章草稿。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 270,
    published: true,
  },

  // 7. 电商、营销与团队管理（9 个）
  {
    id: 28,
    site_code: 'hackstart',
    code: 'fingerprint-browser-mcp-audit',
    category: '电商、营销与团队管理',
    title: '用指纹浏览器 + AI MCP 搭一套多店铺隔离与每日合规巡检流程',
    docs_path: 'workshops/fingerprint-browser-mcp-audit',
    cover_url: '/img/workshops/fingerprint-browser-mcp-audit.jpg',
    summary: '用 AdsPower 或比特浏览器配置独立隔离测试环境并接入官方 MCP/Local API，让 AI 合规跑通公开页巡检汇总与人工审批闸门。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 60,
    position: 280,
    published: true,
  },
  {
    id: 29,
    site_code: 'hackstart',
    code: 'ecommerce-multi-store-radar',
    category: '电商、营销与团队管理',
    title: '结合电商高赞 Skill + 指纹浏览器自动生成竞品差评与选品洞察表',
    docs_path: 'workshops/ecommerce-multi-store-radar',
    cover_url: '/img/workshops/ecommerce-multi-store-radar.jpg',
    summary: '配合 GitHub 电商高赞 Skill（eCommerce-Skills / review-analyzer-skill）与隔离环境，完成 22 维度评论痛点拆解、选品评分与 Listing 改进 Brief。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 290,
    published: true,
  },
  {
    id: 30,
    site_code: 'hackstart',
    code: 'ai-deep-research-report',
    category: '电商、营销与团队管理',
    title: '30 分钟用 Deep Research 产出带数据出处的行业竞品调研报告',
    docs_path: 'workshops/ai-deep-research-report',
    cover_url: '/img/workshops/ai-deep-research-report.jpg',
    summary: '告别碎片搜资料与 AI 瞎编！用深度调研工具完成带原文链接核验的竞品功能价格矩阵与一页决策摘要。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 300,
    published: true,
  },
  {
    id: 31,
    site_code: 'hackstart',
    code: 'xiaohongshu-content-kit',
    category: '电商、营销与团队管理',
    title: '做一套去 AI 味的小红书爆款图文与私域钩子包',
    docs_path: 'workshops/xiaohongshu-content-kit',
    cover_url: '/img/workshops/xiaohongshu-content-kit.jpg',
    summary: '建立个人人设与禁用词库，批量产出 10 个高点击选题、3 篇去 AI 味图文脚本与 1 份免费引流资料钩子。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 310,
    published: true,
  },
  {
    id: 32,
    site_code: 'hackstart',
    code: 'ecommerce-ad-kit',
    category: '电商、营销与团队管理',
    title: '做一套高点击商品主图与广告投流测试素材包',
    docs_path: 'workshops/ecommerce-ad-kit',
    cover_url: '/img/workshops/ecommerce-ad-kit.jpg',
    summary: '从一款产品事实表出发，批量生成 3 组场景主图 brief、10 条投放短视频钩子脚本与保本 ROI 测算表。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 320,
    published: true,
  },
  {
    id: 33,
    site_code: 'hackstart',
    code: 'feishu-bitable-crm',
    category: '电商、营销与团队管理',
    title: '用飞书多维表格 + AI 搭轻量客户跟进与自动提醒',
    docs_path: 'workshops/feishu-bitable-crm',
    cover_url: '/img/workshops/feishu-bitable-crm.jpg',
    summary: '零代码配置飞书多维表格 AI 摘要与意向分级字段、到期自动提醒卡片和一页商机漏斗看板。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 330,
    published: true,
  },
  {
    id: 34,
    site_code: 'hackstart',
    code: 'ai-sales-playbook',
    category: '电商、营销与团队管理',
    title: '做一套客户背调简报、通话复盘与异议应对话术库',
    docs_path: 'workshops/ai-sales-playbook',
    cover_url: '/img/workshops/ai-sales-playbook.jpg',
    summary: '10 分钟生成 1 页客户拜访前背调简报，完成脱敏通话复盘诊断、Top 10 客户异议四步应答剧本与 AI 模拟对练。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 340,
    published: true,
  },
  {
    id: 35,
    site_code: 'hackstart',
    code: 'ai-hr-resume-screening',
    category: '电商、营销与团队管理',
    title: '用 AI 跑通岗位画像、简历批量初筛与面试题单',
    docs_path: 'workshops/ai-hr-resume-screening',
    cover_url: '/img/workshops/ai-hr-resume-screening.jpg',
    summary: '建立零偏见结构化岗位评分卡，完成 5 份脱敏简历证据溯源初筛对照表、定制面试追问题单与人工盲评复核。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 350,
    published: true,
  },
  {
    id: 36,
    site_code: 'hackstart',
    code: 'cross-border-listing',
    category: '电商、营销与团队管理',
    title: '用 AI 做一份中英双语产品上架与客户跟进资料包',
    docs_path: 'workshops/cross-border-listing',
    cover_url: '/img/workshops/cross-border-listing.jpg',
    summary: '把一份产品事实资料快速整理成中英双语展示文案、常见询盘回复模板与结构化客户跟进表。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 60,
    position: 360,
    published: true,
  },
];

export const TOTAL_WORKSHOP_COUNT = fallbackWorkshops.length;

function normalizeWorkshops(remoteItems: Workshop[] | undefined): Workshop[] {
  const catalogByCode = new Map(fallbackWorkshops.map((item) => [item.code, item]));
  const merged = new Map<string, Workshop>();

  for (const item of remoteItems || []) {
    if (!item.code || RETIRED_WORKSHOP_CODES.has(item.code) || item.published === false) continue;
    const catalog = catalogByCode.get(item.code);
    const normalizedCategory =
      catalog?.category ||
      LEGACY_WORKSHOP_CATEGORY_MAP[(item.category || '').trim()] ||
      item.category ||
      'Office 与 PDF';
    merged.set(item.code, {
      ...item,
      category: normalizedCategory,
      title: catalog?.title || item.title,
      summary: catalog?.summary || item.summary,
      cover_url: catalog?.cover_url || item.cover_url,
      estimated_minutes: catalog?.estimated_minutes || item.estimated_minutes,
      position: catalog ? catalog.position : (Number.isFinite(item.position) ? item.position + 1000 : 9999),
    });
  }

  for (const fallback of fallbackWorkshops) {
    if (!merged.has(fallback.code)) {
      merged.set(fallback.code, fallback);
    }
  }

  return [...merged.values()].sort(
    (a, b) => a.position - b.position || a.title.localeCompare(b.title, 'zh-CN'),
  );
}

const WORKSHOPS_CACHE_TTL_MS = 5 * 60 * 1000;
let cachedWorkshopsUrl = '';
let cachedWorkshopsList: Workshop[] | null = null;
let cachedWorkshopsAt = 0;
let workshopsInFlight: Promise<Workshop[]> | null = null;

function fetchWorkshopsCached(apiBase: string, force = false): Promise<Workshop[]> {
  if (!force && cachedWorkshopsList && cachedWorkshopsUrl === apiBase && Date.now() - cachedWorkshopsAt < WORKSHOPS_CACHE_TTL_MS) {
    return Promise.resolve(cachedWorkshopsList);
  }
  if (force || !workshopsInFlight || cachedWorkshopsUrl !== apiBase) {
    cachedWorkshopsUrl = apiBase;
    workshopsInFlight = request<{items?: Workshop[]}>(`${apiBase}/workshops`)
      .then((body) => {
        const list = normalizeWorkshops(body.items);
        cachedWorkshopsList = list;
        cachedWorkshopsAt = Date.now();
        return list;
      })
      .finally(() => {
        workshopsInFlight = null;
      });
  }
  return workshopsInFlight;
}

export function usePublicWorkshops(enabled = true): WorkshopState {
  const {apiBase} = useWorkshopApi();
  const hasWarmCache = Boolean(cachedWorkshopsList && cachedWorkshopsUrl === apiBase && Date.now() - cachedWorkshopsAt < WORKSHOPS_CACHE_TTL_MS);
  const [state, setState] = useState<WorkshopLoadState>({
    items: hasWarmCache ? cachedWorkshopsList! : [...fallbackWorkshops],
    status: 'ready',
  });
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let mounted = true;
    const force = reloadKey > 0;
    fetchWorkshopsCached(apiBase, force)
      .then((items) => {
        if (mounted && items.length > 0) setState({items, status: 'ready'});
      })
      .catch(() => {
        if (mounted) {
          setState((current) => ({
            items: current.items.length ? current.items : [...fallbackWorkshops],
            status: 'ready',
          }));
        }
      });
    return () => {
      mounted = false;
    };
  }, [apiBase, enabled, reloadKey]);
  return {...state, retry: () => setReloadKey((value) => value + 1)};
}

export async function fetchHackstartWorkshops(apiBase: string): Promise<{items: Workshop[]}> {
  const result = await request<{items: Workshop[]}>(`${apiBase}/workshop-tasks`);
  return {
    items: (result.items || [])
      .filter((item) => !RETIRED_WORKSHOP_CODES.has(item.code))
      .map((item) => {
        const catalog = fallbackWorkshops.find((entry) => entry.code === item.code);
        return catalog
          ? {
              ...item,
              category: catalog.category,
              title: catalog.title,
              summary: catalog.summary,
              cover_url: catalog.cover_url,
              estimated_minutes: catalog.estimated_minutes,
            }
          : item;
      }),
  };
}

export async function fetchHackstartWorkshopResults(apiBase: string, params: {workshop?: string; page?: number} = {}): Promise<{items: WorkshopResult[]; pagination: {page: number; pages: number; total: number}}> {
  const query = new URLSearchParams({page: String(params.page || 1)});
  if (params.workshop) query.set('workshop', params.workshop);
  return request(`${apiBase}/workshop-results?${query.toString()}`);
}

export async function fetchPublicHackstartWorkshopResults(apiBase: string, params: {workshop?: string} = {}): Promise<{items: WorkshopResult[]}> {
  const query = new URLSearchParams();
  if (params.workshop) query.set('workshop', params.workshop);
  const qs = query.toString();
  const response = await fetch(`${apiBase}/workshop-results/public${qs ? `?${qs}` : ''}`, {
    headers: {Accept: 'application/json'},
  });
  const body = await response.json().catch(() => ({})) as {items?: WorkshopResult[]};
  if (!response.ok) return {items: []};
  return {items: body.items || []};
}

export async function saveHackstartWorkshopSubmission(apiBase: string, taskID: number, content: string, completed: boolean) {
  return request<{id: number; status: WorkshopSubmission['status']; completed: boolean; screenshots: string[]; updated_at: string}>(`${apiBase}/workshop-tasks/${taskID}/submission`, {
    method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({content, completed}),
  });
}

export async function uploadHackstartWorkshopScreenshot(apiBase: string, taskID: number, file: File) {
  const form = new FormData();
  form.append('screenshot', file);
  return request<{id: number; screenshots: string[]}>(`${apiBase}/workshop-tasks/${taskID}/screenshots`, {method: 'POST', body: form});
}

export async function deleteHackstartWorkshopScreenshot(apiBase: string, submissionID: number, filename: string) {
  return request<{id: number; screenshots: string[]}>(`${apiBase}/workshop-submissions/${submissionID}/screenshots/${encodeURIComponent(filename)}`, {method: 'DELETE'});
}

export function workshopAssetURL(hackadminBase: string, value: string): string {
  return /^https?:\/\//i.test(value) ? value : `${hackadminBase}${value.startsWith('/') ? value : `/${value}`}`;
}

export function workshopDocsURL(value: string): string {
  const normalized = String(value || '').trim().replace(/^\/+|\/+$/g, '');
  if (!normalized) return '/docs/';
  const page = normalized.endsWith('/intro') ? normalized : `${normalized}/intro`;
  return `/docs/${page}/`;
}

export async function fetchWorkshopAsset(hackadminBase: string, value: string, signal?: AbortSignal): Promise<string> {
  const response = await sub2ApiFetch(workshopAssetURL(hackadminBase, value), {signal});
  if (!response.ok) throw new Error('图片读取失败');
  return URL.createObjectURL(await response.blob());
}
