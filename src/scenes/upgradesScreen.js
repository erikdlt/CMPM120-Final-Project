// UpgradeScene.js
import { UPGRADES } from '../gameobjects/Upgrades.js';

export default class UpgradeScene extends Phaser.Scene {
  constructor() { super('UpgradeScene'); }

  init(data) { this.returnTo = data.from; }

  create() {
  const { width, height } = this.scale;
  const owned = this.registry.get('upgrades') ?? {};

  const choices = Phaser.Utils.Array.Shuffle(
    Object.keys(UPGRADES).filter(id => (owned[id] ?? 0) < UPGRADES[id].maxStacks)
  ).slice(0, 3);

  // everything maxed: don't strand the player on an empty screen
  if (choices.length === 0) {
    this.scene.stop();
    this.scene.resume(this.returnTo);
    return;
  }

  this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);

  choices.forEach((id, i) => {
    const u = UPGRADES[id];
    const y = height / 2 + (i - (choices.length - 1) / 2) * 90;
    const btn = this.add.text(width / 2, y, `${u.name}\n${u.desc}`, {
      fontSize: '20px', align: 'center', backgroundColor: '#333', padding: { x: 16, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on('pointerdown', () => this.pick(id));
  });
}

  pick(id) {
    const owned = { ...(this.registry.get('upgrades') ?? {}) };
    owned[id] = (owned[id] ?? 0) + 1;
    this.registry.set('upgrades', owned);

    this.scene.stop();
    this.scene.resume(this.returnTo);
  }
}