import React, {useEffect, useRef, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import {useLocation} from '@docusaurus/router';
import {
  BookOpenText,
  CodeXml,
  Crown,
  MessageCircle,
  MessagesSquare,
  Puzzle,
  UserRound,
  Wrench,
} from 'lucide-react';

import {categories, type ResourceCategory} from '@site/src/lib/resources';
import {useHackstartCourses} from '@site/src/lib/courses';
import CourseSidebarMenu from '@site/src/components/courses/CourseSidebarMenu';
import styles from './ResourceSidebar.module.css';

type Props = {
  readonly activeCategory?: ResourceCategory;
  readonly onCategorySelect?: (category: ResourceCategory) => void;
  readonly embedded?: boolean;
  readonly membershipMode?: boolean;
};

export default function ResourceSidebar({activeCategory, onCategorySelect, embedded = false, membershipMode = false}: Props): ReactNode {
  const {pathname} = useLocation();
  const courses = useHackstartCourses();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({top: 0});
  }, [pathname]);

  const section = membershipMode || pathname.startsWith('/membership') || pathname.startsWith('/account') || pathname.startsWith('/profile')
    ? 'membership'
    : pathname.startsWith('/docs')
      ? 'courses'
      : pathname.startsWith('/workshop')
        ? 'workshop'
        : pathname.startsWith('/community')
          ? 'community'
          : 'resources';

  return (
    <aside className={clsx(styles.sidebar, embedded && styles.embedded)}>
      <div ref={scrollRef} className={styles.scroll}>
        {section === 'resources' && <>
          <p className={styles.label}>浏览资源</p>
          <nav aria-label="资源导航" className={styles.nav}>
            {categories.map((item) => (
              <Link
                key={item.id}
                className={clsx(styles.item, activeCategory === item.id && styles.active)}
                to={`/resources/?category=${item.id}`}
                onClick={(event) => {
                  if (!onCategorySelect) return;
                  event.preventDefault();
                  onCategorySelect(item.id);
                }}>
                <span className={styles.icon} aria-hidden="true">{item.id === 'modeling' ? <CodeXml /> : <Puzzle />}</span>
                <span className={styles.copy}>
                  <strong>{item.label}</strong>
                  <small>{item.id === 'modeling' ? '案例、工作流与实践记录' : '可复用的技能与方法'}</small>
                </span>
              </Link>
            ))}
          </nav>
        </>}

        {section === 'courses' && <CourseSidebarMenu courses={courses} pathname={pathname} />}

        {section === 'workshop' && <>
          <p className={styles.label}>实践任务</p>
          <nav aria-label="Workshop" className={styles.nav}>
            <Link className={clsx(styles.item, pathname === '/workshop/' && styles.active)} to="/workshop/">
              <span className={styles.icon}><Wrench /></span>
              <span className={styles.copy}><strong>Workshop 目录</strong><small>动手完成真实任务</small></span>
            </Link>
            <Link className={clsx(styles.item, pathname.startsWith('/workshop/tasks') && styles.active)} to="/workshop/tasks/">
              <span className={styles.icon}><Wrench /></span>
              <span className={styles.copy}><strong>我的任务</strong><small>继续未完成的练习</small></span>
            </Link>
            <Link className={clsx(styles.item, pathname.startsWith('/workshop/results') && styles.active)} to="/workshop/results/">
              <span className={styles.icon}><BookOpenText /></span>
              <span className={styles.copy}><strong>社区打卡</strong><small>看看大家的实践结果</small></span>
            </Link>
          </nav>
        </>}

        {section === 'community' && <>
          <p className={styles.label}>社区空间</p>
          <nav aria-label="社区" className={styles.nav}>
            <Link className={clsx(styles.item, pathname === '/community/' && styles.active)} to="/community/">
              <span className={styles.icon}><MessagesSquare /></span>
              <span className={styles.copy}><strong>技术交流</strong><small>分享问题与实践经验</small></span>
            </Link>
            <Link className={clsx(styles.item, pathname.startsWith('/community/mine') && styles.active)} to="/community/mine/">
              <span className={styles.icon}><UserRound /></span>
              <span className={styles.copy}><strong>我的社区</strong><small>查看我的帖子与收藏</small></span>
            </Link>
          </nav>
        </>}

        {section === 'membership' && <>
          <p className={styles.label}>账户与会员</p>
          <nav aria-label="账户与会员" className={styles.nav}>
            <Link className={clsx(styles.item, pathname.startsWith('/membership') && styles.active)} to="/membership/">
              <span className={styles.icon}><Crown /></span>
              <span className={styles.copy}><strong>永久会员服务</strong><small>开通并管理会员权益</small></span>
            </Link>
            <Link className={clsx(styles.item, pathname.startsWith('/account') && styles.active)} to="/account/">
              <span className={styles.icon}><BookOpenText /></span>
              <span className={styles.copy}><strong>会员中心</strong><small>查看课程与学习记录</small></span>
            </Link>
            <Link className={clsx(styles.item, pathname.startsWith('/profile') && styles.active)} to="/profile/">
              <span className={styles.icon}><UserRound /></span>
              <span className={styles.copy}><strong>个人资料</strong><small>管理昵称、头像与资料</small></span>
            </Link>
          </nav>
        </>}
      </div>

      <div className={styles.footer}>
        <Link className={styles.supportCard} to="/qrcode">
          <span className={styles.supportIcon} aria-hidden="true"><MessageCircle /></span>
          <span className={styles.copy}>
            <strong>技术交流群</strong>
            <small>安装协助与 API 售后支持</small>
          </span>
        </Link>
      </div>
    </aside>
  );
}
