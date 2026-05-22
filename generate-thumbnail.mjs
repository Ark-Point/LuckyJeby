import { createCanvas } from 'canvas';
import { writeFileSync } from 'fs';

const W = 1932, H = 828;
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');

// === Vibrant background ===
const bg = ctx.createLinearGradient(0, 0, W, H);
bg.addColorStop(0, '#FFE8A0');
bg.addColorStop(0.4, '#FFD060');
bg.addColorStop(0.7, '#FFBA30');
bg.addColorStop(1, '#F0A010');
ctx.fillStyle = bg;
ctx.fillRect(0, 0, W, H);

// Radial glow behind character
const glow = ctx.createRadialGradient(W*0.5, H*0.5, 0, W*0.5, H*0.5, H*0.7);
glow.addColorStop(0, 'rgba(255,255,255,0.4)');
glow.addColorStop(0.5, 'rgba(255,255,200,0.15)');
glow.addColorStop(1, 'rgba(255,200,0,0)');
ctx.fillStyle = glow;
ctx.fillRect(0, 0, W, H);

// Decorative circles
ctx.fillStyle = 'rgba(255,255,255,0.12)';
ctx.beginPath(); ctx.arc(W*0.15, H*0.3, 120, 0, Math.PI*2); ctx.fill();
ctx.beginPath(); ctx.arc(W*0.85, H*0.7, 160, 0, Math.PI*2); ctx.fill();
ctx.beginPath(); ctx.arc(W*0.75, H*0.15, 80, 0, Math.PI*2); ctx.fill();

