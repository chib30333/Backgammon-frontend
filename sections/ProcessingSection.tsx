// "use client"

// import { useEffect, useRef, useState } from "react"
// import { motion } from "framer-motion"
// import { useWizardStore } from "../store/wizard"
// import type { VideoSource } from "../types"

// export function ProcessingSection() {
//   const { modelKey, videoSource, timeWindow, progress, setProgress, setResult, setStep } = useWizardStore()
//   const [error, setError] = useState<string | null>(null)
//   const [isRetrying, setIsRetrying] = useState(false)
//   const [detailedError, setDetailedError] = useState<string | null>(null)
//   const stopProgressRef = useRef<(() => void) | null>(null)

//   useEffect(() => {
//     if (!modelKey || !videoSource) {
//       setError("Missing required data. Please go back and try again.")
//       return
//     }
//     processMedia()
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [modelKey, videoSource, timeWindow])

//   async function processMedia() {
//     setError(null)
//     setDetailedError(null)
//     setProgress(0)

//     const stop = startSimulatedProgress(setProgress)
//     stopProgressRef.current = stop

//     try {
//       let data
//       let usedEndpoint = "http://localhost:5000/process"

//       try {
//         // Try hitting backend directly
//         data = await submitViaProxy("http://localhost:5000/process", modelKey!, videoSource, {
//           startSec: timeWindow?.startSec ?? 0,
//           endSec: timeWindow?.endSec ?? 0,
//         })
//       } catch (directError) {
//         console.warn("Direct connection failed, trying proxy:", directError)
//         // Fallback to Next proxy
//         usedEndpoint = "/api/bg/process"
//         data = await submitViaProxy(usedEndpoint, modelKey!, videoSource, {
//           startSec: timeWindow?.startSec ?? 0,
//           endSec: timeWindow?.endSec ?? 0,
//         })
//       }

//       // Stop simulated progress, jump to 100
//       stop()
//       setProgress(100)
//       await sleep(400)

//       if (data.status === "success") {
//         // Normalize media URL to absolute so <img> can load it
//         const absoluteMediaUrl = resolveOutputUrl(data.output_url, usedEndpoint)

//         setResult({
//           ok: true,
//           jobId: data.job_id,
//           modelUsed: data.model_used || data.model_used, // keep as-is
//           summary: data.summary,
//           formatted: data.formatted ?? data.timeline_text ?? data.xg_text,
//           mediaUrl: absoluteMediaUrl, // ✅ normalized absolute URL
//           raw: data.timeline ?? data,
//         })
//         setStep(5)
//       } else {
//         throw new Error(data?.message || "Processing failed")
//       }
//     } catch (err: any) {
//       console.error("Processing error:", err)
//       stop()
//       setError(err?.message || "Processing failed. Please try again.")
//       setDetailedError(String(err))
//     }
//   }

//   const handleRetry = () => {
//     setIsRetrying(true)
//     setTimeout(() => {
//       setIsRetrying(false)
//       processMedia()
//     }, 700)
//   }

//   const handleBackToUpload = () => {
//     setStep(3) // Go back to upload section
//   }

//   return (
//     <div className="min-h-screen bg-white pt-20 pb-16 flex items-center justify-center">
//       <div className="max-w-2xl mx-auto px-6">
//         <motion.div
//           initial={{ opacity: 0, y: 30 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.6, ease: "easeOut" }}
//           className="text-center"
//         >
//           <motion.div
//             animate={{ rotate: isRetrying ? 360 : 0 }}
//             transition={{ duration: 2, repeat: isRetrying ? Number.POSITIVE_INFINITY : 0, ease: "linear" }}
//             className="w-16 h-16 mx-auto mb-8"
//           >
//             <svg className="w-full h-full text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth={2}
//                 d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
//               />
//             </svg>
//           </motion.div>

//           <h2 className="text-3xl md:text-4xl font-light text-gray-900 mb-4">Analyzing Your Board</h2>
//           <p className="text-gray-600 text-lg mb-12">Analyzing your backgammon board and formatting moves…</p>

