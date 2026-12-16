import React, {useEffect, useMemo, useState, type ReactNode} from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useColorMode} from '@docusaurus/theme-common';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {Highlight, themes} from 'prism-react-renderer';
import {Check, Copy, ListTree, RefreshCw} from 'lucide-react';

import remarkSafeDocHtml from '@site/src/lib/remarkSafeDocHtml';
import {getStoredSub2ApiUser, sub2ApiFetch} from '@site/src/lib/sub2api-auth';
import styles from './RemoteDocBody.module.css';

function buildWatermarkDataUri(label: string, isDark: boolean): string {
  const safeText = label.replace(/[<>&"'`]/g, '').slice(0, 48);
  if (!safeText) return '';
  const color = isDark ? 'rgba(226,232,240,0.055)' : 'rgba(15,23,42,0.045)';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="190"><text x="20" y="95" fill="${color}" font-size="13" font-family="system-ui,sans-serif" transform="rotate(-22 160 95)">${safeText}</text></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

type Props = {course: string; path: string};
type ResponseBody = {content?: string};
type HeadingItem = {level: 2 | 3; text: string; id: string};

function slugify(value: string, seen: Map<string, number>): string {
  const base = value
    .trim()
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section';
  const count = seen.get(base) || 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

function extractHeadings(markdown: string): HeadingItem[] {
  const lines = markdown.split(/\r?\n/);
  const result: HeadingItem[] = [];
  const seen = new Map<string, number>();
  let inFence = false;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (/^(`{3,}|~{3,})/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{2,3})\s+(.+?)\s*#*$/.exec(line);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = match[2].replace(/[`*_~]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
    if (!text) continue;
    result.push({level, text, id: slugify(text, seen)});
  }
  return result;
}

function extractNodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractNodeText).join('');
  if (React.isValidElement<{children?: ReactNode}>(node)) return extractNodeText(node.props.children);
  return '';
}

function CodeBlock({className, children}: {className?: string; children?: ReactNode}) {
  const {colorMode} = useColorMode();
  const [copied, setCopied] = useState(false);
  const raw = String(children ?? '').replace(/\n$/, '');
  const langMatch = /language-([\w-]+)/.exec(className || '');
  const language = (langMatch?.[1] || 'text').toLowerCase();

  async function copyCode() {
    try {
      await navigator.clipboard?.writeText(raw);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be blocked in non-HTTPS contexts.
    }
  }

  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeBar}>
        <span className={styles.codeLang}>{language === 'text' ? 'PROMPT / TEXT' : language}</span>
        <button type="button" className={styles.copyBtn} onClick={() => void copyCode()} aria-label="复制代码">
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span>{copied ? '已复制' : '复制'}</span>
        </button>
      </div>
      <Highlight
        theme={colorMode === 'dark' ? themes.dracula : themes.vsDark}
        code={raw}
        language={language}>
        {({className: highlightClass, style, tokens, getLineProps, getTokenProps}) => (
          <pre className={`${styles.codePre} ${highlightClass}`} style={style}>
            <code>
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({line})}>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({token})} />
                  ))}
                </div>
              ))}
            </code>
          </pre>
        )}
      </Highlight>
    </div>
  );
}

export default function RemoteDocBody({course, path}: Props): React.JSX.Element {
  const {siteConfig} = useDocusaurusContext();
  const {colorMode} = useColorMode();
  const apiBase = String(siteConfig.customFields?.courseContentApiBaseUrl || '').replace(/\/$/, '');
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [content, setContent] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const encodedPath = useMemo(() => path.split('/').map((segment) => encodeURIComponent(segment)).join('/'), [path]);
  const watermarkBg = useMemo(() => {
    const user = getStoredSub2ApiUser();
    const identity = user?.email || (user?.id ? `UID-${user.id}` : '');
    if (!identity) return '';
    return buildWatermarkDataUri(`HackStart · ${identity}`, colorMode === 'dark');
  }, [colorMode]);

  useEffect(() => {
    if (!apiBase) {
      setState('error');
      return undefined;
    }
    const controller = new AbortController();
    setState('loading');
    sub2ApiFetch(`${apiBase}/${encodeURIComponent(course)}/${encodedPath}`, {
      signal: controller.signal,
      headers: {Accept: 'application/json'},
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`content api failed: ${response.status}`);
        const body = await response.json() as ResponseBody;
        setContent(typeof body.content === 'string' ? body.content : '');
        setState('ready');
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('hackstart:doc-loaded', {detail: {course, path}}));
        }
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setState('error');
      });
    return () => controller.abort();
  }, [apiBase, course, encodedPath, path, retryKey]);

  const headings = useMemo(() => extractHeadings(content), [content]);

  useEffect(() => {
    if (state !== 'ready' || typeof window === 'undefined') return;
    const rawHash = window.location.hash;
    if (!rawHash || rawHash.length <= 1 || rawHash.includes('=')) return;
    let targetId = rawHash.slice(1);
    try {
      targetId = decodeURIComponent(targetId);
    } catch {
      // Keep raw fragment when percent-encoding is malformed.
    }
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView();
    }
  }, [state, content]);

  if (state === 'loading') {
    return (
      <div className={styles.skeleton} aria-label="正在加载课程正文">
        <span className={styles.skTitle} />
        <span className={styles.skLine} />
        <span className={styles.skLineShort} />
        <span className={styles.skBlock} />
        <span className={styles.skLine} />
        <span className={styles.skLineShort} />
      </div>
    );
  }

  if (state === 'error') {
    return (
      <div className={styles.state}>
        <strong>正文暂时无法加载</strong>
        <span>请检查网络连接后重试。</span>
        <button type="button" className={styles.retryBtn} onClick={() => setRetryKey((value) => value + 1)}>
          <RefreshCw aria-hidden="true" />
          <span>重新加载</span>
        </button>
      </div>
    );
  }

  const seenHeadingIds = new Map<string, number>();

  return (
    <div className={styles.body} data-remote-doc-body>
      {watermarkBg && (
        <div
          className={styles.watermark}
          aria-hidden="true"
          style={{backgroundImage: watermarkBg}}
        />
      )}
      {headings.length >= 2 && (
        <details className={styles.toc}>
          <summary>
            <ListTree aria-hidden="true" />
            <span>本节目录（{headings.length} 节）</span>
          </summary>
          <ul>
            {headings.map((heading) => (
              <li key={heading.id} className={heading.level === 3 ? styles.tocSub : undefined}>
                <a href={`#${heading.id}`}>{heading.text}</a>
              </li>
            ))}
          </ul>
        </details>
      )}
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkSafeDocHtml]}
        components={{
          h2: ({node: _node, children, ...props}) => {
            const id = slugify(extractNodeText(children), seenHeadingIds);
            return <h2 id={id} {...props}>{children}</h2>;
          },
          h3: ({node: _node, children, ...props}) => {
            const id = slugify(extractNodeText(children), seenHeadingIds);
            return <h3 id={id} {...props}>{children}</h3>;
          },
          pre: ({children}) => <>{children}</>,
          code: ({node: _node, className, children, ...props}) => {
            const text = String(children ?? '');
            const isBlock = Boolean(className) || text.includes('\n');
            if (isBlock) return <CodeBlock className={className}>{children}</CodeBlock>;
            return <code className={className} {...props}>{children}</code>;
          },
          img: ({node: _node, alt, ...props}) => <img {...props} alt={alt || ''} loading="lazy" />,
        }}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
