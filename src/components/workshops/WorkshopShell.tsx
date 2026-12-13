import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {ClipboardCheck, LayoutGrid, MessageCircle, UsersRound} from 'lucide-react';
import {
  formatWorkshopNumber,
  usePublicWorkshops,
  useWorkshopSelection,
  workshopDocsURL,
  type Workshop,
} from '@site/src/lib/workshops';
import styles from './workspace.module.css';

type Props = {children: ReactNode};

function workshopHref(item: Workshop, pathname: string) {
  if (pathname.startsWith('/workshop/tasks')) return `/workshop/tasks/?workshop=${encodeURIComponent(item.code)}`;
  if (pathname.startsWith('/workshop/results')) return `/workshop/results/?workshop=${encodeURIComponent(item.code)}`;
  return workshopDocsURL(item.docs_path);
}

function activeWorkshop(item: Workshop, pathname: string, selected: string) {
  if (selected) return item.code === selected;
  return pathname.startsWith(`/docs/workshops/${item.code}`);
}

export function WorkshopSidebar({embedded = false}: {embedded?: boolean}): ReactNode {
  const {pathname} = useLocation();
  const selected = useWorkshopSelection();
  const {items, status} = usePublicWorkshops();
  const isDirectory = pathname === '/workshop' || pathname === '/workshop/';
  const isTasks = pathname.startsWith('/workshop/tasks');
  const isResults = pathname.startsWith('/workshop/results');

  return (
    <aside className={`${styles.sidebar} ${embedded ? styles.embedded : ''}`}>
      <div className={styles.sidebarHeader}>
        <p>WORKSHOP</p>
        <strong>实践工坊</strong>
      </div>
      <div className={styles.sidebarScroll}>
        <nav className={styles.quickNav} aria-label="工坊入口">
          <Link to="/workshop/" className={isDirectory ? styles.quickNavActive : undefined}>
            <LayoutGrid aria-hidden="true" />
            <span>工坊目录</span>
          </Link>
          <Link to={`/workshop/tasks/${selected ? `?workshop=${encodeURIComponent(selected)}` : ''}`} className={isTasks ? styles.quickNavActive : undefined}>
            <ClipboardCheck aria-hidden="true" />
            <span>我的任务</span>
          </Link>
          <Link to={`/workshop/results/${selected ? `?workshop=${encodeURIComponent(selected)}` : ''}`} className={isResults ? styles.quickNavActive : undefined}>
            <UsersRound aria-hidden="true" />
            <span>社区打卡</span>
          </Link>
        </nav>

        <p className={styles.sidebarLabel}>全部工坊 ({items.length})</p>
        {status === 'loading' && <div className={styles.sidebarState}>正在读取工坊列表…</div>}
        {status !== 'loading' && items.map((item, index) => (
          <Link
            key={item.code}
            to={workshopHref(item, pathname)}
            className={activeWorkshop(item, pathname, selected) ? styles.workshopActive : undefined}>
            <b>{formatWorkshopNumber(index)}</b>
            <span>
              <strong>{item.title}</strong>
              <small>{item.category || '实战'} · {item.difficulty || '入门'} · {item.estimated_minutes || 60} 分钟</small>
            </span>
          </Link>
        ))}
        {status === 'ready' && !items.length && <div className={styles.sidebarState}>暂无已发布 Workshop</div>}
      </div>
      <div className={styles.sidebarFooter}>
        <Link className={styles.supportLink} to="/qrcode">
          <MessageCircle aria-hidden="true" />
          <span>
            <strong>技术交流群</strong>
            <small>打卡交流与远程协助</small>
          </span>
        </Link>
      </div>
    </aside>
  );
}

export default function WorkshopShell({children}: Props): ReactNode {
  return (
    <div className={styles.workspace}>
      <WorkshopSidebar />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
