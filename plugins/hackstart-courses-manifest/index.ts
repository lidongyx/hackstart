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
  'ai-ppt': 'member',
  'ai-excel-data': 'member',
  'codex-office': 'member',
  'ai-feishu-cli': 'member',
  'codex-knowledge-base': 'member',
  'ai-workflow': 'member',
  codexstart: 'member',
  'codex-mastery': 'member',
  'codex-plugins-skills': 'member',
  'ai-bot-agents': 'member',
  'ai-nocode-tools': 'member',
  'ai-ecommerce-ads': 'member',
  'ai-ecommerce-matrix': 'member',
  'ai-video-digital-human': 'member',
  'ai-content-marketing': 'member',
  'ai-education': 'member',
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
        {t: 'AI 办公、Bot 工作流与商业实战小册目录', d: '按 6 大方向浏览 17 本零基础 AI 实战小册（办公、工作流、最新 Bot、电商投流与多店矩阵、短视频数字人、内容营销、教育与管理），每本均开放免费试读', s: '核心入口', p: '/book/', a: 'public'},
        {t: '2026 AI 工具与 Bot 选型地图（公开免费）', d: '对比 OpenClaw、Manus、扣子空间、Claude Cowork 与 Codex，按办公/电商/短视频/教育/管理 6 大场景给出黄金工具组合与避坑指南', s: '免费指南', p: '/docs/bot-map/intro/', a: 'public'},
        {t: 'HackStart API 一页接入教程（Codex / T3 Code / Orca / DeepSeek Harness）', d: '国内最推荐的 Codex + GPT + DeepSeek 搭配方案、T3 Code 与 Orca 手机远控桌面端开发及 DeepSeek Harness 完整配置', s: '免费指南', p: '/docs/integration/intro/', a: 'public'},
        {t: 'Workshop 实践工坊', d: '面向真实办公、表格对账、飞书与知识工作流、AI Bot、零代码产品、电商矩阵、短视频数字人、内容营销、教育与管理的 24 个动手任务与打卡', s: '核心入口', p: '/workshop/', a: 'public'},
        {t: '资源导航 · Codex 案例', d: '精选 Codex 实战案例与工作流', s: '资源导航', p: '/resources/?category=modeling', a: 'public'},
        {t: '资源导航 · 精选技能 Skill Atlas', d: '可复用的开源技能、工具与中文 README', s: '资源导航', p: '/resources/?category=skills', a: 'public'},
        {t: '社区讨论 · 技术交流', d: '分享问题、实践经验与工具技巧', s: '社区', p: '/community/', a: 'public'},
        {t: 'HackStart 永久会员与兑换码激活', d: '一次加入永久阅读全部 17 本系列课程与 24 个 Workshop，支持在线开通或使用兑换码秒开', s: '会员服务', p: '/membership/', a: 'public'},
        {t: 'HackStart 技术交流群 & 售后支持', d: '微信扫码进群，获取学习交流与 API 售后支持', s: '服务支持', p: '/qrcode', a: 'public'},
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
