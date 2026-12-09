import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CheckoutModal } from './components/checkout-modal'
import { OfferDialog } from './components/offer-dialog'
import { SiteFooter } from './components/site-footer'
import { AnnouncementBar, SiteHeader } from './components/site-header'
import { PRIVACY, REFUND, TERMS } from './content/legal-content'
import { CheckoutProvider } from './hooks/use-checkout'
import { SessionProvider } from './hooks/use-session'
import { AccountPage } from './pages/account-page'
import { DocsPage } from './pages/docs-page'
import { HomePage } from './pages/home-page'
import { LegalPage } from './pages/legal-page'
import './styles.css'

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
          <Route path="/terms" element={<LegalPage doc={TERMS} />} />
          <Route path="/refund" element={<LegalPage doc={REFUND} />} />
          <Route path="/privacy" element={<LegalPage doc={PRIVACY} />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
        <SiteFooter />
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
