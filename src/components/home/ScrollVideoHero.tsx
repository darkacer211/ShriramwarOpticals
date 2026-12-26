"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";

const TOTAL_FRAMES = 78;
const FRAME_VERSION = "v=bvai4k";
const getFrameSrc = (index: number) =>
  `/frames/frame_${String(Math.min(TOTAL_FRAMES, Math.max(1, index))).padStart(
    4,
    "0"
  )}.webp?${FRAME_VERSION}`;

type DrawableFrame = ImageBitmap | HTMLImageElement;

function isDrawableReady(frame: DrawableFrame | null): frame is DrawableFrame {
  if (!frame) return false;
  if ("width" in frame && !(frame instanceof HTMLImageElement)) {
    return frame.width > 0 && frame.height > 0;
  }
  return frame.complete && frame.naturalWidth > 0;
}

function getFrameSize(frame: DrawableFrame): { w: number; h: number } {
  if (frame instanceof HTMLImageElement) {
    return { w: frame.naturalWidth, h: frame.naturalHeight };
  }
  return { w: frame.width, h: frame.height };
}

export function ScrollVideoHero() {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const outroWrapRef = useRef<HTMLDivElement>(null);
  const outroMaskRef = useRef<HTMLSpanElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastMaskKeyRef = useRef("");
  const framesRef = useRef<Array<DrawableFrame | null>>(
    Array.from({ length: TOTAL_FRAMES }, () => null)
  );
  const currentProgressRef = useRef(0);
  const drawnFloatRef = useRef(-1);

  const [canvasReady, setCanvasReady] = useState(false);

  const progressMV = useMotionValue(0);

  const findNearestLoaded = useCallback((idx: number): DrawableFrame | null => {
    const frames = framesRef.current;
    const clamped = Math.min(TOTAL_FRAMES - 1, Math.max(0, idx));
    if (isDrawableReady(frames[clamped])) return frames[clamped];

    let bestDist = Infinity;
    let best: DrawableFrame | null = null;
    for (let i = 0; i < frames.length; i++) {
      if (isDrawableReady(frames[i])) {
        const dist = Math.abs(i - clamped);
        if (dist < bestDist) {
          bestDist = dist;
          best = frames[i];
        }
      }
    }
    return best;
  }, []);

  // Single crisp GPU frame per tick — zero ghosting/trails with ultra-fast ImageBitmap draws
  const drawFrame = useCallback(
    (progress: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return false;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return false;

      const exactIdx = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(0, Math.round(progress * (TOTAL_FRAMES - 1)))
      );
      const frame = findNearestLoaded(exactIdx);
      if (!frame) return false;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const rect = canvas.getBoundingClientRect();
      const width = rect.width || window.innerWidth;
      const height = rect.height || window.innerHeight;
      if (width === 0 || height === 0) return false;

      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      const { w: nw, h: nh } = getFrameSize(frame);
      const overscan = 1.0;
      const imgRatio = nw / nh;
      const canvasRatio = width / height;

      let drawW: number;
      let drawH: number;
      if (canvasRatio > imgRatio) {
        drawW = width * overscan;
        drawH = (width / imgRatio) * overscan;
      } else {
        drawH = height * overscan;
        drawW = height * imgRatio * overscan;
      }

      // On portrait phones, gently pan focus so floating glasses (frame 1) stay cleanly visible
      const isPortrait = height > width;
      const focusX = isPortrait ? 0.44 + progress * 0.06 : 0.5;
      const offsetX = (width - drawW) * focusX;
      const offsetY = (height - drawH) / 2;

      ctx.drawImage(frame, offsetX, offsetY, drawW, drawH);

      drawnFloatRef.current = exactIdx;
      return true;
    },
    [findNearestLoaded]
  );

  // Pre-decode frames into GPU-ready ImageBitmaps (fallback to HTMLImageElement)
  useEffect(() => {
    let cancelled = false;
    const canBitmap = typeof createImageBitmap === "function";

    const loadSingle = async (idx: number) => {
      try {
        if (canBitmap) {
          const res = await fetch(getFrameSrc(idx + 1));
          if (!res.ok || cancelled) return;
          const blob = await res.blob();
          const bitmap = await createImageBitmap(blob);
          if (cancelled) {
            bitmap.close();
            return;
          }
          framesRef.current[idx] = bitmap;
        } else {
          await new Promise<void>((resolve) => {
            const img = new window.Image();
            img.decoding = "async";
            img.src = getFrameSrc(idx + 1);
            img.onload = () => {
              if (!cancelled) framesRef.current[idx] = img;
              resolve();
            };
            img.onerror = () => resolve();
          });
        }

        if (
          !cancelled &&
          (drawnFloatRef.current === -1 ||
            Math.abs(idx - currentProgressRef.current * (TOTAL_FRAMES - 1)) < 1.5)
        ) {
          if (drawFrame(currentProgressRef.current)) setCanvasReady(true);
        }
      } catch {
        // Fallback silently on aborted fetches
      }
    };

    (async () => {
      // Paint frame 1 immediately, then load every 4th keyframe first for instant smooth scrub
      await loadSingle(0);
      const priority: number[] = [];
      const remainder: number[] = [];
      for (let i = 1; i < TOTAL_FRAMES; i++) {
        if (i % 4 === 0) priority.push(i);
        else remainder.push(i);
      }
      await Promise.all(priority.map(loadSingle));
      await Promise.all(remainder.map(loadSingle));
    })();

    const currentFrames = framesRef.current;
    return () => {
      cancelled = true;
      for (const f of currentFrames) {
        if (f && !(f instanceof HTMLImageElement)) {
          f.close();
        }
      }
    };
  }, [drawFrame]);

  // Mask the pure-white outro headline strictly over dark neck/jaw pixels of the live frame
  const updateOutroMask = useCallback((frameIdx: number) => {
    const canvas = canvasRef.current;
    const wrap = outroWrapRef.current;
    const maskEl = outroMaskRef.current;
    if (!canvas || !wrap || !maskEl || canvas.width === 0 || canvas.height === 0) {
      return;
    }

    const canvasRect = canvas.getBoundingClientRect();
    const wrapRect = wrap.getBoundingClientRect();
    if (
      canvasRect.width === 0 ||
      canvasRect.height === 0 ||
      wrapRect.width === 0 ||
      wrapRect.height === 0
    ) {
      return;
    }

    const relX = wrapRect.left - canvasRect.left;
    const relY = wrapRect.top - canvasRect.top;
    const key = `${frameIdx}:${Math.round(wrapRect.width)}x${Math.round(
      wrapRect.height
    )}:${Math.round(relX)},${Math.round(relY)}`;
    if (key === lastMaskKeyRef.current) return;

    const mw = Math.min(360, Math.max(80, Math.round(wrapRect.width * 0.5)));
    const mh = Math.min(120, Math.max(24, Math.round(wrapRect.height * 0.5)));

    let maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) {
      maskCanvas = document.createElement("canvas");
      maskCanvasRef.current = maskCanvas;
    }
    if (maskCanvas.width !== mw || maskCanvas.height !== mh) {
      maskCanvas.width = mw;
      maskCanvas.height = mh;
    }

    const mctx = maskCanvas.getContext("2d", { willReadFrequently: true });
    if (!mctx) return;

    const scaleX = canvas.width / canvasRect.width;
    const scaleY = canvas.height / canvasRect.height;
    const sx = relX * scaleX;
    const sy = relY * scaleY;
    const sw = wrapRect.width * scaleX;
    const sh = wrapRect.height * scaleY;

    try {
      mctx.clearRect(0, 0, mw, mh);
      mctx.drawImage(canvas, sx, sy, sw, sh, 0, 0, mw, mh);
      const imageData = mctx.getImageData(0, 0, mw, mh);
      const d = imageData.data;

      // Neck shadow lum is ~40-110; warm beige bg/rim is ~145-215
      const LOW = 126;
      const HIGH = 146;
      const RANGE = HIGH - LOW;

      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        let a = 0;
        if (lum <= LOW) {
          a = 255;
        } else if (lum < HIGH) {
          const t = 1 - (lum - LOW) / RANGE;
          a = Math.round(t * t * (3 - 2 * t) * 255);
        }
        d[i] = 255;
        d[i + 1] = 255;
        d[i + 2] = 255;
        d[i + 3] = a;
      }

      mctx.putImageData(imageData, 0, 0);
      const url = `url("${maskCanvas.toDataURL("image/png")}")`;
      maskEl.style.webkitMaskImage = url;
      maskEl.style.maskImage = url;
      lastMaskKeyRef.current = key;
    } catch {
      // Leave mask transparent safely if canvas read fails
    }
  }, []);

  // Delta-time independent silky RAF loop (consistent feel across 60Hz / 120Hz / 144Hz displays)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const measureProgress = () => {
      const el = containerRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight);
      return Math.min(1, Math.max(0, -rect.top / maxScroll));
    };

    const initial = measureProgress();
    currentProgressRef.current = initial;
    progressMV.set(initial);

    const onResize = () => {
      lastMaskKeyRef.current = "";
      drawFrame(currentProgressRef.current);
      if (currentProgressRef.current >= 0.76) {
        updateOutroMask(drawnFloatRef.current);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const target = measureProgress();
      const current = currentProgressRef.current;

      // Exponential smoothing tuned for silky Lenis pairing (crisp catch-up, zero mush)
      const alpha = prefersReduced ? 1 : 1 - Math.exp(-14 * dt);
      const next =
        Math.abs(target - current) < 0.0004
          ? target
          : current + (target - current) * alpha;

      currentProgressRef.current = next;
      progressMV.set(next);

      const desiredIdx = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(0, Math.round(next * (TOTAL_FRAMES - 1)))
      );
      if (desiredIdx !== drawnFloatRef.current) {
        if (drawFrame(next)) setCanvasReady(true);
      }
      if (next >= 0.76) {
        updateOutroMask(drawnFloatRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [drawFrame, progressMV, updateOutroMask]);

  const introOpacity = useTransform(progressMV, [0, 0.16, 0.25], [1, 1, 0]);
  const introY = useTransform(progressMV, [0, 0.25], [0, -24]);

  const midOpacity = useTransform(progressMV, [0.28, 0.38, 0.62, 0.72], [0, 1, 1, 0]);
  const midLeftX = useTransform(progressMV, [0.28, 0.4, 0.72], [-22, 0, -14]);
  const midRightX = useTransform(progressMV, [0.28, 0.4, 0.72], [22, 0, 14]);

  const outroOpacity = useTransform(progressMV, [0.78, 0.9, 1], [0, 1, 1]);
  const outroY = useTransform(progressMV, [0.78, 0.92], [20, 0]);

  return (
    <section
      ref={containerRef}
      aria-label="Shriramwar Opticals eyewear scroll animation"
      className="relative h-[185vh] w-full bg-[#c9bba5] md:h-[250vh]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#c9bba5] will-change-transform">
        <Image
          src={`/frames/frame_0001.webp?${FRAME_VERSION}`}
          alt=""
          aria-hidden="true"
          fill
          priority
          unoptimized
          sizes="100vw"
          className={`pointer-events-none z-0 scale-100 object-cover object-[44%_50%] transition-opacity duration-300 md:object-center ${
            canvasReady ? "opacity-0" : "opacity-100"
          }`}
        />

        <canvas
          ref={canvasRef}
          className="absolute inset-0 z-[1] h-full w-full touch-pan-y will-change-transform"
        />

        {/* Opening headline */}
        <motion.div
          style={{ opacity: introOpacity, y: introY }}
          className="pointer-events-none absolute inset-x-0 bottom-10 z-10 mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-end md:bottom-16 md:px-10"
        >
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#1C1917]/80 md:text-[12px]">
              Your vision, your vibe
            </p>
            <h1 className="font-serif text-[clamp(2.2rem,9.5vw,5.4rem)] font-medium leading-[0.95] tracking-[-0.02em] text-[#1C1917]">
              Elegance in
              <span className="block font-normal">every frame.</span>
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917] md:text-[12px]">
            <motion.span
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </motion.span>
            <span>Scroll</span>
          </div>
        </motion.div>

        {/* Mid-scroll split beat: "Work, scroll, repeat." (left) & "Comfortably." (right) */}
        <motion.div
          style={{ opacity: midOpacity }}
          className="pointer-events-none absolute inset-0 z-10 mx-auto flex max-w-[1440px] flex-col items-center justify-end gap-1 px-5 pb-16 text-center md:flex-row md:items-center md:justify-between md:px-12 md:pb-0 md:text-left"
        >
          <motion.p
            style={{ x: midLeftX }}
            className="font-serif text-[clamp(2rem,4vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.02em] text-[#1C1917] md:max-w-[340px]"
          >
            Work, scroll, repeat.
          </motion.p>
          <motion.p
            style={{ x: midRightX }}
            className="font-serif text-[clamp(2rem,4vw,3.6rem)] font-normal leading-[1.02] tracking-[-0.02em] text-[#70401F] md:text-right"
          >
            Comfortably.
          </motion.p>
        </motion.div>

        {/* Closing headline & CTA */}
        <motion.div
          style={{ opacity: outroOpacity, y: outroY }}
          className="absolute inset-x-0 bottom-20 z-20 mx-auto flex max-w-[1440px] flex-col items-center justify-center gap-4 px-5 text-center sm:gap-5 md:bottom-36 md:px-6"
        >
          <div ref={outroWrapRef} className="relative inline-block">
            <h2 className="font-serif text-[clamp(2.1rem,8.5vw,4.8rem)] font-medium leading-[1] tracking-[-0.02em] text-[#1C1917]">
              Every face has a frame.
            </h2>
            <span
              ref={outroMaskRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 font-serif text-[clamp(2.1rem,8.5vw,4.8rem)] font-medium leading-[1] tracking-[-0.02em] text-white"
              style={{
                WebkitMaskImage: "linear-gradient(transparent, transparent)",
                maskImage: "linear-gradient(transparent, transparent)",
                WebkitMaskSize: "100% 100%",
                maskSize: "100% 100%",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
              }}
            >
              Every face has a frame.
            </span>
          </div>
          <Link
            href="/collections"
            className="group inline-flex items-center gap-3 bg-[#1C1917] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#3a332d] md:px-8 md:py-4 md:text-[12px]"
          >
            Find Yours
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
