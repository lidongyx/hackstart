import React from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {ClipboardCheck, LayoutGrid, PanelLeftOpen, UsersRound, X} from 'lucide-react';

import {
  formatWorkshopNumber,
  usePublicWorkshops,
  useWorkshopSelection,
  workshopDocsURL,
} from '@site/src/lib/workshops';
import styles from './styles.module.css';

export default function WorkshopTabs(): React.ReactNode {
  const {pathname} = useLocation();
  const selected = useWorkshopSelection();
  const [open, setOpen] = React.useState(false);
  const {items} = usePublicWorkshops();
  const query = selected ? `?workshop=${encodeURIComponent(selected)}` : '';
  const isDirectory =
    pathname.startsWith('/workshop') &&
    !pathname.startsWith('/workshop/tasks') &&
    !pathname.startsWith('/workshop/results');
  const activeItem = items.find((item) => item.code === selected);

  const tabs = [
    {href: '/workshop/', label: '工坊目录', icon: LayoutGrid, active: isDirectory},
    {href: `/workshop/tasks/${query}`, label: '我的任务', icon: ClipboardCheck, active: pathname.startsWith('/workshop/tasks')},
    {href: `/workshop/results/${query}`, label: '社区打卡', icon: UsersRound, active: pathname.startsWith('/workshop/results')},
  ];

  React.useEffect(() => setOpen(false), [pathname, selected]);
  React.useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <>
      <div className={styles.tabsRow}>
        <nav className={styles.tabs} aria-label="Workshop 功能">
          {tabs.map(({href, label, icon: Icon, active}) => (
            <Link
              key={label}
              to={href}
              className={active ? styles.tabActive : undefined}
              aria-current={active ? 'page' : undefined}>
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        {!isDirectory && (
          <button
            type="button"
            className={styles.contextToggle}
            aria-expanded={open}
            onClick={() => setOpen(true)}>
            <PanelLeftOpen aria-hidden="true" />
            <span>{activeItem ? `当前：${activeItem.title}` : '切换工坊'}</span>
          </button>
        )}
      </div>

      {open && (
        <div className={styles.contextBackdrop} onClick={() => setOpen(false)}>
          <aside
            className={styles.contextDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="Workshop 切换导航"
            onClick={(event) => event.stopPropagation()}>
            <header>
              <div>
                <strong>切换 Workshop</strong>
                <span>选择工坊以查看任务或社区打卡</span>
              </div>
              <button type="button" aria-label="关闭导航" onClick={() => setOpen(false)}>
                <X aria-hidden="true" />
              </button>
            </header>
            <div className={styles.contextList}>
              {pathname.startsWith('/workshop/results') && (
                <Link
                  to="/workshop/results/"
                  className={!selected ? styles.contextActive : undefined}
                  onClick={() => setOpen(false)}>
                  <b>ALL</b>
                  <span>
                    <strong>全部工坊打卡</strong>
                    <small>查看所有实践工坊的社区成果</small>
                  </span>
                </Link>
              )}
              {items.map((item, index) => {
                const href = pathname.startsWith('/workshop/tasks')
                  ? `/workshop/tasks/?workshop=${encodeURIComponent(item.code)}`
                  : pathname.startsWith('/workshop/results')
                    ? `/workshop/results/?workshop=${encodeURIComponent(item.code)}`
                    : workshopDocsURL(item.docs_path);
                return (
                  <Link
                    key={item.code}
                    to={href}
                    className={selected === item.code ? styles.contextActive : undefined}
                    onClick={() => setOpen(false)}>
                    <b>{formatWorkshopNumber(index)}</b>
                    <span>
                      <strong>{item.title}</strong>
                      <small>{item.category || '实战'} · {item.difficulty || '入门'} · {item.estimated_minutes || 60} 分钟</small>
                    </span>
                  </Link>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
