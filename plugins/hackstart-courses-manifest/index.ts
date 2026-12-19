import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import type {LoadContext, Plugin} from '@docusaurus/types';

const publicCourseCodes = new Set<string>([]);

function hasPreviewFrontMatter(sourcePath: string): boolean {
  if (!sourcePath) return false;
  try {
    const raw = fsSync.readFileSync(sourcePath, 'utf8').replace(/^\uFEFF/, '');
    if (!raw.startsWith('---\n') && !raw.startsWith('---\r\n')) return false;
    const closeMatch = /\r?\n---(?:\r?\n|$)/.exec(raw.slice(3));
    if (!closeMatch) return false;
    const frontMatterBlock = raw.slice(3, 3 + closeMatch.index);
    return /^preview:\s*true\s*$/m.test(frontMatterBlock);
  } catch {
    return false;
  }
}

function protectedDocTarget(sourcePath: string): {courseCode: string; requestPath: string; isCatalogPage: boolean; isPreview: boolean} | null {
  if (!sourcePath || sourcePath.endsWith(path.join('docs', 'index.mdx'))) return null;
  const docsMarker = `${path.sep}docs${path.sep}`;
  const markerIndex = sourcePath.lastIndexOf(docsMarker);
  if (markerIndex < 0) return null;
  const relative = path.relative(sourcePath.slice(0, markerIndex + docsMarker.length - 1), sourcePath);
  const parts = relative.split(path.sep);
  if (parts.length < 2) return null;
  const courseCode = parts[0];
  if (publicCourseCodes.has(courseCode)) return null;
  if (courseCode === 'workshops' && parts.length === 2) return null;
  const requestPath = parts.slice(1).join('/');
  const isCatalogPage =
    requestPath === 'intro.md' ||
    requestPath === 'intro.mdx' ||
    requestPath === 'info.md' ||
    requestPath === 'info.mdx';
  const isPreview = !isCatalogPage && hasPreviewFrontMatter(sourcePath);
  return {courseCode, requestPath, isCatalogPage, isPreview};
}

export function isProtectedMemberDoc(sourcePath: string): boolean {
  const target = protectedDocTarget(sourcePath);
  return Boolean(target && !target.isCatalogPage && !target.isPreview);
}

export function isPreviewMemberDoc(sourcePath: string): boolean {
  const target = protectedDocTarget(sourcePath);
  return Boolean(target && target.isPreview);
}

function secureMemberDocRemarkPlugin() {
  return (tree: {children: Array<Record<string, unknown>>}, file: {path?: string; data?: {frontMatter?: {hide_title?: boolean}}}) => {
    const target = protectedDocTarget(file.path || '');
    if (!target || target.isPreview) return;
    if (target.isCatalogPage) {
      tree.children = tree.children.filter((child) =>
        child.type === 'mdxjsEsm' && typeof child.value === 'string' && child.value.includes('DocLibraryIndex') ||
        child.type === 'mdxJsxFlowElement' && child.name === 'DocLibraryIndex',
      );
      return;
    }
    tree.children = [
      {
        type: 'mdxJsxFlowElement',
        name: 'RemoteDocBody',
        attributes: [
          {type: 'mdxJsxAttribute', name: 'course', value: target.courseCode},
          {type: 'mdxJsxAttribute', name: 'path', value: target.requestPath},
        ],
        children: [],
      },
    ];
  };
}

type LoadedDoc = {
  id: string;
  title: string;
  description?: string;
  permalink: string;
  source: string;
  sidebarPosition?: number;
  frontMatter?: Record<string, unknown>;
};

type CourseChapter = {
  title: string;
  path: string;
  position: number;
  section: string;
  section_key: string;
  section_position: number;
  preview?: boolean;
};

type CourseManifestRow = {
  code: string;
  docs_path: string;
  title: string;
  summary: string;
  access_mode: 'public' | 'member';
  position: number;
  preview_count: number;
  chapters: CourseChapter[];
};

