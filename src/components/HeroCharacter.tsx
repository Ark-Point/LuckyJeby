import { useEffect, useRef } from 'react';

/** 금짹이 캐릭터만 단독 렌더링 (배경 없이) */
export default function HeroCharacter({ size = 120 }: { size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);

    const draw = () => {
      const t = Date.now();
      const bob = Math.sin(t / 400) * 4;
      const wingFlap = Math.sin(t * 0.006) * 6;

      ctx.clearRect(0, 0, size, size);

      ctx.save();
      const cx = size / 2;
      const cy = size / 2 + bob;
      ctx.translate(cx, cy);

      const s = size / 120; // scale factor based on 120 base

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.beginPath();
      ctx.ellipse(0, 28 * s - bob, 26 * s, 6 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Right wing (behind)
      ctx.save();
      ctx.translate(8 * s, -10 * s);
      ctx.rotate((10 - wingFlap * 0.5) * Math.PI / 180);
      ctx.fillStyle = '#C49520';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(14 * s, -26 * s + wingFlap * 0.7 * s, 24 * s, -16 * s + wingFlap * 0.7 * s);
      ctx.quadraticCurveTo(17 * s, -3 * s, 3 * s, 3 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#A07510';
      ctx.lineWidth = 0.8 * s;
      ctx.stroke();
      ctx.restore();

      // Glow
      ctx.shadowColor = 'rgba(255, 215, 0, 0.4)';
      ctx.shadowBlur = 16 * s;

      // Main body
      const w = 36 * s;
      const h = 28 * s;
      ctx.fillStyle = '#E8B830';
      ctx.beginPath();
      ctx.moveTo(-w * 0.4, -h * 0.2);
      ctx.lineTo(w * 0.35, -h * 0.25);
      ctx.quadraticCurveTo(w * 0.5, -h * 0.1, w * 0.45, h * 0.15);
      ctx.lineTo(w * 0.3, h * 0.35);
      ctx.lineTo(-w * 0.35, h * 0.35);
      ctx.quadraticCurveTo(-w * 0.5, h * 0.2, -w * 0.45, -h * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Body gradient
      const bodyGrad = ctx.createLinearGradient(-w * 0.4, -h * 0.3, w * 0.3, h * 0.4);
      bodyGrad.addColorStop(0, 'rgba(255, 240, 150, 0.6)');
      bodyGrad.addColorStop(0.5, 'rgba(232, 184, 48, 0.1)');
      bodyGrad.addColorStop(1, 'rgba(180, 130, 20, 0.4)');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-w * 0.4, -h * 0.2);
      ctx.lineTo(w * 0.35, -h * 0.25);
      ctx.quadraticCurveTo(w * 0.5, -h * 0.1, w * 0.45, h * 0.15);
      ctx.lineTo(w * 0.3, h * 0.35);
      ctx.lineTo(-w * 0.35, h * 0.35);
      ctx.quadraticCurveTo(-w * 0.5, h * 0.2, -w * 0.45, -h * 0.05);
      ctx.closePath();
      ctx.fill();

      // Outline
      ctx.strokeStyle = '#B8860B';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.moveTo(-w * 0.4, -h * 0.2);
      ctx.lineTo(w * 0.35, -h * 0.25);
      ctx.quadraticCurveTo(w * 0.5, -h * 0.1, w * 0.45, h * 0.15);
      ctx.lineTo(w * 0.3, h * 0.35);
      ctx.lineTo(-w * 0.35, h * 0.35);
      ctx.quadraticCurveTo(-w * 0.5, h * 0.2, -w * 0.45, -h * 0.05);
      ctx.closePath();
      ctx.stroke();

      // Shine
      ctx.fillStyle = 'rgba(255, 255, 220, 0.5)';
      ctx.beginPath();
      ctx.moveTo(-w * 0.25, -h * 0.15);
      ctx.lineTo(w * 0.05, -h * 0.2);
      ctx.lineTo(-w * 0.05, 0);
      ctx.lineTo(-w * 0.3, h * 0.05);
      ctx.closePath();
      ctx.fill();

      // Left wing
      ctx.save();
      ctx.translate(-w * 0.2, -h * 0.1);
      ctx.rotate((-15 + wingFlap * 0.8) * Math.PI / 180);
      const wingGrad = ctx.createLinearGradient(0, 0, -w * 0.5, -h * 0.5);
      wingGrad.addColorStop(0, '#DAA520');
      wingGrad.addColorStop(1, '#FFD700');
      ctx.fillStyle = wingGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-w * 0.3, -h * 0.6 + wingFlap * s, -w * 0.5, -h * 0.4 + wingFlap * s);
      ctx.quadraticCurveTo(-w * 0.4, -h * 0.15, -w * 0.1, h * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#B8860B';
      ctx.lineWidth = 0.8 * s;
      ctx.stroke();
      // Feather lines
      ctx.strokeStyle = 'rgba(184, 134, 11, 0.5)';
      ctx.lineWidth = 0.6 * s;
      ctx.beginPath();
      ctx.moveTo(-w * 0.08, -h * 0.05);
      ctx.quadraticCurveTo(-w * 0.25, -h * 0.35 + wingFlap * s, -w * 0.35, -h * 0.3 + wingFlap * s);
      ctx.stroke();
      ctx.restore();

      // Eyes
      ctx.strokeStyle = '#5D4020';
      ctx.lineWidth = 1.8 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, -h * 0.02, 2.5 * s, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w * 0.18, -h * 0.05, 2.5 * s, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      // Mouth
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.arc(w * 0.1, h * 0.1, 3.5 * s, 0, Math.PI);
      ctx.stroke();

      // Blush
      ctx.fillStyle = 'rgba(255, 150, 150, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-w * 0.08, h * 0.1, 4 * s, 3 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.25, h * 0.07, 4 * s, 3 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      frameRef.current = requestAnimationFrame(draw);
    };

    frameRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frameRef.current);
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
    />
  );
}
