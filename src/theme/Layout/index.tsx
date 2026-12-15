import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import ErrorBoundary from '@docusaurus/ErrorBoundary';
import {
  PageMetadata,
  SkipToContentFallbackId,
  ThemeClassNames,
} from '@docusaurus/theme-common';
import {useLocation} from '@docusaurus/router';
import SkipToContent from '@theme/SkipToContent';
import AnnouncementBar from '@theme/AnnouncementBar';
import Navbar from '@theme/Navbar';
import LayoutProvider from '@theme/Layout/Provider';
import ErrorPageContent from '@theme/ErrorPageContent';
import type {Props} from '@theme/Layout';

import AppShell, {isBookletChapterPath} from '@site/src/components/AppShell';
import MobileBottomNav from '@site/src/components/common/MobileBottomNav';
import SiteFooter from '@site/src/components/common/SiteFooter';
import SiteSearchModal from '@site/src/components/common/SiteSearchModal';

export default function Layout(props: Props): ReactNode {
  const {
    children,
    noFooter,
    wrapperClassName,
    title,
    description,
  } = props;
  const {pathname} = useLocation();
  const isChapter = isBookletChapterPath(pathname);

  const mainContent = (
    <div
      id={SkipToContentFallbackId}
      className={clsx(
        ThemeClassNames.layout.main.container,
        ThemeClassNames.wrapper.main,
        wrapperClassName,
      )}>
      <ErrorBoundary fallback={(params) => <ErrorPageContent {...params} />}>
        {children}
      </ErrorBoundary>
    </div>
  );

  return (
    <LayoutProvider>
      <PageMetadata title={title} description={description} />
      <SkipToContent />
      <AnnouncementBar />

      {isChapter ? (
        <div className="hs-booklet-chapter-shell">
          <Navbar />
          {mainContent}
          {!noFooter && (
            <div className="hs-chapter-footer">
              <SiteFooter />
            </div>
          )}
        </div>
      ) : (
        <AppShell footer={!noFooter ? <SiteFooter /> : null}>
          {mainContent}
        </AppShell>
      )}

      <MobileBottomNav />
      <SiteSearchModal />
    </LayoutProvider>
  );
}