const defaultCourseAccessModes: Record<string, CourseManifestRow['access_mode']> = {
  'agent-foundation-setup': 'member',
  'ai-nextgen-agents-bots': 'member',
  'github-skills-mcp-office': 'member',
  codexstart: 'member',
  'ai-ppt': 'member',
  'ai-excel-data': 'member',
  'codex-office': 'member',
  'ai-pdf': 'member',
  'ai-data-viz': 'member',
  'ai-visual-audio': 'member',
  'ai-video-digital-human': 'member',
  'ai-media-api-dev': 'member',
  'ai-gpu-model-deploy': 'member',
  'ai-workflow': 'member',
  'ai-bot-agents': 'member',
  'ai-nocode-tools': 'member',
  'ai-ecommerce-fingerprint-browser': 'member',
  'ai-content-marketing': 'member',
  'ai-ecommerce-ads': 'member',
  'ai-feishu-cli': 'member',
  'codex-knowledge-base': 'member',
  'ai-business-management': 'member',
};

async function readCategory(siteDir: string, docsPath: string, category?: string) {
  const filename = category
    ? path.join(siteDir, 'docs', docsPath, category, '_category_.json')
    : path.join(siteDir, 'docs', docsPath, '_category_.json');
  try {
    const metadata = JSON.parse(await fs.readFile(filename, 'utf8')) as {
      label?: string;
      position?: number;
    };
    return {
      label: String(metadata.label || category || docsPath),
      position: Number(metadata.position) || 1,
    };
  } catch {
    return {label: category || docsPath, position: 1};
  }
}

type SearchIndexEntry = {
  t: string; // title
  d?: string; // public/catalog description
  s: string; // section label
  c?: string; // chapter/category label
  p: string; // permalink
  a: 'public' | 'member';
};

export type HackstartCoursesPluginData = {
  previewPaths: string[];
  previewCountByCourse: Record<string, number>;
};

