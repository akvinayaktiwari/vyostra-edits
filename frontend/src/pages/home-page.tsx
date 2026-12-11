import { PageMeta } from '../components/seo/page-meta'
import { HOME_PAGE } from '../content/page-registry'
import { FAQ } from '../content/site-content'
import { faqPageNode, softwareApplicationNode } from '../lib/structured-data'
import { BeforeAfterSection } from '../components/sections/before-after-section'
import { CloneSection } from '../components/sections/clone-section'
import { ClosingCta, FaqSection, InstallSection } from '../components/sections/closing-sections'
import { CompareSection, TokensSection } from '../components/sections/compare-sections'
import { DemoSection } from '../components/sections/demo-section'
import { HeroSection } from '../components/sections/hero-section'
import { PricingSection } from '../components/sections/pricing-section'
import { SkillsSection } from '../components/sections/skills-section'
import { LayersCard, WordReveal } from '../components/sections/story-section'

export function HomePage(): JSX.Element {
  return (
    <main>
      <PageMeta page={HOME_PAGE} jsonLd={[softwareApplicationNode(), faqPageNode(FAQ, HOME_PAGE.path)]} />
      <HeroSection />
      <WordReveal />
      <LayersCard />
      <SkillsSection />
      <DemoSection />
      <BeforeAfterSection />
      <CloneSection />
      <TokensSection />
      <CompareSection />
      <PricingSection />
      <InstallSection />
      <FaqSection />
      <ClosingCta />
    </main>
  )
}
