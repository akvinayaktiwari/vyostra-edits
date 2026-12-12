// The whole app tree, shared by the browser entry (main.tsx) and the build-time prerender
// (prerender-entry.tsx). The browser hydrates prerendered HTML, so both must render the same tree.

import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { CheckoutModal } from './components/checkout-modal'
import { OfferDialog } from './components/offer-dialog'
import { SiteFooter } from './components/site-footer'
import { AnnouncementBar, SiteHeader } from './components/site-header'
import { LANDING_PAGES, LEGAL_PAGES, pageByPath } from './content/page-registry'
import { PRICING_PAGE } from './content/product-pages'
import { CheckoutProvider } from './hooks/use-checkout'
import { usePayParam } from './hooks/use-pay-param'
import { SessionProvider } from './hooks/use-session'
import { captureUtm, initAnalytics, trackPageView } from './lib/analytics'
import { initMetaPixel, trackPixel } from './lib/meta-pixel'
import { documentTitle } from './lib/site'
import { AccountPage } from './pages/account-page'
import { ApprovePage } from './pages/approve-page'
import { DocsPage } from './pages/docs-page'
import { DownloadPage } from './pages/download-page'
import { HomePage } from './pages/home-page'
import { LandingPageView } from './pages/landing-page'
import { LegalPage } from './pages/legal-page'
import { NotFoundPage } from './pages/not-found-page'
import { PricingPage } from './pages/pricing-page'

/** The registry title for public pages; the live document title for the rest. */
function pageTitleFor(pathname: string): string {
  const page = pageByPath(pathname.endsWith('/') ? pathname : `${pathname}/`)
  return page ? documentTitle(page.title) : document.title
}

/**
 * Renders nothing. On every route change: a GA4 page_view and a Meta Pixel PageView (ViewContent on the
 * home page). On the landing page only: stores the UTM tags so a later purchase keeps its campaign.
 */
function PageViews(): null {
  const { pathname, search } = useLocation()
  useEffect(() => {
    captureUtm(window.location.search)
  }, [])
  useEffect(() => {
    initAnalytics(pathname)
    initMetaPixel()
    trackPageView(pathname, search, pageTitleFor(pathname))
    trackPixel('PageView')
    if (pathname === '/') trackPixel('ViewContent', { content_name: 'Vyostra Edits', content_category: 'landing' })
  }, [pathname]) // One view per path: a query-string change is not a new page.
  return null
}

/** Renders nothing: opens checkout when the URL carries ?pay=<plan>. */
function PayParam(): null {
  usePayParam()
  return null
}

function AppRoutes(): JSX.Element {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/docs/" element={<DocsPage />} />
      <Route path={PRICING_PAGE.path} element={<PricingPage />} />
      {LANDING_PAGES.filter((page) => page !== PRICING_PAGE).map((page) => <Route key={page.path} path={page.path} element={<LandingPageView page={page} />} />)}
      {LEGAL_PAGES.map(({ entry, doc }) => <Route key={entry.path} path={entry.path} element={<LegalPage doc={doc} entry={entry} />} />)}
      <Route path="/account" element={<AccountPage />} />
      <Route path="/approve" element={<ApprovePage />} />
      <Route path="/download" element={<DownloadPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export function App(): JSX.Element {
  return (
    <SessionProvider>
      <CheckoutProvider>
        <AnnouncementBar />
        <SiteHeader />
        <AppRoutes />
        <SiteFooter />
        <PageViews />
        <PayParam />
        <CheckoutModal />
        <OfferDialog />
      </CheckoutProvider>
    </SessionProvider>
  )
}
