import React, {type ReactNode} from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useLocation} from '@docusaurus/router';

import {configureSub2ApiAuth, consumeAuthTokenFromFragment} from '@site/src/lib/sub2api-auth';
import {configureMemberApi} from '@site/src/lib/api';
import LearningProgressTracker from '@site/src/components/docs/LearningProgressTracker';

type Props = {children: ReactNode};

export default function Root({children}: Props): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const {pathname} = useLocation();
  const isPublicApiTutorial = ['/docs/integration/', '/docs/usecase/', '/docs/plugin-skill-handbook/']
    .some((prefix) => pathname.startsWith(prefix));
  configureSub2ApiAuth(
    String(siteConfig.customFields?.authApiUrl || ''),
    String(siteConfig.customFields?.sub2ApiBaseUrl || ''),
    String(siteConfig.customFields?.hackadminApiBaseUrl || ''),
  );
  if (!isPublicApiTutorial) {
    configureMemberApi(String(siteConfig.customFields?.hackadminApiBaseUrl || ''), String(siteConfig.customFields?.sub2ApiBaseUrl || ''));
  }
  consumeAuthTokenFromFragment();
  return <><LearningProgressTracker />{children}</>;
}
