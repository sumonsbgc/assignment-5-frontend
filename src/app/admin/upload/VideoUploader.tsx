"use client";

import { useState, useRef } from "react";
import { Upload, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { api } from "@/lib/api/Api";
import { Button } from "@/components/ui/button";

// 10 MiB parts — well above R2/S3's 5 MiB minimum and reasonable for retries.
const PART_SIZE = 10 * 1024 * 1024;
const MAX_PARALLEL = 4;

type InitResponse = { uploadId: string; key: string; urls: string[] };
type CompleteResponse = { jobId: number; status: string };
type JobStatusResponse = {
  data: {
    id: number;
    status: "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED";
    errorMessage: string | null;
    outputPrefix: string | null;
  };
};

type ContentType = "movie" | "episode";

type UiState =
  | { phase: "idle" }
  | { phase: "uploading"; uploadedBytes: number; totalBytes: number }
  | { phase: "transcoding"; jobId: number; status: string }
  | { phase: "done"; jobId: number; outputPrefix: string | null }
  | { phase: "error"; message: string };

async function putPartWithRetry(url: string, blob: Blob, attempts = 3): Promise<string> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { method: "PUT", body: blob });
      if (!res.ok) throw new Error(`Part PUT failed: ${res.status}`);
      const etag = res.headers.get("ETag");
      if (!etag) throw new Error("Missing ETag from R2 response");
      return etag.replace(/"/g, "");
    } catch (err) {
      lastErr = err;
      // Linear backoff is fine for upload retries; exponential is overkill.
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
  }
  throw lastErr;
}

export function VideoUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [contentType, setContentType] = useState<ContentType>("movie");
  const [contentId, setContentId] = useState<string>("");
  const [state, setState] = useState<UiState>({ phase: "idle" });
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const reset = () => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = null;
    setState({ phase: "idle" });
    setFile(null);
  };

  const handleUpload = async () => {
    if (!file) return;
    const id = parseInt(contentId, 10);
    if (!id) {
      setState({ phase: "error", message: "Enter a valid content ID" });
      return;
    }

    try {
      const partCount = Math.ceil(file.size / PART_SIZE);
      setState({ phase: "uploading", uploadedBytes: 0, totalBytes: file.size });

      const init = await api.post<InitResponse>("/admin/upload/video/init", {
        filename: file.name,
        contentType,
        contentId: id,
        fileSize: file.size,
        mimeType: file.type || "video/mp4",
        partCount,
      });

      const { uploadId, key, urls } = init;

      // Upload parts in parallel, but capped — too many concurrent PUTs starve
      // the browser's connection pool and slow the overall transfer.
      let uploaded = 0;
      const parts: Array<{ PartNumber: number; ETag: string }> = new Array(partCount);

      const queue = Array.from({ length: partCount }, (_, i) => i);
      const workers = Array.from({ length: Math.min(MAX_PARALLEL, partCount) }, async () => {
        while (queue.length > 0) {
          const idx = queue.shift();
          if (idx === undefined) break;
          const start = idx * PART_SIZE;
          const end = Math.min(start + PART_SIZE, file.size);
          const blob = file.slice(start, end);
          const etag = await putPartWithRetry(urls[idx], blob);
          parts[idx] = { PartNumber: idx + 1, ETag: etag };
          uploaded += end - start;
          setState({ phase: "uploading", uploadedBytes: uploaded, totalBytes: file.size });
        }
      });
      await Promise.all(workers);

      const completion = await api.post<CompleteResponse>("/admin/upload/video/complete", {
        uploadId,
        key,
        contentType,
        contentId: id,
        parts,
      });

      const jobId = completion.jobId;
      setState({ phase: "transcoding", jobId, status: "QUEUED" });

      // Poll status every 5s until terminal. Worker progress is on BullMQ; we
      // surface DB-level status (QUEUED/PROCESSING/COMPLETED/FAILED) here.
      pollRef.current = setInterval(async () => {
        try {
          const res = await api.get<JobStatusResponse>(`/admin/upload/${jobId}/status`);
          const job = res.data;
          if (!job) return;
          if (job.status === "COMPLETED") {
            if (pollRef.current) clearInterval(pollRef.current);
            setState({ phase: "done", jobId: job.id, outputPrefix: job.outputPrefix });
          } else if (job.status === "FAILED") {
            if (pollRef.current) clearInterval(pollRef.current);
            setState({ phase: "error", message: job.errorMessage ?? "Transcoding failed" });
          } else {
            setState({ phase: "transcoding", jobId: job.id, status: job.status });
          }
        } catch {
          // transient — keep polling
        }
      }, 5000);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setState({ phase: "error", message });
    }
  };

  return (
    <div className="flex flex-col gap-4 p-6 rounded-xl bg-bg-secondary border border-border">
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-text-secondary">Content Type</span>
          <select
            className="px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-text-primary"
            value={contentType}
            onChange={(e) => setContentType(e.target.value as ContentType)}
            disabled={state.phase !== "idle"}
          >
            <option value="movie">Movie</option>
            <option value="episode">Episode</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-text-secondary">Content ID</span>
          <input
            type="number"
            className="px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-text-primary"
            value={contentId}
            onChange={(e) => setContentId(e.target.value)}
            placeholder="e.g. 42"
            disabled={state.phase !== "idle"}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm">
        <span className="text-text-secondary">Video File</span>
        <input
          type="file"
          accept="video/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          disabled={state.phase !== "idle"}
          className="text-text-primary text-sm file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-accent file:text-white file:cursor-pointer"
        />
        {file && (
          <span className="text-xs text-text-muted">
            {file.name} — {(file.size / (1024 * 1024)).toFixed(1)} MiB
          </span>
        )}
      </label>

      {state.phase === "idle" && (
        <Button onClick={handleUpload} disabled={!file || !contentId} className="w-fit">
          <Upload size={16} />
          Start Upload
        </Button>
      )}

      {state.phase === "uploading" && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-text-secondary text-sm">
            <Loader2 size={16} className="animate-spin" />
            Uploading {(state.uploadedBytes / (1024 * 1024)).toFixed(1)} /{" "}
            {(state.totalBytes / (1024 * 1024)).toFixed(1)} MiB
          </div>
          <div className="h-2 w-full bg-bg-tertiary rounded-full overflow-hidden">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${(state.uploadedBytes / state.totalBytes) * 100}%` }}
            />
          </div>
        </div>
      )}

      {state.phase === "transcoding" && (
        <div className="flex items-center gap-2 text-text-secondary text-sm">
          <Loader2 size={16} className="animate-spin" />
          Transcoding (job #{state.jobId}) — status: {state.status}
        </div>
      )}

      {state.phase === "done" && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-success">
            <CheckCircle2 size={20} />
            <span className="font-semibold">Video ready</span>
            <span className="text-text-muted text-sm">(job #{state.jobId})</span>
          </div>
          {state.outputPrefix && (
            <code className="text-xs text-text-muted bg-bg-tertiary px-2 py-1 rounded">
              {state.outputPrefix}/master.m3u8
            </code>
          )}
          <Button variant="outline" size="sm" onClick={reset} className="w-fit">
            Upload Another
          </Button>
        </div>
      )}

      {state.phase === "error" && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-error">
            <XCircle size={20} />
            <span className="font-semibold">Upload failed</span>
          </div>
          <p className="text-sm text-text-secondary">{state.message}</p>
          <Button variant="outline" size="sm" onClick={reset} className="w-fit">
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}
