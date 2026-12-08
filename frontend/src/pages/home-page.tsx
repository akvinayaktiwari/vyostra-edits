import { AgentSection, CompareSection, SpecialistsSection, TokenSection } from '../components/sections/agent-sections'
import { ClosingCta, FaqSection, InstallSection, RequirementsStrip } from '../components/sections/closing-sections'
import { DemoSection } from '../components/sections/demo-section'
import { BeforeAfterSection, CloneSection, CreateWaysSection } from '../components/sections/feature-sections'
import { HeroSection, LayerStrip } from '../components/sections/hero-section'
import { PricingSection } from '../components/sections/pricing-section'
import { SkillsSection } from '../components/sections/skills-section'

export function HomePage(): JSX.Element {
  return (
    <main>
      <HeroSection />
      <LayerStrip />
      <SkillsSection />
      <DemoSection />
      <BeforeAfterSection />
      <CloneSection />
      <CreateWaysSection />
      <AgentSection />
      <SpecialistsSection />
      <TokenSection />
      <CompareSection />
      <PricingSection />
      <InstallSection />
      <RequirementsStrip />
      <FaqSection />
      <ClosingCta />
    </main>
  )
}
