import test from 'node:test';
import assert from 'node:assert/strict';
import {readdir, readFile} from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import ts from 'typescript';

const pluginSource = await readFile(new URL('../src/lib/remarkSafeDocHtml.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(pluginSource, {
  compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022},
}).outputText;
const {default: remarkSafeDocHtml} = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`
);

function renderDoc(markdown) {
  return renderToStaticMarkup(
    React.createElement(ReactMarkdown, {remarkPlugins: [remarkGfm, remarkSafeDocHtml]}, markdown),
  );
}

function stripFrontMatter(raw) {
  const trimmed = raw.replace(/^\uFEFF/, '');
  if (!trimmed.startsWith('---')) return trimmed;
  const end = trimmed.indexOf('\n---', 3);
  return end >= 0 ? trimmed.slice(end + 4).replace(/^[\r\n]+/, '') : trimmed;
}

test('converts standalone and inline anchor tags into hidden anchor spans without literal HTML', () => {
  const md = [
    '进入 [01 开始](#01-permissions-sandbox) 开始。',
    '',
    '<a id="01-permissions-sandbox"></a>',
    '',
    '## 01 划定工作沙盒与最小系统权限',
    '',
    "<a id='02-single-quote'></a>",
    '',
    '<a id="03-self-close" />',
    '',
    '<a id="04-inline"></a>行内锚点后的正文。',
  ].join('\n');

  const html = renderDoc(md);
  assert.match(
    html,
    /<span id="01-permissions-sandbox" data-doc-anchor="block" aria-hidden="true"><\/span>\s*<h2>01 划定工作沙盒与最小系统权限<\/h2>/,
  );
  assert.match(html, /<span id="02-single-quote" data-doc-anchor="block" aria-hidden="true"><\/span>/);
  assert.match(html, /<span id="03-self-close" data-doc-anchor="block" aria-hidden="true"><\/span>/);
  assert.match(html, /<p><span id="04-inline" data-doc-anchor="inline" aria-hidden="true"><\/span>行内锚点后的正文。<\/p>/);
  assert.doesNotMatch(html, /&lt;a id=/);
});

test('converts <br>, <br/>, and <br /> inside GFM tables and paragraphs into real line breaks', () => {
  const md = [
    '| 检查项 | 说明 |',
    '| --- | --- |',
    '| 第 1 关 | 1. 文件数漏没漏？<br />2. 字段名统不统一？<br/>3. 有没有坏文件？<br>4. 完成 |',
  ].join('\n');

  const html = renderDoc(md);
  assert.equal((html.match(/<br\/>/g) || []).length, 3);
  assert.doesNotMatch(html, /&lt;br/);
});

test('keeps code spans, fenced code blocks, and non-allowlisted or malicious HTML safely escaped', () => {
  const md = [
    '行内代码 `<a id="code-sample"></a>` 和 `<br />` 必须保持原样。',
    '',
    '```html',
    '<a id="fenced-sample"></a>',
    '<br />',
    '```',
    '',
    '<a id="xss1" onclick="alert(1)"></a>',
    '',
    '<a id="xss2" href="javascript:alert(1)"></a>',
    '',
    '<a id="xss3"><img src=x onerror=alert(1)></a>',
    '',
    '<br onclick="alert(1)" />',
    '',
    '正文里提到的 <title> 和 <script>alert(1)</script> 不能变成真实标签。',
  ].join('\n');

  const html = renderDoc(md);
  assert.match(html, /<code>&lt;a id=&quot;code-sample&quot;&gt;&lt;\/a&gt;<\/code>/);
  assert.match(html, /<code>&lt;br \/&gt;<\/code>/);
  assert.match(html, /<code class="language-html">&lt;a id=&quot;fenced-sample&quot;&gt;&lt;\/a&gt;/);
  assert.match(html, /&lt;a id=&quot;xss1&quot; onclick=&quot;alert\(1\)&quot;&gt;&lt;\/a&gt;/);
  assert.match(html, /&lt;a id=&quot;xss2&quot; href=&quot;javascript:alert\(1\)&quot;&gt;&lt;\/a&gt;/);
  assert.match(html, /&lt;a id=&quot;xss3&quot;&gt;&lt;img src=x onerror=alert\(1\)&gt;&lt;\/a&gt;/);
  assert.match(html, /&lt;br onclick=&quot;alert\(1\)&quot; \/&gt;/);
  assert.doesNotMatch(html, /<[a-z][^>]*\son(?:click|error)=/i);
  assert.doesNotMatch(html, /<a\b[^>]*href="javascript:/i);
  assert.doesNotMatch(html, /<img\b/i);
  assert.doesNotMatch(html, /<script\b/i);
  assert.doesNotMatch(html, /<title\b/i);
  assert.doesNotMatch(html, /id="xss/);
});

test('all workshop intro docs render every section anchor without exposing raw <a id=...> text', async () => {
  const workshopsDir = new URL('../docs/workshops/', import.meta.url);
  const entries = await readdir(workshopsDir, {withFileTypes: true});
  const workshopDirs = entries.filter((entry) => entry.isDirectory());
  assert.ok(workshopDirs.length >= 36);

  let totalAnchors = 0;
  for (const dir of workshopDirs) {
    const raw = await readFile(new URL(`${dir.name}/intro.md`, workshopsDir), 'utf8');
    const body = stripFrontMatter(raw);
    const expectedIds = [...body.matchAll(/^<a id="([A-Za-z0-9][A-Za-z0-9_-]*)"><\/a>$/gm)].map((m) => m[1]);
    assert.ok(expectedIds.length >= 3, `${dir.name} should have workshop anchors`);
    totalAnchors += expectedIds.length;

    const html = renderDoc(body);
    assert.doesNotMatch(html, /&lt;a id=/, `${dir.name} leaked literal anchor tag`);
    for (const id of expectedIds) {
      assert.ok(
        html.includes(`<span id="${id}" data-doc-anchor="block" aria-hidden="true"></span>`),
        `${dir.name} missing rendered anchor span for #${id}`,
      );
    }
  }
  assert.ok(totalAnchors >= 140);
});

test('member docs with <br /> in tables render real breaks without literal <br /> text', async () => {
  const sampleFiles = [
    '../docs/codexstart/02-像带实习生一样指挥Agent/02-先观察再计划后执行防止Agent瞎改文件的三道检查点.md',
    '../docs/ai-workflow/01-从一次性对话到自动运转的工作流/03-像画流程图一样拆解任务输入处理分支输出四步建模法.md',
  ];
  for (const relative of sampleFiles) {
    const raw = await readFile(new URL(relative, import.meta.url), 'utf8');
    const html = renderDoc(stripFrontMatter(raw));
    assert.match(html, /<br\/>/, `${relative} should contain rendered <br/>`);
    assert.doesNotMatch(html, /&lt;br\s*\/?&gt;/i, `${relative} leaked literal <br />`);
  }
});
