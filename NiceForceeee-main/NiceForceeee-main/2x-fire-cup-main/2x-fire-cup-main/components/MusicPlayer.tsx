"use client";

import { useEffect, useRef, useState } from "react";

const VIDEO_ID = "htOgEJWTI0o";

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string | HTMLElement,
        options: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  setVolume: (volume: number) => void;
  unMute: () => void;
  destroy: () => void;
}

export default function MusicPlayer() {
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pausedTimeRef = useRef<number | null>(null);
  const [isOn, setIsOn] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;
    pausedTimeRef.current = null;

    const createPlayer = () => {
      if (!isMounted || !containerRef.current || !window.YT?.Player || playerRef.current) {
        return;
      }

      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId: VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          playlist: VIDEO_ID,
          modestbranding: 1,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            if (!isMounted) return;
            event.target.unMute();
            event.target.setVolume(60);
            event.target.seekTo(0, true);
            setIsReady(true);
          },
          onStateChange: (event) => {
            if (!isMounted) return;
            const PLAYING = window.YT?.PlayerState?.PLAYING ?? 1;
            const ENDED = window.YT?.PlayerState?.ENDED ?? 0;

            if (event.data === PLAYING) {
              setIsOn(true);
            } else if (event.data === ENDED) {
              pausedTimeRef.current = 0;
              setIsOn(false);
            } else {
              setIsOn(false);
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      createPlayer();
    } else {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        createPlayer();
      };

      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        tag.async = true;
        document.body.appendChild(tag);
      }
    }

    return () => {
      isMounted = false;
      pausedTimeRef.current = null;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, []);

  const toggleMusic = () => {
    const player = playerRef.current;
    if (!player) return;

    if (isOn) {
      try {
        const current = player.getCurrentTime();
        if (typeof current === "number" && !Number.isNaN(current) && current >= 0) {
          pausedTimeRef.current = current;
        }
        player.pauseVideo();
      } catch {
        // Ignoră
      }
      setIsOn(false);
    } else {
      try {
        player.unMute();
        player.setVolume(60);
        if (typeof pausedTimeRef.current === "number" && pausedTimeRef.current > 0) {
          player.seekTo(pausedTimeRef.current, true);
        } else {
          player.seekTo(0, true);
        }
        player.playVideo();
        setIsOn(true);
      } catch {
        setIsOn(false);
      }
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div
        ref={containerRef}
        className="pointer-events-none fixed bottom-0 right-0 -z-50 h-px w-px opacity-0"
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={toggleMusic}
        disabled={!isReady}
        aria-pressed={isOn}
        className={`rounded-full border px-4 py-2 text-xs font-bold backdrop-blur-md transition duration-200 active:scale-95 disabled:opacity-60 ${
          isOn
            ? "border-cyan-200 bg-sky-700/95 text-white shadow-[0_0_26px_rgba(56,189,248,0.75),inset_0_0_16px_rgba(125,211,252,0.35)]"
            : "border-cyan-300/70 bg-sky-950/90 text-sky-100 shadow-[0_0_18px_rgba(56,189,248,0.45),inset_0_0_12px_rgba(56,189,248,0.2)] hover:border-cyan-200 hover:bg-sky-900/90 hover:text-white hover:shadow-[0_0_26px_rgba(56,189,248,0.7),inset_0_0_16px_rgba(56,189,248,0.3)]"
        }`}
      >
        Muzică: {isOn ? "ON" : "OFF"}
      </button>
    </div>
  );
}
