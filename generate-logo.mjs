import { createCanvas } from 'canvas';
import { writeFileSync } from 'fs';

const SIZE = 600;
const canvas = createCanvas(SIZE, SIZE);
const ctx = canvas.getContext('2d');

const s = SIZE / 120;
const cx = SIZE / 2;
const cy = SIZE / 2;

// Background — 정사각형 골드 그라데이션
const bgGrad = ctx.createLinearGradient(0, 0, SIZE, SIZE);
bgGrad.addColorStop(0, '#FFF8E8');
bgGrad.addColorStop(0.5, '#FFF0D0');
bgGrad.addColorStop(1, '#FFE4A8');
ctx.fillStyle = bgGrad;
ctx.fillRect(0, 0, SIZE, SIZE);

ctx.save();
ctx.translate(cx, cy);

// Shadow
ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
ctx.beginPath();
ctx.ellipse(0, 32 * s, 30 * s, 7 * s, 0, 0, Math.PI * 2);
ctx.fill();

// Right wing (behind)
ctx.save();
ctx.translate(8 * s, -10 * s);
ctx.rotate(8 * Math.PI / 180);
ctx.fillStyle = '#C49520';
ctx.beginPath();
ctx.moveTo(0, 0);
ctx.quadraticCurveTo(14 * s, -22 * s, 24 * s, -14 * s);
ctx.quadraticCurveTo(17 * s, -3 * s, 3 * s, 3 * s);
ctx.closePath();
ctx.fill();
ctx.strokeStyle = '#A07510';
ctx.lineWidth = 1 * s;
ctx.stroke();
ctx.restore();

// Glow
ctx.shadowColor = 'rgba(255, 215, 0, 0.5)';
ctx.shadowBlur = 20 * s;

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
ctx.lineWidth = 1.5 * s;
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
ctx.rotate(-12 * Math.PI / 180);
const wingGrad = ctx.createLinearGradient(0, 0, -w * 0.5, -h * 0.5);
wingGrad.addColorStop(0, '#DAA520');
wingGrad.addColorStop(1, '#FFD700');
ctx.fillStyle = wingGrad;
ctx.beginPath();
ctx.moveTo(0, 0);
ctx.quadraticCurveTo(-w * 0.3, -h * 0.55, -w * 0.5, -h * 0.35);
ctx.quadraticCurveTo(-w * 0.4, -h * 0.15, -w * 0.1, h * 0.05);
ctx.closePath();
ctx.fill();
ctx.strokeStyle = '#B8860B';
ctx.lineWidth = 1 * s;
ctx.stroke();
// Feather
ctx.strokeStyle = 'rgba(184, 134, 11, 0.5)';
ctx.lineWidth = 0.8 * s;
ctx.beginPath();
ctx.moveTo(-w * 0.08, -h * 0.05);
ctx.quadraticCurveTo(-w * 0.25, -h * 0.32, -w * 0.35, -h * 0.27);
ctx.stroke();
ctx.restore();

// Eyes
ctx.strokeStyle = '#5D4020';
ctx.lineWidth = 2.2 * s;
ctx.lineCap = 'round';
ctx.beginPath();
ctx.arc(0, -h * 0.02, 3 * s, Math.PI * 1.1, Math.PI * 1.9);
ctx.stroke();
ctx.beginPath();
ctx.arc(w * 0.18, -h * 0.05, 3 * s, Math.PI * 1.1, Math.PI * 1.9);
ctx.stroke();

// Mouth
ctx.lineWidth = 1.5 * s;
ctx.beginPath();
ctx.arc(w * 0.1, h * 0.1, 4 * s, 0, Math.PI);
ctx.stroke();

// Blush
ctx.fillStyle = 'rgba(255, 150, 150, 0.35)';
ctx.beginPath();
ctx.ellipse(-w * 0.08, h * 0.1, 5 * s, 3.5 * s, 0, 0, Math.PI * 2);
ctx.fill();
ctx.beginPath();
ctx.ellipse(w * 0.25, h * 0.07, 5 * s, 3.5 * s, 0, 0, Math.PI * 2);
ctx.fill();

ctx.restore();

const buf = canvas.toBuffer('image/png');
writeFileSync('goldzzac-logo.png', buf);
console.log('goldzzac-logo.png (600x600) 생성 완료!');
