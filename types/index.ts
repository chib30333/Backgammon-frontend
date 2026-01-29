export type ModelKey = "general" | "blackRed" | "greenBlue"

export type VideoSource =
  | { kind: "youtube"; url: string; uploadId?: string }
  | { kind: "file"; file: File }
  | { kind: "image"; file: File }
  | null

export type TimeWindow = {
  startSec: number
  endSec: number
}

export type ProcessingResult = {
  ok: boolean
  jobId: string
  modelUsed?: string
  summary?: string
  formatted?: string
  mediaUrl?: string
  // no `raw` here – keep heavy stuff out of state
}

export type WizardState = {
  currentStep: number
  modelKey: ModelKey | null
  videoSource: VideoSource | null
  timeWindow: TimeWindow
  progress: number
  result: ProcessingResult | null
}
