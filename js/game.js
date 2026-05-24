const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 960;
canvas.height = 540;

const FLOOR_Y = 480;
const keys = {};

class Game {
  constructor() {
    this.state = 'title';
    this.score = 0;
    this.wave = 0;

    this.player = new Player(480, FLOOR_Y);
    this.waveManager = new WaveManager();
    this.particles = new ParticleSystem();
    this.upgrades = new UpgradeSystem();
    this.ui = new UI(this);

    this.lastTime = 0;
    this.gameTime = 0;
    this.betweenWaveTimer = 2;
    this.showingUpgrades = false;
    this.gameOverTimer = 0;

    this.regenTimer = 0;
    this.nextWaveReady = false;

    this.setupInput();
  }

  setupInput() {
    document.addEventListener('keydown', (e) => {
      keys[e.code] = true;

      if (e.code === 'Enter') {
        if (this.state === 'title') {
          this.startGame();
        } else if (this.state === 'gameover' && this.gameOverTimer > 1) {
          this.restartGame();
        }
      }

      if (this.state === 'playing') {
        if (e.code === 'KeyZ' || e.code === 'KeyJ') {
          this.player.attack();
          e.preventDefault();
        }
        if (e.code === 'KeyX' || e.code === 'KeyK') {
          this.player.dodge();
          e.preventDefault();
        }
        if (e.code === 'KeyE' || e.code === 'KeyL') {
          this.player.specialAttack(this.particles, this.waveManager.enemies);
          e.preventDefault();
        }
      }

      if (this.showingUpgrades && this.upgrades.pending) {
        if (e.code === 'Digit1' || e.code === 'Numpad1') {
          this.selectUpgrade(0);
        }
        if (e.code === 'Digit2' || e.code === 'Numpad2') {
          this.selectUpgrade(1);
        }
        if (e.code === 'Digit3' || e.code === 'Numpad3') {
          this.selectUpgrade(2);
        }
      }
    });

    document.addEventListener('keyup', (e) => {
      keys[e.code] = false;
    });
  }

  startGame() {
    this.state = 'playing';
    this.score = 0;
    this.wave = 0;
    this.player = new Player(480, FLOOR_Y);
    this.waveManager = new WaveManager();
    this.particles = new ParticleSystem();
    this.upgrades = new UpgradeSystem();
    this.gameTime = 0;
    this.showingUpgrades = false;
    this.nextWaveReady = false;
    this.regenTimer = 0;
    this.betweenWaveTimer = 2;
    this.startNextWave();
  }

  restartGame() {
    this.startGame();
  }

  startNextWave() {
    this.wave++;
    this.waveManager.startWave(this.wave);
    this.showingUpgrades = false;
    this.nextWaveReady = false;
  }

  showUpgradeChoices() {
    this.showingUpgrades = true;
    this.upgrades.rollChoices(this.player);
  }

  selectUpgrade(index) {
    this.upgrades.select(index, this.player);
    this.showingUpgrades = false;
    this.particles.emitLevelUp(this.player.x, this.player.y);
    this.nextWaveReady = false;
    this.betweenWaveTimer = 1;
    this.startNextWave();
  }

  update(dt) {
    if (this.state === 'gameover') {
      this.gameOverTimer += dt;
      this.particles.update(dt);
      return;
    }

    if (this.state !== 'playing') {
      this.particles.update(dt);
      return;
    }

    this.gameTime += dt;

    this.player.update(dt, keys, FLOOR_Y, this.waveManager.enemies);

    if (this.player.regen) {
      this.regenTimer += dt;
      if (this.regenTimer >= 1) {
        this.regenTimer -= 1;
        this.player.health = Math.min(this.player.health + this.player.regen, this.player.maxHealth);
      }
    }

    this.waveManager.update(dt, this.player, this.particles);

    const alive = this.waveManager.enemies.filter(e => !e.dead);
    for (const e of alive) {
      this.score += e.score * dt;
    }

    if (!this.showingUpgrades && this.waveManager.betweenWaves && !this.waveManager.waveActive) {
      if (!this.nextWaveReady) {
        this.betweenWaveTimer -= dt;
        if (this.betweenWaveTimer <= 0) {
          this.nextWaveReady = true;
          if (this.wave === 0) {
            this.startNextWave();
          } else {
            this.showUpgradeChoices();
          }
        }
      }
    }

    this.particles.update(dt);

    if (this.player.state === 'dead') {
      this.state = 'gameover';
      this.gameOverTimer = 0;
      this.score = Math.floor(this.score);
    }
  }

  draw() {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, 960, 540);

    this.drawBackground();

    this.particles.draw(ctx);

    this.player.draw(ctx);

    for (const e of this.waveManager.enemies) {
      e.draw(ctx);
    }

    if (this.state === 'title') {
      this.ui.drawTitle(ctx);
    } else if (this.state === 'playing') {
      this.ui.drawHUD(ctx, this.player, this.wave, Math.floor(this.score), this.waveManager.enemies);
      if (this.showingUpgrades && this.upgrades.pending) {
        this.ui.drawWaveComplete(ctx, this.upgrades);
      }
    } else if (this.state === 'gameover') {
      this.ui.drawHUD(ctx, this.player, this.wave, Math.floor(this.score), []);
      this.ui.drawGameOver(ctx, Math.floor(this.score), this.wave);
    }
  }

  drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    gradient.addColorStop(0, '#0f0f23');
    gradient.addColorStop(0.6, '#1a1a3e');
    gradient.addColorStop(1, '#2a1a3e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 960, FLOOR_Y);

    ctx.fillStyle = '#252540';
    ctx.fillRect(0, FLOOR_Y, 960, 60);

    ctx.fillStyle = '#303050';
    ctx.fillRect(0, FLOOR_Y, 960, 3);

    for (let i = 0; i < 20; i++) {
      const starX = (i * 47 + 13) % 960;
      const starY = (i * 31 + 7) % (FLOOR_Y * 0.6);
      const brightness = 0.3 + 0.7 * Math.sin(this.gameTime * 0.5 + i * 1.7) * 0.3 + 0.5;
      ctx.fillStyle = `rgba(200, 200, 255, ${brightness * 0.5})`;
      ctx.fillRect(Math.floor(starX), Math.floor(starY), 2, 2);
    }

    ctx.fillStyle = '#353550';
    for (let i = 0; i < 12; i++) {
      const px = i * 80 + ((this.gameTime * 10 * (0.5 + (i % 3) * 0.2)) % 80);
      ctx.fillRect(Math.floor(px % 960), FLOOR_Y + 5, 3, 2);
    }
  }

  gameLoop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    this.update(dt);
    this.draw();

    requestAnimationFrame((t) => this.gameLoop(t));
  }

  run() {
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.gameLoop(t));
  }
}

const game = new Game();
game.run();
