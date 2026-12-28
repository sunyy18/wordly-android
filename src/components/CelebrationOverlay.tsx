import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  shape: "star" | "ribbon" | "orb" | "diamond";
  gravity: number;
  drag: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
  lineWidth: number;
}

const AURORA_PALETTE = [
  "#22D3EE",
  "#38BDF8",
  "#818CF8",
  "#A855F7",
  "#EC4899",
  "#FB7185",
  "#34D399",
  "#FDE047",
];

function drawFourPointStar(ctx: CanvasRenderingContext2D, r: number) {
  const inner = r * 0.34;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const rad = i % 2 === 0 ? r : inner;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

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
      const t = window.setTimeout(() => onDoneRef.current?.(), 500);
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

    const cx = width * 0.5;
    const cy = height * 0.42;

    const rings: ShockwaveRing[] = [
      { x: cx, y: cy, radius: 18, maxRadius: Math.min(width, height) * 0.48, color: "#22D3EE", life: 0, maxLife: 42, lineWidth: 3.2 },
      { x: cx, y: cy, radius: 10, maxRadius: Math.min(width, height) * 0.58, color: "#A855F7", life: -6, maxLife: 48, lineWidth: 2.6 },
      { x: cx, y: cy, radius: 8, maxRadius: Math.min(width, height) * 0.36, color: "#EC4899", life: -11, maxLife: 38, lineWidth: 2.2 },
    ];

    const particles: Particle[] = [];

    // 1) Central 360-degree aurora starburst crown
    for (let i = 0; i < 46; i += 1) {
      const angle = (i / 46) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const speed = 3.6 + Math.random() * 7.8;
      const shapes: Particle["shape"][] = ["star", "diamond", "orb", "ribbon"];
      particles.push({
        x: cx + Math.cos(angle) * 10,
        y: cy + Math.sin(angle) * 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        size: 4.5 + Math.random() * 5.2,
        color: AURORA_PALETTE[i % AURORA_PALETTE.length]!,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        life: 0,
        maxLife: 78 + Math.random() * 36,
        shape: shapes[i % shapes.length]!,
        gravity: 0.11,
        drag: 0.968,
      });
    }

    // 2) Twin upward side fountains of prismatic ribbons & glowing stars
    for (let i = 0; i < 40; i += 1) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? width * 0.12 : width * 0.88;
      const originY = height * 0.56;
      const spreadAngle = fromLeft
        ? (-Math.PI * 0.44) + Math.random() * 0.55
        : (-Math.PI * 0.56) - Math.random() * 0.55;
      const speed = 6.2 + Math.random() * 7.4;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed - 3.2,
        size: 5 + Math.random() * 5,
        color: AURORA_PALETTE[(i + 3) % AURORA_PALETTE.length]!,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        life: -Math.floor(Math.random() * 10),
        maxLife: 92 + Math.random() * 38,
        shape: i % 3 === 0 ? "star" : i % 3 === 1 ? "ribbon" : "orb",
        gravity: 0.16,
        drag: 0.982,
      });
    }

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;

      // Render expanding aurora shockwave rings
      for (const ring of rings) {
        ring.life += 1;
        if (ring.life < 0 || ring.life >= ring.maxLife) continue;
        alive += 1;
        const t = ring.life / ring.maxLife;
        const eased = 1 - Math.pow(1 - t, 3);
        const r = ring.radius + (ring.maxRadius - ring.radius) * eased;
        const alpha = Math.max(0, (1 - t) * 0.55);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = Math.max(0.8, ring.lineWidth * (1 - t * 0.65));
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Render starbursts, glowing orbs & metallic ribbons
      for (const p of particles) {
        p.life += 1;
        if (p.life < 0 || p.life >= p.maxLife) {
          if (p.life < 0) alive += 1;
          continue;
        }
        alive += 1;
        p.vy += p.gravity;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        const progress = p.life / p.maxLife;
        const alpha = Math.max(0, 1 - Math.pow(progress, 2));
        const shimmer = 0.85 + 0.15 * Math.sin(p.life * 0.35);

        ctx.save();
        ctx.globalAlpha = alpha * shimmer;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "star") {
          drawFourPointStar(ctx, p.size * 0.85);
        } else if (p.shape === "diamond") {
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.72);
          ctx.lineTo(p.size * 0.48, 0);
          ctx.lineTo(0, p.size * 0.72);
          ctx.lineTo(-p.size * 0.48, 0);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === "orb") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.globalAlpha = alpha * 0.65;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.18, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const flutter = Math.cos(p.life * 0.25);
          ctx.scale(1, Math.max(0.28, Math.abs(flutter)));
          ctx.beginPath();
          ctx.roundRect?.(-p.size * 0.65, -p.size * 0.28, p.size * 1.3, p.size * 0.56, 2);
          if (!ctx.roundRect) {
            ctx.rect(-p.size * 0.65, -p.size * 0.28, p.size * 1.3, p.size * 0.56);
          }
          ctx.fill();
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