//           <div className="w-full max-w-[560px] mx-auto mb-8">
//             <div className="flex justify-between items-center mb-2">
//               <span className="text-sm text-gray-600">Progress</span>
//               <span className="text-sm font-medium text-gray-900">{Math.round(progress)}%</span>
//             </div>
//             <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
//               <motion.div
//                 className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full"
//                 initial={{ width: 0 }}
//                 animate={{ width: `${progress}%` }}
//                 transition={{ duration: 0.3, ease: "easeOut" }}
//               />
//             </div>
//           </div>

//           {error && (
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6"
//             >
//               <div className="flex items-center justify-center mb-2">
//                 <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
//                   />
//                 </svg>
//                 <span className="text-yellow-800 text-sm font-medium">{error}</span>
//               </div>

//               {detailedError && (
//                 <details className="mt-2 text-xs">
//                   <summary className="cursor-pointer text-yellow-700">Technical details</summary>
//                   <pre className="mt-2 p-2 bg-yellow-100 rounded overflow-auto max-h-32">
//                     {detailedError}
//                   </pre>
//                 </details>
//               )}

//               <div className="flex justify-center space-x-3 mt-4">
//                 <button
//                   onClick={handleRetry}
//                   disabled={isRetrying}
//                   className="px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
//                 >
//                   {isRetrying ? "Retrying..." : "Retry"}
//                 </button>

//                 <button
//                   onClick={handleBackToUpload}
//                   className="px-4 py-2 bg-gray-500 text-white text-sm font-medium rounded-lg hover:bg-gray-600 transition-colors duration-200"
//                 >
//                   Back to Upload
//                 </button>
//               </div>
//             </motion.div>
//           )}

//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ duration: 0.6, delay: 0.4 }}
//             className="text-left max-w-md mx-auto"
//           >
//             <div className="space-y-3">
//               <ProcessingStep label="Uploading media" completed={progress > 10} active={progress <= 10} />
//               <ProcessingStep
//                 label="Detecting board layout"
//                 completed={progress > 30}
//                 active={progress > 10 && progress <= 30}
//               />
//               <ProcessingStep
//                 label="Identifying pieces"
//                 completed={progress > 60}
//                 active={progress > 30 && progress <= 60}
//               />
//               <ProcessingStep
//                 label="Analyzing moves"
//                 completed={progress > 85}
//                 active={progress > 60 && progress <= 85}
//               />
//               <ProcessingStep
//                 label="Generating transcript"
//                 completed={progress >= 100}
//                 active={progress > 85 && progress < 100}
//               />
//             </div>
//           </motion.div>
//         </motion.div>
//       </div>
//     </div>
//   )
// }

// /* =========================
//    helpers
//    =========================== */

// function mapModelToBackend(key: string): "general" | "black_red" | "green_blue" {
//   const k = (key || "").toLowerCase()
//   if (k === "blackred" || k === "black_red") return "black_red"
//   if (k === "greenblue" || k === "green_blue") return "green_blue"
//   return "general"
// }

// function resolveOutputUrl(output_url: string, endpointUsed: string): string {
//   if (!output_url) return output_url
//   const isAbs = /^https?:\/\//i.test(output_url)
//   if (isAbs) return output_url

//   // If endpoint was absolute, use its origin, else use public backend base
//   let base: string | undefined
//   if (/^https?:\/\//i.test(endpointUsed)) {
//     try {
//       base = new URL(endpointUsed).origin + "/"
//     } catch {
//       base = undefined
//     }
//   }
//   const backendBase =
//     base ||
//     (process.env.NEXT_PUBLIC_BACKEND_BASE?.replace(/\/+$/, "") + "/") ||
//     "http://localhost:5000/"

//   return new URL(output_url.replace(/^\/+/, ""), backendBase).href
// }

// async function submitViaProxy(
//   endpoint: string,
//   modelKey: string,
//   videoSource: VideoSource,
//   time: { startSec: number; endSec: number },
// ) {
//   const model = mapModelToBackend(modelKey)

//   if (videoSource !== null && videoSource.kind === "youtube") {
//     const payload = {
//       model,
//       video_url: videoSource.url,
//       startSec: time.startSec,
//       endSec: time.endSec,
//       player1: "Player 1",
//       player2: "Player 2",
//     }

//     const res = await fetch(endpoint, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload),
//     })