export default function hackstartCoursesManifestPlugin(context: LoadContext): Plugin {
  let manifest: {courses: CourseManifestRow[]} = {courses: []};
  let searchIndex: SearchIndexEntry[] = [];

  return {
    name: 'hackstart-courses-manifest',
    async allContentLoaded({allContent, actions}) {
      const instances = allContent['docusaurus-plugin-content-docs'] as Record<string, {
        loadedVersions?: Array<{docs?: LoadedDoc[]}>;
      }> | undefined;
      const docs = Object.values(instances || {}).flatMap((instance) =>
        (instance.loadedVersions || []).flatMap((version) => version.docs || []),
      );
      const docsPaths = Array.from(new Set(docs.map((doc) =>
        doc.source.match(/^@site\/docs\/([^/]+)\//)?.[1],
      ).filter((value): value is string => Boolean(value) && value !== 'workshops')));

      const courses: CourseManifestRow[] = [];
      const previewPaths: string[] = [];
      const previewCountByCourse: Record<string, number> = {};
      const nextSearchIndex: SearchIndexEntry[] = [
        {t: 'AI 职场办公、Agent 底座、Skill/MCP、指纹浏览器与模型算力实战小册目录', d: '按 6 大能力方向浏览 22 本零技术 AI 实战小册（Agent 底座与 Skill/MCP、Office 与 PDF、视觉音视频与 GPU 算力、工作流与 Bot、电商指纹浏览器与增长、协同管理）', s: '核心入口', p: '/book/', a: 'public'},
        {t: '2026 职场 AI 工具与 Bot 选型地图', d: '对比 Codex Skydive、Gemini Antigravity、Meta Muse、xAI Grok Bot、Orca/T3 Code、扣子与 OpenClaw，按 6 大场景 30 秒配好黄金工具组合', s: '选型地图', p: '/docs/bot-map/intro/', a: 'public'},
        {t: 'HackStart API 接入总览（ChatGPT 桌面端 + CC Switch + Pro 20x）', d: '四步完成注册 API 站点、下载 ChatGPT 桌面端、配置 CC Switch 与基础使用设置，底层官方 Pro 20x 账号池', s: 'API 接入教程', p: '/integration/', a: 'public'},
        {t: '为什么推荐中转 API（官方 Pro 20x 账号池）', d: '对比官方 Plus / Pro 订阅与 HackStart Pro 20x 中转 API，国内直连按实际 Token 计费', s: 'API 接入教程', p: '/integration/why-relay-api/', a: 'public'},
        {t: '为什么推荐 ChatGPT 桌面端与 CC Switch', d: 'ChatGPT 与 Codex 合并版桌面端对比网页版优势，以及 CC Switch 无损一键配置优势', s: 'API 接入教程', p: '/integration/why-desktop-ccswitch/', a: 'public'},
        {t: '第 1 步：注册 API 站点与创建 Key', d: '国内邮箱注册 HackStart 控制台、小额体验充值与创建带分组 API Key', s: 'API 接入教程', p: '/integration/step-1-register/', a: 'public'},
        {t: '第 2 步：下载与安装 ChatGPT 桌面端', d: 'macOS Apple Silicon / Intel 与 Windows 国内免代理每日同步镜像下载与安装', s: 'API 接入教程', p: '/integration/step-2-download-chatgpt/', a: 'public'},
        {t: '第 3 步：CC Switch 的下载与配置', d: 'CC Switch 下载安装、控制台一键导入 CCS 与手动 3 项配置（不加 /v1）', s: 'API 接入教程', p: '/integration/step-3-ccswitch/', a: 'public'},
        {t: '第 4 步：ChatGPT 的配置与基础事项', d: '首次启动测试、安全目录权限、模型推理档位、用量查看与 401/403/404 排错', s: 'API 接入教程', p: '/integration/step-4-chatgpt-setup/', a: 'public'},
        {t: 'T3 Code / Orca：国内远程控制桌面端 Agent', d: '出门通勤在国内用手机或网页远程指挥家里电脑运行桌面端 Agent 任务与审批', s: 'API 接入教程', p: '/integration/remote-control/', a: 'public'},
        {t: '为什么不推荐通过 VS Code 插件方式使用 GPT', d: '拆解 VS Code 第三方插件协议折损、Token 虚耗翻倍、配置冲突与权限风险', s: 'API 接入教程', p: '/integration/why-not-vscode-plugin/', a: 'public'},
        {t: 'Workshop 实践工坊', d: '覆盖 Agent 底座与 Skill/MCP、Office 与 PDF、可视化与音视频、模型 API 与 GPU 算力、工作流与 Bot、电商指纹浏览器与团队管理的 36 个 45-75 分钟实战任务', s: '核心入口', p: '/workshop/', a: 'public'},
        {t: '资源导航 · AI 实战案例', d: '精选职场办公、Agent 底座、指纹浏览器与模型自动化实战案例', s: '资源导航', p: '/resources/?category=modeling', a: 'public'},
        {t: '资源导航 · 精选 GitHub 高赞 Skill 与 MCP', d: '可复用的开源办公、浏览自动化、电商分析与音视频技能及中文指南', s: '资源导航', p: '/resources/?category=skills', a: 'public'},
        {t: '社区讨论 · 实战交流', d: '分享问题、工作流模板、Skill/MCP 搭配与效率复盘经验', s: '社区', p: '/community/', a: 'public'},
        {t: 'HackStart 永久会员与兑换码激活', d: '一次加入永久阅读全部 22 本 AI 实战小册与 36 个 Workshop，支持微信支付或兑换码 3 秒激活', s: '会员服务', p: '/membership/', a: 'public'},
        {t: 'HackStart 学员交流群 & 售后支持', d: '微信扫码进群，获取学习交流、工具排错与 API 售后支持', s: '服务支持', p: '/qrcode', a: 'public'},
      ];
      const seenPaths = new Set<string>(nextSearchIndex.map((item) => item.p));

      for (const docsPath of docsPaths) {
        const prefix = `@site/docs/${docsPath}/`;
        const courseDocs = docs.filter((doc) => doc.source.startsWith(prefix));
        const topCategory = await readCategory(context.siteDir, docsPath);
        const intro = courseDocs.find((doc) => doc.id === `${docsPath}/intro`);
        const categoryCache = new Map<string, {label: string; position: number}>();
        const chapters: CourseChapter[] = [];
        const accessMode = defaultCourseAccessModes[docsPath] || 'member';
        let previewCount = 0;

        for (const [index, doc] of courseDocs.entries()) {
          const relativeSource = doc.source.slice(prefix.length);
          const parts = relativeSource.split('/');
          const nested = parts.length > 1;
          const category = nested ? parts[0] : undefined;
          if (category && !categoryCache.has(category)) {
            categoryCache.set(category, await readCategory(context.siteDir, docsPath, category));
          }
          const section = category ? categoryCache.get(category)! : {label: '课程内容', position: 1};
          const isPreview = accessMode === 'member' && Boolean(doc.frontMatter?.preview === true);
          if (isPreview) {
            previewCount += 1;
            previewPaths.push(doc.permalink);
          }
          chapters.push({
            title: doc.title,
            path: doc.permalink,
            position: Number(doc.sidebarPosition) || index + 1,
            section: section.label,
            section_key: category || '_root',
            section_position: section.position,
            ...(isPreview ? {preview: true} : {}),
          });
          if (!seenPaths.has(doc.permalink) && !doc.id.endsWith('/info')) {
            seenPaths.add(doc.permalink);
            const isPublic = accessMode === 'public' || doc.id === `${docsPath}/intro` || isPreview;
            nextSearchIndex.push({
              t: doc.title,
              ...(doc.description ? {d: doc.description.slice(0, 140)} : {}),
              s: topCategory.label,
              ...(nested ? {c: section.label} : {}),
              p: doc.permalink,
              a: isPublic ? 'public' : 'member',
            });
          }
        }

        previewCountByCourse[docsPath] = previewCount;
        courses.push({
          code: docsPath,
          docs_path: docsPath,
          title: topCategory.label,
          summary: intro?.description || '',
          access_mode: accessMode,
          position: topCategory.position,
          preview_count: previewCount,
          chapters,
        });
      }

      // Include Workshop doc titles (without body/description) for searchability.
      for (const doc of docs) {
        if (!doc.source.startsWith('@site/docs/workshops/') || seenPaths.has(doc.permalink)) continue;
        seenPaths.add(doc.permalink);
        const isIntro = doc.id === 'workshops/intro';
        nextSearchIndex.push({
          t: doc.title,
          ...(isIntro && doc.description ? {d: doc.description.slice(0, 140)} : {}),
          s: 'Workshop 工坊',
          p: doc.permalink,
          a: isIntro ? 'public' : 'member',
        });
      }

      manifest = {courses: courses.sort((a, b) => a.position - b.position || a.code.localeCompare(b.code))};
      searchIndex = nextSearchIndex;
      await actions.createData('search-index.json', JSON.stringify(searchIndex));
      actions.setGlobalData({
        previewPaths,
        previewCountByCourse,
      } satisfies HackstartCoursesPluginData);
    },
    async postBuild({outDir}) {
      await fs.writeFile(
        path.join(outDir, 'hackstart-courses.json'),
        `${JSON.stringify(manifest, null, 2)}\n`,
        'utf8',
      );
      await fs.writeFile(
        path.join(outDir, 'hackstart-search-index.json'),
        `${JSON.stringify(searchIndex)}\n`,
        'utf8',
      );
      await verifyBuiltChunksStripped(outDir, context.siteDir);
    },
  };
}

async function verifyBuiltChunksStripped(outDir: string, siteDir: string): Promise<void> {
  const jsDir = path.join(outDir, 'assets', 'js');
  const entries = await fs.readdir(jsDir);
  const leaked: string[] = [];
  for (const name of entries) {
    if (!name.endsWith('.js')) continue;
    const content = await fs.readFile(path.join(jsDir, name), 'utf8');
    const sourceMatch = content.match(/"source":"@site\/docs\/([^"]+)"/);
    if (!sourceMatch) continue;
    let relativeDoc = sourceMatch[1];
    try {
      relativeDoc = JSON.parse(`"${relativeDoc}"`) as string;
    } catch {
      // Keep raw match if not JSON-escaped.
    }
    const realFullPath = path.join(siteDir, 'docs', ...relativeDoc.split('/'));
    if (!isProtectedMemberDoc(realFullPath)) continue;
    const hasRemoteBody = content.includes('RemoteDocBody');
    const hasNonEmptyToc = /toc\s*=\s*\[\s*\{/.test(content);
    if (!hasRemoteBody || hasNonEmptyToc) {
      leaked.push(`${name} (${relativeDoc})`);
    }
  }
  if (leaked.length > 0) {
    throw new Error(
      `Security check failed: ${leaked.length} protected member doc chunk(s) were not stripped (likely stale webpack cache): ${leaked.slice(0, 10).join(', ')}`,
    );
  }
}

export {secureMemberDocRemarkPlugin};
