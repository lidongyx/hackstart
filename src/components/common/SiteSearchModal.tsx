import React, {useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {useHistory} from '@docusaurus/router';
import {ArrowRight, BookOpen, Crown, FileText, Search, X} from 'lucide-react';

import styles from './SiteSearchModal.module.css';

export type SearchItem = {
  t: string;
  d?: string;
  s: string;
  c?: string;
  p: string;
  a: 'public' | 'member';
};

const OPEN_EVENT = 'hackstart:open-search';

export function openSiteSearch(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(OPEN_EVENT));
}

let cachedIndex: SearchItem[] | null = null;

async function loadSearchIndex(): Promise<SearchItem[]> {
  if (cachedIndex) return cachedIndex;
  const mod = await import('@generated/hackstart-courses-manifest/default/search-index.json');
  cachedIndex = Array.isArray(mod.default) ? mod.default : [];
  return cachedIndex;
}

const quickSuggestions = [
  {label: 'CodexStart 入门', query: 'CodexStart'},
  {label: 'API 接入', query: 'API'},
  {label: 'MCP 与插件', query: 'MCP'},
  {label: '办公自动化', query: '办公'},
  {label: '视频制作', query: '视频'},
  {label: 'Workshop', query: 'Workshop'},
];

function scoreItem(item: SearchItem, terms: string[]): number {
  const title = item.t.toLowerCase();
  const section = item.s.toLowerCase();
  const category = (item.c || '').toLowerCase();
  const desc = (item.d || '').toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (title === term) score += 120;
    else if (title.startsWith(term)) score += 70;
    else if (title.includes(term)) score += 40;
    else if (section.includes(term)) score += 24;
    else if (category.includes(term)) score += 18;
    else if (desc.includes(term)) score += 12;
    else return 0;
  }
  if (item.a === 'public') score += 4;
  return score;
}

function highlightText(text: string, query: string): ReactNode {
  const terms = query
    .trim()
    .split(/\s+/)
    .filter((term) => term.length > 0)
    .sort((a, b) => b.length - a.length);
  if (!terms.length) return text;
  const escaped = terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(pattern);
  return parts.map((part, index) =>
    index % 2 === 1 ? <mark key={index} className={styles.highlight}>{part}</mark> : part,
  );
}

export default function SiteSearchModal(): ReactNode {
  const history = useHistory();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<SearchItem[]>(cachedIndex || []);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      } else if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.requestAnimationFrame(() => inputRef.current?.focus());
    if (!cachedIndex) {
      setLoading(true);
      void loadSearchIndex()
        .then((loaded) => setItems(loaded))
        .catch(() => setItems([]))
        .finally(() => setLoading(false));
    }
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return items.slice(0, 10);
    const terms = trimmed.split(/\s+/).filter(Boolean);
    return items
      .map((item) => ({item, score: scoreItem(item, terms)}))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 24)
      .map((entry) => entry.item);
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open || !resultsRef.current) return;
    const activeEl = resultsRef.current.querySelector<HTMLElement>('[aria-selected="true"]');
    activeEl?.scrollIntoView({block: 'nearest'});
  }, [activeIndex, open]);

  if (!open) return null;

  function navigateTo(path: string) {
    setOpen(false);
    setQuery('');
    history.push(path);
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (results.length ? (index + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (results.length ? (index - 1 + results.length) % results.length : 0));
    } else if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault();
      navigateTo(results[activeIndex].p);
    }
  }

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-label="全站搜索"
      onClick={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}>
      <div className={styles.modal}>
        <div className={styles.inputRow}>
          <Search className={styles.searchIcon} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="搜索课程章节、API 教程、案例或 Workshop..."
            aria-label="搜索课程章节、API 教程、案例或 Workshop"
          />
          {query && (
            <button type="button" className={styles.clearBtn} aria-label="清空搜索" onClick={() => {setQuery(''); inputRef.current?.focus();}}>
              <X aria-hidden="true" />
            </button>
          )}
          <button type="button" className={styles.closeBtn} aria-label="关闭搜索" onClick={() => setOpen(false)}>
            ESC
          </button>
        </div>

        {!query.trim() && (
          <div className={styles.suggestions}>
            <span>热门检索</span>
            <div>
              {quickSuggestions.map((chip) => (
                <button key={chip.label} type="button" onClick={() => setQuery(chip.query)}>
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className={styles.results} role="listbox" ref={resultsRef}>
          {loading && <div className={styles.state}>正在准备全站索引...</div>}
          {!loading && results.length === 0 && (
            <div className={styles.state}>没有找到与 “{query}” 匹配的课程或文档，试试缩短关键词。</div>
          )}
          {!loading && results.map((item, index) => (
            <button
              key={`${item.p}-${index}`}
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              className={`${styles.resultItem} ${index === activeIndex ? styles.resultActive : ''}`}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => navigateTo(item.p)}>
              <span className={styles.resultIcon} aria-hidden="true">
                {item.a === 'member' ? <Crown /> : item.p.startsWith('/docs/') ? <FileText /> : <BookOpen />}
              </span>
              <span className={styles.resultCopy}>
                <strong>{highlightText(item.t, query)}</strong>
                <small>
                  {item.s}
                  {item.c ? ` · ${item.c}` : ''}
                  {item.a === 'member' ? ' · 永久会员' : ' · 免费'}
                  {item.d ? ` — ${item.d}` : ''}
                </small>
              </span>
              <ArrowRight className={styles.resultArrow} aria-hidden="true" />
            </button>
          ))}
        </div>

        <footer className={styles.footer}>
          <span>{loading ? '正在加载全站索引…' : `共索引 ${items.length} 条课程、文档与页面`}</span>
          <span className={styles.shortcuts}>↑↓ 选择 · Enter 打开 · Esc 关闭</span>
        </footer>
      </div>
    </div>
  );
}
