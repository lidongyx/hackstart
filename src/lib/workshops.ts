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
