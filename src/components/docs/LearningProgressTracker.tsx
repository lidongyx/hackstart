import React, {useEffect} from 'react';
import {useLocation} from '@docusaurus/router';

import {getSub2ApiToken} from '@site/src/lib/sub2api-auth';
import {recordLearningProgress} from '@site/src/lib/api';

const PUBLIC_TUTORIAL_PREFIXES = ['/docs/integration/', '/docs/usecase/', '/docs/plugin-skill-handbook/'];

function resolvePageTitle(): string {
  if (typeof document === 'undefined') return '';
  const heading = document.querySelector('article h1, .theme-doc-markdown h1')?.textContent?.trim();
  if (heading) return heading;
  return document.title.replace(/\s*[|｜].*$/, '').trim();
}

export default function LearningProgressTracker(): React.JSX.Element | null {
  const {pathname} = useLocation();

  useEffect(() => {
    const isPublicApiTutorial = PUBLIC_TUTORIAL_PREFIXES.some((prefix) => pathname.startsWith(prefix));
    if (isPublicApiTutorial || !getSub2ApiToken() || !pathname.startsWith('/docs/')) return undefined;
    if (pathname === '/docs/' || pathname.endsWith('/intro/') || pathname.endsWith('/intro')) return undefined;

    let recorded = false;
    const send = () => {
      if (recorded) return;
      // Skip pages currently blocked by the membership access gate.
      if (typeof document !== 'undefined' && document.querySelector('[data-course-gate]')) return;
      recorded = true;
      const title = resolvePageTitle();
      const course = pathname.split('/').filter(Boolean)[1] || '';
      void recordLearningProgress({path: pathname, title, course}).catch(() => undefined);
    };

    const onRemoteLoaded = () => {
      window.setTimeout(send, 80);
    };
    window.addEventListener('hackstart:doc-loaded', onRemoteLoaded);
    // Fallback timer for non-remote docs after <Head> updates document.title.
    const timer = window.setTimeout(send, 450);

    return () => {
      window.removeEventListener('hackstart:doc-loaded', onRemoteLoaded);
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return null;
}
