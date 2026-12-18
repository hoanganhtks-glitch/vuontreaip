import { useEffect, useRef } from 'react';
import type { TimeOfDay } from '../data/schoolData';

interface AtmosphereCanvasProps {
  timeOfDay: TimeOfDay;
  paused?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
  hue: string;
  rotation: number;
  rotationSpeed: number;
}

export function AtmosphereCanvas({ timeOfDay, paused = false }: AtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animFrame = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    // Subtle, gentle Steiner–Waldorf watercolor pollen motes & breeze petals
    const particleCount = 18;
    const particles: Particle[] = Array.from({ length: particleCount }, () => {
      if (timeOfDay === 'morning') {
        const hues = [
          'rgba(248, 243, 228, 0.65)',
          'rgba(220, 206, 178, 0.45)',
          'rgba(182, 204, 178, 0.48)',
        ];
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0.16 + Math.random() * 0.28,
          vy: 0.08 + Math.random() * 0.16,
          size: 2 + Math.random() * 2.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.01 + Math.random() * 0.012,
          hue: hues[Math.floor(Math.random() * hues.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.018,
        };
      }

      const hues = [
        'rgba(216, 176, 114, 0.55)',
        'rgba(196, 146, 102, 0.48)',
        'rgba(235, 212, 168, 0.52)',
      ];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0.22 + Math.random() * 0.34,
        vy: 0.16 + Math.random() * 0.22,
        size: 2.6 + Math.random() * 2.8,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.014,
        hue: hues[Math.floor(Math.random() * hues.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
      };
    });

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!paused && !prefersReduced) {
          p.phase += p.speed;
          p.rotation += p.rotationSpeed;
          p.x += p.vx + Math.sin(p.phase) * 0.2;
          p.y += p.vy + Math.cos(p.phase * 0.7) * 0.1;
          if (p.x > width + 10) p.x = -10;
          if (p.y > height + 10) {
            p.y = -10;
            p.x = Math.random() * width;
          }
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.hue;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.3, p.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const loop = () => {
      drawFrame();
      if (!paused && !prefersReduced) {
        animFrame = window.requestAnimationFrame(loop);
      }
    };

    loop();

    return () => {
      observer.disconnect();
      if (animFrame) window.cancelAnimationFrame(animFrame);
    };
  }, [timeOfDay, paused]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
