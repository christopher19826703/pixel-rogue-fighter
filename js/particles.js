class Particle {
  constructor(x, y, vx, vy, color, life, size) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.life = life;
    this.maxLife = life;
    this.size = size || 3;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += 200 * dt;
    this.life -= dt;
  }

  get alpha() {
    return Math.max(0, this.life / this.maxLife);
  }

  get dead() {
    return this.life <= 0;
  }
}

class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  emit(x, y, count, options = {}) {
    const {
      color = '#ff4444',
      speed = 100,
      life = 0.5,
      size = 3,
      spread = Math.PI * 2,
      angle = 0,
    } = options;

    for (let i = 0; i < count; i++) {
      const a = angle - spread / 2 + Math.random() * spread;
      const s = speed * (0.3 + Math.random() * 0.7);
      this.particles.push(new Particle(
        x + (Math.random() - 0.5) * 4,
        y + (Math.random() - 0.5) * 4,
        Math.cos(a) * s,
        Math.sin(a) * s,
        color,
        life * (0.5 + Math.random() * 0.5),
        size * (0.5 + Math.random() * 0.5)
      ));
    }
  }

  emitHit(x, y) {
    this.emit(x, y, 12, { color: '#ffaa00', speed: 150, life: 0.4, size: 4 });
    this.emit(x, y, 6, { color: '#ffffff', speed: 80, life: 0.3, size: 2 });
  }

  emitDeath(x, y, color = '#ff4444') {
    this.emit(x, y, 20, { color, speed: 200, life: 0.6, size: 5, spread: Math.PI * 2 });
    this.emit(x, y, 10, { color: '#ffffff', speed: 100, life: 0.4, size: 3 });
  }

  emitLevelUp(x, y) {
    this.emit(x, y, 30, { color: '#44ffaa', speed: 150, life: 0.8, size: 4, spread: Math.PI * 2 });
    this.emit(x, y, 15, { color: '#ffdd44', speed: 100, life: 0.6, size: 3, spread: Math.PI * 2 });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(dt);
      if (this.particles[i].dead) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }
}
