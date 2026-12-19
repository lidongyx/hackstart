import React, {useEffect, type ReactNode} from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useLocation} from '@docusaurus/router';

import {configureSub2ApiAuth, consumeAuthTokenFromFragment} from '@site/src/lib/sub2api-auth';
import {configureMemberApi} from '@site/src/lib/api';
import {
  captureAttributionFromLocation,
  configureHackstartTelemetry,
  trackHackstartEvent,
} from '@site/src/lib/telemetry';
import LearningProgressTracker from '@site/src/components/docs/LearningProgressTracker';

type Props = {children: ReactNode};

export default function Root({children}: Props): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const {pathname, search} = useLocation();
  const hackadminBase = String(siteConfig.customFields?.hackadminApiBaseUrl || '');
  const isPublicIntegrationPage =
    pathname.startsWith('/docs/integration') || pathname === '/integration' || pathname.startsWith('/integration/');
  if (!isPublicIntegrationPage) {
    configureSub2ApiAuth(
      String(siteConfig.customFields?.authApiUrl || ''),
      String(siteConfig.customFields?.sub2ApiBaseUrl || ''),
      hackadminBase,
    );
    configureMemberApi(hackadminBase, String(siteConfig.customFields?.sub2ApiBaseUrl || ''));
    consumeAuthTokenFromFragment();
  }
  configureHackstartTelemetry(hackadminBase);

  useEffect(() => {
    if (isPublicIntegrationPage) return;
    captureAttributionFromLocation();
    trackHackstartEvent('pageview', {path: `${pathname}${search}`});
  }, [isPublicIntegrationPage, pathname, search]);

  return <><LearningProgressTracker />{children}</>;
}
