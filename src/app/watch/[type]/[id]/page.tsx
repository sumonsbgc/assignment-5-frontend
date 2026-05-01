"use client";

import { use, useCallback } from "react";
import { VideoPlayer } from "@/modules/player/components/VideoPlayer";
import { api } from "@/lib/api";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface PageProps {
  params: Promise<{ type: string; id: string }>;
}

export default function WatchPage({ params }: PageProps) {
  const { type, id } = use(params);
  const contentId = parseInt(id);
  const contentType = type === "episode" ? "episode" : "movie";

  const handleProgress = useCallback(
    async (progress: number, completed: boolean) => {
      try {
        await api.post("/history/progress", {
          ...(contentType === "movie" ? { movieId: contentId } : { episodeId: contentId }),
          progress,
          completed,
        });
      } catch {
        // silently ignore progress errors
      }
    },
    [contentType, contentId]
  );

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <div className="px-4 py-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm"
        >
          <ArrowLeft size={16} />
          Back
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center px-4 pb-8">
        <div className="w-full max-w-5xl">
          <VideoPlayer
            contentType={contentType}
            contentId={contentId}
            onProgress={handleProgress}
          />
        </div>
      </div>
    </div>
  );
}
