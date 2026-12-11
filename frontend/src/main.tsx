import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { initMetaPixel, trackPixel } from './lib/meta-pixel'
import { CheckoutModal } from './components/checkout-modal'
import { OfferDialog } from './components/offer-dialog'
import { SiteFooter } from './components/site-footer'
import { AnnouncementBar, SiteHeader } from './components/site-header'
import { PRIVACY, REFUND, TERMS } from './content/legal-content'
import { CheckoutProvider } from './hooks/use-checkout'
import { SessionProvider } from './hooks/use-session'
import { AccountPage } from './pages/account-page'
import { ApprovePage } from './pages/approve-page'
import { DownloadPage } from './pages/download-page'
import { usePayParam } from './hooks/use-pay-param'
import { DocsPage } from './pages/docs-page'
import { HomePage } from './pages/home-page'
import { LegalPage } from './pages/legal-page'
import './styles.css'

/** Renders nothing: sends a Meta Pixel PageView on every route change (ViewContent on the home page). */
function PixelPageViews(): null {
  const { pathname } = useLocation()
  useEffect(() => {
    initMetaPixel()
    trackPixel('PageView')
    if (pathname === '/') trackPixel('ViewContent', { content_name: 'Vyostra Edits', content_category: 'landing' })
  }, [pathname])
  return null
}

/** Renders nothing: opens checkout when the URL carries ?pay=<plan>. */
function PayParam(): null {
  usePayParam()
  return null
}

function App(): JSX.Element {
  return (
    <SessionProvider>
      <CheckoutProvider>
        <AnnouncementBar />
        <SiteHeader />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/approve" element={<ApprovePage />} />
          <Route path="/download" element={<DownloadPage />} />
          <Route path="/terms" element={<LegalPage doc={TERMS} />} />
          <Route path="/refund" element={<LegalPage doc={REFUND} />} />
          <Route path="/privacy" element={<LegalPage doc={PRIVACY} />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
        <SiteFooter />
        <PixelPageViews />
        <PayParam />
        <CheckoutModal />
        <OfferDialog />
      </CheckoutProvider>
    </SessionProvider>
  )
}

const root = document.getElementById('root')
if (!root) throw new Error('#root element missing from index.html')

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
