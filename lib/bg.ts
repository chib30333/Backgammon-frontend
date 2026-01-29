// lib/bg.ts
export interface ProcessResponse {
  status: 'queued' | 'processing' | 'success' | 'failed';
  job_id?: string;
  progress?: number;
  result?: any;
  error?: string;
}

export interface UploadMediaResponse {
  status: "uploaded" | "error";
  upload_id?: string;
  duration?: number;
  message?: string;
}

export async function uploadMediaForYoutube(url: string): Promise<UploadMediaResponse> {
  const res = await fetch("/api/bg/upload-media", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ youtube_url: url }),
  });

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    // ignore parse errors
  }

  console.log("upload-media", res.status, data);
  
  if (!res.ok) {
    let msg = `Failed to upload media: ${res.status}`;
    try {
      const data = await res.json();
      if (data?.message) msg += ` - ${data.message}`;
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(msg);
  }
  return res.json();
}


export interface UploadResponse {
  status: string;
  upload_id?: string;
  filename?: string;
  is_video?: boolean;
  message?: string;
}

export async function uploadMediaFile(file: File): Promise<UploadResponse> {
  const form = new FormData()
  form.append("file", file)

  const res = await fetch(`/api/bg/upload`, {
    method: "POST",
    body: form,
  })
  console.log(res)

  if (!res.ok) {
    throw new Error(`Failed to upload file (HTTP ${res.status})`)
  }

  return res.json()
}

export async function submitProcessingJob(formData: FormData): Promise<ProcessResponse> {
  const res = await fetch('/api/bg/process', {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('Failed to submit processing job');
  return res.json();
}

export async function fetchJobStatus(jobId: string): Promise<ProcessResponse> {
  const res = await fetch(`/api/bg/status/${jobId}`);
  if (!res.ok) throw new Error('Failed to fetch job status');
  return res.json();
}
