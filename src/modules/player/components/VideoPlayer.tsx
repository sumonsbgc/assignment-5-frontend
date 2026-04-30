"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Hls from "hls.js";
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, Settings } from "lucide-react";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api/Api";
import { useAuthModal } from "@/stores/auth-modal-store";
import { useAuthStore } from "@/stores/auth-store";
import { Paywall } from "./Paywall";

interface VideoPlayerProps {
  contentType: "movie" | "episode";
  contentId: number;
  title?: string;
  onProgress?: (progress: number, completed: boolean) => void;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function VideoPlayer({ contentType, contentId, title, onProgress }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const openAuthModal = useAuthModal((s) => s.openAuthModal);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [manifestUrl, setManifestUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [needsPaywall, setNeedsPaywall] = useState(false);
  const [needsUserPlay, setNeedsUserPlay] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [levels, setLevels] = useState<{ height: number; bitrate: number }[]>([]);
  const [currentLevel, setCurrentLevel] = useState(-1);
  const [showQuality, setShowQuality] = useState(false);

  const controlsTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch manifest URL. If the backend rejects an anonymous viewer (401)
  // or a signed-in viewer without entitlement (403), surface the right
  // UX. The `attempt` counter lets the modal flow retry after sign-in.
  //
  // Refs hold the latest auth-modal handle so the effect deps stay
  // tight — including `openAuthModal` / `isAuthenticated` directly would
  // cause re-fetches whenever the modal store updates, which can pile up
  // into a request storm.
  const openAuthModalRef = useRef(openAuthModal);
  const isAuthenticatedRef = useRef(isAuthenticated);
  useEffect(() => { openAuthModalRef.current = openAuthModal; }, [openAuthModal]);
  useEffect(() => { isAuthenticatedRef.current = isAuthenticated; }, [isAuthenticated]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setNeedsPaywall(false);
    api
      .get<{ url: string }>(`/stream/${contentType}/${contentId}/manifest`)
      .then((data) => {
        if (cancelled) return;
        setManifestUrl(data.url);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const status = err instanceof ApiError ? err.status : 0;
        if (status === 401) {
          if (!isAuthenticatedRef.current) {
            setError("Sign in to watch this title.");
            openAuthModalRef.current({
              message: "Sign in to start watching.",
              onAuthenticated: () => setAttempt((n) => n + 1),
            });
          } else {
            setError("Your session expired. Please sign in again.");
          }
        } else if (status === 403) {
          // Authenticated but no entitlement — render the paywall instead
          // of an error message.
          setNeedsPaywall(true);
        } else if (status === 429) {
          setError("Too many requests — please wait a moment and try again.");
        } else {
          setError(err instanceof Error ? err.message : "Unable to play video");
        }
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [contentType, contentId, attempt]);

  // Initialize playback. Two paths:
  //   - HLS (.m3u8): use hls.js, surface variant levels for quality picker
  //   - MP4 / other native-playable formats: set src directly on the element
  // The seeded archive.org catalog returns direct MP4s; the worker-produced
  // catalog returns master.m3u8.
  useEffect(() => {
    if (!manifestUrl || !videoRef.current) return;

    const isHls = manifestUrl.includes(".m3u8");

    // Browsers block autoplay-with-sound unless the page has a recent
    // user gesture. When that happens we surface a big "Click to play"
    // overlay so the user knows to click — silently catching the promise
    // (the old behaviour) left them staring at a black screen.
    //
    // Also handle NotSupportedError separately: it fires when the browser
    // couldn't load any source (network failure, codec mismatch). Show
    // the underlying message so the user can see what's wrong rather
    // than a blank screen.
    const attemptPlay = (el: HTMLVideoElement) => {
      el.play()
        .then(() => setNeedsUserPlay(false))
        .catch((err: DOMException) => {
          if (err?.name === "NotAllowedError") {
            setNeedsUserPlay(true);
          } else if (err?.name === "NotSupportedError") {
            setError(
              "This video can't be played (format unsupported or source blocked).",
            );
          } else {
            setNeedsUserPlay(true);
          }
        });
    };

    if (!isHls) {
      videoRef.current.src = manifestUrl;
      // load() forces the browser to (re-)run the resource selection
      // algorithm immediately. Without it, src changes after the initial
      // mount can fail silently.
      videoRef.current.load();
      attemptPlay(videoRef.current);
      setLevels([]);
      return;
    }

    if (Hls.isSupported()) {
      const hls = new Hls({ maxBufferLength: 30, enableWorker: true });
      hlsRef.current = hls;
      hls.loadSource(manifestUrl);
      hls.attachMedia(videoRef.current);
      hls.on(Hls.Events.MANIFEST_PARSED, (_e, data) => {
        setLevels(data.levels.map((l) => ({ height: l.height, bitrate: l.bitrate })));
        if (videoRef.current) attemptPlay(videoRef.current);
      });
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) setError("Playback error. Please try again.");
      });
      return () => { hls.destroy(); hlsRef.current = null; };
    } else if (videoRef.current.canPlayType("application/vnd.apple.mpegurl")) {
      videoRef.current.src = manifestUrl;
      attemptPlay(videoRef.current);
    }
  }, [manifestUrl]);

  // Progress tracking (every 30s)
  useEffect(() => {
    if (!videoRef.current) return;
    const reportProgress = () => {
      const v = videoRef.current!;
      if (!v.duration) return;
      const progress = Math.floor(v.currentTime);
      const completed = v.currentTime / v.duration > 0.9;
      onProgress?.(progress, completed);
    };
    progressIntervalRef.current = setInterval(reportProgress, 30000);
    return () => { if (progressIntervalRef.current) clearInterval(progressIntervalRef.current); };
  }, [onProgress]);

  const togglePlay = useCallback(() => {
    if (!videoRef.current) return;
    // Without a src, calling play() throws NotSupportedError immediately.
    // Skip the click entirely until the manifest is wired into the element.
    if (!videoRef.current.currentSrc && !videoRef.current.src) return;
    if (videoRef.current.paused) {
      videoRef.current
        .play()
        .then(() => setNeedsUserPlay(false))
        .catch((err: DOMException) => {
          if (err?.name === "NotSupportedError") {
            setError("This video can't be played (format unsupported or source blocked).");
          }
        });
    } else {
      videoRef.current.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setMuted(videoRef.current.muted);
  }, []);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (videoRef.current) {
      videoRef.current.volume = v;
      videoRef.current.muted = v === 0;
      setMuted(v === 0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value);
    if (videoRef.current) videoRef.current.currentTime = t;
    setCurrentTime(t);
  };

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen();
    }
  }, []);

  const resetControlsTimeout = useCallback(() => {
    setShowControls(true);
    if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
    controlsTimeout.current = setTimeout(() => setShowControls(false), 3000);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center w-full aspect-video bg-black rounded-xl">
        <div className="h-10 w-10 rounded-full border-2 border-accent border-t-transparent animate-spin" />
      </div>
    );
  }

  if (needsPaywall) {
    return (
      <Paywall
        contentType={contentType}
        contentId={contentId}
        onRetry={() => setAttempt((n) => n + 1)}
      />
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center w-full aspect-video bg-black rounded-xl gap-3">
        <p className="text-white text-lg">Unable to play video</p>
        <p className="text-gray-400 text-sm">{error}</p>
      </div>
    );
  }

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video bg-black rounded-xl overflow-hidden group"
      onMouseMove={resetControlsTimeout}
      onMouseEnter={resetControlsTimeout}
      onClick={togglePlay}
    >
      <video
        ref={videoRef}
        className="w-full h-full"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={() => setCurrentTime(videoRef.current?.currentTime ?? 0)}
        onDurationChange={() => setDuration(videoRef.current?.duration ?? 0)}
        onError={() =>
          setError("This video can't be played (source returned an error).")
        }
        playsInline
        preload="metadata"
      />

      {/* Big play overlay when autoplay was blocked. Clicking it satisfies
          the user-gesture requirement so play() can succeed. */}
      {needsUserPlay && !playing && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            videoRef.current
              ?.play()
              .then(() => setNeedsUserPlay(false))
              .catch(() => {});
          }}
          className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/30 transition-colors group/play"
          aria-label="Play video"
        >
          <div className="flex items-center justify-center w-20 h-20 rounded-full bg-accent text-bg shadow-2xl scale-100 group-hover/play:scale-110 transition-transform">
            <Play size={36} className="fill-current ml-1" />
          </div>
        </button>
      )}

      {/* Controls overlay */}
      <div
        className={`absolute inset-0 flex flex-col justify-end transition-opacity duration-300 ${
          showControls ? "opacity-100" : "opacity-0"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-linear-to-t from-black/90 via-black/20 to-transparent px-4 pb-4 pt-16">
          {title && (
            <p className="text-white font-semibold mb-3 text-sm">{title}</p>
          )}

          {/* Progress bar */}
          <div className="flex items-center gap-3 mb-3">
            <span className="text-white text-xs tabular-nums">{formatTime(currentTime)}</span>
            <div className="relative flex-1 h-1 bg-white/30 rounded-full cursor-pointer">
              <div
                className="absolute top-0 left-0 h-full bg-accent rounded-full"
                style={{ width: `${progressPct}%` }}
              />
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={1}
                value={currentTime}
                onChange={handleSeek}
                className="absolute inset-0 opacity-0 cursor-pointer w-full"
              />
            </div>
            <span className="text-white text-xs tabular-nums">{formatTime(duration)}</span>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={togglePlay} className="text-white hover:text-accent transition-colors">
                {playing ? <Pause size={22} /> : <Play size={22} />}
              </button>
              <button onClick={toggleMute} className="text-white hover:text-accent transition-colors">
                {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-20 accent-accent cursor-pointer"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            <div className="flex items-center gap-2">
              {/* Quality selector */}
              {levels.length > 0 && (
                <div className="relative">
                  <button
                    onClick={() => setShowQuality((v) => !v)}
                    className="text-white hover:text-accent transition-colors"
                  >
                    <Settings size={18} />
                  </button>
                  {showQuality && (
                    <div className="absolute bottom-8 right-0 bg-black/90 rounded-lg p-2 min-w-30 border border-white/10">
                      <button
                        onClick={() => { hlsRef.current && (hlsRef.current.currentLevel = -1); setCurrentLevel(-1); setShowQuality(false); }}
                        className={`block w-full text-left px-3 py-1.5 text-sm rounded hover:bg-white/10 ${currentLevel === -1 ? "text-accent" : "text-white"}`}
                      >
                        Auto
                      </button>
                      {levels.map((l, i) => (
                        <button
                          key={i}
                          onClick={() => { hlsRef.current && (hlsRef.current.currentLevel = i); setCurrentLevel(i); setShowQuality(false); }}
                          className={`block w-full text-left px-3 py-1.5 text-sm rounded hover:bg-white/10 ${currentLevel === i ? "text-accent" : "text-white"}`}
                        >
                          {l.height}p
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <button onClick={toggleFullscreen} className="text-white hover:text-accent transition-colors">
                {fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Center play indicator */}
      {!playing && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-black/50 rounded-full p-5">
            <Play size={32} className="text-white fill-white ml-1" />
          </div>
        </div>
      )}
    </div>
  );
}
