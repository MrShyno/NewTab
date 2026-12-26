"use client";

import { useEffect, useRef } from "react";

type Props = {
  enabled: boolean;
};

export function CanvasBackground({ enabled }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled) return;

    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;
    const surface = canvas;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let running = false;
    let time = 0;
    let velocity = 0.1;
    let velocityTarget = 0.1;
    let width = 0;
    let height = 0;
    let lastX = 0;
    let lastY = 0;
    let dragging = false;

    const MAX_OFFSET = 400;
    const SPACING = 4;
    const POINTS = MAX_OFFSET / SPACING;
    const PEAK = MAX_OFFSET * 0.25;
    const POINTS_PER_LAP = 6;
    const SHADOW_STRENGTH = 6;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      surface.width = Math.floor(width * dpr);
      surface.height = Math.floor(height * dpr);
      surface.style.width = `${width}px`;
      surface.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function render() {
      const cx = width / 2;
      const cy = height / 2;
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "#fff";
      ctx.shadowColor = "#fff";
      ctx.lineWidth = 2;
      ctx.beginPath();

      for (let i = POINTS; i > 0; i--) {
        const value = i * SPACING + (time % SPACING);
        const ax = Math.sin(value / POINTS_PER_LAP) * Math.PI;
        const ay = Math.cos(value / POINTS_PER_LAP) * Math.PI;
        const x = ax * value;
        let y = ay * value * 0.35;
        const o = 1 - Math.min(value, PEAK) / PEAK;
        y -= o ** 2 * 200;
        y += (200 * value) / MAX_OFFSET;
        y += (x / cx) * width * 0.1;
        ctx.globalAlpha = 1 - value / MAX_OFFSET;
        ctx.shadowBlur = SHADOW_STRENGTH * o;
        ctx.lineTo(cx + x, cy + y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + x, cy + y);
      }

      ctx.lineTo(cx, cy - 200);
      ctx.lineTo(cx, 0);
      ctx.stroke();
    }

    function step() {
      if (!running) return;
      time += velocity;
      velocity += (velocityTarget - velocity) * 0.3;
      ctx.clearRect(0, 0, width, height);
      render();
      frame = requestAnimationFrame(step);
    }

    function start() {
      if (running || reduceMotion.matches || document.hidden) return;
      running = true;
      surface.classList.add("is-ready");
      frame = requestAnimationFrame(step);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(frame);
    }

    function isInteractive(target: EventTarget | null) {
      return Boolean(
        target instanceof Element &&
          target.closest("a, button, input, textarea, select, label, .box, .modal, .big-modal, .settings-fab"),
      );
    }

    function onPointerDown(event: PointerEvent) {
      if (isInteractive(event.target)) return;
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
    }

    function onPointerMove(event: PointerEvent) {
      if (!dragging) return;
      let vx = (event.clientX - lastX) / 100;
      let vy = (event.clientY - lastY) / 100;
      if (event.clientY < height / 2) vx *= -1;
      if (event.clientX > width / 2) vy *= -1;
      velocityTarget = vx + vy;
      lastX = event.clientX;
      lastY = event.clientY;
    }

    function onPointerUp() {
      dragging = false;
    }

    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    function onMotionChange() {
      if (reduceMotion.matches) {
        stop();
        ctx.clearRect(0, 0, width, height);
        surface.classList.remove("is-ready");
      } else {
        start();
      }
    }

    resize();
    start();
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    document.addEventListener("visibilitychange", onVisibility);
    reduceMotion.addEventListener("change", onMotionChange);

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMotion.removeEventListener("change", onMotionChange);
    };
  }, [enabled]);

  if (!enabled) return null;

  return <canvas className="canvas" id="bgCanvas" ref={canvasRef} />;
}
