export type ResourceCategory = 'modeling' | 'skills' | 'image' | 'video' | 'official' | 'integration';

export type SkillCategory = {
  category_key: string;
  category_name: string;
  count: number;
};

let cachedSkillCategories: SkillCategory[] = [];
let cachedSkillCategoriesUrl = '';
let skillCategoriesInFlight: Promise<SkillCategory[]> | null = null;
const skillCategoryListeners = new Set<(categories: SkillCategory[]) => void>();

export function getCachedSkillCategories(): SkillCategory[] {
  return cachedSkillCategories;
}

export function publishSkillCategories(next: SkillCategory[], apiUrl?: string): void {
  if (!Array.isArray(next) || next.length === 0) return;
  cachedSkillCategories = next;
  if (apiUrl) cachedSkillCategoriesUrl = apiUrl;
  skillCategoryListeners.forEach((listener) => listener(cachedSkillCategories));
}

export function subscribeSkillCategories(listener: (categories: SkillCategory[]) => void): () => void {
  skillCategoryListeners.add(listener);
  return () => {
    skillCategoryListeners.delete(listener);
  };
}

export async function loadSkillCategories(apiUrl: string): Promise<SkillCategory[]> {
  if (!apiUrl) return cachedSkillCategories;
  if (cachedSkillCategories.length > 0 && cachedSkillCategoriesUrl === apiUrl) {
    return cachedSkillCategories;
  }
  if (!skillCategoriesInFlight || cachedSkillCategoriesUrl !== apiUrl) {
    cachedSkillCategoriesUrl = apiUrl;
    const url = new URL(apiUrl, typeof window !== 'undefined' ? window.location.origin : 'https://i.hackstart.org');
    url.searchParams.set('page', '1');
    url.searchParams.set('page_size', '1');
    skillCategoriesInFlight = fetch(url.toString(), {headers: {Accept: 'application/json'}})
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: {categories?: SkillCategory[]; data?: {categories?: SkillCategory[]}} | null) => {
        const body = payload && 'data' in payload && payload.data ? payload.data : payload;
        const list = Array.isArray(body?.categories) ? body.categories : [];
        if (list.length > 0) {
          publishSkillCategories(list, apiUrl);
        }
        return cachedSkillCategories;
      })
      .catch(() => cachedSkillCategories)
      .finally(() => {
        skillCategoriesInFlight = null;
      });
  }
  return skillCategoriesInFlight;
}

export type Resource = {
  id: string | number;
  slug?: string;
  category: ResourceCategory | string;
  subcategory?: string;
  title: string;
  summary: string;
  body: string;
  takeaway?: string;
  tags: string[];
  href?: string;
  imageUrl?: string;
  mediaType?: 'image' | 'video' | 'none' | string;
  videoUrl?: string;
  posterUrl?: string;
  authorName?: string;
  authorAvatarUrl?: string;
  authorUrl?: string;
  sourcePlatform?: 'github' | 'x' | 'website' | string;
  sourceUrl?: string;
  githubUrl?: string;
  videoSourceUrl?: string;
  videoSourcePlatform?: string;
  referenceSources?: Array<{label?: string; url: string; type?: string}>;
  publishedAt?: string;
  evidenceType?: string;
  accent?: string;
  metadata?: Record<string, unknown>;
};

type RawResource = Partial<Resource> & Record<string, unknown>;

export type Skill = {
  id: string | number;
  skill_id?: string | number;
  github_id?: number;
  full_name: string;
  owner_login?: string;
  name?: string;
  html_url?: string;
  description?: string;
  description_zh?: string;
  summary_zh?: string;
  guide_zh?: string;
  readme_zh?: string;
  readme_excerpt?: string;
  primary_language?: string;
  languages?: string[];
  topics?: string[];
  stars?: number;
  forks?: number;
  avatar_url?: string;
  category_key?: string;
  category_name?: string;
  skill_score?: number;
  kol_score?: number;
  readme_images?: Record<string, unknown>[];
  beginner_steps?: string[];
  outcomes?: string[];
  use_cases?: string[];
  keywords?: string[];
  published?: boolean;
  [key: string]: unknown;
};

