import React, {type ReactNode} from 'react';
import OriginalLayout from '@theme-original/Layout';
import type {Props} from '@theme/Layout';
import MobileBottomNav from '@site/src/components/common/MobileBottomNav';
import SiteFooter from '@site/src/components/common/SiteFooter';
import SiteSearchModal from '@site/src/components/common/SiteSearchModal';

export default function Layout({children, ...props}: Props): ReactNode {
  return (
    <OriginalLayout {...props}>
      {children}
      <SiteFooter />
      <MobileBottomNav />
      <SiteSearchModal />
    </OriginalLayout>
  );
}
