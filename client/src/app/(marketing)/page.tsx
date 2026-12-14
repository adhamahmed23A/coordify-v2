import { FeaturesSection } from "./_components/features-section/features-section"
import { HeroSection } from "./_components/hero-section/hero-section"
import { HowItWorksSection } from "./_components/how-it-works-section/how-it-works-section"
import { PricingSection } from "./_components/pricing-section/pricing-section"
import { WorkspaceSection } from "./_components/workspace-section/workspace-section"

const Marketing = () => {
  return (
    <div className="flex-column min-h-full w-full px-page py-page gap-section">
      <HeroSection/>
      <FeaturesSection />
      <HowItWorksSection/>
      <WorkspaceSection />
      <PricingSection />
    </div>
  )
}

export default Marketing
