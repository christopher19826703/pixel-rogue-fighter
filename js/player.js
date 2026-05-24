const PIXEL = 3;

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 18;
    this.height = 30;
    this.vx = 0;
    this.vy = 0;

    this.speed = 130;
    this.jumpPower = -320;
    this.gravity = 700;

    this.maxHealth = 100;
    this.health = this.maxHealth;
    this.attackDamage = 15;
    this.attackCooldown = 0;
    this.attackRate = 0.35;
    this.comboStep = 0;
    this.comboTimer = 0;
    this.specialCooldown = 0;
    this.specialMaxCooldown = 5;
    this.dodgeTimer = 0;
    this.dodgeCooldown = 0;
    this.dodgeDuration = 0.25;
    this.dodgeSpeed = 350;

    this.onGround = false;
    this.facing = 1;
    this.state = 'idle';
    this.stateTimer = 0;
    this.invincible = 0;
    this.hurtFlash = 0;

    this.groundY = y;

    this.specialUnlocked = false;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.health = this.maxHealth;
    this.attackCooldown = 0;
    this.comboStep = 0;
    this.comboTimer = 0;
    this.specialCooldown = 0;
    this.dodgeTimer = 0;
    this.dodgeCooldown = 0;
    this.state = 'idle';
    this.stateTimer = 0;
    this.invincible = 0;
    this.onGround = false;
    this.groundY = y;
  }

  get isAttacking() {
    return this.state === 'attack1' || this.state === 'attack2' || this.state === 'attack3';
  }

  get isDodging() {
    return this.state === 'dodge';
  }

  get isHurt() {
    return this.state === 'hurt';
  }

  get attackHitbox() {
    const range = 24;
    const hx = this.facing > 0 ? this.x + this.width / 2 : this.x - this.width / 2 - range;
    return {
      x: hx,
      y: this.y - this.height / 2,
      w: range,
      h: this.height
    };
  }

  takeDamage(amount) {
    if (this.invincible > 0 || this.isDodging) return;
    this.health -= amount;
    this.invincible = 0.6;
    this.hurtFlash = 0.2;
    if (this.health <= 0) {
      this.health = 0;
      this.state = 'dead';
    } else {
      this.state = 'hurt';
      this.stateTimer = 0.2;
      this.vx = -this.facing * 150;
      this.vy = -100;
    }
  }

  attack() {
    if (this.attackCooldown > 0 || this.isDodging || this.state === 'hurt' || this.state === 'dead') return;
    if (this.onGround) {
      this.comboStep = (this.comboStep + 1) % 3;
      this.comboTimer = 0.5;
    }
    this.state = this.comboStep === 0 ? 'attack1' : this.comboStep === 1 ? 'attack2' : 'attack3';
    this.stateTimer = 0.3;
    this.attackCooldown = this.attackRate;
    return this.attackDamage * (this.comboStep === 2 ? 1.5 : 1);
  }

  specialAttack(particles, enemies) {
    if (!this.specialUnlocked || this.specialCooldown > 0 || this.isDodging || this.state === 'hurt' || this.state === 'dead') return;
    this.specialCooldown = this.specialMaxCooldown;
    this.state = 'attack3';
    this.stateTimer = 0.4;

    const damage = this.attackDamage * 2.5;
    const range = 60;
    const cx = this.x + this.facing * range / 2;
    const cy = this.y - this.height / 2;
    particles.emit(cx, cy, 25, { color: '#ff44ff', speed: 200, life: 0.5, size: 5, spread: Math.PI * 0.8, angle: this.facing > 0 ? 0 : Math.PI });

    for (const e of enemies) {
      if (e.dead) continue;
      const dx = e.x - this.x;
      const dy = e.y - this.y;
      if (Math.abs(dx) < range && Math.abs(dy) < this.height + e.height / 2 && dx * this.facing > 0) {
        e.takeDamage(damage);
        e.vx = this.facing * 300;
        e.vy = -150;
        particles.emitHit(e.x, e.y);
      }
    }
    return damage;
  }

  dodge() {
    if (this.dodgeCooldown > 0 || this.isDodging || this.state === 'hurt' || this.state === 'dead') return;
    this.state = 'dodge';
    this.stateTimer = this.dodgeDuration;
    this.dodgeTimer = this.dodgeDuration;
    this.dodgeCooldown = 0.8;
    this.invincible = this.dodgeDuration;
    this.vx = this.facing * this.dodgeSpeed;
    this.vy = 0;
  }

  update(dt, keys, floorY, enemies) {
    if (this.state === 'dead') return;

    this.comboTimer -= dt;
    if (this.comboTimer <= 0) this.comboStep = 0;

    this.attackCooldown -= dt;
    this.specialCooldown -= dt;
    this.dodgeCooldown -= dt;
    this.invincible -= dt;
    this.hurtFlash -= dt;

    if (this.stateTimer > 0) {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        if (this.isAttacking || this.isDodging || this.isHurt) {
          this.state = 'idle';
        }
      }
    }

    if (!this.isAttacking && !this.isHurt && !this.isDodging) {
      let moveX = 0;
      if (keys['ArrowLeft'] || keys['KeyA']) moveX = -1;
      if (keys['ArrowRight'] || keys['KeyD']) moveX = 1;

      this.vx = moveX * this.speed;
      if (moveX !== 0) this.facing = moveX;

      if ((keys['ArrowUp'] || keys['KeyW'] || keys['Space']) && this.onGround) {
        this.vy = this.jumpPower;
        this.onGround = false;
      }

      this.state = this.onGround ? (moveX !== 0 ? 'run' : 'idle') : 'jump';
    }

    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.y >= this.groundY) {
      this.y = this.groundY;
      this.vy = 0;
      this.onGround = true;
    }

    if (this.x < this.width / 2) this.x = this.width / 2;
    if (this.x > 960 - this.width / 2) this.x = 960 - this.width / 2;

    if (this.state === 'attack1' || this.state === 'attack2' || this.state === 'attack3') {
      if (this.stateTimer > 0.15 && this.stateTimer - dt <= 0.15) {
        const damage = this.attackDamage * (this.state === 'attack3' ? 1.5 : 1);
        for (const e of enemies) {
          if (e.dead) continue;
          const dx = e.x - this.x;
          const dy = e.y - this.y;
          if (Math.abs(dx) < 28 && Math.abs(dy) < this.height + e.height / 2 && dx * this.facing > 0) {
            e.takeDamage(damage);
            e.vx = this.facing * 200;
            e.vy = -100;
          }
        }
      }
    }
  }

  draw(ctx) {
    ctx.save();
    const sx = Math.floor(this.x);
    const sy = Math.floor(this.y);

    if (this.hurtFlash > 0 && Math.floor(this.hurtFlash * 20) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    if (this.invincible > 0 && Math.floor(this.invincible * 10) % 2 === 0) {
      ctx.globalAlpha = 0.6;
    }

    const px = (val) => Math.floor(val / PIXEL) * PIXEL;
    const f = this.facing;

    ctx.translate(sx, sy);
    ctx.scale(f, 1);

    this.drawBody(ctx, px);

    ctx.restore();
  }

  drawBody(ctx, px) {
    const isAttack = this.isAttacking;
    const attackFrame = this.state;
    const isRun = this.state === 'run';
    const isJump = this.state === 'jump';
    const isDodge = this.isDodging;

    const legOffset = isRun ? Math.sin(Date.now() / 80) * 3 : 0;
    const bodyBob = isRun ? Math.abs(Math.sin(Date.now() / 80)) * 1 : 0;

    ctx.fillStyle = '#3344aa';
    ctx.fillRect(px(-7), px(-13 + bodyBob), 14, 16);

    ctx.fillStyle = '#ffcc99';
    ctx.fillRect(px(-5), px(-16 + bodyBob), 10, 5);

    ctx.fillStyle = '#ffcc99';
    ctx.fillRect(px(-4), px(-15 + bodyBob), 3, 3);
    ctx.fillRect(px(1), px(-15 + bodyBob), 3, 3);

    ctx.fillStyle = '#222';
    ctx.fillRect(px(-3), px(-14 + bodyBob), 2, 2);
    ctx.fillRect(px(1), px(-14 + bodyBob), 2, 2);

    ctx.fillStyle = '#ffcc99';
    ctx.fillRect(px(-4), px(-13 + bodyBob), 8, 2);

    if (isAttack) {
      const extend = attackFrame === 'attack3' ? 12 : 8;
      ctx.fillStyle = '#ff4444';
      ctx.fillRect(px(6), px(-12 + bodyBob), extend, 4);
      ctx.fillStyle = '#ffaa00';
      ctx.fillRect(px(6), px(-11 + bodyBob), extend, 2);
    }

    ctx.fillStyle = '#2255cc';
    const armY = isAttack ? px(-10) : px(-8 + bodyBob);
    ctx.fillRect(px(-8), armY, 3, 8);
    ctx.fillRect(px(5), armY, 3, 8);

    ctx.fillStyle = '#2233aa';
    ctx.fillRect(px(-7), px(3 + bodyBob + legOffset), 5, 10);
    ctx.fillRect(px(2), px(3 + bodyBob - legOffset), 5, 10);

    ctx.fillStyle = '#553322';
    ctx.fillRect(px(-7), px(12 + bodyBob + legOffset), 5, 3);
    ctx.fillRect(px(2), px(12 + bodyBob - legOffset), 5, 3);

    if (isDodge) {
      ctx.fillStyle = 'rgba(100, 200, 255, 0.3)';
      ctx.fillRect(px(-10), px(-16), 24, 32);
    }

    if (this.specialCooldown > 0) {
      ctx.fillStyle = '#ff44ff';
      ctx.fillRect(px(-9), px(-19), 18, 2);
      ctx.fillStyle = '#880088';
      ctx.fillRect(px(-9), px(-19), Math.floor(18 * (1 - this.specialCooldown / this.specialMaxCooldown)), 2);
    }
  }
}
