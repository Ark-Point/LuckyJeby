// Gold Rush Game Engine - HTML5 Canvas based

export interface GameState {
  nugget: Nugget;
  pipes: Pipe[];
  coins: Coin[];
  particles: Particle[];
  score: number;
  coins_collected: number;
  bestScore: number;
  gameOver: boolean;
  started: boolean;
  groundOffset: number;
}

interface Nugget {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityY: number;
  rotation: number;
}

interface Pipe {
  x: number;
  topY: number;
  bottomY: number;
  width: number;
  height: number;
  passed: boolean;
}

interface Coin {
  x: number;
  y: number;
  radius: number;
  collected: boolean;
  sparkle: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

// Game constants
const GRAVITY = 0.45;
const JUMP_FORCE = -7.5;
const PIPE_SPEED = 2.5;
const PIPE_SPAWN_INTERVAL = 1600;
const PIPE_GAP = 155;
const PIPE_WIDTH = 60;
const GROUND_HEIGHT = 80;
const NUGGET_WIDTH = 44;
const NUGGET_HEIGHT = 34;
const COIN_RADIUS = 14;

export class FlappyEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private state: GameState;
  private animFrameId: number | null = null;
  private lastPipeSpawn: number = 0;
  private onScoreChange?: (score: number, coins: number) => void;
  private onGameOver?: (score: number, coins: number, bestScore: number) => void;
  private onCoinCollect?: () => void;
  private frameCount: number = 0;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks?: {
      onScoreChange?: (score: number, coins: number) => void;
      onGameOver?: (score: number, coins: number, bestScore: number) => void;
      onCoinCollect?: () => void;
    }
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.onScoreChange = callbacks?.onScoreChange;
    this.onGameOver = callbacks?.onGameOver;
    this.onCoinCollect = callbacks?.onCoinCollect;