const legacyResourceAssetBase = 'https://pub-7eb4d463d0794433a7e023fab96126f7.r2.dev';
const resourceAssetBase = 'https://resources.hackstart.org';

export function normalizeResourceAssetUrl(value: unknown): string | undefined {
  if (value == null) return undefined;
  const url = String(value).trim();
  if (!url) return undefined;
  return url.startsWith(`${legacyResourceAssetBase}/`)
    ? `${resourceAssetBase}${url.slice(legacyResourceAssetBase.length)}`
    : url;
}

function resourceAssetKeyUrl(value: unknown): string | undefined {
  const key = String(value ?? '').trim().replace(/^\/+/, '');
  return key ? `${resourceAssetBase}/hackstart/resources/${key}` : undefined;
}

export function normalizeResource(raw: RawResource): Resource {
  const tags = Array.isArray(raw.tags) ? raw.tags.map(String) : [];
  const metadata = raw.metadata && typeof raw.metadata === 'object' ? raw.metadata as Record<string, unknown> : undefined;
  const videoUrl = normalizeResourceAssetUrl(raw.videoUrl ?? raw.video_url ?? raw.videoDownloadUrl ?? raw.video_download_url ?? metadata?.videoUrl ?? metadata?.video_url ?? metadata?.videoDownloadUrl ?? metadata?.video_download_url)
    || resourceAssetKeyUrl(raw.videoKey ?? raw.video_key ?? metadata?.videoKey ?? metadata?.video_key);
  return {
    id: raw.id ?? '',
    slug: raw.slug as string | undefined,
    category: String(raw.category ?? 'modeling'),
    subcategory: raw.subcategory == null ? undefined : String(raw.subcategory),
    title: String(raw.title ?? ''),
    summary: String(raw.summary ?? ''),
    body: String(raw.body ?? raw.summary ?? ''),
    takeaway: raw.takeaway == null ? undefined : String(raw.takeaway),
    tags,
    href: raw.href as string | undefined,
    imageUrl: normalizeResourceAssetUrl(raw.imageUrl ?? raw.image_url),
    mediaType: (raw.mediaType ?? raw.media_type ?? (videoUrl ? 'video' : undefined)) as Resource['mediaType'],
    videoUrl,
    posterUrl: normalizeResourceAssetUrl(raw.posterUrl ?? raw.poster_url)
      || resourceAssetKeyUrl(raw.posterKey ?? raw.poster_key ?? metadata?.posterKey ?? metadata?.poster_key),
    authorName: (raw.authorName ?? raw.author_name) as string | undefined,
    authorAvatarUrl: normalizeResourceAssetUrl(raw.authorAvatarUrl ?? raw.author_avatar_url),
    authorUrl: (raw.authorUrl ?? raw.author_url) as string | undefined,
    sourcePlatform: (raw.sourcePlatform ?? raw.source_platform) as Resource['sourcePlatform'],
    sourceUrl: (raw.sourceUrl ?? raw.source_url) as string | undefined,
    githubUrl: (raw.githubUrl ?? raw.github_url) as string | undefined,
    videoSourceUrl: (raw.videoSourceUrl ?? raw.video_source_url) as string | undefined,
    videoSourcePlatform: (raw.videoSourcePlatform ?? raw.video_source_platform) as string | undefined,
    referenceSources: Array.isArray(raw.referenceSources ?? raw.reference_sources)
      ? (raw.referenceSources ?? raw.reference_sources) as Resource['referenceSources']
      : undefined,
    publishedAt: (raw.publishedAt ?? raw.published_at) as string | undefined,
    evidenceType: (raw.evidenceType ?? raw.evidence_type) as string | undefined,
    accent: raw.accent as string | undefined,
    metadata,
  };
}

