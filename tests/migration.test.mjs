import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const root = new URL('../', import.meta.url);
const adapted = new Set([
  'package.json', 'docusaurus.config.ts', 'sidebars.ts', 'amplify.yml',
  'src/lib/sub2api-auth.ts', 'src/lib/courses.ts', 'src/lib/docLibrary.ts',
  'src/pages/index.tsx', 'src/pages/resources/index.tsx', 'src/pages/resources/detail/index.tsx', 'src/pages/membership/index.tsx', 'src/pages/account/index.tsx',
  'src/pages/qrcode.tsx', 'src/lib/resources.ts', 'src/lib/types.ts',
  'src/lib/courses.ts',
  'src/pages/community/index.tsx', 'src/pages/community/post/index.tsx', 'src/pages/community/mine/index.tsx',
  'src/pages/workshop/index.tsx', 'src/pages/workshop/tasks.tsx', 'src/pages/workshop/results.tsx',
  'src/css/custom.css',
  'src/components/resources/ResourceSidebar.module.css',
  'src/components/docs/CourseAccessGate.module.css',
  'src/components/docs/DocLibraryIndex.module.css',
  'src/pages/community/styles.module.css',
  'src/pages/membership/styles.module.css',
  'src/pages/qrcode.module.css',
  'src/pages/resources/detail/styles.module.css',
  'src/theme/DocItem/Layout/styles.module.css',
  'src/theme/Layout/index.tsx',
  'src/theme/Navbar/index.tsx',
  'src/components/common/MobileBottomNav.tsx', 'src/components/resources/ResourceSidebar.tsx',
  'src/theme/Navbar/MobileSidebar/PrimaryMenu/index.tsx',
  'src/components/docs/CourseAccessGate.tsx',
  'src/theme/DocSidebar/Desktop/index.tsx',
  'src/theme/MDXComponents/index.tsx',
  'src/theme/DocRoot/Layout/Main/styles.module.css',
  'src/components/courses/CourseSidebarMenu.module.css',
  'src/components/workshops/WorkshopShell.tsx',
  'src/components/workshops/PrivateWorkshopImage.tsx',
  'src/components/workshops/styles.module.css',
  'src/pages/login/index.tsx',
  'src/components/workshops/workspace.module.css',
  'src/components/docs/DocLibraryIndex.tsx', 'src/theme/Root/index.tsx', 'src/theme/DocItem/Layout/index.tsx',
  'src/lib/bookCatalog.ts',
  'src/components/courses/CourseSidebarMenu.tsx',
  'src/components/courses/CourseSidebarMenu.module.css',
  'src/pages/courses.module.css',
  'plugins/hackstart-courses-manifest/index.ts',
  'docs/index.mdx',
]);
const intentionallyRemovedPrefixes = [
  'docs/integration/',
  'docs/usecase/',
  'docs/plugin-skill-handbook/',
  'docs/codexstart/',
];

test('every original document, asset, page, theme and plugin is present', async () => {
  const inventory = JSON.parse(await readFile(new URL('migration/source-inventory.json', root), 'utf8'));
  assert.ok(Object.keys(inventory.files).length > 300);
  for (const [file, hash] of Object.entries(inventory.files)) {
    if (intentionallyRemovedPrefixes.some((prefix) => file.startsWith(prefix))) continue;
    const content = await readFile(new URL(file, root));
    if (!adapted.has(file)) assert.equal(createHash('sha256').update(content).digest('hex'), hash, file);
  }
});

test('Amplify uses the pnpm lockfile and Docusaurus build directory', async () => {
  const yaml = await readFile(new URL('amplify.yml', root), 'utf8');
  assert.match(yaml, /pnpm install --frozen-lockfile/);
  assert.match(yaml, /baseDirectory: build/);
  assert.match(yaml, /DOCUSAURUS_NO_PERSISTENT_CACHE=1/);
  assert.doesNotMatch(yaml, /node_modules\/\*\*\/\*/);
  const pkg = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
  assert.equal(pkg.dependencies['@docusaurus/core'], '3.10.1');
  assert.equal(pkg.scripts.build, 'DOCUSAURUS_NO_PERSISTENT_CACHE=1 docusaurus build');
  assert.equal(pkg.dependencies.vite, undefined);
});
