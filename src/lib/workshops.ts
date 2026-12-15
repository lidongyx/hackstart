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

const BUILTIN_WORKSHOP_COVERS: Record<string, string> = {
  'codex-office-brief': '/img/workshops/codex-office-brief.jpg',
  'gpt-image-visual-kit': '/img/workshops/gpt-image-visual-kit.jpg',
  'feishu-data-dashboard': '/img/workshops/feishu-data-dashboard.jpg',
  'remotion-hyperframes-video': '/img/workshops/remotion-hyperframes-video.jpg',
  'cross-border-listing': '/img/workshops/cross-border-listing.jpg',
  'bot-daily-radar': '/img/workshops/bot-daily-radar.jpg',
  'ecommerce-ad-kit': '/img/workshops/ecommerce-ad-kit.jpg',
  'digital-human-short-video': '/img/workshops/digital-human-short-video.jpg',
  'ai-interactive-lesson': '/img/workshops/ai-interactive-lesson.jpg',
  'ai-ppt-pitch-deck': '/img/workshops/ai-ppt-pitch-deck.jpg',
  'ai-excel-reconcile': '/img/workshops/ai-excel-reconcile.jpg',
  'ai-contract-doc-review': '/img/workshops/ai-contract-doc-review.jpg',
  'personal-ai-kb': '/img/workshops/personal-ai-kb.jpg',
  'nocode-support-workflow': '/img/workshops/nocode-support-workflow.jpg',
  'feishu-bitable-crm': '/img/workshops/feishu-bitable-crm.jpg',
  'custom-codex-skill': '/img/workshops/custom-codex-skill.jpg',
  'nocode-quote-landing': '/img/workshops/nocode-quote-landing.jpg',
  'boss-secretary-bot': '/img/workshops/boss-secretary-bot.jpg',
  'ecommerce-matrix-sop': '/img/workshops/ecommerce-matrix-sop.jpg',
  'xiaohongshu-content-kit': '/img/workshops/xiaohongshu-content-kit.jpg',
  'long-video-clip-matrix': '/img/workshops/long-video-clip-matrix.jpg',
  'ai-homework-grading': '/img/workshops/ai-homework-grading.jpg',
  'ai-hr-resume-screening': '/img/workshops/ai-hr-resume-screening.jpg',
  'ai-sales-playbook': '/img/workshops/ai-sales-playbook.jpg',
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
        const list = body.items || [];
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

export const fallbackWorkshops: readonly Workshop[] = [
  {
    id: 1,
    site_code: 'hackstart',
    code: 'codex-office-brief',
    category: '办公效率',
    title: '用 Codex 把杂乱资料变成工作简报',
    docs_path: 'workshops/codex-office-brief',
    cover_url: '/img/workshops/codex-office-brief.jpg',
    summary: '用一组脱敏资料完成重点提炼、行动项和待确认问题。',
    description: '',
    difficulty: '入门',
    difficulty_score: 1,
    estimated_minutes: 90,
    position: 10,
    published: true,
  },
  {
    id: 2,
    site_code: 'hackstart',
    code: 'gpt-image-visual-kit',
    category: '内容视觉',
    title: '用 Codex + GPT Image 2.5 做视觉素材包',
    docs_path: 'workshops/gpt-image-visual-kit',
    cover_url: '/img/workshops/gpt-image-visual-kit.jpg',
    summary: '从视觉 brief 开始，完成一套可用于内容运营或商品展示的多尺寸图片。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 120,
    position: 20,
    published: true,
  },
  {
    id: 3,
    site_code: 'hackstart',
    code: 'feishu-data-dashboard',
    category: '数据运营',
    title: '用 Codex + 飞书做一页数据可视化',
    docs_path: 'workshops/feishu-data-dashboard',
    cover_url: '/img/workshops/feishu-data-dashboard.jpg',
    summary: '把一份小型业务数据整理成飞书里可读、可复查、能推动行动的一页报告。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 120,
    position: 30,
    published: true,
  },
  {
    id: 4,
    site_code: 'hackstart',
    code: 'remotion-hyperframes-video',
    category: '视频创作',
    title: '用 Codex + Remotion + HyperFrames 生成短视频',
    docs_path: 'workshops/remotion-hyperframes-video',
    cover_url: '/img/workshops/remotion-hyperframes-video.jpg',
    summary: '从脚本和素材清单开始，完成一条可复查、可重复渲染的 30-60 秒短视频。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 180,
    position: 40,
    published: true,
  },
  {
    id: 5,
    site_code: 'hackstart',
    code: 'cross-border-listing',
    category: '外贸运营',
    title: '用 Codex 做一份外贸产品上架包',
    docs_path: 'workshops/cross-border-listing',
    cover_url: '/img/workshops/cross-border-listing.jpg',
    summary: '把一份产品资料整理成中英双语页面文案、询盘回复和跟进表。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 120,
    position: 50,
    published: true,
  },
  {
    id: 6,
    site_code: 'hackstart',
    code: 'bot-daily-radar',
    category: '数字员工',
    title: '30 分钟搭一个 7×24 微信/飞书每日情报 Bot',
    docs_path: 'workshops/bot-daily-radar',
    cover_url: '/img/workshops/bot-daily-radar.jpg',
    summary: '用 OpenClaw 或扣子搭建自动采集行业热点与竞品动态、每日定时推送的随身情报 Bot。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 60,
    published: true,
  },
  {
    id: 7,
    site_code: 'hackstart',
    code: 'ecommerce-ad-kit',
    category: '电商投流',
    title: '做一套电商主图与投流测试素材包',
    docs_path: 'workshops/ecommerce-ad-kit',
    cover_url: '/img/workshops/ecommerce-ad-kit.jpg',
    summary: '从一款商品事实表出发，批量生成 3 组场景主图 brief、10 条投流短视频钩子脚本与保本 ROI 测算表。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 120,
    position: 70,
    published: true,
  },
  {
    id: 8,
    site_code: 'hackstart',
    code: 'digital-human-short-video',
    category: '数字人视频',
    title: '30 分钟产出一条数字人口播短视频',
    docs_path: 'workshops/digital-human-short-video',
    cover_url: '/img/workshops/digital-human-short-video.jpg',
    summary: '完成去 AI 味口播脚本、合规数字人分身生成、剪映 AI 粗剪与 B-roll 混剪验收。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 80,
    published: true,
  },
  {
    id: 9,
    site_code: 'hackstart',
    code: 'ai-interactive-lesson',
    category: 'AI 教育',
    title: '用 AI 做一堂互动公开课课件与随堂测验页',
    docs_path: 'workshops/ai-interactive-lesson',
    cover_url: '/img/workshops/ai-interactive-lesson.jpg',
    summary: '从一节教材知识点出发，生成分层教案、5 道变式题和断网可用的单页 HTML 课堂互动小工具。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 90,
    published: true,
  },
  {
    id: 10,
    site_code: 'hackstart',
    code: 'ai-ppt-pitch-deck',
    category: '办公效率',
    title: '60 分钟用 AI 做出可编辑汇报 PPT',
    docs_path: 'workshops/ai-ppt-pitch-deck',
    cover_url: '/img/workshops/ai-ppt-pitch-deck.jpg',
    summary: '从一份脱敏业务文档或项目复盘出发，完成结论先行大纲、视觉版式约束与 10-12 页可编辑 PPTX 汇报稿。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 100,
    published: true,
  },
  {
    id: 11,
    site_code: 'hackstart',
    code: 'ai-excel-reconcile',
    category: '数据运营',
    title: '用 AI 搞定多表清洗、自动对账与经营周报',
    docs_path: 'workshops/ai-excel-reconcile',
    cover_url: '/img/workshops/ai-excel-reconcile.jpg',
    summary: '零函数基础跑通两张脱敏业务表的脏数据清洗、跨表差异自动对账、总量守恒复核与一页经营周报。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 110,
    published: true,
  },
  {
    id: 12,
    site_code: 'hackstart',
    code: 'ai-contract-doc-review',
    category: '办公效率',
    title: '用 AI 速读百页长文档与合同风险清单',
    docs_path: 'workshops/ai-contract-doc-review',
    cover_url: '/img/workshops/ai-contract-doc-review.jpg',
    summary: '站在甲方或乙方立场拆解脱敏合同/标书，输出带原文条款号溯源的风险分级表、谈判修改建议与待法务复核清单。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 120,
    published: true,
  },
  {
    id: 13,
    site_code: 'hackstart',
    code: 'personal-ai-kb',
    category: '知识工作流',
    title: '搭一个可溯源的个人 AI 知识库与选题弹药库',
    docs_path: 'workshops/personal-ai-kb',
    cover_url: '/img/workshops/personal-ai-kb.jpg',
    summary: '用 NotebookLM、ima、飞书或本地 Markdown 整理专题资料，完成 5 类防幻觉溯源问答并产出带出处文章草稿。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 130,
    published: true,
  },
  {
    id: 14,
    site_code: 'hackstart',
    code: 'nocode-support-workflow',
    category: '知识工作流',
    title: '用扣子/Dify 搭一条智能客服分流与工单工作流',
    docs_path: 'workshops/nocode-support-workflow',
    cover_url: '/img/workshops/nocode-support-workflow.jpg',
    summary: '零代码搭建“意图识别 + FAQ 知识库检索 + 异常投诉转人工工单”三分支工作流，并用 10 条边界用例完成压测验收。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 120,
    position: 140,
    published: true,
  },
  {
    id: 15,
    site_code: 'hackstart',
    code: 'feishu-bitable-crm',
    category: '数据运营',
    title: '用飞书多维表格 + AI 搭轻量客户跟进与自动提醒',
    docs_path: 'workshops/feishu-bitable-crm',
    cover_url: '/img/workshops/feishu-bitable-crm.jpg',
    summary: '零代码配置飞书多维表格 AI 摘要与意向分级字段、到期自动提醒卡片和一页商机漏斗看板。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 150,
    published: true,
  },
  {
    id: 16,
    site_code: 'hackstart',
    code: 'custom-codex-skill',
    category: '数字员工',
    title: '亲手把高频工作 SOP 封装成可复用 AI Skill',
    docs_path: 'workshops/custom-codex-skill',
    cover_url: '/img/workshops/custom-codex-skill.jpg',
    summary: '把每周重复执行的工作 SOP 写成标准 SKILL.md、参考模板与红线清单，并用 2 组脱敏样例完成前后效果对比验收。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 120,
    position: 160,
    published: true,
  },
  {
    id: 17,
    site_code: 'hackstart',
    code: 'nocode-quote-landing',
    category: '零代码产品',
    title: '30 分钟零代码做一个交互式报价器与活动报名页',
    docs_path: 'workshops/nocode-quote-landing',
    cover_url: '/img/workshops/nocode-quote-landing.jpg',
    summary: '不用学前端代码，用大白话做出手机/电脑双端自适应的交互式报价计算器或活动落地页，并完成 5 组边界算例手算复核。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 170,
    published: true,
  },
  {
    id: 18,
    site_code: 'hackstart',
    code: 'boss-secretary-bot',
    category: '数字员工',
    title: '搭一个每日待办催办与会议纪要秘书 Bot',
    docs_path: 'workshops/boss-secretary-bot',
    cover_url: '/img/workshops/boss-secretary-bot.jpg',
    summary: '用 OpenClaw、扣子或飞书机器人把杂乱会议纪要自动拆成行动项台账，在测试群跑通低噪定时催办早报。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 120,
    position: 180,
    published: true,
  },
  {
    id: 19,
    site_code: 'hackstart',
    code: 'ecommerce-matrix-sop',
    category: '电商矩阵',
    title: '搭一套合规的多店防关联巡检与差异化铺货 SOP',
    docs_path: 'workshops/ecommerce-matrix-sop',
    cover_url: '/img/workshops/ecommerce-matrix-sop.jpg',
    summary: '严守平台合规红线，建立多店环境隔离台账、同供应链 3 组差异化上架定位方案与每日只读异常巡检日报。',
    description: '',
    difficulty: '进阶',
    difficulty_score: 3,
    estimated_minutes: 120,
    position: 190,
    published: true,
  },
  {
    id: 20,
    site_code: 'hackstart',
    code: 'xiaohongshu-content-kit',
    category: '内容营销',
    title: '做一套去 AI 味的小红书爆款图文与私域钩子包',
    docs_path: 'workshops/xiaohongshu-content-kit',
    cover_url: '/img/workshops/xiaohongshu-content-kit.jpg',
    summary: '建立个人人设与禁用词库，批量产出 10 个高点击选题、3 篇去 AI 味图文脚本与 1 份免费引流资料钩子。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 200,
    published: true,
  },
  {
    id: 21,
    site_code: 'hackstart',
    code: 'long-video-clip-matrix',
    category: '视频创作',
    title: '把 1 小时直播/课程一键切片成 5 条高完播短视频',
    docs_path: 'workshops/long-video-clip-matrix',
    cover_url: '/img/workshops/long-video-clip-matrix.jpg',
    summary: '基于带时间戳逐字稿锁定 5 条高光切片时间码，设计前 3 秒倒装钩子、剪映精剪及抖音/视频号/小红书差异化包装。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 210,
    published: true,
  },
  {
    id: 22,
    site_code: 'hackstart',
    code: 'ai-homework-grading',
    category: 'AI 教育',
    title: '用 AI 做一套作文三色批注与个性化错题巩固单',
    docs_path: 'workshops/ai-homework-grading',
    cover_url: '/img/workshops/ai-homework-grading.jpg',
    summary: '用脱敏习作与错题样本跑通亮点/硬伤/升格三色批注反馈单、苏格拉底式引导卡与 5 道举一反三变式巩固单。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 220,
    published: true,
  },
  {
    id: 23,
    site_code: 'hackstart',
    code: 'ai-hr-resume-screening',
    category: '团队管理',
    title: '用 AI 跑通岗位画像、简历批量初筛与面试题单',
    docs_path: 'workshops/ai-hr-resume-screening',
    cover_url: '/img/workshops/ai-hr-resume-screening.jpg',
    summary: '建立零偏见结构化岗位评分卡，完成 5 份脱敏简历证据溯源初筛对照表、定制面试追问题单与人工盲评复核。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 230,
    published: true,
  },
  {
    id: 24,
    site_code: 'hackstart',
    code: 'ai-sales-playbook',
    category: '团队管理',
    title: '做一套客户背调简报、通话复盘与异议应对话术库',
    docs_path: 'workshops/ai-sales-playbook',
    cover_url: '/img/workshops/ai-sales-playbook.jpg',
    summary: '10 分钟生成 1 页客户拜访前背调简报，完成脱敏通话复盘诊断、Top 10 客户异议四步应答剧本与 AI 模拟对练。',
    description: '',
    difficulty: '入门',
    difficulty_score: 2,
    estimated_minutes: 90,
    position: 240,
    published: true,
  },
];

export const TOTAL_WORKSHOP_COUNT = fallbackWorkshops.length;

export function usePublicWorkshops(): WorkshopState {
  const {apiBase} = useWorkshopApi();
  const hasWarmCache = Boolean(cachedWorkshopsList && cachedWorkshopsUrl === apiBase && Date.now() - cachedWorkshopsAt < WORKSHOPS_CACHE_TTL_MS);
  const [state, setState] = useState<WorkshopLoadState>({
    items: hasWarmCache ? cachedWorkshopsList! : [...fallbackWorkshops],
    status: 'ready',
  });
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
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
  }, [apiBase, reloadKey]);
  return {...state, retry: () => setReloadKey((value) => value + 1)};
}

export async function fetchHackstartWorkshops(apiBase: string): Promise<{items: Workshop[]}> {
  return request<{items: Workshop[]}>(`${apiBase}/workshop-tasks`);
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
