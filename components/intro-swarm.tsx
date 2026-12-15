"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { RUN_MS, TICK_MS, readInkOrigin, useSupervision } from "@/components/supervision";
import { buildField, drawSwarm, type InkTargets } from "@/lib/swarm";

export function IntroSwarm() {
  const { progress, playing, finish } = useSupervision();
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mounted, setMounted] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hold, setHold] = useState(false);
  const playingRef = useRef(playing);
  const clock = useRef({ p: progress, t: 0, shown: progress });
  playingRef.current = playing;

  useEffect(() => {
    setMounted(true);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    clock.current.p = progress;
    clock.current.t = performance.now();
    if (!playing) clock.current.shown = progress;
  }, [progress, playing]);

  useEffect(() => {
    if (pathname === "/" && (playing || (progress > 0 && progress < 1))) setHold(true);
  }, [pathname, playing, progress]);

  useEffect(() => {
    if (progress < 1 || !hold) return;
    const timer = window.setTimeout(() => setHold(false), 600);
    return () => window.clearTimeout(timer);
  }, [progress, hold]);

  const onHome = pathname === "/";
  const showCanvas = mounted && onHome && !reduced && (playing || (progress > 0 && progress < 1) || hold);
  const showSkip = mounted && onHome && progress > 0 && progress < 0.95;

  useEffect(() => {
    if (!showCanvas) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let field = buildField();
    let size = { w: 0, h: 0 };
    let frame = 0;
    let stopped = false;

    const paint = (now: number) => {
      if (stopped) return;
      frame = window.requestAnimationFrame(paint);
      if (document.hidden) return;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ctx = canvas.getContext("2d");
      if (!ctx || width < 1 || height < 1) return;
      if (size.w !== width || size.h !== height) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        size = { w: width, h: height };
        field = buildField();
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const { p, t } = clock.current;
      let shown = p;
      if (playingRef.current) {
        const lead = Math.min(Math.max(0, now - t), TICK_MS) / RUN_MS;
        shown = Math.min(1, p + lead);
        if (Math.abs(shown - clock.current.shown) > (3 * TICK_MS) / RUN_MS) clock.current.shown = shown;
        else shown = Math.max(shown, clock.current.shown);
        clock.current.shown = shown;
      } else {
        clock.current.shown = p;
      }
      const place = (name: string) => {
        const node = document.querySelector(`[data-intro-target='${name}']`);
        const rect = node?.getBoundingClientRect();
        if (!rect || rect.width + rect.height === 0) return null;
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      };
      const targets: InkTargets = { inspect: place("inspect"), running: place("running"), done: place("done") };
      drawSwarm(ctx, field, shown, readInkOrigin(), targets, width, height);
    };

    const fit = () => {
      size = { w: 0, h: 0 };
    };
    window.addEventListener("resize", fit);
    frame = window.requestAnimationFrame(paint);
    return () => {
      stopped = true;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit);
    };
  }, [showCanvas]);

  if (!showCanvas && !showSkip) return null;

  return (
    <>
      {showCanvas ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          data-intro="swarm"
          className={`pointer-events-none fixed top-0 left-0 h-screen w-screen transition-opacity duration-500 ${progress < 0.15 ? "z-30" : "z-0"} ${progress >= 1 ? "opacity-0" : "opacity-100"}`}
        />
      ) : null}
      {showSkip ? (
        <button type="button" onClick={finish} className="fixed right-14 bottom-5 z-40 text-sm text-stone-500 hover:text-stone-900">
          {reduced ? "Skip to results" : "Skip"}
        </button>
      ) : null}
    </>
  );
}
