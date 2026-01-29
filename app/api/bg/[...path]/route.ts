// app/api/bg/[...path]/route.ts
import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const BACKEND =
  process.env.BG_BACKEND_URL ||
  process.env.BACKEND_URL ||
  "https://dionne-unfeasted-stupendously.ngrok-free.dev" ||
  "http://127.0.0.1:5000"

// Ensure exactly one slash when joining
function joinURL(base: string, tail: string) {
  return `${base.replace(/\/+$/,"")}/${tail.replace(/^\/+/,"")}`
}

// Turn relative URLs ("/job/abc/file.mp4") into absolute backend URLs
function absolutize(url: unknown, base: string): unknown {
  if (typeof url !== "string" || !url) return url
  if (/^https?:\/\//i.test(url)) return url
  return joinURL(base, url)
}

// --- Preflight (helps with dev CORS) ---
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  })
}

// --- POST: forward JSON/multipart/other to backend ---
export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> }  // Next 15: params is a Promise
) {
  try {
    const { path } = await ctx.params
    const tail = path?.length ? `/${path.join("/")}` : "/process"
    const target = joinURL(BACKEND, tail)

    const ct = req.headers.get("content-type") || ""
    let upstream: Response

    if (ct.includes("application/json")) {
      const json = await req.json()
      upstream = await fetch(target, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(json),
      })
    } else if (ct.includes("multipart/form-data")) {
      const formData = await req.formData()
      upstream = await fetch(target, { method: "POST", body: formData })
    } else {
      const buf = await req.arrayBuffer()
      upstream = await fetch(target, {
        method: "POST",
        headers: { "Content-Type": ct || "application/octet-stream" },
        body: buf,
      })
    }

    const respCT = upstream.headers.get("content-type") || "application/octet-stream"

    // If backend returned JSON, normalize/absolutize media URLs
    if (respCT.toLowerCase().includes("application/json")) {
      const data = await upstream.json()
      if (data && typeof data === "object") {
        if (data.output_url) data.output_url = absolutize(data.output_url, BACKEND)
        if (data.mediaUrl) data.mediaUrl = absolutize(data.mediaUrl, BACKEND)
        if (data.output_url && !data.media_url) data.media_url = data.output_url
      }
      return NextResponse.json(data, { status: upstream.status })
    }

    // Non-JSON passthrough
    return new NextResponse(await upstream.arrayBuffer(), {
      status: upstream.status,
      headers: { "Content-Type": respCT },
    })
  } catch (err: any) {
    return NextResponse.json(
      { status: "error", message: String(err?.message || err) },
      { status: 500 }
    )
  }
}

// --- GET: passthrough for health/static/etc ---
export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> }
) {
  const { path } = await ctx.params
  const tail = path?.length ? `/${path.join("/")}` : "/"
  const target = joinURL(BACKEND, tail)
  const upstream = await fetch(target)
  const ct = upstream.headers.get("content-type") || "application/octet-stream"

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers: { "Content-Type": ct },
  })
}
