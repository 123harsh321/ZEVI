import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';

export default function HeroScrollVideo() {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const phase1Ref = useRef(null);
  const phase2Ref = useRef(null);
  const progressBarRef = useRef(null);

  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const rafRef = useRef(null);

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container) return;

    const handleReady = () => {
      setIsReady(true);
      video.pause();
    };

    if (video.readyState >= 2) {
      handleReady();
    } else {
      video.addEventListener('loadeddata', handleReady);
      video.addEventListener('loadedmetadata', handleReady);
    }

    const updateOverlays = (p) => {
      // Milestone 1 (0% - 28%): Minimal scroll indicator
      if (phase1Ref.current) {
        const op1 = p <= 0.16 ? 1 : p <= 0.28 ? 1 - (p - 0.16) / 0.12 : 0;
        const y1 = p <= 0.28 ? -p * 40 : -12;
        phase1Ref.current.style.opacity = String(Math.max(0, op1));
        phase1Ref.current.style.transform = `translate3d(0, ${y1}px, 0)`;
      }

      // Milestone 2 (32% - 88%): "ZEVI" + "DRESS YOUR MOOD" in white matching brand mark
      if (phase2Ref.current) {
        const op2 =
          p < 0.28
            ? 0
            : p < 0.42
              ? (p - 0.28) / 0.14
              : p <= 0.85
                ? 1
                : p <= 0.96
                  ? 1 - (p - 0.85) / 0.11
                  : 0;
        const y2 = p < 0.42 ? (1 - Math.max(0, p - 0.28) / 0.14) * 24 : 0;
        phase2Ref.current.style.opacity = String(Math.max(0, op2));
        phase2Ref.current.style.transform = `translate3d(0, ${y2}px, 0)`;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${(p * 100).toFixed(2)}%`;
      }
    };

    const tick = () => {
      const rect = container.getBoundingClientRect();
      const scrollable = Math.max(1, container.offsetHeight - window.innerHeight);
      const rawProgress = Math.min(1, Math.max(0, -rect.top / scrollable));
      targetProgressRef.current = rawProgress;

      // Silky exponential lerp (0.085) for jitter-free forward & backward scrubbing
      const delta = targetProgressRef.current - smoothProgressRef.current;
      if (Math.abs(delta) > 0.0001) {
        smoothProgressRef.current += delta * 0.085;
      } else {
        smoothProgressRef.current = targetProgressRef.current;
      }

      const p = smoothProgressRef.current;
      updateOverlays(p);

      if (video.duration && !Number.isNaN(video.duration)) {
        const targetTime = p * video.duration;
        if (!video.seeking && Math.abs(video.currentTime - targetTime) > 0.003) {
          video.currentTime = Math.max(0, Math.min(video.duration, targetTime));
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      video.removeEventListener('loadeddata', handleReady);
      video.removeEventListener('loadedmetadata', handleReady);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative h-[360vh] w-full bg-[#EAE8E3]"
      aria-label="ZEVI Hero Experience"
    >
      {/* Sticky Full-Viewport Frame */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#EAE8E3]">
        {/* Subtle Loader State while Video Metadata Buffers */}
        {!isReady && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#EAE8E3] text-[#111111]">
            <span className="font-[var(--font-display)] text-4xl font-bold tracking-[0.22em] uppercase animate-pulse">
              ZEVI
            </span>
            <span className="mt-3 text-[10px] tracking-[0.24em] uppercase text-[#6B6963]">
              LOADING STUDIO ARCHIVE...
            </span>
          </div>
        )}

        {/* Scrubbed Hero Video */}
        <video
          ref={videoRef}
          src="/videos/hero-scroll.mp4"
          muted
          playsInline
          preload="auto"
          className="h-full w-full object-cover object-center will-change-transform"
        />

        {/* Soft Editorial Vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#111111]/15 via-transparent to-[#111111]/35" />

        {/* MILESTONE 1 (0% - 28%): Clean Scroll Indicator Only */}
        <div
          ref={phase1Ref}
          className="pointer-events-none absolute inset-x-0 bottom-12 z-10 flex flex-col items-center justify-center px-4 text-center will-change-transform"
        >
          <div className="flex items-center gap-2 px-4 py-2 bg-[#EAE8E3]/75 backdrop-blur-sm border border-[#111111]/12 text-[10px] font-semibold tracking-[0.24em] uppercase text-[#111111]">
            <span>SCROLL TO EXPLORE</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
          </div>
        </div>

        {/* MILESTONE 2: Exact ZEVI Geometric Wordmark + "DRESS YOUR MOOD" in White */}
        <div
          ref={phase2Ref}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center will-change-transform"
        >
          <svg
            viewBox="0 0 640 120"
            className="w-[260px] sm:w-[400px] md:w-[500px] h-auto text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
            fill="currentColor"
            aria-label="ZEVI"
          >
            {/* Z */}
            <path d="M12 14 H178 L178 36 L60 94 H178 V112 H10 V90 L128 32 H12 Z" />
            {/* E (3 horizontal bars matching ZEVI brand mark) */}
            <rect x="210" y="14" width="144" height="22" />
            <rect x="210" y="52" width="144" height="22" />
            <rect x="210" y="90" width="144" height="22" />
            {/* V */}
            <path d="M380 14 H410 L466 86 L522 14 H552 L476 112 H456 Z" />
            {/* I */}
            <rect x="582" y="14" width="28" height="98" />
          </svg>
          <p className="mt-5 text-sm sm:text-lg md:text-xl font-normal tracking-[0.44em] uppercase text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)]">
            DRESS YOUR MOOD
          </p>
        </div>

        {/* Scroll Progress Hairline at Bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#111111]/15 z-20">
          <div
            ref={progressBarRef}
            className="h-full bg-[#111111]"
            style={{ width: '0%' }}
          />
        </div>
      </div>
    </section>
  );
}