    this.state = this.createInitialState();
  }

  private createInitialState(): GameState {
    return {
      nugget: {
        x: this.canvas.width * 0.2,
        y: this.canvas.height * 0.4,
        width: NUGGET_WIDTH,
        height: NUGGET_HEIGHT,
        velocityY: 0,
        rotation: 0,
      },
      pipes: [],
      coins: [],
      particles: [],
      score: 0,
      coins_collected: 0,
      bestScore: 0,
      gameOver: false,
      started: false,
      groundOffset: 0,
    };
  }

  setBestScore(score: number) {
    this.state.bestScore = score;
  }

  start() {
    this.state = this.createInitialState();
    this.state.started = true;
    this.lastPipeSpawn = performance.now();
    this.frameCount = 0;
    this.jump();
    this.loop();
  }

  stop() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  jump() {
    if (this.state.gameOver) return;
    this.state.nugget.velocityY = JUMP_FORCE;
  }

  getState(): GameState {
    return this.state;
  }

  renderIdle() {
    this.drawBackground();
    this.drawGround();

    const bob = Math.sin(Date.now() / 300) * 8;
    const nugget = {
      ...this.state.nugget,
      y: this.canvas.height * 0.4 + bob,
      rotation: 0,
    };
    this.drawNugget(nugget);

    // Draw some floating coins for decoration
    const t = Date.now() * 0.001;
    this.drawCoin(this.canvas.width * 0.6, this.canvas.height * 0.3 + Math.sin(t * 1.5) * 10, COIN_RADIUS, t * 3);
    this.drawCoin(this.canvas.width * 0.75, this.canvas.height * 0.5 + Math.sin(t * 2) * 8, COIN_RADIUS * 0.8, t * 2);
    this.drawCoin(this.canvas.width * 0.5, this.canvas.height * 0.55 + Math.sin(t) * 12, COIN_RADIUS * 0.9, t * 4);
  }

  private loop = () => {
    if (!this.state.started) return;

    this.update();
    this.render();

    if (!this.state.gameOver) {
      this.animFrameId = requestAnimationFrame(this.loop);
    }
  };

  private update() {
    const { nugget, pipes, coins, particles } = this.state;
    const canvasH = this.canvas.height;
    const groundTop = canvasH - GROUND_HEIGHT;

    this.frameCount++;

    // Nugget physics
    nugget.velocityY += GRAVITY;
    nugget.y += nugget.velocityY;

    // Rotation
    if (nugget.velocityY < 0) {
      nugget.rotation = Math.max(-25, nugget.velocityY * 3);
    } else {
      nugget.rotation = Math.min(90, nugget.velocityY * 4);
    }

    // Ceiling
    if (nugget.y < 0) {
      nugget.y = 0;
      nugget.velocityY = 0;
    }

    // Ground collision
    if (nugget.y + nugget.height >= groundTop) {
      nugget.y = groundTop - nugget.height;
      this.endGame();
      return;
    }

    // Spawn pipes + coins
    const now = performance.now();
    if (now - this.lastPipeSpawn > PIPE_SPAWN_INTERVAL) {
      this.spawnPipeAndCoins();
      this.lastPipeSpawn = now;
    }

    // Move pipes
    for (let i = pipes.length - 1; i >= 0; i--) {
      const pipe = pipes[i];
      pipe.x -= PIPE_SPEED;

      // Passed pipe = score
      if (!pipe.passed && nugget.x > pipe.x + pipe.width) {
        pipe.passed = true;
      }

      if (pipe.x + pipe.width < 0) {
        pipes.splice(i, 1);
      }

      if (this.checkPipeCollision(nugget, pipe)) {
        this.endGame();
        return;
      }
    }

    // Move & collect coins
    for (let i = coins.length - 1; i >= 0; i--) {
      const coin = coins[i];
      coin.x -= PIPE_SPEED;
      coin.sparkle += 0.1;

      if (!coin.collected && this.checkCoinCollision(nugget, coin)) {
        coin.collected = true;
        this.state.coins_collected++;
        this.state.score = this.state.coins_collected;
        this.spawnCoinParticles(coin.x, coin.y);
        this.onCoinCollect?.();
        this.onScoreChange?.(this.state.score, this.state.coins_collected);
      }

      if (coin.x + coin.radius < 0) {
        coins.splice(i, 1);
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.1;
      p.life--;
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    }

    // Ground scroll
    this.state.groundOffset = (this.state.groundOffset + PIPE_SPEED) % 24;
  }

  private spawnPipeAndCoins() {
    const canvasH = this.canvas.height;
    const groundTop = canvasH - GROUND_HEIGHT;
    const minTop = 60;
    const maxTop = groundTop - PIPE_GAP - 60;
    const topY = minTop + Math.random() * (maxTop - minTop);

    this.state.pipes.push({
      x: this.canvas.width,
      topY: topY,
      bottomY: topY + PIPE_GAP,
      width: PIPE_WIDTH,
      height: 512,
      passed: false,
    });

    // Spawn coins in the gap
    const gapCenterY = topY + PIPE_GAP / 2;
    const coinX = this.canvas.width + PIPE_WIDTH / 2;

    // Main coin in the center of the gap
    this.state.coins.push({
      x: coinX,
      y: gapCenterY,
      radius: COIN_RADIUS,
      collected: false,
      sparkle: Math.random() * Math.PI * 2,
    });

    // Randomly spawn extra coins in patterns
    const pattern = Math.random();
    if (pattern < 0.3) {
      // Vertical line of 3
      this.state.coins.push({
        x: coinX,
        y: gapCenterY - 30,
        radius: COIN_RADIUS,
        collected: false,
        sparkle: Math.random() * Math.PI * 2,
      });
      this.state.coins.push({
        x: coinX,
        y: gapCenterY + 30,
        radius: COIN_RADIUS,
        collected: false,
        sparkle: Math.random() * Math.PI * 2,
      });
    } else if (pattern < 0.5) {
      // Trail of coins before pipe
      for (let i = 1; i <= 3; i++) {
        this.state.coins.push({
          x: coinX - i * 35,
          y: gapCenterY + Math.sin(i * 0.8) * 20,
          radius: COIN_RADIUS,
          collected: false,
          sparkle: Math.random() * Math.PI * 2,
        });
      }
    } else if (pattern < 0.65) {
      // Big gold coin (rare, worth visual emphasis)
      this.state.coins[this.state.coins.length - 1].radius = COIN_RADIUS * 1.4;
    }
  }

  private checkPipeCollision(nugget: Nugget, pipe: Pipe): boolean {
    const nL = nugget.x + 6;
    const nR = nugget.x + nugget.width - 6;
    const nT = nugget.y + 4;
    const nB = nugget.y + nugget.height - 4;

    const pL = pipe.x;
    const pR = pipe.x + pipe.width;

    if (nR > pL && nL < pR) {
      if (nT < pipe.topY) return true;
      if (nB > pipe.bottomY) return true;
    }
    return false;
  }

  private checkCoinCollision(nugget: Nugget, coin: Coin): boolean {
    const cx = nugget.x + nugget.width / 2;
    const cy = nugget.y + nugget.height / 2;
    const dx = cx - coin.x;
    const dy = cy - coin.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    return dist < coin.radius + nugget.width * 0.35;
  }

  private spawnCoinParticles(x: number, y: number) {
    const colors = ['#FFD700', '#FFA500', '#FFEC8B', '#FFE4B5', '#FFF8DC'];
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.5;
      this.state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * (2 + Math.random() * 2),
        vy: Math.sin(angle) * (2 + Math.random() * 2) - 1,
        life: 20 + Math.random() * 10,
        maxLife: 30,
        size: 3 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }

  private endGame() {
    this.state.gameOver = true;
    if (this.state.score > this.state.bestScore) {
      this.state.bestScore = this.state.score;
    }
    this.onGameOver?.(this.state.score, this.state.coins_collected, this.state.bestScore);
  }

  private render() {
    this.drawBackground();
    this.drawPipes();
    this.drawCoins();
    this.drawGround();
    this.drawParticles();
    this.drawNugget(this.state.nugget);
  }

  private drawBackground() {
    const { width, height } = this.canvas;
    const ctx = this.ctx;
    const groundTop = height - GROUND_HEIGHT;

    // Warm premium sky — cream → peach → gold
    const sky = ctx.createLinearGradient(0, 0, 0, groundTop);
    sky.addColorStop(0, '#FFF9F0');
    sky.addColorStop(0.3, '#FFF0DE');
    sky.addColorStop(0.55, '#FFE2BE');
    sky.addColorStop(0.75, '#FFD6A0');
    sky.addColorStop(0.9, '#F5C46A');
    sky.addColorStop(1, '#EDBA50');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, groundTop);

    const t = this.state.started ? this.frameCount * 0.015 : Date.now() * 0.001;

    // Soft warm clouds
    const co = this.state.started ? (this.frameCount * 0.4) % (width + 200) : (Date.now() * 0.012) % (width + 200);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    this.drawCloud(ctx, (width * 0.15 - co + width + 200) % (width + 200) - 100, height * 0.1, 70);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    this.drawCloud(ctx, (width * 0.6 - co * 0.6 + width + 200) % (width + 200) - 100, height * 0.18, 90);
    ctx.fillStyle = 'rgba(255, 250, 240, 0.5)';
    this.drawCloud(ctx, (width * 0.85 - co * 0.4 + width + 200) % (width + 200) - 100, height * 0.07, 55);

    // City skyline (far layer — soft bronze)
    const skylineY = groundTop - 10;
    this.drawCitySilhouette(ctx, width, skylineY, 0.5, '#D9BD8A', t);
    // City skyline (near layer — warm bronze)
    this.drawCitySilhouette(ctx, width, skylineY + 15, 0.8, '#C4A060', t);

    // Sparkles / floating gold particles
    for (let i = 0; i < 20; i++) {
      const sx = ((i * 83 + t * 20) % (width + 20)) - 10;
      const sy = ((i * 47 + 30) % (groundTop * 0.85));
      const twinkle = Math.sin(t * 3 + i * 1.7) * 0.5 + 0.5;
      this.drawSparkle(ctx, sx, sy, 1.5 + twinkle * 2, twinkle);
    }
  }

  private drawCitySilhouette(
    ctx: CanvasRenderingContext2D, w: number, baseY: number,
    scale: number, color: string, t: number,
  ) {
    ctx.fillStyle = color;
    // Seeded building pattern
    const buildings = [
      { x: 0.02, bw: 0.08, h: 0.18 },
      { x: 0.10, bw: 0.05, h: 0.28 },
      { x: 0.15, bw: 0.07, h: 0.15 },
      { x: 0.22, bw: 0.04, h: 0.35 },
      { x: 0.27, bw: 0.09, h: 0.2 },
      { x: 0.37, bw: 0.06, h: 0.32 },
      { x: 0.44, bw: 0.08, h: 0.14 },
      { x: 0.52, bw: 0.05, h: 0.4 },
      { x: 0.58, bw: 0.07, h: 0.22 },
      { x: 0.66, bw: 0.04, h: 0.3 },
      { x: 0.71, bw: 0.08, h: 0.16 },
      { x: 0.80, bw: 0.06, h: 0.36 },
      { x: 0.87, bw: 0.05, h: 0.2 },
      { x: 0.93, bw: 0.07, h: 0.25 },
    ];
    for (const b of buildings) {
      const bx = b.x * w;
      const bw = b.bw * w;
      const bh = b.h * 200 * scale;
      ctx.fillRect(bx, baseY - bh, bw, bh + 20);

      // Spire on tall buildings
      if (b.h > 0.25) {
        ctx.fillRect(bx + bw * 0.35, baseY - bh - 12 * scale, bw * 0.3, 12 * scale);
        ctx.beginPath();
        ctx.moveTo(bx + bw * 0.5, baseY - bh - 22 * scale);
        ctx.lineTo(bx + bw * 0.35, baseY - bh - 12 * scale);
        ctx.lineTo(bx + bw * 0.65, baseY - bh - 12 * scale);
        ctx.closePath();
        ctx.fill();
      }

      // Warm glowing windows
      const winColor = `rgba(255, 245, 220, ${0.5 + Math.sin(t * 2 + b.x * 20) * 0.2})`;
      ctx.fillStyle = winColor;
      const winRows = Math.floor(bh / (14 * scale));
      for (let r = 1; r < winRows; r++) {
        for (let c = 0; c < 3; c++) {
          const wx = bx + bw * 0.2 + c * bw * 0.25;
          const wy = baseY - r * 14 * scale;
          ctx.fillRect(wx, wy, bw * 0.12, 6 * scale);
        }
      }
      ctx.fillStyle = color;
    }
  }

  private drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, alpha: number) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.9;
    ctx.fillStyle = '#FFD700';
    // 4-point star
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.lineTo(x + size * 0.35, y);
    ctx.lineTo(x, y + size);
    ctx.lineTo(x - size * 0.35, y);
    ctx.closePath();
    ctx.fill();
    // Cross sparkle
    ctx.fillRect(x - size * 0.7, y - 0.5, size * 1.4, 1);
    ctx.restore();
  }

  private drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
    ctx.beginPath();
    ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
    ctx.arc(x + size * 0.4, y - size * 0.15, size * 0.4, 0, Math.PI * 2);
    ctx.arc(x + size * 0.8, y, size * 0.35, 0, Math.PI * 2);
    ctx.arc(x + size * 0.4, y + size * 0.1, size * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawGround() {
    const { width, height } = this.canvas;
    const ctx = this.ctx;
    const groundTop = height - GROUND_HEIGHT;

    // Golden road
    const gGrad = ctx.createLinearGradient(0, groundTop, 0, height);
    gGrad.addColorStop(0, '#C8960F');
    gGrad.addColorStop(0.2, '#A87B0A');
    gGrad.addColorStop(0.6, '#8B6508');
    gGrad.addColorStop(1, '#6B4E06');
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, groundTop, width, GROUND_HEIGHT);

    // Shimmer stripes
    const t = this.state.started ? this.frameCount * 0.03 : Date.now() * 0.001;
    for (let x = -this.state.groundOffset; x < width; x += 20) {
      const shimmer = Math.sin(t * 3 + x * 0.1) * 0.15 + 0.15;
      ctx.fillStyle = `rgba(255, 230, 120, ${shimmer})`;
      ctx.fillRect(x, groundTop + 6, 12, 3);
      ctx.fillRect(x + 8, groundTop + 18, 10, 2);
      ctx.fillRect(x + 3, groundTop + 30, 8, 2);
    }

    // Top edge glow
    const edgeGrad = ctx.createLinearGradient(0, groundTop - 2, 0, groundTop + 4);
    edgeGrad.addColorStop(0, 'rgba(255, 215, 0, 0.6)');
    edgeGrad.addColorStop(1, 'rgba(255, 215, 0, 0)');
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, groundTop - 2, width, 6);

    ctx.fillStyle = '#DAA520';
    ctx.fillRect(0, groundTop, width, 2);
  }

  private drawPipes() {
    const ctx = this.ctx;
    const groundTop = this.canvas.height - GROUND_HEIGHT;

    for (const pipe of this.state.pipes) {
      // Golden column body
      const bodyGrad = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipe.width, 0);
      bodyGrad.addColorStop(0, '#8B6508');
      bodyGrad.addColorStop(0.2, '#C8960F');
      bodyGrad.addColorStop(0.5, '#E8B830');
      bodyGrad.addColorStop(0.8, '#C8960F');
      bodyGrad.addColorStop(1, '#8B6508');

      // Top pipe body
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(pipe.x + 2, 0, pipe.width - 4, pipe.topY - 24);

      // Shine line
      ctx.fillStyle = 'rgba(255, 240, 150, 0.25)';
      ctx.fillRect(pipe.x + pipe.width * 0.3, 0, pipe.width * 0.15, pipe.topY - 24);

      ctx.strokeStyle = '#6B4E06';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pipe.x + 2, 0, pipe.width - 4, pipe.topY - 24);

      // Top cap — ornate gold
      const capGrad = ctx.createLinearGradient(pipe.x - 3, 0, pipe.x + pipe.width + 3, 0);
      capGrad.addColorStop(0, '#A87B0A');
      capGrad.addColorStop(0.3, '#F0C840');
      capGrad.addColorStop(0.5, '#FFE066');
      capGrad.addColorStop(0.7, '#F0C840');
      capGrad.addColorStop(1, '#A87B0A');
      ctx.fillStyle = capGrad;
      ctx.fillRect(pipe.x - 4, pipe.topY - 28, pipe.width + 8, 28);
      ctx.strokeStyle = '#6B4E06';
      ctx.strokeRect(pipe.x - 4, pipe.topY - 28, pipe.width + 8, 28);

      // Cap decorative lines
      ctx.fillStyle = 'rgba(255, 255, 200, 0.4)';
      ctx.fillRect(pipe.x, pipe.topY - 26, pipe.width, 2);
      ctx.fillRect(pipe.x, pipe.topY - 6, pipe.width, 2);

      // Bottom pipe body
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(pipe.x + 2, pipe.bottomY + 24, pipe.width - 4, groundTop - pipe.bottomY - 24);

      ctx.fillStyle = 'rgba(255, 240, 150, 0.25)';
      ctx.fillRect(pipe.x + pipe.width * 0.3, pipe.bottomY + 24, pipe.width * 0.15, groundTop - pipe.bottomY - 24);

      ctx.strokeStyle = '#6B4E06';
      ctx.strokeRect(pipe.x + 2, pipe.bottomY + 24, pipe.width - 4, groundTop - pipe.bottomY - 24);

      // Bottom cap
      ctx.fillStyle = capGrad;
      ctx.fillRect(pipe.x - 4, pipe.bottomY, pipe.width + 8, 28);
      ctx.strokeStyle = '#6B4E06';
      ctx.strokeRect(pipe.x - 4, pipe.bottomY, pipe.width + 8, 28);

      ctx.fillStyle = 'rgba(255, 255, 200, 0.4)';
      ctx.fillRect(pipe.x, pipe.bottomY + 2, pipe.width, 2);
      ctx.fillRect(pipe.x, pipe.bottomY + 22, pipe.width, 2);
    }
  }

  private drawCoins() {
    for (const coin of this.state.coins) {
      if (coin.collected) continue;
      this.drawCoin(coin.x, coin.y, coin.radius, coin.sparkle);
    }
  }

  private drawCoin(x: number, y: number, radius: number, sparkle: number) {
    const ctx = this.ctx;
    ctx.save();

    // Glow
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 12;

    // Coin body
    const coinGrad = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.3, 0, x, y, radius);
    coinGrad.addColorStop(0, '#FFF8B0');
    coinGrad.addColorStop(0.5, '#FFD700');
    coinGrad.addColorStop(0.8, '#DAA520');
    coinGrad.addColorStop(1, '#B8860B');
    ctx.fillStyle = coinGrad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    // Inner circle
    ctx.strokeStyle = '#B8860B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.7, 0, Math.PI * 2);
    ctx.stroke();

    // $ or ₩ symbol
    ctx.fillStyle = '#B8860B';
    ctx.font = `bold ${radius * 1.0}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', x, y + 1);

    // Sparkle highlight
    const sparkleX = x + Math.cos(sparkle) * radius * 0.4;
    const sparkleY = y + Math.sin(sparkle) * radius * 0.4 - radius * 0.2;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(sparkleX, sparkleY, radius * 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawParticles() {
    const ctx = this.ctx;
    for (const p of this.state.particles) {
      const alpha = p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawNugget(nugget: Nugget) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(nugget.x + nugget.width / 2, nugget.y + nugget.height / 2);
    ctx.rotate((nugget.rotation * Math.PI) / 180);

    const w = nugget.width;
    const h = nugget.height;
    const wingFlap = Math.sin(this.state.started ? this.frameCount * 0.35 : Date.now() * 0.006) * 6;

    // Glow effect
    ctx.shadowColor = 'rgba(255, 215, 0, 0.5)';
    ctx.shadowBlur = 15;

    // Main gold body - trapezoid/nugget shape
    ctx.fillStyle = '#E8B830';
    ctx.beginPath();
    ctx.moveTo(-w * 0.4, -h * 0.2);           // top-left
    ctx.lineTo(w * 0.35, -h * 0.25);            // top-right
    ctx.quadraticCurveTo(w * 0.5, -h * 0.1, w * 0.45, h * 0.15); // right curve
    ctx.lineTo(w * 0.3, h * 0.35);              // bottom-right
    ctx.lineTo(-w * 0.35, h * 0.35);            // bottom-left
    ctx.quadraticCurveTo(-w * 0.5, h * 0.2, -w * 0.45, -h * 0.05); // left curve
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;

    // Gold body gradient overlay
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

    // Body outline
    ctx.strokeStyle = '#B8860B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-w * 0.4, -h * 0.2);
    ctx.lineTo(w * 0.35, -h * 0.25);
    ctx.quadraticCurveTo(w * 0.5, -h * 0.1, w * 0.45, h * 0.15);
    ctx.lineTo(w * 0.3, h * 0.35);
    ctx.lineTo(-w * 0.35, h * 0.35);
    ctx.quadraticCurveTo(-w * 0.5, h * 0.2, -w * 0.45, -h * 0.05);
    ctx.closePath();
    ctx.stroke();

    // Shine highlight
    ctx.fillStyle = 'rgba(255, 255, 220, 0.5)';
    ctx.beginPath();
    ctx.moveTo(-w * 0.25, -h * 0.15);
    ctx.lineTo(w * 0.05, -h * 0.2);
    ctx.lineTo(-w * 0.05, h * 0.0);
    ctx.lineTo(-w * 0.3, h * 0.05);
    ctx.closePath();
    ctx.fill();

    // Wings - golden feathered wings
    ctx.save();
    // Left wing
    ctx.translate(-w * 0.2, -h * 0.1);
    ctx.rotate((-15 + wingFlap * 0.8) * Math.PI / 180);
    const wingGrad = ctx.createLinearGradient(0, 0, -w * 0.5, -h * 0.5);
    wingGrad.addColorStop(0, '#DAA520');
    wingGrad.addColorStop(1, '#FFD700');
    ctx.fillStyle = wingGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-w * 0.3, -h * 0.6 + wingFlap, -w * 0.5, -h * 0.4 + wingFlap);
    ctx.quadraticCurveTo(-w * 0.4, -h * 0.15, -w * 0.1, h * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#B8860B';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Wing feather lines
    ctx.strokeStyle = 'rgba(184, 134, 11, 0.5)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-w * 0.08, -h * 0.05);
    ctx.quadraticCurveTo(-w * 0.25, -h * 0.35 + wingFlap, -w * 0.35, -h * 0.3 + wingFlap);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-w * 0.05, h * 0.0);
    ctx.quadraticCurveTo(-w * 0.2, -h * 0.2 + wingFlap, -w * 0.4, -h * 0.35 + wingFlap);
    ctx.stroke();
    ctx.restore();

    // Right wing (smaller, behind body)
    ctx.save();
    ctx.translate(w * 0.1, -h * 0.15);
    ctx.rotate((10 - wingFlap * 0.5) * Math.PI / 180);
    ctx.fillStyle = '#C49520';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(w * 0.2, -h * 0.4 + wingFlap * 0.7, w * 0.35, -h * 0.25 + wingFlap * 0.7);
    ctx.quadraticCurveTo(w * 0.25, -h * 0.05, w * 0.05, h * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#A07510';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();

    // Face - kawaii style (like the reference image)
    // Eyes - happy curved lines
    ctx.strokeStyle = '#5D4020';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    // Left eye
    ctx.beginPath();
    ctx.arc(w * 0.0, -h * 0.02, 3, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Right eye
    ctx.beginPath();
    ctx.arc(w * 0.18, -h * 0.05, 3, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Happy mouth - small curve
    ctx.strokeStyle = '#5D4020';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(w * 0.1, h * 0.1, 4, 0, Math.PI);
    ctx.stroke();

    // Blush (cute pink cheeks)
    ctx.fillStyle = 'rgba(255, 150, 150, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-w * 0.08, h * 0.1, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.25, h * 0.07, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
