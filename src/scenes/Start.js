export default class Start extends Phaser.Scene {
  constructor() {
    super('Start');
  }

  create() {
    const centerX = this.scale.width / 2;
    const centerY = this.scale.height / 2;

    this.add.text(centerX, centerY - 140, "Swordsman's Siege", {
      fontSize: '56px',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.add.text(centerX, centerY - 70, 'Choose a level', {
      fontSize: '24px',
      color: '#cccccc',
    }).setOrigin(0.5);

    this.createLevelButton('Level 1', centerX, centerY, 'Level1');
    this.createLevelButton('Level 2', centerX, centerY + 90, 'Level2');
  }

  createLevelButton(label, x, y, sceneKey) {
    const button = this.add.text(x, y, label, {
      fontSize: '32px',
      color: '#ffffff',
      backgroundColor: '#333333',
      padding: { x: 28, y: 14 },
    })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    button.on('pointerover', () => button.setStyle({ backgroundColor: '#555555' }));
    button.on('pointerout', () => button.setStyle({ backgroundColor: '#333333' }));
    button.on('pointerdown', () => this.scene.start(sceneKey));
  }
}