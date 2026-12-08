// UpgradeScene.js
import { UPGRADES } from 'upgrades.js';

export default class UpgradeScene extends Phaser.Scene {
  constructor() { super('UpgradeScene'); }

  init(data) { this.returnTo = data.from; }

  create() {
    const owned = this.registry.get('upgrades') ?? {};

    // only offer upgrades that aren't maxed, pick up to 3 at random
    const choices = Phaser.Utils.Array.Shuffle(
      Object.keys(UPGRADES).filter(id => (owned[id] ?? 0) < UPGRADES[id].maxStacks)
    ).slice(0, 3);

    this.add.rectangle(400, 300, 800, 600, 0x000000, 0.7);

    choices.forEach((id, i) => {
      const u = UPGRADES[id];
      const btn = this.add.text(400, 200 + i * 90, `${u.name}\n${u.desc}`, {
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