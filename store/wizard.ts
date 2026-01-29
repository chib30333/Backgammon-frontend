import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { WizardState, ModelKey, VideoSource, TimeWindow, ProcessingResult } from "../types"

interface WizardStore extends WizardState {
  setStep: (step: number) => void
  setModel: (model: ModelKey) => void
  setVideoSource: (source: VideoSource) => void
  setTimeWindow: (window: TimeWindow) => void
  setProgress: (progress: number) => void
  setProgress1: (progress1: number) => void
  setUploadId: (id: string | null) => void
  setResult: (result: ProcessingResult | null) => void
  reset: () => void
  resetWizard: () => void
}

const initialState: WizardState = {
  currentStep: 1,
  modelKey: null,
  videoSource: null,
  timeWindow: { startSec: 0, endSec: 0 },
  progress: 0,
  progress1: 0,
  result: null,
  uploadId: null,
}

export const useWizardStore = create<WizardStore>()(
  persist(
    (set) => ({
      ...initialState,
      setStep: (step) => set({ currentStep: step }),
      setModel: (modelKey) => set({ modelKey }),
      setVideoSource: (videoSource) => set({ videoSource }),
      setTimeWindow: (timeWindow) => set({ timeWindow }),
      setProgress: (progress) => set({ progress }),
      setProgress1: (progress1) => set({ progress1 }),
      setResult: (result) => set({ result }),
      setUploadId: (uploadId) => set({ uploadId }),
      reset: () => set({ ...initialState, currentStep: 2 }),
      resetWizard: () => set({ ...initialState, currentStep: 1 }),
    }),
    {
      name: "backgammon-wizard",
      // Persist only user choices/result, not transient progress/step
       partialize: (state) => ({
        modelKey: state.modelKey,
        timeWindow: state.timeWindow,
        // if you really want to persist videoSource, you can keep it,
        // but it's usually small. If you ever store big blobs in it, remove it.
        videoSource: state.videoSource,
        // ❌ result removed to avoid QuotaExceededError
        // result: state.result,
      }),
    },
  ),
)
