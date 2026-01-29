"use client"

import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { useWizardStore } from "../store/wizard"
import { downloadText } from "../lib/utils"

export function ResultsSection() {
  const { result, modelKey, videoSource, reset, setStep } = useWizardStore()
  const [showFullText, setShowFullText] = useState(false)
  const [thumbUrl, setThumbUrl] = useState<string | null>(null)

  // Safety guard
  if (!result) {
    return (
      <div className="min-h-screen bg-white pt-20 pb-16 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No results available. Please try again.</p>
          <button
            onClick={reset}
            className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
          >
            Start Over
          </button>
        </div>
      </div>
    )
  }

  const previewText = result.formatted?.slice(0, 1200) || ""
  const hasMoreText = (result.formatted?.length || 0) > 1200

  // Resolve processed media to absolute if needed (extra safety)
  const processedUrl = useMemo(() => {
    const u = result.mediaUrl || ""
    if (!u) return null
    if (/^https?:\/\//i.test(u)) return u
    const base =
      (process.env.NEXT_PUBLIC_BACKEND_BASE?.replace(/\/+$/, "") + "/") || "http://localhost:5000/"
    return new URL(u.replace(/^\/+/, ""), base).href
  }, [result.mediaUrl])

  // Create a strong thumbnail selection:
  // 1) If processedUrl is an IMAGE -> use it
  // 2) If YouTube -> use maxres thumbnail
  // 3) If uploaded IMAGE -> objectURL
  // 4) If uploaded VIDEO -> capture first frame to dataURL
  // 5) else -> null (placeholder)
  useEffect(() => {
    let revokeUrl: string | null = null
    let isCancelled = false

    async function buildThumb() {
      // 1) processed image
      if (processedUrl && /\.(png|jpe?g|webp|gif|bmp)$/i.test(processedUrl)) {
        setThumbUrl(processedUrl)
        return
      }

      // 2) YouTube thumbnail
      if (videoSource?.kind === "youtube" && videoSource.url) {
        const match = videoSource.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
        if (match?.[1]) {
          setThumbUrl(`https://img.youtube.com/vi/${match[1]}/maxresdefault.jpg`)
          return
        }
      }

      // 3) uploaded image
      if (videoSource?.kind === "image" && videoSource.file) {
        const url = URL.createObjectURL(videoSource.file)
        revokeUrl = url
        setThumbUrl(url)
        return
      }

      // 4) uploaded video -> capture first frame
      if (videoSource?.kind === "file" && videoSource.file) {
        const f = videoSource.file
        if (f.type?.startsWith("video/")) {
          try {
            const dataUrl = await extractVideoFirstFrame(f)
            if (!isCancelled) setThumbUrl(dataUrl)
            return
          } catch {
            // fall through to placeholder
          }
        } else if (f.type?.startsWith("image/")) {
          const url = URL.createObjectURL(f)
          revokeUrl = url
          setThumbUrl(url)
          return
        }
      }

      // 5) No luck: thumb null
      setThumbUrl(null)
    }

    buildThumb()
    return () => {
      isCancelled = true
      if (revokeUrl) URL.revokeObjectURL(revokeUrl)
    }
  }, [videoSource, processedUrl])

  const handleDownloadXG = () => {
    if (result.formatted) {
      downloadText(result.formatted, "backgammon-analysis.xg")
    }
  }

  const handleDownloadTXT = () => {
    if (result.formatted) {
      downloadText(result.formatted, "backgammon-analysis.txt")
    }
  }

  const handleDownloadPDF = async () => {
    const printWindow = window.open("", "_blank")
    if (printWindow && result.formatted) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Backgammon Transcript</title>
            <style>
              body { 
                font-family: 'Courier New', monospace; 
                line-height: 1.6; 
                margin: 40px; 
                font-size: 12px;
              }
              h1 { font-size: 18px; margin-bottom: 20px; }
              pre { white-space: pre-wrap; word-wrap: break-word; }
            </style>
          </head>
          <body>
            <h1>Backgammon Transcript</h1>
            <pre>${result.formatted}</pre>
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  const handleNewVideo = () => {
    reset()
    setStep(2) // Go to model selection
  }

  return (
    <div className="min-h-screen bg-white pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-light text-gray-900 mb-4 text-balance">
            Analysis Complete
          </h2>
          <p className="text-gray-600 text-lg sm:text-xl lg:text-2xl max-w-4xl mx-auto text-pretty">
            Your backgammon moves have been analyzed and formatted.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* LEFT: Processed Media (thumbnail-first) */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="space-y-6"
          >
            <h3 className="text-xl lg:text-2xl font-medium text-gray-900">Processed Media</h3>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              {thumbUrl ? (
                // If we have a usable processed URL (mp4 or image), let the user open it in a new tab by clicking the thumbnail
                <a
                  href={processedUrl ?? undefined}
                  target={processedUrl ? "_blank" : undefined}
                  rel={processedUrl ? "noreferrer" : undefined}
                  className="block"
                  title={processedUrl ? "Open processed output" : undefined}
                >
                  <img
                    src={thumbUrl}
                    alt="Media thumbnail"
                    className="w-full max-h-[420px] object-cover"
                  />
                </a>
              ) : (
                <div className="w-full h-[420px] bg-gray-100 flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <p>Media preview not available</p>
                  </div>
                </div>
              )}
            </div>

            {result.summary && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
                <h4 className="font-medium text-indigo-900 mb-3 text-lg">Summary</h4>
                <p className="text-indigo-800 text-base leading-relaxed whitespace-pre-wrap">{result.summary}</p>
              </div>
            )}
          </motion.div>

          {/* RIGHT: Generated Moves */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
            className="space-y-6"
          >
            <h3 className="text-xl lg:text-2xl font-medium text-gray-900">Generated Moves</h3>

            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="p-6 lg:p-8">
                <div
                  className={`bg-gray-50 rounded-lg p-6 font-mono text-sm leading-relaxed custom-scrollbar ${
                    showFullText ? "max-h-none" : "max-h-[360px] overflow-hidden"
                  }`}
                >
                  <pre className="whitespace-pre-wrap text-gray-800">
                    {showFullText ? result.formatted : previewText}
                    {!showFullText && hasMoreText && <span className="text-gray-400">...</span>}
                  </pre>
                </div>

                {hasMoreText && !showFullText && (
                  <button
                    onClick={() => setShowFullText(true)}
                    className="mt-4 text-indigo-600 hover:text-indigo-700 text-base font-medium transition-colors duration-200"
                  >
                    Show full text
                  </button>
                )}

                {showFullText && (
                  <button
                    onClick={() => setShowFullText(false)}
                    className="mt-4 text-indigo-600 hover:text-indigo-700 text-base font-medium transition-colors duration-200"
                  >
                    Show less
                  </button>
                )}
              </div>

              <div className="border-t border-gray-200 p-6 lg:p-8 bg-gray-50">
                <h4 className="font-medium text-gray-900 mb-6 text-lg">Download Options</h4>
                <div className="grid grid-cols-3 gap-4">
                  <button
                    onClick={handleDownloadXG}
                    className="flex flex-col items-center justify-center p-6 bg-white border border-gray-300 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-200 group"
                  >
                    <svg
                      className="w-8 h-8 text-gray-600 group-hover:text-indigo-600 mb-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <span className="text-base font-medium text-gray-700 group-hover:text-indigo-700">
                      Download .xg
                    </span>
                  </button>

                  <button
                    onClick={handleDownloadTXT}
                    className="flex flex-col items-center justify-center p-6 bg-white border border-gray-300 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-200 group"
                  >
                    <svg
                      className="w-8 h-8 text-gray-600 group-hover:text-indigo-600 mb-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <span className="text-base font-medium text-gray-700 group-hover:text-indigo-700">
                      Download .txt
                    </span>
                  </button>

                  <button
                    onClick={handleDownloadPDF}
                    className="flex flex-col items-center justify-center p-6 bg-white border border-gray-300 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-200 group"
                  >
                    <svg
                      className="w-8 h-8 text-gray-600 group-hover:text-indigo-600 mb-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                      />
                    </svg>
                    <span className="text-base font-medium text-gray-700 group-hover:text-indigo-700">
                      Download .pdf
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <button
                onClick={handleNewVideo}
                className="flex-1 px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-300 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                New Video/Photo
              </button>
              <button
                onClick={reset}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 focus:outline-none focus:ring-4 focus:ring-gray-300 transition-all duration-200"
              >
                Start Over
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

/* =========================
   helpers
   =========================== */

function extractVideoFirstFrame(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const blobUrl = URL.createObjectURL(file)
    const video = document.createElement("video")
    video.preload = "metadata"
    video.muted = true
    video.src = blobUrl

    const cleanup = () => {
      URL.revokeObjectURL(blobUrl)
    }

    video.onloadeddata = () => {
      try {
        // Jump a tiny bit in to avoid black first frame from some encoders
        video.currentTime = Math.min(0.1, (video.duration || 1) * 0.01)
      } catch {
        // ignore, wait for seek
      }
    }

    video.onseeked = () => {
      try {
        const canvas = document.createElement("canvas")
        canvas.width = video.videoWidth || 640
        canvas.height = video.videoHeight || 360
        const ctx = canvas.getContext("2d")
        if (!ctx) throw new Error("Canvas context not available")
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85)
        cleanup()
        resolve(dataUrl)
      } catch (e) {
        cleanup()
        reject(e)
      }
    }

    video.onerror = (e) => {
      cleanup()
      reject(e)
    }
  })
}

