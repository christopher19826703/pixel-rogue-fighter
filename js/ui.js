class UI {
  constructor(game) {
    this.game = game;
  }

  drawTitle(ctx) {
    this.drawDarkOverlay(ctx);

    ctx.fillStyle = '#ff4444';
    ctx.font = '48px "Courier New", monospace';
    ctx.textAlign = 'center';
    this.drawPixelText(ctx, 'PIXEL ROGUE', 480, 140, 48);
    ctx.fillStyle = '#ffaa00';
    this.drawPixelText(ctx, 'FIGHTER', 480, 190, 48);

    ctx.fillStyle = '#888';
    ctx.font = '16px "Courier New", monospace';
    this.drawPixelText(ctx, '2D 横版格斗 · 肉鸽', 480, 240, 16);

    ctx.fillStyle = '#44ffaa';
    ctx.font = '20px "Courier New", monospace';
    this.drawPixelText(ctx, '按 ENTER 开始游戏', 480, 320, 20);

    ctx.fillStyle = '#666';
    ctx.font = '12px "Courier New", monospace';
    this.drawPixelText(ctx, '← → 移动 | ↑/Space 跳跃 | Z 攻击 | X 闪避 | E 必杀', 480, 380, 12);
    this.drawPixelText(ctx, '每波敌人后选择升级能力', 480, 410, 12);
  }

  drawGameOver(ctx, score, wave) {
    this.drawDarkOverlay(ctx, 0.7);

    ctx.fillStyle = '#ff2222';
    ctx.font = '40px "Courier New", monospace';
    ctx.textAlign = 'center';
    this.drawPixelText(ctx, 'GAME OVER', 480, 160, 40);

    ctx.fillStyle = '#fff';
    ctx.font = '20px "Courier New", monospace';
    this.drawPixelText(ctx, `得分: ${score}`, 480, 230, 20);
    this.drawPixelText(ctx, `到达波次: ${wave}`, 480, 270, 20);

    ctx.fillStyle = '#ffaa00';
    this.drawPixelText(ctx, '按 ENTER 重新开始', 480, 350, 18);
  }

  drawWaveComplete(ctx, upgrades) {
    this.drawDarkOverlay(ctx, 0.6);

    ctx.fillStyle = '#44ffaa';
    ctx.font = '28px "Courier New", monospace';
    ctx.textAlign = 'center';
    this.drawPixelText(ctx, '选择升级!', 480, 100, 28);

    const cardW = 200;
    const cardH = 180;
    const gap = 40;
    const totalW = upgrades.currentChoices.length * cardW + (upgrades.currentChoices.length - 1) * gap;
    const startX = (960 - totalW) / 2;
    const cardY = 160;

    for (let i = 0; i < upgrades.currentChoices.length; i++) {
      const u = upgrades.currentChoices[i];
      const cx = startX + i * (cardW + gap);

      ctx.fillStyle = 'rgba(20, 20, 50, 0.8)';
      ctx.fillRect(cx, cardY, cardW, cardH);

      ctx.strokeStyle = '#4466aa';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx, cardY, cardW, cardH);

      ctx.fillStyle = '#ffdd44';
      ctx.font = '36px "Courier New", monospace';
      ctx.textAlign = 'center';
      this.drawPixelText(ctx, u.icon, cx + cardW / 2, cardY + 50, 36);

      ctx.fillStyle = '#ffffff';
      ctx.font = '16px "Courier New", monospace';
      this.drawPixelText(ctx, u.name, cx + cardW / 2, cardY + 85, 16);

      ctx.fillStyle = '#aaaaaa';
      ctx.font = '12px "Courier New", monospace';
      this.drawPixelText(ctx, u.desc, cx + cardW / 2, cardY + 115, 12);

      const stackCount = upgrades.selectedUpgrades[u.id] || 0;
      ctx.fillStyle = '#666';
      ctx.font = '10px "Courier New", monospace';
      this.drawPixelText(ctx, `Lv.${stackCount + 1}/${u.maxStack}`, cx + cardW / 2, cardY + 145, 10);

      ctx.fillStyle = '#4466aa';
      ctx.font = '12px "Courier New", monospace';
      this.drawPixelText(ctx, `[${i + 1}]`, cx + cardW / 2, cardY + 168, 12);
    }
  }

  drawHUD(ctx, player, wave, score, enemies) {
    const hp = player.health;
    const maxHp = player.maxHealth;
    const hpPct = Math.max(0, hp / maxHp);

    ctx.fillStyle = '#333';
    ctx.fillRect(10, 10, 200, 16);
    ctx.fillStyle = hpPct > 0.5 ? '#44cc44' : hpPct > 0.25 ? '#ccaa44' : '#cc4444';
    ctx.fillRect(10, 10, 200 * hpPct, 16);

    ctx.fillStyle = '#fff';
    ctx.font = '11px "Courier New", monospace';
    ctx.textAlign = 'left';
    this.drawPixelText(ctx, `HP ${Math.ceil(hp)}/${maxHp}`, 15, 22, 11);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffaa44';
    this.drawPixelText(ctx, `波次 ${wave}`, 940, 22, 14);
    ctx.fillStyle = '#aaa';
    this.drawPixelText(ctx, `分数: ${score}`, 940, 42, 12);
    ctx.fillStyle = '#ff6644';
    this.drawPixelText(ctx, `敌人: ${enemies.length}`, 940, 62, 12);

    if (player.specialUnlocked) {
      const cd = Math.max(0, player.specialCooldown);
      const maxCd = player.specialMaxCooldown;
      ctx.textAlign = 'left';
      ctx.fillStyle = cd > 0 ? '#884488' : '#ff44ff';
      ctx.fillRect(10, 32, 80, 10);
      ctx.fillStyle = '#ff44ff';
      ctx.fillRect(10, 32, 80 * (1 - cd / maxCd), 10);
      ctx.fillStyle = '#fff';
      ctx.font = '9px "Courier New", monospace';
      this.drawPixelText(ctx, `必杀 ${cd > 0 ? cd.toFixed(1) + 's' : '就绪!'}`, 14, 40, 9);
    }
  }

  drawDarkOverlay(ctx, alpha = 0.5) {
    ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
    ctx.fillRect(0, 0, 960, 540);
  }

  drawPixelText(ctx, text, x, y, size) {
    ctx.font = `${size}px "Courier New", monospace`;
    if (ctx.textAlign === 'center') {
      ctx.fillText(text, x, y);
    } else if (ctx.textAlign === 'right') {
      ctx.fillText(text, x, y);
    } else {
      ctx.fillText(text, x, y);
    }
  }
}
