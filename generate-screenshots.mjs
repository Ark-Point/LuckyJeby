import { createCanvas } from 'canvas';
import { writeFileSync } from 'fs';

const W = 636, H = 1048;

function drawCharacter(ctx, cx, cy, scale) {
  const s = scale;
  ctx.save(); ctx.translate(cx, cy);
  
  // Shadow
  ctx.fillStyle='rgba(0,0,0,0.08)';
  ctx.beginPath(); ctx.ellipse(0,32*s,28*s,6*s,0,0,Math.PI*2); ctx.fill();
  
  // Right wing
  ctx.save(); ctx.translate(8*s,-10*s); ctx.rotate(8*Math.PI/180);
  ctx.fillStyle='#C49520';
  ctx.beginPath(); ctx.moveTo(0,0);
  ctx.quadraticCurveTo(14*s,-22*s,24*s,-14*s);
  ctx.quadraticCurveTo(17*s,-3*s,3*s,3*s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#A07510'; ctx.lineWidth=0.8*s; ctx.stroke();
  ctx.restore();
  
  ctx.shadowColor='rgba(255,215,0,0.5)'; ctx.shadowBlur=16*s;
  const w=36*s, h=28*s;
  ctx.fillStyle='#E8B830';
  ctx.beginPath();
  ctx.moveTo(-w*0.4,-h*0.2); ctx.lineTo(w*0.35,-h*0.25);
  ctx.quadraticCurveTo(w*0.5,-h*0.1,w*0.45,h*0.15);
  ctx.lineTo(w*0.3,h*0.35); ctx.lineTo(-w*0.35,h*0.35);
  ctx.quadraticCurveTo(-w*0.5,h*0.2,-w*0.45,-h*0.05);
  ctx.closePath(); ctx.fill(); ctx.shadowBlur=0;
  
  const bGrad=ctx.createLinearGradient(-w*0.4,-h*0.3,w*0.3,h*0.4);
  bGrad.addColorStop(0,'rgba(255,240,150,0.6)');
  bGrad.addColorStop(0.5,'rgba(232,184,48,0.1)');
  bGrad.addColorStop(1,'rgba(180,130,20,0.4)');
  ctx.fillStyle=bGrad;
  ctx.beginPath();
  ctx.moveTo(-w*0.4,-h*0.2); ctx.lineTo(w*0.35,-h*0.25);
  ctx.quadraticCurveTo(w*0.5,-h*0.1,w*0.45,h*0.15);
  ctx.lineTo(w*0.3,h*0.35); ctx.lineTo(-w*0.35,h*0.35);
  ctx.quadraticCurveTo(-w*0.5,h*0.2,-w*0.45,-h*0.05);
  ctx.closePath(); ctx.fill();
  
  ctx.strokeStyle='#B8860B'; ctx.lineWidth=1.5*s;
  ctx.beginPath();
  ctx.moveTo(-w*0.4,-h*0.2); ctx.lineTo(w*0.35,-h*0.25);
  ctx.quadraticCurveTo(w*0.5,-h*0.1,w*0.45,h*0.15);
  ctx.lineTo(w*0.3,h*0.35); ctx.lineTo(-w*0.35,h*0.35);
  ctx.quadraticCurveTo(-w*0.5,h*0.2,-w*0.45,-h*0.05);
  ctx.closePath(); ctx.stroke();
  
  ctx.fillStyle='rgba(255,255,220,0.5)';
  ctx.beginPath();
  ctx.moveTo(-w*0.25,-h*0.15); ctx.lineTo(w*0.05,-h*0.2);
  ctx.lineTo(-w*0.05,0); ctx.lineTo(-w*0.3,h*0.05);
  ctx.closePath(); ctx.fill();
  
  // Left wing
  ctx.save(); ctx.translate(-w*0.2,-h*0.1); ctx.rotate(-12*Math.PI/180);
  const wg=ctx.createLinearGradient(0,0,-w*0.5,-h*0.5);
  wg.addColorStop(0,'#DAA520'); wg.addColorStop(1,'#FFD700');
  ctx.fillStyle=wg;
  ctx.beginPath(); ctx.moveTo(0,0);
  ctx.quadraticCurveTo(-w*0.3,-h*0.55,-w*0.5,-h*0.35);
  ctx.quadraticCurveTo(-w*0.4,-h*0.15,-w*0.1,h*0.05);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#B8860B'; ctx.lineWidth=0.8*s; ctx.stroke();
  ctx.restore();
  
  // Face
  ctx.strokeStyle='#4A3015'; ctx.lineWidth=2.2*s; ctx.lineCap='round';
  ctx.beginPath(); ctx.arc(0,-h*0.02,3*s,Math.PI*1.1,Math.PI*1.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(w*0.18,-h*0.05,3*s,Math.PI*1.1,Math.PI*1.9); ctx.stroke();
  ctx.lineWidth=1.5*s;
  ctx.beginPath(); ctx.arc(w*0.1,h*0.1,4*s,0,Math.PI); ctx.stroke();
  ctx.fillStyle='rgba(255,140,140,0.4)';
  ctx.beginPath(); ctx.ellipse(-w*0.08,h*0.1,5*s,3.5*s,0,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(w*0.25,h*0.07,5*s,3.5*s,0,0,Math.PI*2); ctx.fill();
  
  ctx.restore();
}

function drawCoin(ctx,x,y,r) {
  ctx.save();
  const cg=ctx.createRadialGradient(x-r*0.3,y-r*0.3,0,x,y,r);
  cg.addColorStop(0,'#FFF8B0'); cg.addColorStop(0.5,'#FFD700');
  cg.addColorStop(0.8,'#DAA520'); cg.addColorStop(1,'#B8860B');
  ctx.fillStyle=cg;
  ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#B8860B'; ctx.lineWidth=r*0.1;
  ctx.beginPath(); ctx.arc(x,y,r*0.7,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='#B8860B'; ctx.font=`bold ${r}px Arial`;
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText('$',x,y+r*0.05);
  ctx.restore();
}

function roundRect(ctx,x,y,w,h,r) {
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y);
  ctx.quadraticCurveTo(x+w,y,x+w,y+r); ctx.lineTo(x+w,y+h-r);
  ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h); ctx.lineTo(x+r,y+h);
  ctx.quadraticCurveTo(x,y+h,x,y+h-r); ctx.lineTo(x,y+r);
  ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.closePath();
}

// ========== Screenshot 1: Home ==========
{
  const c = createCanvas(W,H), cx = c.getContext('2d');
  // BG
  cx.fillStyle='#FFF8E8'; cx.fillRect(0,0,W,H);
  
  // Price header
  cx.fillStyle='#8B95A1'; cx.font='500 22px sans-serif'; cx.textAlign='left';
  cx.fillText('오늘의 금 1돈 값은', 32, 80);
  cx.fillStyle='#191F28'; cx.font='bold 52px sans-serif';
  cx.fillText('954,000원', 32, 138);
  // Gold bar
  const gb=cx.createLinearGradient(32,0,W-32,0);
  gb.addColorStop(0,'#E0A800'); gb.addColorStop(1,'#FFE066');
  cx.fillStyle=gb; cx.fillRect(32,155,W-64,4);
  
  // Main card
  cx.fillStyle='rgba(255,255,255,0.5)';
  roundRect(cx,24,180,W-48,620,20); cx.fill();
  
  // Stats
  cx.fillStyle='#EBF3FF'; roundRect(cx,40,200,110,32,6); cx.fill();
  cx.fillStyle='#3182F6'; cx.font='600 14px sans-serif'; cx.fillText('최고 기록',52,222);
  cx.fillStyle='#191F28'; cx.font='600 16px sans-serif'; cx.fillText('12점',160,222);
  
  cx.fillStyle='#EBF3FF'; roundRect(cx,210,200,100,32,6); cx.fill();
  cx.fillStyle='#3182F6'; cx.font='600 14px sans-serif'; cx.fillText('총 게임',222,222);
  cx.fillStyle='#191F28'; cx.font='600 16px sans-serif'; cx.fillText('8판',320,222);
  
  // Character
  drawCharacter(cx, W/2, 380, 3.5);
  
  // Bubble
  cx.fillStyle='rgba(25,31,40,0.85)';
  roundRect(cx,W/2-100,480,200,36,18); cx.fill();
  cx.fillStyle='#fff'; cx.font='500 15px sans-serif'; cx.textAlign='center';
  cx.fillText('금짹이를 눌러보세요',W/2,503);
  
  // Gold display
  cx.textAlign='left';
  cx.fillStyle='#4E5968'; cx.font='600 18px sans-serif';
  cx.fillText('지금까지 모은 금',40,560);
  cx.fillStyle='#D0D5DC'; cx.font='800 48px sans-serif';
  cx.fillText('0.0000',40,615);
  cx.fillStyle='#E0A800';
  cx.fillText('0384',295,615);
  cx.fillStyle='#8B95A1'; cx.font='600 28px sans-serif';
  cx.fillText('g',480,615);
  
  // Action grid
  cx.fillStyle='#F2F4F6'; roundRect(cx,40,650,270,120,16); cx.fill();
  cx.fillStyle='#191F28'; cx.font='700 18px sans-serif'; cx.textAlign='center';
  cx.fillText('⛏️',175,690);
  cx.fillText('채굴 시작',175,720);
  cx.fillStyle='#8B95A1'; cx.font='400 13px sans-serif';
  cx.fillText('오늘 5회 남음',175,745);
  
  cx.fillStyle='#F2F4F6'; roundRect(cx,326,650,270,120,16); cx.fill();
  cx.fillStyle='#191F28'; cx.font='700 18px sans-serif';
  cx.fillText('⚡',461,690);
  cx.fillText('추가 채굴',461,720);
  cx.fillStyle='#8B95A1'; cx.font='400 13px sans-serif';
  cx.fillText('광고 보고 +1회',461,745);
  // AD badge
  cx.fillStyle='#3182F6'; roundRect(cx,540,656,30,18,6); cx.fill();
  cx.fillStyle='#fff'; cx.font='bold 10px sans-serif';
  cx.fillText('AD',555,669);
  
  writeFileSync('goldzzac-ss1.png', c.toBuffer('image/png'));
}

// ========== Screenshot 2: Game ==========
{
  const c = createCanvas(W,H), cx = c.getContext('2d');
  // Sky
  const sky=cx.createLinearGradient(0,0,0,H*0.9);
  sky.addColorStop(0,'#FFF9F0'); sky.addColorStop(0.3,'#FFF0DE');
  sky.addColorStop(0.6,'#FFE2BE'); sky.addColorStop(0.9,'#EDBA50');
  cx.fillStyle=sky; cx.fillRect(0,0,W,H*0.9);
  
  // Ground
  const gg=cx.createLinearGradient(0,H*0.9,0,H);
  gg.addColorStop(0,'#C8960F'); gg.addColorStop(1,'#6B4E06');
  cx.fillStyle=gg; cx.fillRect(0,H*0.9,W,H*0.1);
  cx.fillStyle='#DAA520'; cx.fillRect(0,H*0.9,W,3);
  
  // Pipes (golden)
  function drawPipe(x,topH,botY) {
    const pw=55;
    const pg=cx.createLinearGradient(x,0,x+pw,0);
    pg.addColorStop(0,'#8B6508'); pg.addColorStop(0.3,'#C8960F');
    pg.addColorStop(0.5,'#E8B830'); pg.addColorStop(0.7,'#C8960F'); pg.addColorStop(1,'#8B6508');
    cx.fillStyle=pg;
    cx.fillRect(x+2,0,pw-4,topH-24);
    cx.fillRect(x+2,botY+24,pw-4,H*0.9-botY-24);
    // Caps
    const cg=cx.createLinearGradient(x-3,0,x+pw+3,0);
    cg.addColorStop(0,'#A87B0A'); cg.addColorStop(0.4,'#F0C840'); cg.addColorStop(0.6,'#FFE066'); cg.addColorStop(1,'#A87B0A');
    cx.fillStyle=cg;
    cx.fillRect(x-4,topH-28,pw+8,28);
    cx.fillRect(x-4,botY,pw+8,28);
  }
  drawPipe(420,280,440);
  drawPipe(180,350,520);
  
  // Coins
  drawCoin(cx,210,435,16); drawCoin(cx,450,360,16);
  
  // Character in game
  drawCharacter(cx, 150, 400, 2);
  
  // HUD
  cx.fillStyle='#FFD700'; cx.font='bold 20px sans-serif'; cx.textAlign='center';
  // coin icon
  cx.save();
  cx.fillStyle='#E0A800';
  cx.beginPath(); cx.arc(W/2-25,50,16,0,Math.PI*2); cx.fill();
  cx.fillStyle='#8B6914'; cx.font='bold 12px sans-serif';
  cx.fillText('$',W/2-25,54);
  cx.restore();
  cx.fillStyle='#fff'; cx.font='800 56px sans-serif';
  cx.shadowColor='rgba(0,0,0,0.3)'; cx.shadowBlur=8;
  cx.fillText('7',W/2+10,68);
  cx.shadowBlur=0;
  
  // Buildings silhouette
  cx.fillStyle='#D9BD8A';
  const builds = [{x:0,w:50,h:80},{x:55,w:35,h:130},{x:95,w:60,h:70},{x:500,w:40,h:150},{x:545,w:55,h:90},{x:300,w:45,h:110},{x:350,w:60,h:60}];
  for(const b of builds) cx.fillRect(b.x,H*0.9-b.h-10,b.w,b.h+10);
  
  writeFileSync('goldzzac-ss2.png', c.toBuffer('image/png'));
}

// ========== Screenshot 3: Game Over ==========
{
  const c = createCanvas(W,H), cx = c.getContext('2d');
  // Dark overlay on game bg
  const sky=cx.createLinearGradient(0,0,0,H*0.9);
  sky.addColorStop(0,'#FFF9F0'); sky.addColorStop(0.9,'#EDBA50');
  cx.fillStyle=sky; cx.fillRect(0,0,W,H);
  cx.fillStyle='rgba(0,0,0,0.45)'; cx.fillRect(0,0,W,H);
  
  // Bottom sheet
  cx.fillStyle='#fff';
  roundRect(cx,0,H*0.35,W,H*0.65,24); cx.fill();
  
  // Handle
  cx.fillStyle='#E5E8EB';
  roundRect(cx,W/2-18,H*0.35+12,36,4,2); cx.fill();
  
  // Title
  cx.fillStyle='#191F28'; cx.font='800 26px sans-serif'; cx.textAlign='center';
  cx.fillText('채굴 종료!',W/2,H*0.35+60);
  
  // Score card
  cx.fillStyle='#F2F4F6'; roundRect(cx,30,H*0.35+80,W-60,100,16); cx.fill();
  cx.fillStyle='#8B95A1'; cx.font='500 14px sans-serif';
  cx.fillText('획득 금화',W*0.3,H*0.35+115);
  cx.fillStyle='#191F28'; cx.font='800 40px sans-serif';
  cx.fillText('12',W*0.3,H*0.35+158);
  
  cx.fillStyle='#E5E8EB'; cx.fillRect(W/2,H*0.35+100,1,55);
  
  cx.fillStyle='#8B95A1'; cx.font='500 14px sans-serif';
  cx.fillText('최고 기록',W*0.7,H*0.35+115);
  cx.fillStyle='#8B95A1'; cx.font='800 28px sans-serif';
  cx.fillText('12',W*0.7,H*0.35+155);
  
  // Convert card
  cx.fillStyle='#FFF6D6'; roundRect(cx,30,H*0.35+200,W-60,110,16); cx.fill();
  cx.fillStyle='#4E5968'; cx.font='500 16px sans-serif';
  cx.fillText('광고를 보면 0.000024g으로 바꿀 수 있어요',W/2,H*0.35+240);
  
  cx.fillStyle='#191F28'; roundRect(cx,45,H*0.35+260,W-90,46,12); cx.fill();
  cx.fillStyle='#fff'; cx.font='700 17px sans-serif';
  cx.fillText('광고 보고 금 받기',W/2,H*0.35+288);
  
  // Buttons
  cx.fillStyle='#191F28'; roundRect(cx,30,H*0.35+330,W/2-45,50,12); cx.fill();
  cx.fillStyle='#fff'; cx.font='700 17px sans-serif';
  cx.fillText('다시하기 (4)',W*0.27,H*0.35+360);
  
  cx.fillStyle='#34C759'; roundRect(cx,W/2+15,H*0.35+330,W/2-45,50,12); cx.fill();
  cx.fillStyle='#fff';
  cx.fillText('공유',W*0.73,H*0.35+360);
  
  cx.fillStyle='#3182F6'; roundRect(cx,30,H*0.35+395,W/2-45,50,12); cx.fill();
  cx.fillStyle='#fff';
  cx.fillText('리더보드',W*0.27,H*0.35+425);
  
  cx.fillStyle='#F2F4F6'; roundRect(cx,W/2+15,H*0.35+395,W/2-45,50,12); cx.fill();
  cx.fillStyle='#4E5968';
  cx.fillText('홈',W*0.73,H*0.35+425);
  
  writeFileSync('goldzzac-ss3.png', c.toBuffer('image/png'));
}

console.log('3장 생성 완료!');
