import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  shape: "rect" | "circle";
}

const PALETTE = [
  "#FACC15",
  "#34D399",
  "#38BDF8",
  "#F472B6",
  "#A78BFA",
  "#FB923C",
  "#FFFFFF",
];

export function CelebrationOverlay({
  burstKey,
  onDone,
}: {
  burstKey: number;
  onDone?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!burstKey || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => onDoneRef.current?.(), 600);
      return () => window.clearTimeout(t);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particles: Particle[] = [];
    const total = 68;
    for (let i = 0; i < total; i += 1) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? width * 0.16 : width * 0.84;
      const originY = height * 0.34;
      const spreadAngle = fromLeft
        ? (-Math.PI * 0.48) + Math.random() * 0.92
        : (-Math.PI * 0.52) - Math.random() * 0.92;
      const speed = 5.5 + Math.random() * 9.5;
      particles.push({
        x: originX + (Math.random() - 0.5) * 24,
        y: originY + (Math.random() - 0.5) * 24,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed - 3.5,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 7,
        color: PALETTE[i % PALETTE.length]!,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        life: 0,
        maxLife: 115 + Math.random() * 45,
        shape: i % 4 === 0 ? "circle" : "rect",
      });
    }

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;
      for (const p of particles) {
        p.life += 1;
        if (p.life >= p.maxLife) continue;
        alive += 1;
        p.vy += 0.22;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        const alpha = Math.max(0, 1 - Math.pow(p.life / p.maxLife, 2.2));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      if (alive > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        onDoneRef.current?.();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [burstKey]);

  if (!burstKey || typeof document === "undefined") return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      className="worldly-celebration-canvas"
      aria-hidden="true"
    />,
    document.body,
  );
}