//     if (!res.ok) {
//       const text = await res.text().catch(() => "")
//       throw new Error(`HTTP error! status: ${res.status}${text ? `. ${text}` : ""}`)
//     }

//     return res.json()
//   }

//   // File/image
//   const form = new FormData()
//   form.append("model", model)
//   form.append("startSec", String(time.startSec))
//   form.append("endSec", String(time.endSec))

//   if ((videoSource !== null && videoSource.kind === "file" || videoSource !== null && videoSource.kind === "image") && videoSource.file) {
//     form.append("file", videoSource.file, videoSource.file.name)
//   } else {
//     throw new Error("Selected file is missing.")
//   }

//   const res = await fetch(endpoint, { method: "POST", body: form })

//   if (!res.ok) {
//     const text = await res.text().catch(() => "")
//     throw new Error(`HTTP error! status: ${res.status}${text ? `. ${text}` : ""}`)
//   }

//   return res.json()
// }

// function startSimulatedProgress(setProgress: (n: number) => void) {
//   let p = 0
//   setProgress(0)
//   const id = setInterval(() => {
//     const step = p < 50 ? rand(2, 6) : p < 70 ? rand(1, 3) : rand(1, 2)
//     p = Math.min(p + step, 92)
//     setProgress(p)
//   }, 250)
//   return () => clearInterval(id)
// }

// function rand(min: number, max: number) {
//   return Math.floor(Math.random() * (max - min + 1)) + min
// }

// function sleep(ms: number) {
//   return new Promise((r) => setTimeout(r, ms))
// }

// interface ProcessingStepProps {
//   label: string
//   completed: boolean
//   active: boolean
// }

// function ProcessingStep({ label, completed, active }: ProcessingStepProps) {
//   return (
//     <div className="flex items-center space-x-3">
//       <div
//         className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
//           completed ? "bg-green-500 border-green-500" : active ? "border-indigo-500 bg-indigo-50" : "border-gray-300"
//         }`}
//       >
//         {completed && (
//           <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
//             <path
//               fillRule="evenodd"
//               d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
//               clipRule="evenodd"
//             />
//           </svg>
//         )}
//         {active && !completed && (
//           <motion.div
//             animate={{ scale: [1, 1.2, 1] }}
//             transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
//             className="w-2 h-2 bg-indigo-500 rounded-full"
//           />
//         )}
//       </div>
//       <span
//         className={`text-sm ${completed ? "text-green-700 font-medium" : active ? "text-indigo-700 font-medium" : "text-gray-500"}`}
//       >
//         {label}
//       </span>
//     </div>
//   )
// }

"use client"

import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import { useWizardStore } from "../store/wizard"
import type { VideoSource } from "../types"

/**
 * ProcessingSection
 * - Submits to backend
 * - Receives { status: "queued", job_id } and then polls /status/<job_id>
 * - On "finished", moves to Results
 */
