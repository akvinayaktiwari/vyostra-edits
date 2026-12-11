import { PricingSection } from '../components/sections/pricing-section'
import { PRICING_PAGE } from '../content/product-pages'
import { LandingPageView } from './landing-page'

/** /pricing/: the live plan cards (static launch prices in the prerendered HTML) inside a content page. */
export function PricingPage(): JSX.Element {
  return (
    <LandingPageView page={PRICING_PAGE}>
      <div className="-mx-5 mt-12 sm:-mx-40"><PricingSection /></div>
    </LandingPageView>
  )
}
