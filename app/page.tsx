"use client"

import { useWizardStore } from "../store/wizard"
import { TopBar } from "../components/TopBar"
import { HeroSection } from "../sections/HeroSection"
import { ModelSelection } from "../sections/ModelSelection"
import { UploadSection } from "../sections/UploadSection"
import { ProcessingSection } from "../sections/ProcessingSection"
import { ResultsSection } from "../sections/ResultsSection"

export default function Home() {
  const currentStep = useWizardStore((state) => state.currentStep)

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <TopBar />
      <div className="relative w-full">
        {currentStep === 1 && <HeroSection />}
        {currentStep === 2 && <ModelSelection />}
        {currentStep === 3 && <UploadSection />}
        {currentStep === 4 && <ProcessingSection />}
        {currentStep === 5 && <ResultsSection />}
      </div>
    </div>
  )
}
