"use client";

import React, { useEffect, useRef } from "react";
import { useAppState } from "@/context/AppStateContext";

interface Flake {
  x: number;
  y: number;
  r: number;
  layer: 0 | 1 | 2;
  speedY: number;
  speedX: number;
  wobblePhase: number;
  opacity: number;
}

export function WinterSnowCanvas() {
  const { snowEnabled, themeMode } = useAppState();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, vx: 0 });
  const scrollBoostRef = useRef(0);

  useEffect(() => {
    if (!snowEnabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const count = isMobile ? 55 : 115;

    const flakes: Flake[] = Array.from({ length: count }, () => {
      const layer = (Math.random() < 0.55 ? 0 : Math.random() < 0.8 ? 1 : 2) as
        | 0
        | 1
        | 2;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 0 ? 1.1 + Math.random() * 1.1 : layer === 1 ? 2.1 + Math.random() * 1.4 : 3.4 + Math.random() * 1.8,
        layer,
        speedY: layer === 0 ? 0.35 + Math.random() * 0.35 : layer === 1 ? 0.75 + Math.random() * 0.55 : 1.2 + Math.random() * 0.75,
        speedX: (Math.random() - 0.3) * 0.35,
        wobblePhase: Math.random() * Math.PI * 2,
        opacity: layer === 0 ? 0.35 : layer === 1 ? 0.6 : 0.78,
      };
    });

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollBoostRef.current = Math.min(4.5, scrollBoostRef.current + dy * 0.04);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointerRef.current.vx = nx * 0.9;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    let t = 0;
    const render = () => {
      t += 0.015;
      scrollBoostRef.current *= 0.94;
      ctx.clearRect(0, 0, width, height);

      const flakeRGB = themeMode === "day" ? "14, 116, 144" : "224, 242, 254";

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const drift = Math.sin(t + f.wobblePhase) * (0.25 + f.layer * 0.2);
        const breeze = pointerRef.current.vx * (0.3 + f.layer * 0.45);
        f.x += f.speedX + drift + breeze;
        f.y += f.speedY + scrollBoostRef.current * (0.25 + f.layer * 0.25);

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        if (f.layer === 2) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8);
          grad.addColorStop(0, `rgba(${flakeRGB}, ${f.opacity})`);
          grad.addColorStop(1, `rgba(${flakeRGB}, 0)`);
          ctx.fillStyle = grad;
          ctx.arc(f.x, f.y, f.r * 1.8, 0, Math.PI * 2);
        } else {
          ctx.fillStyle = `rgba(${flakeRGB}, ${f.opacity})`;
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [snowEnabled, themeMode]);

  if (!snowEnabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-700"
    />
  );
}
