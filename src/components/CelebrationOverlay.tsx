import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface ConfettiSlip {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  vRot: number;
  wobble: number;
  wobbleSpeed: number;
  life: number;
  maxLife: number;
  kind: "slip" | "dot";
}

const EDITORIAL_PALETTE = [
  "#F4F4F5",
  "#D4D4D8",
  "#E7C982",
  "#D9B675",
  "#A7F3D0",
  "#E5E7EB",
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
      const t = window.setTimeout(() => onDoneRef.current?.(), 450);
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

    const slips: ConfettiSlip[] = [];
    const total = 54;
    for (let i = 0; i < total; i += 1) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? width * 0.14 : width * 0.86;
      const originY = height * 0.36;
      const angle = fromLeft
        ? (-Math.PI * 0.42) + Math.random() * 0.62
        : (-Math.PI * 0.58) - Math.random() * 0.62;
      const speed = 4.4 + Math.random() * 6.8;
      slips.push({
        x: originX + (Math.random() - 0.5) * 20,
        y: originY + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.4,
        w: 5 + Math.random() * 4.5,
        h: 3.2 + Math.random() * 4.5,
        color: EDITORIAL_PALETTE[i % EDITORIAL_PALETTE.length]!,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.08 + Math.random() * 0.08,
        life: -Math.floor(Math.random() * 6),
        maxLife: 92 + Math.random() * 34,
        kind: i % 5 === 0 ? "dot" : "slip",
      });
    }

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;
      for (const s of slips) {
        s.life += 1;
        if (s.life < 0 || s.life >= s.maxLife) {
          if (s.life < 0) alive += 1;
          continue;
        }
        alive += 1;
        s.vy += 0.14;
        s.vx *= 0.985;
        s.wobble += s.wobbleSpeed;
        s.x += s.vx + Math.sin(s.wobble) * 0.35;
        s.y += s.vy;
        s.rotation += s.vRot;

        const t = s.life / s.maxLife;
        const alpha = Math.max(0, (1 - Math.pow(t, 2.2)) * 0.82);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rotation);
        ctx.fillStyle = s.color;

        if (s.kind === "dot") {
          ctx.beginPath();
          ctx.arc(0, 0, s.w * 0.32, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const tilt = Math.max(0.25, Math.abs(Math.cos(s.wobble)));
          ctx.scale(1, tilt);
          ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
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
