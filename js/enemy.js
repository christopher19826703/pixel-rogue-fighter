const ENEMY_TYPES = {
  slime: {
    name: '史莱姆',
    health: 30,
    speed: 60,
    damage: 8,
    color: '#44cc44',
    darkColor: '#228822',
    score: 10,
    size: 20,
  },
  skeleton: {
    name: '骷髅兵',
    health: 50,
    speed: 90,
    damage: 12,
    color: '#cccccc',
    darkColor: '#999999',
    score: 20,
    size: 28,
  },
  knight: {
    name: '骑士',
    health: 100,
    speed: 70,
    damage: 18,
    color: '#cc8844',
    darkColor: '#886633',
    score: 40,
    size: 32,
  },
  assassin: {
    name: '刺客',
    health: 40,
    speed: 150,
    damage: 15,
    color: '#8844cc',
    darkColor: '#552288',
    score: 30,
    size: 24,
  },
  boss_slime: {
    name: '史莱姆王',
    health: 300,
    speed: 40,
    damage: 25,
    color: '#44dd44',
    darkColor: '#22aa22',
    score: 100,
    size: 40,
  },
};

class Enemy {
  constructor(type, x, y, level) {
    const config = ENEMY_TYPES[type];
    this.type = type;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.width = config.size;
    this.height = config.size;
    this.speed = config.speed + level * 5;
    this.damage = config.damage + Math.floor(level * 1.5);
    this.color = config.color;
    this.darkColor = config.darkColor;
    this.score = config.score;
    this.name = config.name;

    this.maxHealth = config.health + level * 15;
    this.health = this.maxHealth;
    this.gravity = 700;
    this.onGround = false;

    this.facing = Math.random() > 0.5 ? 1 : -1;
    this.state = 'idle';
    this.stateTimer = 0;
    this.aggroRange = 300;
    this.attackRange = 30;
    this.attackCooldown = 0;
    this.attackRate = 1.0 + Math.random() * 0.5;
    this.hurtFlash = 0;
    this.dead = false;
    this.groundY = y;
  }

  takeDamage(amount) {
    this.health -= amount;
    this.hurtFlash = 0.15;
    if (this.health <= 0) {
      this.health = 0;
      this.dead = true;
    }
  }

  update(dt, player) {
    if (this.dead) return;
    this.hurtFlash -= dt;
    this.attackCooldown -= dt;

    if (!this.onGround) {
      this.vy += this.gravity * dt;
    }

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.abs(dx);

    this.facing = dx > 0 ? 1 : -1;

    if (dist < this.aggroRange && !player.isDodging && player.state !== 'dead') {
      if (dist > this.attackRange) {
        this.vx = this.facing * this.speed;
        this.state = 'run';
      } else {
        this.vx = 0;
        if (this.attackCooldown <= 0) {
          this.state = 'attack';
          this.stateTimer = 0.3;
          this.attackCooldown = this.attackRate;
        }
      }
    } else {
      this.vx = 0;
      this.state = 'idle';
    }

    if (this.stateTimer > 0) {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0 && this.state === 'attack') {
        this.state = 'idle';
        if (dist < this.attackRange + this.width / 2 + player.width / 2) {
          player.takeDamage(this.damage);
        }
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.y >= this.groundY) {
      this.y = this.groundY;
      this.vy = 0;
      this.onGround = true;
    }

    if (this.x < this.width / 2) this.x = this.width / 2;
    if (this.x > 960 - this.width / 2) this.x = 960 - this.width / 2;
  }

