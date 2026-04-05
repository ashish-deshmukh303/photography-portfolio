"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cloudinaryVideoStream, cloudinaryVideoThumbnail } from "@/lib/cloudinaryUrl";
import { formatDuration } from "@/lib/formatDuration";

export default function VideoPlayer({
  videoUrl,
  autoPlay = false,
  className = "",
  title = "",
}) {
  const videoRef = useRef(null);
  const wrapRef = useRef(null);
  const hideControlsTimer = useRef(null);
  const [playing, setPlaying] = useState(autoPlay);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffering, setBuffering] = useState(false);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  const streamSrc = useMemo(
    () => cloudinaryVideoStream(videoUrl),
    [videoUrl]
  );
  const poster = useMemo(
    () => cloudinaryVideoThumbnail(videoUrl),
    [videoUrl]
  );

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    setPlaying(autoPlay);
    if (autoPlay) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [autoPlay, streamSrc]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = volume;
    v.muted = muted;
  }, [volume, muted]);

  const scheduleHideControls = useCallback(() => {
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    hideControlsTimer.current = setTimeout(() => {
      if (playing && typeof window !== "undefined" && window.innerWidth < 768) {
        setShowControls(false);
      }
    }, 2500);
  }, [playing]);

  useEffect(() => {
    return () => {
      if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    };
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const onTimeUpdate = () => {
    const v = videoRef.current;
    if (v) setCurrent(v.currentTime);
  };

  const onLoadedMeta = () => {
    const v = videoRef.current;
    if (v) setDuration(v.duration || 0);
  };

  const seek = (ratio) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    v.currentTime = Math.max(0, Math.min(duration, ratio * duration));
  };

  const toggleFullscreen = async () => {
    const el = wrapRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.();
      setFullscreen(true);
    } else {
      await document.exitFullscreen?.();
      setFullscreen(false);
    }
  };

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const onKeyDown = (e) => {
    const v = videoRef.current;
    if (e.code === "Space") {
      e.preventDefault();
      togglePlay();
    } else if (e.code === "ArrowLeft") {
      e.preventDefault();
      if (v) v.currentTime = Math.max(0, v.currentTime - 5);
    } else if (e.code === "ArrowRight") {
      e.preventDefault();
      if (v) v.currentTime = Math.min(duration, v.currentTime + 5);
    } else if (e.key.toLowerCase() === "m") {
      e.preventDefault();
      setMuted((m) => !m);
    } else if (e.key.toLowerCase() === "f") {
      e.preventDefault();
      toggleFullscreen();
    }
  };

  const progress = duration ? current / duration : 0;

  return (
    <div
      ref={wrapRef}
      className={`relative overflow-hidden rounded-lg bg-black ${className}`}
      tabIndex={0}
      role="group"
      aria-label={title || "Video player"}
      onKeyDown={onKeyDown}
      onClick={() => {
        if (typeof window !== "undefined" && window.innerWidth < 768) {
          setShowControls((s) => !s);
          scheduleHideControls();
        }
      }}
    >
      <video
        ref={videoRef}
        className="max-h-[80vh] w-full bg-black object-contain"
        src={streamSrc}
        poster={poster}
        playsInline
        preload="metadata"
        controls={false}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMeta}
        onWaiting={() => setBuffering(true)}
        onPlaying={() => {
          setBuffering(false);
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onClick={(e) => {
          e.stopPropagation();
          togglePlay();
        }}
      />

      {buffering && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
          <Loader2 className="h-10 w-10 animate-spin text-accent" />
        </div>
      )}

      <div
        className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-3 pb-3 pt-10 transition-opacity duration-200 md:opacity-100 ${
          showControls ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            className="rounded-full bg-white/10 p-2 text-foreground transition-colors hover:bg-accent/30"
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <span className="text-xs tabular-nums text-foreground/90">
            {formatDuration(current)} / {formatDuration(duration)}
          </span>
          <div className="mx-2 flex flex-1 items-center">
            <input
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={progress}
              onChange={(e) => seek(Number(e.target.value))}
              className="video-range w-full"
              aria-label="Seek"
              style={{
                background: `linear-gradient(to right, #c9a84c 0%, #c9a84c ${
                  progress * 100
                }%, rgba(245,240,235,0.25) ${progress * 100}%, rgba(245,240,235,0.25) 100%)`,
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="rounded-full p-2 text-foreground hover:bg-white/10"
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              const val = Number(e.target.value);
              setVolume(val);
              if (val > 0) setMuted(false);
            }}
            className="video-range hidden w-20 sm:block"
            aria-label="Volume"
          />
          <button
            type="button"
            onClick={toggleFullscreen}
            className="rounded-full p-2 text-foreground hover:bg-white/10"
            aria-label="Fullscreen"
          >
            {fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}
