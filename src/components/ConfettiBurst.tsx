"use client";

import { useEffect, useRef } from "react";

interface ConfettiBurstProps {
  triggerKey: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  shape: "coin" | "pill";
  alpha: number;
}

const CLAY_CONFETTI_COLORS = [
  "#34D399", // Mint
  "#10B981", // Emerald
  "#FBBF24", // Gold coin
  "#60A5FA", // Sky blue
  "#A78BFA", // Soft lavender
  "#FB923C", // Warm peach
];

export function ConfettiBurst({ triggerKey }: ConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (triggerKey === 0 || typeof window === "undefined") return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const originX = width * 0.5;
    const originY = height * 0.42;

    const particles: Particle[] = Array.from({ length: 40 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 40 + (Math.random() - 0.5) * 0.35;
      const speed = 4.5 + Math.random() * 7.5;
      return {
        x: originX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.2,
        size: 6 + Math.random() * 5,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.25,
        color:
          CLAY_CONFETTI_COLORS[i % CLAY_CONFETTI_COLORS.length],
        shape: i % 3 === 0 ? "coin" : "pill",
        alpha: 1,
      };
    });

    let frameId = 0;
    const startTime = performance.now();
    const duration = 1350;

    const render = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28; // gravitasi lembut
        p.vx *= 0.985;
        p.rotation += p.rotationSpeed;
        p.alpha = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "coin") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.58, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.45)";
          ctx.beginPath();
          ctx.arc(-p.size * 0.16, -p.size * 0.16, p.size * 0.18, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const w = p.size * 1.3;
          const h = p.size * 0.62;
          const r = h / 2;
          ctx.beginPath();
          ctx.roundRect(-w / 2, -h / 2, w, h, r);
          ctx.fill();
        }
        ctx.restore();
      }

      if (progress < 1) {
        frameId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [triggerKey]);

  if (triggerKey === 0) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
    />
  );
}
