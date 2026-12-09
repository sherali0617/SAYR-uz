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
  ctx.fillStyle = `rgba(${rgb}, ${opacity * 0.35})`;
  ctx.lineWidth = Math.max(0.9, radius * 0.12);
  ctx.lineCap = "round";

  // 6 symmetrical crystal arms (60 degrees apart)
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.stroke();

    if (detailed) {
      // Side dendritic branches on each of the 6 arms
      const branchStart = -radius * 0.52;
      const branchLen = radius * 0.34;
      ctx.beginPath();
      ctx.moveTo(0, branchStart);
      ctx.lineTo(-branchLen * 0.65, branchStart - branchLen * 0.65);
      ctx.moveTo(0, branchStart);
      ctx.lineTo(branchLen * 0.65, branchStart - branchLen * 0.65);
      ctx.stroke();
    }
  }

  // Tiny hexagonal core
  if (detailed) {
    const core = radius * 0.24;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = Math.cos(a) * core;
      const py = Math.sin(a) * core;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function WinterSnowCanvas() {
  const { snowEnabled, themeMode } = useAppState();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerVxRef = useRef(0);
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
    const count = isMobile ? 34 : 62;

    const flakes: HexFlake[] = Array.from({ length: count }, () => {
      const detailed = Math.random() > 0.35;
      const size = detailed ? 6 + Math.random() * 7 : 3.5 + Math.random() * 3.5;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size,
        speedY: 0.45 + Math.random() * 0.9,
        speedX: (Math.random() - 0.35) * 0.3,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.015,
        wobblePhase: Math.random() * Math.PI * 2,
        opacity: detailed ? 0.45 + Math.random() * 0.4 : 0.3 + Math.random() * 0.25,
        detailed,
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
      scrollBoostRef.current = Math.min(3.5, scrollBoostRef.current + dy * 0.03);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointerVxRef.current = nx * 0.7;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    let t = 0;
    const render = () => {
      t += 0.016;
      scrollBoostRef.current *= 0.93;
      ctx.clearRect(0, 0, width, height);

      const rgb = themeMode === "day" ? "2, 132, 199" : "224, 242, 254";

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const drift = Math.sin(t + f.wobblePhase) * 0.35;
        f.x += f.speedX + drift + pointerVxRef.current * 0.45;
        f.y += f.speedY + scrollBoostRef.current * 0.35;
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
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}