export function ProcessingSection() {
  const { modelKey, videoSource, timeWindow, progress, setProgress, setResult, setStep, uploadId } = useWizardStore()
  const [error, setError] = useState<string | null>(null)
  const [isRetrying, setIsRetrying] = useState(false)
  const [detailedError, setDetailedError] = useState<string | null>(null)

  useEffect(() => {
    if (!modelKey || !videoSource) {
      setError("Missing required data. Please go back and try again.")
      return
    }

    if ((window as any).__bgProcessingStarted__) return
      ; (window as any).__bgProcessingStarted__ = true
    processMedia()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelKey, videoSource, timeWindow])

  async function processMedia() {
    setError(null)
    setDetailedError(null)
    setProgress(0)

    try {
      // Prefer direct backend; fall back to Next proxy if needed
      let usedBase = "http://localhost:5000"
      let jobInfo: { status: string; job_id?: string; job_uuid?: string } | null = null

      try {
        jobInfo = await submitViaEndpoint(
          `${usedBase}/process`,
          modelKey!,
          videoSource,
          {
            startSec: timeWindow?.startSec ?? 0,
            endSec: timeWindow?.endSec ?? 0,
          },
          uploadId,
        )

        console.log("jobin:", jobInfo);
      } catch (e) {
        // fallback -> Next API proxy
        usedBase = "/api/bg"
        jobInfo = await submitViaEndpoint(
          `${usedBase}/process`,
          modelKey!,
          videoSource,
          {
            startSec: timeWindow?.startSec ?? 0,
            endSec: timeWindow?.endSec ?? 0,
          },
          uploadId,
        )
      }

      if (!jobInfo || jobInfo.status !== "queued" || !jobInfo.job_id) {
        throw new Error("Failed to queue the job")
      }

      // Poll until finished
      const statusUrl = joinURL(usedBase, `status/${jobInfo.job_id}`)
      const pollIntervalMs = 1200
      let finishedPayload: any = null

      setProgress(1)

      while (true) {
        await sleep(pollIntervalMs)
        const st = await fetchJson(statusUrl)

        console.log("st:", st);


        if (typeof st.progress === "number") {
          const pct = Math.max(1, Math.min(100, Math.floor(st.progress)))
          setProgress(pct)
        }

        if (st.status === "finished" && st.result) {
          finishedPayload = st.result
          break
        }
        if (st.status === "failed" || st.error) {
          throw new Error(typeof st.error === "string" ? st.error : "Processing failed")
        }
      }

      // Stop simulated progress, jump to 100
      setProgress(100)
      await sleep(350)

      // Normalize media URL for the UI
      const absoluteMediaUrl = resolveOutputUrl(
        finishedPayload.output_url || finishedPayload.output_rel || "",
        usedBase
      )

      setResult({
        ok: true,
        jobId: jobInfo.job_id,
        modelUsed: finishedPayload.model_used,
        summary: finishedPayload.summary,
        formatted: finishedPayload.formatted ?? finishedPayload.moves_text,
        mediaUrl: absoluteMediaUrl
      } as any)
      setStep(5)
    } catch (err: any) {
      console.error("Processing error:", err)
      setError(err?.message || "Processing failed. Please try again.")
      setDetailedError(String(err))
    }
  }

  const handleRetry = () => {
    setIsRetrying(true)
    setTimeout(() => {
      setIsRetrying(false)
      processMedia()
    }, 700)
  }

  const handleBackToUpload = () => {
    setStep(3)
  }

  return (
    <div className="min-h-screen bg-white pt-20 pb-16 flex items-center justify-center">
      <div className="max-w-2xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: isRetrying ? 360 : 0 }}
            transition={{ duration: 2, repeat: isRetrying ? Number.POSITIVE_INFINITY : 0, ease: "linear" }}
            className="w-16 h-16 mx-auto mb-8"
          >
            <svg className="w-full h-full text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </motion.div>

          <h2 className="text-3xl md:text-4xl font-light text-gray-900 mb-4">Analyzing Your Board</h2>
          <p className="text-gray-600 text-lg mb-12">Analyzing your backgammon board and formatting moves…</p>

          <div className="w-full max-w-[560px] mx-auto mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Progress</span>
              <span className="text-sm font-medium text-gray-900">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              />
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6"
            >
              <div className="flex items-center justify-center mb-2">
                <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
                <span className="text-yellow-800 text-sm font-medium">{error}</span>
              </div>

              {detailedError && (
                <details className="mt-2 text-xs">
                  <summary className="cursor-pointer text-yellow-700">Technical details</summary>
                  <pre className="mt-2 p-2 bg-yellow-100 rounded overflow-auto max-h-32">
                    {detailedError}
                  </pre>
                </details>
              )}

              <div className="flex justify-center space-x-3 mt-4">
                <button
                  onClick={handleRetry}
                  disabled={isRetrying}
                  className="px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {isRetrying ? "Retrying..." : "Retry"}
                </button>

                <button
                  onClick={handleBackToUpload}
                  className="px-4 py:2 bg-gray-500 text-white text-sm font-medium rounded-lg hover:bg-gray-600 transition-colors duration-200"
                >
                  Back to Upload
                </button>
              </div>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-left max-w-md mx-auto"
          >
            <div className="space-y-3">
              <ProcessingStep label="Uploading media" completed={progress > 10} active={progress <= 10} />
              <ProcessingStep label="Detecting board layout" completed={progress > 30} active={progress > 10 && progress <= 30} />
              <ProcessingStep label="Identifying pieces" completed={progress > 60} active={progress > 30 && progress <= 60} />
              <ProcessingStep label="Analyzing moves" completed={progress > 85} active={progress > 60 && progress <= 85} />
              <ProcessingStep label="Generating transcript" completed={progress >= 100} active={progress > 85 && progress < 100} />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}

/* =========================
   helpers
   =========================== */

function joinURL(base: string, tail: string) {
  return `${base.replace(/\/+$/, "")}/${tail.replace(/^\/+/, "")}`
}

async function fetchJson(url: string) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

function mapModelToBackend(key: string): "general" | "black_red" | "green_blue" {
  const k = (key || "").toLowerCase()
  if (k === "blackred" || k === "black_red") return "black_red"
  if (k === "greenblue" || k === "green_blue") return "green_blue"
  return "general"
}

function resolveOutputUrl(output: string, baseEndpoint: string): string {
  if (!output) return output
  // already absolute?
  if (/^https?:\/\//i.test(output)) return output

  let backendBase: string

  // 1) if we know the backend base (http://localhost:5000 or your prod URL)
  if (baseEndpoint && /^https?:\/\//i.test(baseEndpoint)) {
    // use just the origin, ignore path (/process etc.)
    backendBase = new URL(baseEndpoint).origin.replace(/\/+$/, "") + "/"
  }
  // 2) NEXT_PUBLIC_BACKEND_BASE from .env, if set
  else if (process.env.NEXT_PUBLIC_BACKEND_BASE) {
    backendBase = process.env.NEXT_PUBLIC_BACKEND_BASE.replace(/\/+$/, "") + "/"
  }
  // 3) final fallback for local dev
  else {
    backendBase = "http://localhost:5000/"
  }

  return new URL(output.replace(/^\/+/, ""), backendBase).href
}

async function submitViaEndpoint(
  endpoint: string,
  modelKey: string,
  videoSource: VideoSource,
  time: { startSec: number; endSec: number },
  uploadId?: string | null,
) {
  const model = mapModelToBackend(modelKey)

  if (videoSource !== null && videoSource.kind === "youtube") {
    const payload = {
      model,
      video_url: videoSource.url,
      startSec: time.startSec,
      endSec: time.endSec,
      player1: "Player 1",
      player2: "Player 2",
      upload_id: uploadId,
    }

    if (videoSource.uploadId) {
      payload.upload_id = videoSource.uploadId
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const text = await res.text().catch(() => "")
      throw new Error(`HTTP error! status: ${res.status}${text ? `. ${text}` : ""}`)
    }
    return res.json()
  }

  // File/image path
  const form = new FormData()
  form.append("model", model)
  form.append("startSec", String(time.startSec))
  form.append("endSec", String(time.endSec))

  if (videoSource !== null && videoSource.file) {
    form.append("file", videoSource.file, videoSource.file.name)
  } else {
    throw new Error("Selected file is missing.")
  }

  const res = await fetch(endpoint, { method: "POST", body: form })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`HTTP error! status: ${res.status}${text ? `. ${text}` : ""}`)
  }
  return res.json()
}

function startSimulatedProgress(setProgress: (n: number) => void) {
  let p = 0
  setProgress(0)
  const id = setInterval(() => {
    const step = p < 50 ? rand(2, 6) : p < 70 ? rand(1, 3) : rand(1, 2)
    p = Math.min(p + step, 92)
    setProgress(p)
  }, 250)
  return () => clearInterval(id)
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

interface ProcessingStepProps {
  label: string
  completed: boolean
  active: boolean
}

function ProcessingStep({ label, completed, active }: ProcessingStepProps) {
  return (
    <div className="flex items-center space-x-3">
      <div
        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${completed ? "bg-green-500 border-green-500" : active ? "border-indigo-500 bg-indigo-50" : "border-gray-300"
          }`}
      >
        {completed && (
          <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        )}
        {active && !completed && (
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
            className="w-2 h-2 bg-indigo-500 rounded-full"
          />
        )}
      </div>
      <span className={`text-sm ${completed ? "text-green-700 font-medium" : active ? "text-indigo-700 font-medium" : "text-gray-500"}`}>
        {label}
      </span>
    </div>
  )
}