export function normalizeSkill(raw: Skill): Resource {
  const tags = [...(raw.keywords || []), ...(raw.topics || []), ...(raw.languages || [])]
    .map(String)
    .filter((value, index, values) => value && values.indexOf(value) === index)
    .slice(0, 16);
  const summary = String(raw.description_zh || raw.summary_zh || raw.description || raw.readme_excerpt || '');
  const metadata = {...raw} as Record<string, unknown>;
  return {
    id: raw.id ?? raw.skill_id ?? raw.github_id ?? raw.full_name,
    slug: raw.full_name,
    category: 'skills',
    subcategory: raw.category_name || raw.category_key,
    title: raw.full_name,
    summary,
    body: String(raw.readme_zh || raw.guide_zh || summary),
    takeaway: raw.readme_excerpt,
    tags,
    href: raw.html_url,
    imageUrl: normalizeResourceAssetUrl(raw.avatar_url),
    mediaType: 'none',
    authorName: raw.owner_login || 'GitHub',
    authorAvatarUrl: normalizeResourceAssetUrl(raw.avatar_url),
    authorUrl: raw.html_url,
    sourcePlatform: 'github',
    sourceUrl: raw.html_url,
    evidenceType: 'repository',
    accent: 'teal',
    metadata,
  };
}

export const categories: Array<{id: ResourceCategory; label: string}> = [
  {id: 'modeling', label: 'AI 实战案例'},
  {id: 'skills', label: '精选办公与效率技能'},
];

export const modelingSubcategories = [
  '办公与音乐',
  '界面、网页与产品',
  '视频与动效',
  'Computer Use / Agent',
] as const;

export const codexLinks = [
  {id: 'agent-foundation-setup', label: 'AI Agent 权限与基础软件实战', href: '/docs/agent-foundation-setup/intro/'},
  {id: 'github-skills-mcp-office', label: 'GitHub 高赞 Skill 与 MCP 精选', href: '/docs/github-skills-mcp-office/intro/'},
  {id: 'codexstart', label: '零基础 AI 桌面助手实战', href: '/docs/codexstart/intro/'},
];

