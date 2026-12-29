import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface Ember {
  delay: number;
  duration: number;
  spreadX: number;
  spreadY: number;
  radius: number;
  color: string;
}

const EMBER_SEEDS: Ember[] = [
  { delay: 0.02, duration: 0.44, spreadX: -18, spreadY: 14, radius: 4.2, color: "#FEF08A" },
  { delay: 0.05, duration: 0.46, spreadX: 22, spreadY: -10, radius: 3.6, color: "#FB923C" },
  { delay: 0.08, duration: 0.48, spreadX: -12, spreadY: -16, radius: 3.2, color: "#FDE047" },
  { delay: 0.11, duration: 0.48, spreadX: 16, spreadY: 16, radius: 3.8, color: "#F97316" },
  { delay: 0.14, duration: 0.46, spreadX: -24, spreadY: 6, radius: 3.0, color: "#FFFFFF" },
  { delay: 0.17, duration: 0.48, spreadX: 10, spreadY: -18, radius: 3.2, color: "#FACC15" },
  { delay: 0.2, duration: 0.46, spreadX: -8, spreadY: 18, radius: 2.8, color: "#FB923C" },
  { delay: 0.23, duration: 0.44, spreadX: 18, spreadY: 8, radius: 2.6, color: "#FEF08A" },
];

function quadPoint(t: number, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number) {
  const inv = 1 - t;
  return {
    x: inv * inv * x0 + 2 * inv * t * cx + t * t * x1,
    y: inv * inv * y0 + 2 * inv * t * cy + t * t * y1,
  };
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

export function StreakFlareOverlay({
  flareKey,
  onArrive,
  onDone,
}: {
  flareKey: number;
  onArrive?: () => void;
  onDone?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onArriveRef = useRef(onArrive);
  const onDoneRef = useRef(onDone);
  onArriveRef.current = onArrive;
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!flareKey || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      onArriveRef.current?.();
      const t = window.setTimeout(() => onDoneRef.current?.(), 160);
      return () => window.clearTimeout(t);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetEl = document.querySelector<HTMLElement>(".worldly-home-streak");
    const rect = targetEl?.getBoundingClientRect();
    const x1 = rect && rect.width > 0 ? rect.left + rect.width * 0.5 : w - 47;
    const y1 = rect && rect.height > 0 ? rect.top + rect.height * 0.5 : 58;

    const x0 = w * 0.52;
    const y0 = h * 0.48;
    const cx = x0 + (x1 - x0) * 0.68;
    const cy = y0 + (y1 - y0) * 0.24;

    const totalSec = 0.72;
    const mainDur = 0.48;
    let arrived = false;
    let startTime = 0;
    let rafId = 0;

    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = (now - startTime) / 1000;
      ctx.clearRect(0, 0, w, h);

      if (!arrived && elapsed >= mainDur * 0.86) {
        arrived = true;
        onArriveRef.current?.();
      }

      if (elapsed < mainDur + 0.14) {
        const headP = easeOutCubic(elapsed / mainDur);
        const tailP = easeOutCubic(Math.max(0, (elapsed - 0.12) / mainDur));
        const fade = elapsed > mainDur ? Math.max(0, 1 - (elapsed - mainDur) / 0.14) : 1;

        if (headP > tailP + 0.005 && fade > 0.01) {
          const steps = 18;
          ctx.save();
          ctx.lineCap = "round";

          ctx.beginPath();
          for (let i = 0; i <= steps; i += 1) {
            const t = tailP + (headP - tailP) * (i / steps);
            const pt = quadPoint(t, x0, y0, cx, cy, x1, y1);
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          const grad = ctx.createLinearGradient(x0, y0, x1, y1);
          grad.addColorStop(0, `rgba(249, 115, 22, ${0.08 * fade})`);
          grad.addColorStop(0.55, `rgba(251, 146, 60, ${0.42 * fade})`);
          grad.addColorStop(1, `rgba(253, 224, 71, ${0.62 * fade})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 9;
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 251, 235, ${0.88 * fade})`;
          ctx.lineWidth = 2.6;
          ctx.stroke();

          if (elapsed <= mainDur) {
            const head = quadPoint(headP, x0, y0, cx, cy, x1, y1);
            const halo = ctx.createRadialGradient(head.x, head.y, 1, head.x, head.y, 18);
            halo.addColorStop(0, `rgba(255, 255, 255, ${0.95 * fade})`);
            halo.addColorStop(0.35, `rgba(253, 224, 71, ${0.75 * fade})`);
            halo.addColorStop(0.7, `rgba(249, 115, 22, ${0.32 * fade})`);
            halo.addColorStop(1, "rgba(249, 115, 22, 0)");
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(head.x, head.y, 18, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      for (const e of EMBER_SEEDS) {
        const local = (elapsed - e.delay) / e.duration;
        if (local <= 0 || local >= 1) continue;
        const p = easeOutCubic(local);
        const bell = Math.sin(local * Math.PI);
        const pt = quadPoint(
          p,
          x0 + e.spreadX * 0.4,
          y0 + e.spreadY * 0.4,
          cx + e.spreadX * (1 - p * 0.6),
          cy + e.spreadY * (1 - p * 0.6),
          x1,
          y1,
        );
        const r = e.radius * (0.45 + 0.65 * bell);
        ctx.save();
        ctx.globalAlpha = Math.min(1, bell * 1.15);
        const g = ctx.createRadialGradient(pt.x, pt.y, 0.5, pt.x, pt.y, r * 2.4);
        g.addColorStop(0, e.color);
        g.addColorStop(0.55, "rgba(249, 115, 22, 0.55)");
        g.addColorStop(1, "rgba(249, 115, 22, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (elapsed < totalSec) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        onDoneRef.current?.();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [flareKey]);

  if (!flareKey || typeof document === "undefined") return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      className="worldly-streak-flare-canvas"
      aria-hidden="true"
    />,
    document.body,
  );
}
