const ALL_UPGRADES = [
  {
    id: 'damage_up',
    name: '攻击强化',
    desc: '攻击力 +30%',
    icon: '⚔',
    apply: (player) => { player.attackDamage *= 1.3; },
    maxStack: 3,
  },
  {
    id: 'speed_up',
    name: '疾风步',
    desc: '移动速度 +20%',
    icon: '💨',
    apply: (player) => { player.speed *= 1.2; },
    maxStack: 3,
  },
  {
    id: 'health_up',
    name: '生命强化',
    desc: '最大生命 +40',
    icon: '❤',
    apply: (player) => {
      player.maxHealth += 40;
      player.health = Math.min(player.health + 40, player.maxHealth);
    },
    maxStack: 5,
  },
  {
    id: 'attack_speed',
    name: '攻速提升',
    desc: '攻击速度 +25%',
    icon: '⚡',
    apply: (player) => { player.attackRate *= 0.85; },
    maxStack: 3,
  },
  {
    id: 'regen',
    name: '生命恢复',
    desc: '每秒恢复 3 生命',
    icon: '💚',
    apply: (player) => { player.regen = (player.regen || 0) + 3; },
    maxStack: 3,
  },
  {
    id: 'dodge_master',
    name: '闪避大师',
    desc: '闪避冷却 -20%',
    icon: '🌀',
    apply: (player) => { player.dodgeCooldown *= 0.85; },
    maxStack: 2,
  },
  {
    id: 'unlock_special',
    name: '觉醒! 必杀技',
    desc: '解锁必杀技 (按 E 键)',
    icon: '💥',
    apply: (player) => { player.specialUnlocked = true; },
    maxStack: 1,
  },
  {
    id: 'special_power',
    name: '必杀强化',
    desc: '必杀技伤害 +50%',
    icon: '🔥',
    apply: (player) => {
      player.attackDamage *= 1.5;
      player.specialMaxCooldown *= 0.8;
    },
    maxStack: 2,
  },
  {
    id: 'vampire',
    name: '吸血',
    desc: '攻击回复 5% 伤害的生命',
    icon: '🩸',
    apply: (player) => {
      player.vampire = (player.vampire || 0) + 0.05;
    },
    maxStack: 2,
  },
];

class UpgradeSystem {
  constructor() {
    this.currentChoices = [];
    this.selectedUpgrades = {};
    this.pending = false;
  }

  reset() {
    this.selectedUpgrades = {};
    this.currentChoices = [];
    this.pending = false;
  }

  getChoiceCount() {
    return Object.keys(this.selectedUpgrades).length;
  }

  rollChoices(player) {
    const available = ALL_UPGRADES.filter(u => {
      const count = this.selectedUpgrades[u.id] || 0;
      return count < u.maxStack;
    });

    if (available.length === 0) return false;

    const shuffled = [...available].sort(() => Math.random() - 0.5);
    this.currentChoices = shuffled.slice(0, Math.min(3, shuffled.length));
    this.pending = true;
    return true;
  }

  select(index, player) {
    if (!this.pending || index >= this.currentChoices.length) return;
    const upgrade = this.currentChoices[index];
    upgrade.apply(player);
    this.selectedUpgrades[upgrade.id] = (this.selectedUpgrades[upgrade.id] || 0) + 1;
    this.currentChoices = [];
    this.pending = false;
  }
}
