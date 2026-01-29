import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// YouTube link → ID → thumbnail URL
export function parseYouTubeId(url: string): string | null {
  const re = /(?:v=|\/|embed\/|watch\?v=|youtu\.be\/)([0-9A-Za-z_-]{11})(?:[?&].*)?$/
  const match = url.match(re)

  return match ? match[1] : null
}

export function youtubeThumb(id: string): string {
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`
}

// Local video file → thumbnail via canvas
export async function thumbnailFromFile(file: File): Promise<{ data: string; url: string, duration: any }> {
  const url = URL.createObjectURL(file)
  const video = document.createElement("video")
  video.src = url
  video.muted = true

  document.body.appendChild(video)

  try {
    await Promise.race([
      new Promise((resolve) => {
        video.onloadedmetadata = () => resolve("ok")
        video.onerror = () => resolve("error")
      }),
      new Promise((resolve) => setTimeout(() => resolve("timeout"), 4000))
    ])

    video.currentTime = Math.min(0.1, video.duration || 0.1)

    await new Promise((resolve) => {
      video.onseeked = resolve
    })

    const canvas = document.createElement("canvas")
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext("2d")!
    ctx.drawImage(video, 0, 0)

    return { data: canvas.toDataURL("image/jpeg", 0.92), url, duration: video.duration }
  } finally {
    document.body.removeChild(video)
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
}

// Duration slider model
export interface TimeWindow {
  startSec: number
  endSec: number
}

export function clampWindow(total: number, w: TimeWindow): TimeWindow {
  const s = Math.max(0, Math.min(w.startSec, total - 1))
  const e = Math.max(s + 1, Math.min(w.endSec, total))
  return { startSec: s, endSec: e }
}

// Format seconds to MM:SS
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
}

// Submit to Flask
export async function submitForProcessing(
  modelKey: string,
  source: { kind: string; url?: string; file?: File },
  window: TimeWindow,
): Promise<any> {
  if (source.kind === "youtube") {
    const res = await fetch("/process", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        video_url: source.url,
        modelKey,
        startSec: window.startSec,
        endSec: window.endSec,
      }),
    })
    return res.json()
  }

  const form = new FormData()
  form.append("file", source.file!)
  form.append("modelKey", modelKey)
  form.append("startSec", String(window.startSec))
  form.append("endSec", String(window.endSec))

  const res = await fetch("/process", { method: "POST", body: form })
  return res.json()
}

// Simulate progress for demo
export function simulateProgress(update: (p: number) => void): () => void {
  let p = 0
  const interval = setInterval(() => {
    p = Math.min(95, p + Math.max(1, 7 - Math.random() * 5))
    update(p)
  }, 250)
  return () => clearInterval(interval)
}

// Download helpers
export function downloadText(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
