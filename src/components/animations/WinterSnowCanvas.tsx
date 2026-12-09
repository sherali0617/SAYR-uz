"use client";

import React, { useEffect, useRef } from "react";
import { useAppState } from "@/context/AppStateContext";

interface HexFlake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  angle: number;
  spin: number;
  wobblePhase: number;
  opacity: number;
  detailed: boolean;
}

function drawHexSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  opacity: number,
  rgb: string,
  detailed: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = `rgba(${rgb}, ${opacity})`;
  ctx.lineWidth = Math.max(0.9, radius * 0.12);
  ctx.lineCap = "round";

  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * radius, sin * radius);

    if (detailed) {
      const bx = cos * radius * 0.56;
      const by = sin * radius * 0.56;
      const bLen = radius * 0.32;
      const a1 = a + 0.55;
      const a2 = a - 0.55;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a1) * bLen, by + Math.sin(a1) * bLen);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a2) * bLen, by + Math.sin(a2) * bLen);
    }
  }
  ctx.stroke();
  ctx.restore();
}

export function WinterSnowCanvas() {
  const { snowEnabled, themeMode } = useAppState();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerVxRef = useRef(0);

  useEffect(() => {
    if (!snowEnabled) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const count = isMobile ? 14 : 34;
    const frameInterval = isMobile ? 34 : 18;

    const flakes: HexFlake[] = Array.from({ length: count }, () => {
      const detailed = !isMobile && Math.random() > 0.4;
      const size = detailed ? 6 + Math.random() * 6 : 3.5 + Math.random() * 4;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size,
        speedY: isMobile ? 0.55 + Math.random() * 0.75 : 0.45 + Math.random() * 0.85,
        speedX: (Math.random() - 0.35) * 0.3,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.015,
        wobblePhase: Math.random() * Math.PI * 2,
        opacity: detailed ? 0.42 + Math.random() * 0.32 : 0.28 + Math.random() * 0.25,
        detailed,
      };
    });

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isMobile) return;
      const nx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointerVxRef.current = nx * 0.55;
    };

    window.addEventListener("resize", handleResize);
    if (!isMobile) {
      window.addEventListener("mousemove", handleMouseMove, { passive: true });
    }

    let t = 0;
    let lastDraw = 0;
    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      if (document.hidden) return;
      if (now - lastDraw < frameInterval) return;
      lastDraw = now;

      t += 0.025;
      ctx.clearRect(0, 0, width, height);

      const rgb = themeMode === "day" ? "36, 106, 143" : "224, 242, 254";

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const drift = Math.sin(t + f.wobblePhase) * 0.35;
        f.x += f.speedX + drift + pointerVxRef.current * 0.45;
        f.y += f.speedY;
        f.angle += f.spin;

        if (f.y > height + 16) {
          f.y = -16;
          f.x = Math.random() * width;
        }
        if (f.x > width + 16) f.x = -16;
        if (f.x < -16) f.x = width + 16;

        drawHexSnowflake(
          ctx,
          f.x,
          f.y,
          f.size,
          f.angle,
          f.opacity,
          rgb,
          f.detailed
        );
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      if (!isMobile) {
        window.removeEventListener("mousemove", handleMouseMove);
      }
    };
  }, [snowEnabled, themeMode]);

  if (!snowEnabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}
