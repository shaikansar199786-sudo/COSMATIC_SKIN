"use client";

import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";

interface AboutCompanyVideoProps {
  videoUrl?: string;
  posterUrl?: string;
  badgeText?: string;
}

export function AboutCompanyVideo({
  videoUrl = "/videos/reel-2.mp4",
  posterUrl = "/images/ozelis-cloud-cream-banner.webp",
  badgeText = "Inside OZELIS Botanicals",
}: AboutCompanyVideoProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadVideo(true);
          if (videoRef.current && videoRef.current.src) {
            videoRef.current.defaultMuted = true;
            videoRef.current.muted = true;
            videoRef.current
              .play()
              .then(() => setIsPlaying(true))
              .catch(() => {});
          }
        } else if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.2, rootMargin: "150px 0px" }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldLoadVideo || !videoRef.current) return;
    const video = videoRef.current;
    video.defaultMuted = true;
    video.muted = true;
    video
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {});
  }, [shouldLoadVideo, videoUrl]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <div
      ref={containerRef}
      className="group relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] rounded-3xl overflow-hidden border border-gold/40 bg-moss-dark shadow-card"
    >
      <video
        ref={videoRef}
        src={shouldLoadVideo ? videoUrl : undefined}
        poster={posterUrl}
        autoPlay={shouldLoadVideo}
        loop
        muted={isMuted}
        playsInline
        preload="none"
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20 pointer-events-none" />

      <div className="absolute bottom-4 inset-x-4 flex items-center justify-between text-white z-20">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 backdrop-blur-md text-white border border-gold/40 hover:bg-gold hover:text-ink transition-all shadow-md active:scale-95"
            aria-label={isPlaying ? "Pause video" : "Play video"}
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 backdrop-blur-md text-white border border-gold/40 hover:bg-gold hover:text-ink transition-all shadow-md active:scale-95"
            aria-label={isMuted ? "Unmute sound" : "Mute sound"}
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[11px] font-semibold text-gold-light border border-gold/40">
          <span>{badgeText}</span>
        </div>
      </div>
    </div>
  );
}

