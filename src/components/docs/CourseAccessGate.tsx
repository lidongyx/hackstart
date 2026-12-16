import React, {useEffect, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {Check, Crown, KeyRound, LoaderCircle, LockKeyhole, Sparkles, Wrench} from 'lucide-react';

import {TOTAL_BOOK_COUNT, TOTAL_CHAPTER_COUNT} from '@site/src/lib/bookCatalog';
import type {HackstartCourse} from '@site/src/lib/courses';
import {TOTAL_WORKSHOP_COUNT} from '@site/src/lib/workshops';
import {clearSub2ApiAuth, getSub2ApiToken, sub2ApiFetch, subscribeToSub2ApiAuth} from '@site/src/lib/sub2api-auth';
import styles from './CourseAccessGate.module.css';

type AccessResponse = {
  membership?: {active?: boolean};
  reason?: string;
};

type State = 'loading' | 'allowed' | 'anonymous' | 'locked' | 'error';

const ACCESS_CACHE_TTL_MS = 60_000;
let cachedAccessToken: string | null = null;
let cachedAccessState: Exclude<State, 'loading' | 'error'> | null = null;
let cachedAccessAt = 0;
let accessInFlight: Promise<Exclude<State, 'loading' | 'error'>> | null = null;

function resetAccessCache(): void {
  cachedAccessToken = null;
  cachedAccessState = null;
  cachedAccessAt = 0;
  accessInFlight = null;
}

function checkMembershipAccess(accessApiBaseURL: string): Promise<Exclude<State, 'loading' | 'error'>> {
  const token = getSub2ApiToken();
  if (!token) {
    resetAccessCache();
    return Promise.resolve('anonymous');
  }
  if (cachedAccessState && cachedAccessToken === token && Date.now() - cachedAccessAt < ACCESS_CACHE_TTL_MS) {
    return Promise.resolve(cachedAccessState);
  }
  if (!accessInFlight || cachedAccessToken !== token) {
    cachedAccessToken = token;
    accessInFlight = sub2ApiFetch(accessApiBaseURL, {headers: {Accept: 'application/json'}})
      .then(async (response) => {
        if (response.status === 401) {
          clearSub2ApiAuth();
          return 'anonymous' as const;
        }
        if (!response.ok) throw new Error('access api failed');
        const access = await response.json() as AccessResponse;
        const next: Exclude<State, 'loading' | 'error'> = access.membership?.active ? 'allowed' : 'locked';
        if (getSub2ApiToken() === token) {
          cachedAccessState = next;
          cachedAccessAt = Date.now();
        }
        return next;
      })
      .finally(() => {
        accessInFlight = null;
      });
  }
  return accessInFlight;
}

type Props = {
  course?: HackstartCourse;
  courseStatus?: 'loading' | 'ready' | 'error';
  subjectTitle?: string;
  children: ReactNode;
};

export default function CourseAccessGate({course, courseStatus = 'ready', subjectTitle, children}: Props): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const accessApiBaseURL = String(siteConfig.customFields?.membershipApiUrl || '');
  const token = getSub2ApiToken();
  const warmState: State = !token
    ? 'anonymous'
    : cachedAccessState && cachedAccessToken === token && Date.now() - cachedAccessAt < ACCESS_CACHE_TTL_MS
      ? cachedAccessState
      : 'loading';
  const [state, setState] = useState<State>(warmState);

  useEffect(() => {
    if (!accessApiBaseURL) {
      setState('error');
      return;
    }

    let mounted = true;
    const verify = () => {
      if (!getSub2ApiToken()) {
        resetAccessCache();
        if (mounted) setState('anonymous');
        return;
      }
      checkMembershipAccess(accessApiBaseURL)
        .then((next) => {
          if (mounted) setState(next);
        })
        .catch(() => {
          if (mounted) setState('error');
        });
    };
    verify();
    const unsubscribe = subscribeToSub2ApiAuth(() => {
      resetAccessCache();
      verify();
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [accessApiBaseURL, course, courseStatus]);

  if (state === 'allowed') return children;

  const currentPath = typeof window === 'undefined' ? '/' : window.location.pathname + window.location.search;
  const loginURL = `/login/?redirect=${encodeURIComponent(currentPath)}`;
  const membershipURL = `/membership/?from=${encodeURIComponent(currentPath)}`;
  const redeemURL = `/membership/?from=${encodeURIComponent(currentPath)}#redeem`;

  return (
    <section className={styles.gate} data-course-gate>
      {state === 'loading' ? <LoaderCircle className={styles.spinner} /> : <LockKeyhole />}
      <p>{state === 'loading' ? 'CHECKING ACCESS' : 'MEMBERSHIP REQUIRED'}</p>
      {subjectTitle && (state === 'anonymous' || state === 'locked') && (
        <div className={styles.subjectPill}>{subjectTitle}</div>
      )}
      <h1>
        {state === 'loading'
          ? '正在确认课程权限'
          : state === 'error' && courseStatus === 'ready' && !course
            ? '本课程暂未上架'
            : state === 'error'
              ? '暂时无法确认阅读权限'
              : '本内容仅限永久会员阅读'}
      </h1>
      <span>
        {state === 'loading' && '请稍候。'}
        {state === 'anonymous' && '登录 HackStart 账号即可确认会员权限；开通永久会员后，所有系列课程与实战 Workshop 永久可读。'}
        {state === 'locked' && `加入 HackStart 永久会员后，即可畅读全套 ${TOTAL_BOOK_COUNT} 本零技术 AI 实战小册（${TOTAL_CHAPTER_COUNT} 节，涵盖 Agent 权限与基础软件、Codex Skydive / Antigravity / Muse / Grok Bot / Orca / T3 Code、GitHub 高赞 Skill/MCP、Office/PDF、电商指纹浏览器、外部音图视频 API 与 GPU 算力部署）、${TOTAL_WORKSHOP_COUNT} 个实战 Workshop 及后续更新内容。`}
        {state === 'error' && courseStatus === 'ready' && !course && '该课程已下架或尚未在课程管理中启用。'}
        {state === 'error' && !(courseStatus === 'ready' && !course) && '课程权限服务暂时不可用，请稍后重试。'}
      </span>
      {(state === 'anonymous' || state === 'locked') && (
        <div className={styles.highlights}>
          <span><Sparkles aria-hidden="true" />{TOTAL_BOOK_COUNT} 套实战小册 · {TOTAL_CHAPTER_COUNT} 节干货</span>
          <span><Wrench aria-hidden="true" />{TOTAL_WORKSHOP_COUNT} 个真实场景 Workshop</span>
          <span><Check aria-hidden="true" />一次开通 · 永久更新可读</span>
        </div>
      )}
      <div className={styles.actions}>
        {state === 'anonymous' && (
          <>
            <Link className={styles.primaryAction} to={loginURL}>登录后继续</Link>
            <Link className={styles.secondaryAction} to={membershipURL}><Crown size={15} aria-hidden="true" />了解永久会员</Link>
            <Link className={styles.secondaryAction} to={redeemURL}><KeyRound size={15} aria-hidden="true" />我有兑换码</Link>
          </>
        )}
        {state === 'locked' && (
          <>
            <Link className={styles.primaryAction} to={membershipURL}><Crown size={15} aria-hidden="true" />开通永久会员</Link>
            <Link className={styles.secondaryAction} to={redeemURL}><KeyRound size={15} aria-hidden="true" />使用兑换码激活</Link>
          </>
        )}
        {state === 'error' && !(courseStatus === 'ready' && !course) && (
          <button type="button" className={styles.primaryAction} onClick={() => globalThis.location?.reload()}>重新加载</button>
        )}
      </div>
    </section>
  );
}
