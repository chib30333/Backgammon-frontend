"use client"

import { useWizardStore } from "../store/wizard"
import { DiceLogo } from "./DiceLogo"
import { ChevronLeft, ChevronRight, Home } from "lucide-react"

export function TopBar() {
  // ✅ Select primitives separately to avoid new object each render
  const currentStep = useWizardStore((s) => s.currentStep)
  const setStep = useWizardStore((s) => s.setStep)
  const resetWizard = useWizardStore((s) => s.resetWizard)

  if (currentStep === 1) return null

  const canGoBack = currentStep > 2
  const canGoForward = currentStep < 5

  const handleBack = () => {
    if (canGoBack) setStep(currentStep - 1)
  }

  const handleForward = () => {
    if (canGoForward) setStep(currentStep + 1)
  }

  const handleHome = () => {
    resetWizard()
    setStep(1)
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200 animate-in fade-in duration-300">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <DiceLogo />
          <div className="text-lg font-medium text-gray-900 hidden sm:block">Backgammon Analyzer</div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleBack}
            disabled={!canGoBack}
            className={`p-2 rounded-lg transition-all duration-200 ${
              canGoBack ? "bg-gray-100 hover:bg-gray-200 text-gray-700" : "bg-gray-50 text-gray-400 cursor-not-allowed"
            }`}
            title="Go back"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={handleForward}
            disabled={!canGoForward}
            className={`p-2 rounded-lg transition-all duration-200 ${
              canGoForward ? "bg-gray-100 hover:bg-gray-200 text-gray-700" : "bg-gray-50 text-gray-400 cursor-not-allowed"
            }`}
            title="Go forward"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="w-px h-6 bg-gray-300 mx-2" />

          <button
            onClick={handleHome}
            className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-700 transition-all duration-200"
            title="Go to home"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>

        <div className="text-sm text-gray-600 font-medium">{currentStep}/5</div>
      </div>
    </div>
  )
}