// Gold coins scattered
function drawCoin(x, y, r) {
  ctx.save();
  const cg = ctx.createRadialGradient(x-r*0.3,y-r*0.3,0,x,y,r);
  cg.addColorStop(0,'#FFF8B0'); cg.addColorStop(0.5,'#FFD700');
  cg.addColorStop(0.8,'#DAA520'); cg.addColorStop(1,'#B8860B');
  ctx.fillStyle=cg;
  ctx.shadowColor='rgba(0,0,0,0.15)'; ctx.shadowBlur=r*0.5; ctx.shadowOffsetY=r*0.2;
  ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  ctx.shadowBlur=0; ctx.shadowOffsetY=0;
  ctx.strokeStyle='#B8860B'; ctx.lineWidth=r*0.1;
  ctx.beginPath(); ctx.arc(x,y,r*0.7,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='#B8860B'; ctx.font=`bold ${r}px Arial`;
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText('$',x,y+r*0.05);
  ctx.restore();
}
drawCoin(W*0.08, H*0.25, 40);
drawCoin(W*0.18, H*0.75, 30);
drawCoin(W*0.92, H*0.2, 35);
drawCoin(W*0.85, H*0.8, 45);
drawCoin(W*0.7, H*0.85, 25);
drawCoin(W*0.25, H*0.15, 22);

// Sparkles
function drawSparkle(x,y,sz) {
  ctx.save(); ctx.fillStyle='#FFF'; ctx.globalAlpha=0.7;
  ctx.beginPath();
  ctx.moveTo(x,y-sz); ctx.lineTo(x+sz*0.25,y); ctx.lineTo(x,y+sz); ctx.lineTo(x-sz*0.25,y);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(x-sz*0.6,y-0.5,sz*1.2,1);
  ctx.restore();
}
drawSparkle(W*0.12,H*0.5,18); drawSparkle(W*0.3,H*0.12,14);
drawSparkle(W*0.78,H*0.35,20); drawSparkle(W*0.65,H*0.1,12);
drawSparkle(W*0.9,H*0.5,16); drawSparkle(W*0.4,H*0.88,15);

// === CHARACTER (big, centered) ===
const charX = W*0.5, charY = H*0.46, s = 8;
ctx.save(); ctx.translate(charX, charY);

// Shadow
ctx.fillStyle = 'rgba(0,0,0,0.1)';
ctx.beginPath(); ctx.ellipse(0, 38*s, 34*s, 8*s, 0, 0, Math.PI*2); ctx.fill();

// Right wing (behind)
ctx.save(); ctx.translate(8*s, -10*s); ctx.rotate(10*Math.PI/180);
ctx.fillStyle='#C49520';
ctx.beginPath(); ctx.moveTo(0,0);
ctx.quadraticCurveTo(16*s,-26*s,28*s,-16*s);
ctx.quadraticCurveTo(20*s,-3*s,4*s,4*s);
ctx.closePath(); ctx.fill();
ctx.strokeStyle='#A07510'; ctx.lineWidth=1.2*s; ctx.stroke();
ctx.restore();

// Body glow
ctx.shadowColor='rgba(255,215,0,0.6)'; ctx.shadowBlur=30*s;

const w=36*s, h=28*s;
ctx.fillStyle='#E8B830';
ctx.beginPath();
ctx.moveTo(-w*0.4,-h*0.2); ctx.lineTo(w*0.35,-h*0.25);
ctx.quadraticCurveTo(w*0.5,-h*0.1,w*0.45,h*0.15);
ctx.lineTo(w*0.3,h*0.35); ctx.lineTo(-w*0.35,h*0.35);
ctx.quadraticCurveTo(-w*0.5,h*0.2,-w*0.45,-h*0.05);
ctx.closePath(); ctx.fill(); ctx.shadowBlur=0;

// Body gradient overlay
const bGrad=ctx.createLinearGradient(-w*0.4,-h*0.3,w*0.3,h*0.4);
bGrad.addColorStop(0,'rgba(255,240,150,0.7)');
bGrad.addColorStop(0.5,'rgba(232,184,48,0.1)');
bGrad.addColorStop(1,'rgba(180,130,20,0.4)');
ctx.fillStyle=bGrad;
ctx.beginPath();
ctx.moveTo(-w*0.4,-h*0.2); ctx.lineTo(w*0.35,-h*0.25);
ctx.quadraticCurveTo(w*0.5,-h*0.1,w*0.45,h*0.15);
ctx.lineTo(w*0.3,h*0.35); ctx.lineTo(-w*0.35,h*0.35);
ctx.quadraticCurveTo(-w*0.5,h*0.2,-w*0.45,-h*0.05);
ctx.closePath(); ctx.fill();

// Outline
ctx.strokeStyle='#B8860B'; ctx.lineWidth=2*s;
ctx.beginPath();
ctx.moveTo(-w*0.4,-h*0.2); ctx.lineTo(w*0.35,-h*0.25);
ctx.quadraticCurveTo(w*0.5,-h*0.1,w*0.45,h*0.15);
ctx.lineTo(w*0.3,h*0.35); ctx.lineTo(-w*0.35,h*0.35);
ctx.quadraticCurveTo(-w*0.5,h*0.2,-w*0.45,-h*0.05);
ctx.closePath(); ctx.stroke();

// Shine
ctx.fillStyle='rgba(255,255,220,0.55)';
ctx.beginPath();
ctx.moveTo(-w*0.25,-h*0.15); ctx.lineTo(w*0.05,-h*0.2);
ctx.lineTo(-w*0.05,0); ctx.lineTo(-w*0.3,h*0.05);
ctx.closePath(); ctx.fill();

// Left wing
ctx.save(); ctx.translate(-w*0.2,-h*0.1); ctx.rotate(-14*Math.PI/180);
const wg=ctx.createLinearGradient(0,0,-w*0.5,-h*0.5);
wg.addColorStop(0,'#DAA520'); wg.addColorStop(1,'#FFD700');
ctx.fillStyle=wg;
ctx.beginPath(); ctx.moveTo(0,0);
ctx.quadraticCurveTo(-w*0.35,-h*0.6,-w*0.55,-h*0.4);
ctx.quadraticCurveTo(-w*0.45,-h*0.15,-w*0.12,h*0.05);
ctx.closePath(); ctx.fill();
ctx.strokeStyle='#B8860B'; ctx.lineWidth=1.2*s; ctx.stroke();
// Feather
ctx.strokeStyle='rgba(184,134,11,0.4)'; ctx.lineWidth=0.8*s;
ctx.beginPath(); ctx.moveTo(-w*0.1,-h*0.05);
ctx.quadraticCurveTo(-w*0.28,-h*0.38,-w*0.4,-h*0.32); ctx.stroke();
ctx.restore();

// Eyes — bigger, cuter
ctx.strokeStyle='#4A3015'; ctx.lineWidth=3*s; ctx.lineCap='round';
ctx.beginPath(); ctx.arc(-w*0.02,-h*0.02,4*s,Math.PI*1.1,Math.PI*1.9); ctx.stroke();
ctx.beginPath(); ctx.arc(w*0.18,-h*0.05,4*s,Math.PI*1.1,Math.PI*1.9); ctx.stroke();

// Mouth
ctx.lineWidth=2*s;
ctx.beginPath(); ctx.arc(w*0.09,h*0.12,5*s,0.05,Math.PI-0.05); ctx.stroke();

// Blush
ctx.fillStyle='rgba(255,140,140,0.4)';
ctx.beginPath(); ctx.ellipse(-w*0.1,h*0.12,7*s,4.5*s,0,0,Math.PI*2); ctx.fill();
ctx.beginPath(); ctx.ellipse(w*0.27,h*0.09,7*s,4.5*s,0,0,Math.PI*2); ctx.fill();

ctx.restore();

writeFileSync('goldzzac-thumbnail.png', canvas.toBuffer('image/png'));
console.log('done!');
