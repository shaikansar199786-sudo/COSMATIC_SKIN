"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Play, Pause, Volume2, VolumeX, Sparkles, CheckCircle2 } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { Reveal } from "@/components/ui/Reveal";

export function BrandStoryVideo({ content }: { content?: any } = {}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const headline = content?.headline || "Empowering Skin, Naturally Calibrated";
  const paragraph =
    content?.paragraph ||
    `At ${siteConfig.name}, we believe true radiance is rooted in biological harmony. Our mission is to create high-potency, barrier-first formulas powered by Rice Ferment, cosmetic-grade PDRN, and bio-identical Ceramides that nurture your natural beauty while protecting against tropical heat, humidity, and pollution.`;
  const videoSrc = content?.videoUrl || "/videos/reel-2.mp4";
  const posterSrc =
    content?.posterUrl ||
    content?.image ||
    "/images/ozelis-k-beauty-banner.webp";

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
            videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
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
    video.play().then(() => setIsPlaying(true)).catch(() => {});
  }, [shouldLoadVideo, videoSrc]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <section
      className="w-full relative overflow-hidden bg-white text-ink border-y border-line/60 py-12 sm:py-16 md:py-20 lg:py-24"
      aria-label="Brand Philosophy and Video"
    >
      {/* Full-width container with centered max-w-7xl content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Left Column: Brand Story & Philosophy (Smooth slide in from left) */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6">
            <Reveal direction="left" duration={700}>
              <div className="space-y-5 sm:space-y-6">
                <h2 className="font-heading text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-ink leading-[1.15]">
                  {headline}
                </h2>

                <p className="text-xs sm:text-sm md:text-base text-ink/80 leading-relaxed font-normal">
                  {paragraph}
                </p>

                {/* Benefit Checkpoints with Gold Checks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs text-ink/90 font-medium">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-gold-dark shrink-0" />
                    <span className="text-ink">100% Vegan & Cruelty-Free</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-gold-dark shrink-0" />
                    <span className="text-ink">Non-Comedogenic & pH 5.5</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-gold-dark shrink-0" />
                    <span className="text-ink">Rice Water & Multi-Peptides</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-gold-dark shrink-0" />
                    <span className="text-ink">Zero White Cast Sun Fluid</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/about"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#122418] text-gold-light border border-gold/40 px-8 py-3 text-xs sm:text-sm font-bold shadow-md hover:bg-gold hover:text-ink hover:border-gold-dark hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    <span>Read More</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Active Video Player (Smooth slide in from right) */}
          <div className="lg:col-span-6">
            <Reveal direction="right" duration={700}>
              <div
                ref={containerRef}
                className="group relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] rounded-3xl overflow-hidden border-2 border-gold/40 bg-black shadow-gold"
              >
                {/* HTML5 Video Player (lazy-loaded on viewport entry) */}
                <video
                  ref={videoRef}
                  src={shouldLoadVideo ? videoSrc : undefined}
                  poster={posterSrc}
                  autoPlay={shouldLoadVideo}
                  loop
                  muted={isMuted}
                  playsInline
                  preload="none"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Video Overlay Controls */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 pointer-events-none" />

                {/* Bottom Video Bar */}
                <div className="absolute bottom-4 inset-x-4 flex items-center justify-between text-white z-20">
                  <div className="flex items-center gap-2">
                    {/* Play / Pause Toggle Button */}
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 backdrop-blur-md text-white border border-gold/40 hover:bg-gold transition-all shadow-md active:scale-95"
                      aria-label={isPlaying ? "Pause video" : "Play video"}
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4 fill-white" />
                      ) : (
                        <Play className="h-4 w-4 fill-white ml-0.5" />
                      )}
                    </button>

                    {/* Mute / Unmute Button */}
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 backdrop-blur-md text-white border border-gold/40 hover:bg-gold transition-all shadow-md active:scale-95"
                      aria-label={isMuted ? "Unmute sound" : "Mute sound"}
                    >
                      {isMuted ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {/* Subtitle Badge */}
                  <div className="bg-black/60 backdrop-blur-md px-3.5 py-1 rounded-full text-[11px] font-semibold text-gold-light border border-gold/40">
                    <span>The OZELIS Daily Ritual</span>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
