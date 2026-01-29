"use client"

import { useState, useRef, useCallback, useMemo } from "react"
import { motion } from "framer-motion"
import { useWizardStore } from "../store/wizard"
import { parseYouTubeId, youtubeThumb, thumbnailFromFile, formatTime } from "../lib/utils"
import { uploadMediaFile, uploadMediaForYoutube } from "../lib/bg"
import type { VideoSource, TimeWindow } from "../types"

export function UploadSection() {
  const { setVideoSource, setTimeWindow, setStep, setProgress, setUploadId, uploadId } = useWizardStore()

  const [youtubeUrl, setYoutubeUrl] = useState("")
  const [isValidUrl, setIsValidUrl] = useState(false)
  const [thumbnail, setThumbnail] = useState<string | null>(null)
  const [duration, setDuration] = useState<number | null>(null)
  const [timeRange, setTimeRange] = useState<TimeWindow>({ startSec: 0, endSec: 0 })
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const selectedFile = useMemo(() => fileInputRef.current?.files?.[0] ?? null, [fileInputRef.current?.files])

  // Handle YouTube URL input
  const handleUrlChange = useCallback((value: string) => {
    setYoutubeUrl(value)
    const videoId = parseYouTubeId(value)
    setIsValidUrl(!!videoId)
    setError(null)
    setUploadId(null)
    // if user changes URL, clear previous preview
    if (!videoId) {
      setThumbnail(null)
      setDuration(null)
      setTimeRange({ startSec: 0, endSec: 0 })
    }
  }, [])

  // Fetch YouTube video info (preview)
  const handleFetchYoutube = useCallback(async () => {
    const videoId = parseYouTubeId(youtubeUrl)
    if (!videoId) return

    setIsLoading(true)
    setError(null)
    try {
      const thumbUrl = youtubeThumb(videoId)
      setThumbnail(thumbUrl)

      const resp = await uploadMediaForYoutube(youtubeUrl)
      console.log(resp)
      if (resp.status !== "uploaded" || !resp.upload_id) {
        throw new Error(resp.message || "Upload failed")
      }
      setUploadId(resp.upload_id)
      console.log(111)

      const d = resp.duration && resp.duration > 0 ? Math.floor(resp.duration) : 600
      setDuration(d)
      console.log(222)
      setTimeRange({ startSec: 0, endSec: d })
    } catch {
      setError("Failed to fetch video information. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }, [youtubeUrl, duration])

  // Handle file upload (preview + duration)
  const handleFileUpload = useCallback(async (file: File) => {
    setIsLoading(true)
    setError(null)

    try {
      if (file.type.startsWith("image/")) {
        const imageUrl = URL.createObjectURL(file)
        setThumbnail(imageUrl)
        setDuration(null)
        setTimeRange({ startSec: 0, endSec: 0 })
      } else if (file.type.startsWith("video/")) {
        const { data, url, duration } = await thumbnailFromFile(file)
        setThumbnail(data)

        const videoDuration = Math.max(1, Math.floor(duration || 0))
        setDuration(videoDuration)
        setTimeRange({ startSec: 0, endSec: videoDuration })
      }

      const resp = await uploadMediaFile(file)
      if (resp.status !== "uploaded" || !resp.upload_id) {
        throw new Error(resp.message || "Upload failed")
      }
      setUploadId(resp.upload_id)
    } catch {
      setError("Failed to process file. Please try a different file.")
      setUploadId(null)
    } finally {
      setIsLoading(false)
    }
  }, [setUploadId])

  // Time range changes
  const handleTimeChange = useCallback(
    (field: "startSec" | "endSec", value: number) => {
      if (!duration) return
      setTimeRange((prev) => {
        const clamped = Math.max(0, Math.min(value, duration))
        const next = { ...prev, [field]: clamped }
        if (field === "startSec" && next.startSec >= next.endSec) {
          next.endSec = Math.min(next.startSec + 1, duration)
        } else if (field === "endSec" && next.endSec <= next.startSec) {
          next.startSec = Math.max(next.endSec - 1, 0)
        }
        return next
      })
    },
    [duration],
  )

  // Submit → just persist selection and go to Processing (Step 4).
  const handleSubmit = useCallback(async () => {
    setError(null)

    // Resolve source:
    if (youtubeUrl && isValidUrl) {
      // Ensure preview exists (fetch if user forgot to click)
      if (!thumbnail || duration === null) {
        await handleFetchYoutube()
      }

      const source: VideoSource = { kind: "youtube", url: youtubeUrl, uploadId: uploadId || undefined, }

      setVideoSource(source)
      setTimeWindow(timeRange)
      setProgress(0)
      setStep(4) // ProcessingSection will actually call the backend
      return
    }

    // File / image path
    const file = fileInputRef.current?.files?.[0]

    if (file) {
      if (!uploadId) {
        setError("File is selected but not uploaded yet. Please re-select or try again.")
        return
      }

      const source: VideoSource = { kind: file.type.startsWith("image/") ? "image" : "file", file }
      setVideoSource(source)
      setTimeWindow(timeRange)
      setProgress(0)
      setStep(4)
      return
    }

    setError("Please paste a valid YouTube link (click Fetch) or choose a file to continue.")
  }, [
    youtubeUrl,
    isValidUrl,
    thumbnail,
    duration,
    timeRange,
    setVideoSource,
    setTimeWindow,
    setProgress,
    setStep,
    handleFetchYoutube,
    uploadId,
  ])

  // Enable CTA only if there's any valid selection state
  const canSubmit = useMemo(() => {
    if (selectedFile) return true
    if (isValidUrl && thumbnail) return true
    return false
  }, [selectedFile, isValidUrl, thumbnail])

  return (
    <div className="min-h-screen bg-white pt-20 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium text-gray-500 mb-6 text-balance">
            Upload Video or Photo
          </h2>
          <p className="text-gray-600 text-xl sm:text-2xl lg:text-3xl max-w-4xl mx-auto text-pretty">
            Paste a YouTube link or upload from your device.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 sm:p-10 lg:p-12"
        >
          <div className="mb-10">
            <div className="relative">
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="Paste YouTube URL here..."
                className="w-full h-16 px-6 pr-32 text-lg border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
              />
              <button
                onClick={handleFetchYoutube}
                disabled={!isValidUrl || isLoading}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 px-6 py-3 bg-indigo-600 text-white text-base font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors duration-200"
              >
                {isLoading ? "Fetching..." : "Fetch"}
              </button>
            </div>
          </div>

          {/* Divider */}
          <div className="relative mb-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-lg">
              <span className="px-6 bg-white text-gray-500">or</span>
            </div>
          </div>

          {/* Device upload */}
          <div className="mb-10">
            <input
              ref={fileInputRef}
              type="file"
              placeholder=""
              accept="image/*,video/*"
              onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-32 border-2 border-dashed border-gray-300 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-all duration-200 flex flex-col items-center justify-center text-gray-600 hover:text-indigo-600"
            >
              <svg className="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <span className="text-lg font-medium">Upload from device</span>
            </button>
          </div>

          {/* Error Display */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
            >
              {error}
            </motion.div>
          )}

          {/* Preview + Controls */}
          {thumbnail && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              <div className="flex flex-col xl:flex-row gap-8">
                <div className="xl:w-[400px] flex-shrink-0">
                  <img
                    src={thumbnail || "/placeholder.svg"}
                    alt="Video thumbnail"
                    className="w-full aspect-video object-cover rounded-lg shadow-md"
                  />
                </div>

                {duration !== null && (
                  <div className="flex-1 space-y-6">
                    <h3 className="text-2xl font-medium text-gray-900">Select Duration</h3>

                    <div className="text-base text-gray-600 font-mono">
                      Selected: {formatTime(timeRange.startSec)} → {formatTime(timeRange.endSec)} (
                      {Math.max(0, timeRange.endSec - timeRange.startSec)}s)
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-base font-medium text-gray-700 mb-2">Start (seconds)</label>
                        <input
                          type="number"
                          min="0"
                          max={duration}
                          value={timeRange.startSec}
                          onChange={(e) => handleTimeChange("startSec", Number.parseInt(e.target.value) || 0)}
                          className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-right"
                        />
                      </div>
                      <div>
                        <label className="block text-base font-medium text-gray-700 mb-2">End (seconds)</label>
                        <input
                          type="number"
                          min="1"
                          max={duration}
                          value={timeRange.endSec}
                          onChange={(e) => handleTimeChange("endSec", Number.parseInt(e.target.value) || 1)}
                          className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-right"
                        />
                      </div>
                    </div>

                    <div className="relative">
                      <input
                        type="range"
                        min="0"
                        max={duration}
                        value={timeRange.startSec}
                        onChange={(e) => handleTimeChange("startSec", Number.parseInt(e.target.value))}
                        className="absolute w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb-start"
                      />
                      <input
                        type="range"
                        min="0"
                        max={duration}
                        value={timeRange.endSec}
                        onChange={(e) => handleTimeChange("endSec", Number.parseInt(e.target.value))}
                        className="absolute w-full h-2 bg-transparent rounded-lg appearance-none cursor-pointer slider-thumb-end"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-center pt-6">
                <button
                  onClick={handleSubmit}
                  disabled={isLoading || !canSubmit}
                  className="px-12 py-4 text-lg bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-300 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-60"
                >
                  {isLoading ? "Preparing…" : "Use this selection"}
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