export const seedResources: Resource[] = [
  {
    id: 'office-ppt-kit',
    category: 'modeling',
    subcategory: '办公与音乐',
    title: '10 分钟用 AI 产出可编辑汇报 PPTX 工作流',
    summary: '从零散文档到结论先行大纲、配色母版与真正可编辑的 PowerPoint / WPS 演示文稿。',
    body: '告别改不了字的死图片导出，用结构化大纲与版式规范约束 AI，快速交付会议室直接可用的汇报 PPT。',
    tags: ['PPT', '办公提效'],
    href: '/docs/ai-ppt/intro/',
    sourceUrl: '/docs/ai-ppt/intro/',
    sourcePlatform: 'website',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    authorName: 'HackStart',
    authorAvatarUrl: '/img/hackstart.jpeg',
    authorUrl: '/docs/ai-ppt/intro/',
    accent: 'blue',
  },
  {
    id: 'pdf-batch-workflow',
    category: 'modeling',
    subcategory: '办公与音乐',
    title: '100 份 PDF 发票与合同批量提数自动化案例',
    summary: '扫描件 OCR 还原、批量字段抽取进 Excel 以及百页文档带页码溯源的风险初筛方案。',
    body: '无需写代码，直接用现成 AI 工具与桌面助手批处理高频 PDF 票据、简历与合同文档。',
    tags: ['PDF', 'Excel 对账'],
    href: '/docs/ai-pdf/intro/',
    sourceUrl: '/docs/ai-pdf/intro/',
    sourcePlatform: 'website',
    imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80',
    authorName: 'HackStart',
    authorAvatarUrl: '/img/hackstart.jpeg',
    authorUrl: '/docs/ai-pdf/intro/',
    accent: 'teal',
  },
  {
    id: 'interactive-dashboard',
    category: 'modeling',
    subcategory: '界面、网页与产品',
    title: '一句话把 Excel 流水表变成可筛选 HTML 经营看板',
    summary: '零代码生成老板一眼看懂的经营大屏、交互式报价器与手机自适应汇报页。',
    body: '将日常 CSV / Excel 数据快速转化为带 KPI 卡片、趋势图与筛选器的单页 HTML 看板，支持离线演示与飞书嵌入。',
    tags: ['数据可视化', '零代码网页'],
    href: '/docs/ai-data-viz/intro/',
    sourceUrl: '/docs/ai-data-viz/intro/',
    sourcePlatform: 'website',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
    authorName: 'HackStart',
    authorAvatarUrl: '/img/hackstart.jpeg',
    authorUrl: '/docs/ai-data-viz/intro/',
    accent: 'violet',
  },
  {
    id: 'bot-automation',
    category: 'modeling',
    subcategory: 'Computer Use / Agent',
    title: '7×24 飞书/企微定时情报与待办催办 Bot',
    summary: '用扣子、OpenClaw 与飞书多维表格搭建每天早 8 点自动播报的数字助理。',
    body: '从被动问答升级为主动巡检：定时抓取行业动态、整理会议待办并推送低噪群卡片提醒。',
    tags: ['AI Bot', '工作流'],
    href: '/docs/ai-bot-agents/intro/',
    sourceUrl: '/docs/ai-bot-agents/intro/',
    sourcePlatform: 'website',
    imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80',
    authorName: 'HackStart',
    authorAvatarUrl: '/img/hackstart.jpeg',
    authorUrl: '/docs/ai-bot-agents/intro/',
    accent: 'orange',
  },
  {
    id: 'deep-research',
    category: 'skills',
    title: '深度行业调研与竞品资料整理',
    summary: '把分散公开资料变成带原始出处链接与证据链的竞品分析报告。',
    body: '适用于市场调研、竞品功能价格对比和商业方案准备，重点强调来源溯源与防幻觉交叉核验。',
    tags: ['深度调研', '证据链'],
    sourcePlatform: 'website',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=80',
    authorName: 'HackStart',
    authorAvatarUrl: '/img/hackstart.jpeg',
    authorUrl: '/',
    accent: 'teal',
  },
  {
    id: 'product-shot',
    category: 'image',
    title: '商业海报与产品场景视觉提示词',
    summary: '统一画风、克制高级、适合公众号封面、小红书与商品主图的商业视觉。',
    body: '以主体、材质、构图、光线和留白五个维度组织提示词，帮助非设计师稳定出图。',
    tags: ['商业视觉', '海报封面'],
    sourcePlatform: 'website',
    imageUrl: 'https://images.unsplash.com/photo-1492724441997-5dc865305da7?auto=format&fit=crop&w=1000&q=80',
    authorName: 'HackStart',
    authorAvatarUrl: '/img/hackstart.jpeg',
    authorUrl: '/docs/ai-visual-audio/intro/',
    accent: 'pink',
  },
  {
    id: 'storyboard',
    category: 'video',
    title: '职场演示与口播短视频分镜脚本',
    summary: '从核心卖点出发，拆解前 3 秒钩子、画面 B-roll 与自然口播节奏。',
    body: '适用于 PPT 讲解视频、数字人口播与直播高光切片，告别生硬念稿感。',
    tags: ['音视频剪辑', '口播脚本'],
    sourcePlatform: 'website',
    imageUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1000&q=80',
    authorName: 'HackStart',
    authorAvatarUrl: '/img/hackstart.jpeg',
    authorUrl: '/docs/ai-video-digital-human/intro/',
    accent: 'red',
  },
];

export function categoryLabel(category: string) {
  return categories.find((item) => item.id === category)?.label || '资源';
}

export function resourceDetailPath(resource: Resource) {
  return `/resources/detail/?category=${encodeURIComponent(resource.category)}&id=${encodeURIComponent(String(resource.id))}`;
}

export function resourceImage(resource: Resource) {
  return resource.imageUrl || resource.posterUrl || '';
}
