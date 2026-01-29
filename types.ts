export type ModelKey = "general" | "black_red" | "green_blue" | null

export type VideoSource =
  | { kind: "youtube"; url: string; uploadId?: string }
  | { kind: "file"; file: File }
  | { kind: "image"; file: File }
  | null


export type TimeWindow = { startSec: number; endSec: number }

export interface ProcessingResult {
  ok: boolean
  jobId?: string
  modelUsed?: string
  mediaUrl?: string
  summary?: string
  formatted?: string
  raw?: any
}


export interface WizardState {
  currentStep: number
  modelKey: ModelKey
  videoSource: VideoSource
  timeWindow: TimeWindow,
  jobId?: string,
  progress: number
  progress1: number
  result: ProcessingResult | null
  uploadId?: string | null
}
