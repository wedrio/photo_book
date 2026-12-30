import React, { useEffect, useRef } from 'react';

interface AmbientEffectsProps {
  dustEnabled: boolean;
  grainEnabled: boolean;
  lightLeakEnabled: boolean;
  isLightDesk: boolean;
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  speed: number;
}

export const AmbientEffects: React.FC<AmbientEffectsProps> = ({
  dustEnabled,
  grainEnabled,
  lightLeakEnabled,
  isLightDesk,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!dustEnabled) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = Math.min(46, Math.floor((width * height) / 36000));
    const motes: DustMote[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 2.1,
      vx: 0.08 + Math.random() * 0.22,
      vy: -0.06 - Math.random() * 0.16,
      alpha: 0.15 + Math.random() * 0.48,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.015,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Gentle diagonal volumetric sunlight beam across upper-left
      const beam = ctx.createLinearGradient(0, 0, width * 0.72, height * 0.85);
      if (isLightDesk) {
        beam.addColorStop(0, 'rgba(255, 244, 214, 0.26)');
        beam.addColorStop(0.5, 'rgba(255, 244, 214, 0.06)');
        beam.addColorStop(1, 'rgba(255, 244, 214, 0)');
      } else {
        beam.addColorStop(0, 'rgba(242, 206, 148, 0.085)');
        beam.addColorStop(0.45, 'rgba(242, 206, 148, 0.025)');
        beam.addColorStop(1, 'rgba(242, 206, 148, 0)');
      }
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, width, height);

      // Drifting golden dust motes
      for (const m of motes) {
        m.phase += m.speed;
        m.x += m.vx + Math.sin(m.phase) * 0.12;
        m.y += m.vy + Math.cos(m.phase * 0.8) * 0.06;

        if (m.x > width + 10) m.x = -10;
        if (m.y < -10) m.y = height + 10;

        const twinkle = 0.55 + 0.45 * Math.sin(m.phase * 1.4);
        const a = m.alpha * twinkle;

        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 2.6);
        if (isLightDesk) {
          grad.addColorStop(0, `rgba(182, 142, 76, ${a * 0.72})`);
          grad.addColorStop(1, 'rgba(182, 142, 76, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 232, 184, ${a})`);
          grad.addColorStop(1, 'rgba(255, 224, 162, 0)');
        }

        ctx.beginPath();
        ctx.fillStyle = grad;
        ctx.arc(m.x, m.y, m.r * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [dustEnabled, isLightDesk]);

  return (
    <div
      className="print-hide pointer-events-none fixed inset-0 overflow-hidden z-[2]"
      aria-hidden="true"
    >
      {lightLeakEnabled && (
        <div
          className={`absolute inset-[-10%] light-leak-layer ${
            isLightDesk ? 'opacity-25 mix-blend-multiply' : 'opacity-45 mix-blend-screen'
          }`}
        />
      )}
      {dustEnabled && <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />}
      {grainEnabled && <div className="absolute inset-0 film-grain-overlay" />}
    </div>
  );
};