  draw(ctx) {
    if (this.dead) return;
    ctx.save();

    const sx = Math.floor(this.x);
    const sy = Math.floor(this.y);
    const f = this.facing;
    const px = (val) => Math.floor(val / PIXEL) * PIXEL;

    if (this.hurtFlash > 0) {
      ctx.fillStyle = '#ffffff';
    } else {
      ctx.fillStyle = this.color;
    }

    ctx.translate(sx, sy);
    ctx.scale(f, 1);

    const hw = this.width / 2;
    const hh = this.height / 2;

    if (this.type === 'slime' || this.type === 'boss_slime') {
      const squish = this.state === 'attack' ? 1.3 : 1;
      const bob = this.state === 'run' ? Math.sin(Date.now() / 150) * 2 : 0;
      ctx.fillStyle = this.hurtFlash > 0 ? '#ffffff' : this.color;
      ctx.beginPath();
      ctx.ellipse(px(0), px(bob), px(hw * squish), px(hh / squish), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.hurtFlash > 0 ? '#ffffff' : this.darkColor;
      ctx.fillRect(px(-4), px(-4 + bob), 3, 3);
      ctx.fillRect(px(1), px(-4 + bob), 3, 3);
      ctx.fillRect(px(-3), px(2 + bob), 6, 2);
    } else if (this.type === 'skeleton') {
      ctx.fillStyle = this.hurtFlash > 0 ? '#ffffff' : this.color;
      ctx.fillRect(px(-4), px(-hh), 8, hh * 2);
      ctx.fillRect(px(-6), px(-hh + 2), 12, 4);
      ctx.fillRect(px(-8), px(-hh + 6), 4, 8);
      ctx.fillRect(px(4), px(-hh + 6), 4, 8);
      ctx.fillRect(px(-6), px(4), 4, 10);
      ctx.fillRect(px(2), px(4), 4, 10);

      if (this.state === 'attack') {
        ctx.fillStyle = '#aa8888';
        ctx.fillRect(px(6), px(-4), 6, 3);
      }

      ctx.fillStyle = '#222';
      ctx.fillRect(px(-3), px(-5), 2, 2);
      ctx.fillRect(px(1), px(-5), 2, 2);
      ctx.fillRect(px(-4), px(-2), 8, 1);
    } else if (this.type === 'knight') {
      ctx.fillStyle = this.hurtFlash > 0 ? '#ffffff' : '#888899';
      ctx.fillRect(px(-6), px(-hh), 12, hh * 2);
      ctx.fillStyle = this.hurtFlash > 0 ? '#ffffff' : this.color;
      ctx.fillRect(px(-7), px(-hh - 2), 14, 4);
      ctx.fillRect(px(-8), px(-hh + 2), 16, 6);
      ctx.fillRect(px(-7), px(4), 6, 10);
      ctx.fillRect(px(1), px(4), 6, 10);

      ctx.fillStyle = '#666';
      ctx.fillRect(px(5), px(-2), 8, 4);

      ctx.fillStyle = '#222';
      ctx.fillRect(px(-3), px(-6), 2, 2);
      ctx.fillRect(px(1), px(-6), 2, 2);
    } else if (this.type === 'assassin') {
      ctx.fillStyle = this.hurtFlash > 0 ? '#ffffff' : this.color;
      ctx.fillRect(px(-3), px(-hh + 2), 6, hh * 2 - 4);
      ctx.fillStyle = this.hurtFlash > 0 ? '#ffffff' : '#6644aa';
      ctx.fillRect(px(-5), px(-hh + 4), 10, 4);
      ctx.fillRect(px(-5), px(-4), 10, 4);

      ctx.fillStyle = '#ff4444';
      ctx.fillRect(px(4), px(-2), 6, 2);

      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(px(-2), px(-8), 4, 4);
    }

    ctx.fillStyle = '#ff4444';
    ctx.fillRect(px(-hw), px(-hh - 6), this.width / PIXEL * PIXEL, 3);
    ctx.fillStyle = '#44ff44';
    ctx.fillRect(px(-hw), px(-hh - 6), Math.floor((this.health / this.maxHealth) * this.width / PIXEL) * PIXEL, 3);

    ctx.restore();
  }
}

class WaveManager {
  constructor() {
    this.wave = 0;
    this.enemies = [];
    this.enemiesRemaining = 0;
    this.spawnTimer = 0;
    this.spawnInterval = 1.5;
    this.spawnCount = 0;
    this.spawnTotal = 0;
    this.waveActive = false;
    this.betweenWaves = true;
    this.betweenTimer = 0;
  }

  startWave(wave) {
    this.wave = wave;
    this.enemies = [];
    this.waveActive = true;
    this.betweenWaves = false;

    const baseCount = 3 + Math.floor(wave * 1.5);
    this.spawnTotal = Math.min(baseCount, 15);
    this.spawnCount = 0;
    this.spawnTimer = 0;

    const difficulty = Math.min(wave / 3, 1);
    this.spawnInterval = Math.max(0.6, 1.5 - difficulty * 0.5);
  }

  update(dt, player, particles) {
    if (this.betweenWaves) {
      this.betweenTimer -= dt;
      return;
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.update(dt, player);
      if (e.dead) {
        particles.emitDeath(e.x, e.y, e.color);
        this.enemies.splice(i, 1);
        this.enemiesRemaining--;
      }
    }

    if (this.spawnCount < this.spawnTotal) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnEnemy(player);
        this.spawnTimer = this.spawnInterval;
      }
    }

    if (this.enemies.length === 0 && this.spawnCount >= this.spawnTotal) {
      this.waveActive = false;
      this.betweenWaves = true;
      this.betweenTimer = 2;
    }
  }

  spawnEnemy(player) {
    const wave = this.wave;
    let type;
    const r = Math.random();

    if (wave <= 2) {
      type = r < 0.7 ? 'slime' : 'skeleton';
    } else if (wave <= 4) {
      type = r < 0.4 ? 'slime' : r < 0.75 ? 'skeleton' : 'knight';
    } else if (wave <= 6) {
      type = r < 0.25 ? 'slime' : r < 0.5 ? 'skeleton' : r < 0.8 ? 'knight' : 'assassin';
    } else {
      type = r < 0.15 ? 'slime' : r < 0.35 ? 'skeleton' : r < 0.6 ? 'knight' : r < 0.85 ? 'assassin' : 'boss_slime';
    }

    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side > 0 ? 960 + 30 : -30;
    const y = player.groundY;
    const enemy = new Enemy(type, x, y, wave);
    this.enemies.push(enemy);
    this.spawnCount++;
    this.enemiesRemaining++;
  }

  getAliveEnemies() {
    return this.enemies.filter(e => !e.dead);
  }
}
