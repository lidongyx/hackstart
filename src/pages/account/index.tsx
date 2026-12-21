import React, {useEffect, useState} from 'react';
import Link from '@docusaurus/Link';
import {ArrowUpRight, ExternalLink, KeyRound, LoaderCircle} from 'lucide-react';
import AccountShell from '@site/src/components/account/AccountShell';
import {API_CONSOLE_LOGIN_URL} from '@site/src/components/WorkspaceNavigation';
import styles from '@site/src/components/account/styles.module.css';
import {getCourses, getLearningHistory, getMembership} from '@site/src/lib/api';
import {bookCatalog, RETIRED_COURSE_CODES, TOTAL_BOOK_COUNT} from '@site/src/lib/bookCatalog';
import type {Course, LearningHistoryItem, MembershipResponse} from '@site/src/lib/types';

function Overview() {
  const [data, setData] = useState<MembershipResponse | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [history, setHistory] = useState<LearningHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  useEffect(() => {
    let active = true; setLoading(true); setError('');
    void Promise.all([getMembership(), getCourses()]).then(([membership, catalog]) => {
      if (active) {setData(membership); setCourses(catalog.items);}
    }).catch(cause => {if (active) setError(cause instanceof Error ? cause.message : '读取会员内容失败');})
      .finally(() => {if (active) setLoading(false);});
    return () => {active = false;};
  }, [revision]);
  useEffect(() => {
    let active = true;
    setHistoryLoading(true);
    void getLearningHistory().then((result) => {if (active) setHistory(result.items || []);}).catch(() => {if (active) setHistory([]);}).finally(() => {if (active) setHistoryLoading(false);});
    return () => {active = false;};
  }, [revision]);
  if (loading) return <div className={styles.state}><LoaderCircle className={styles.spin} />正在读取会员内容</div>;
  if (error) return <div className={styles.state} role="alert"><p>{error}</p><button className={styles.secondary} onClick={() => setRevision(value => value + 1)}>重试</button></div>;
  const membership = data?.membership;
  const catalogCourses: Array<Pick<Course, 'code' | 'docs_path' | 'title' | 'summary' | 'chapter_count' | 'access_mode' | 'cover_url'>> = bookCatalog.map((book) => {
    const remote = courses.find((course) => course.code === book.code || course.docs_path === book.docsPath);
    return {
      code: book.code,
      docs_path: book.docsPath,
      title: book.title,
      summary: book.summary,
      chapter_count: book.chapterCount,
      access_mode: book.accessMode,
      cover_url: remote?.cover_url,
    };
  });
  const extraCourses = courses.filter((course) =>
    course.access_mode === 'member' &&
    course.docs_path !== 'workshops' &&
    !RETIRED_COURSE_CODES.has(course.code.toLowerCase()) &&
    !RETIRED_COURSE_CODES.has(course.docs_path.replace(/^\/+|\/+$/g, '').toLowerCase()) &&
    !bookCatalog.some((book) => book.code === course.code || book.docsPath === course.docs_path),
  );
  const memberCourses = [...catalogCourses, ...extraCourses];
  return <>
    <section className={styles.status}>
      <div>
        <h2>{membership?.active ? '永久会员有效' : membership?.member ? '永久会员' : '尚未开通会员'}</h2>
        <p>{membership?.active ? `永久有效 · 可阅读全部 ${TOTAL_BOOK_COUNT} 本会员小册与后续更新` : 'HackStart 永久会员 · 支持在线开通或兑换码激活'}</p>
      </div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: '8px'}}>
        {!membership?.active && <Link className={styles.secondary} to="/membership/#redeem">兑换码激活</Link>}
        <Link className={styles.primary} to="/membership/">{membership?.active ? '查看权益' : '开通永久会员'}<ArrowUpRight size={16} /></Link>
      </div>
    </section>
    <h2 className={styles.sectionTitle}>会员课程（{memberCourses.length} 套）</h2>
    <div className={styles.courseList}>
      {memberCourses.map(course => (
        <Link className={styles.course} key={course.code} to={`/docs/${course.docs_path}/intro/`}>
          {course.cover_url && !course.cover_url.includes('hackstart.jpeg') && <img src={course.cover_url} alt="" />}
          <div className={styles.courseCopy}>
            <h3>{course.title}</h3>
            <p>{course.summary || `${course.chapter_count} 个章节`}</p>
          </div>
          <ArrowUpRight size={18} />
        </Link>
      ))}
    </div>
    {memberCourses.length === 0 && <p className={styles.notice}>暂无已上架的会员课程。</p>}
    <div style={{display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '14px'}}>
      <a className={styles.secondary} href={API_CONSOLE_LOGIN_URL} target="_blank" rel="noreferrer"><KeyRound size={15} aria-hidden="true" />登录 API 控制台 <ExternalLink size={14} aria-hidden="true" /></a>
      <Link className={styles.secondary} to="/book/">全部系列小册 <ArrowUpRight size={15} /></Link>
      <Link className={styles.secondary} to="/integration/">API 接入教程 <ArrowUpRight size={15} /></Link>
      <Link className={styles.secondary} to="/qrcode">技术交流群 <ArrowUpRight size={15} /></Link>
    </div>
    <section className={styles.history}><h2 className={styles.sectionTitle}>学习历史</h2>{historyLoading ? <p className={styles.notice}>正在读取学习记录…</p> : history.length === 0 ? <p className={styles.notice}>还没有学习记录，打开课程章节后会自动记录。</p> : <div className={styles.historyList}>{history.slice(0, 12).map((item) => <Link className={styles.historyItem} key={`${item.path}-${item.visited_at}`} to={item.path}><span><strong>{item.title || '课程章节'}</strong><small>{new Date(item.visited_at).toLocaleString('zh-CN', {hour12: false})}</small></span><ArrowUpRight size={16} /></Link>)}</div>}</section>
  </>;
}

export default function AccountPage() {
  return <AccountShell title="会员中心">{() => <Overview />}</AccountShell>;
}
