export default class WinScreen extends Phaser.Scene {
  constructor() {
    super('WinScreen');
  }

  create() {
    const centerX = this.scale.width / 2;
    const centerY = this.scale.height / 2;

    this.add.text(centerX, centerY - 90, 'You Win!', {
      fontSize: '64px',
      color: '#f5d742',
    }).setOrigin(0.5);

    this.add.text(centerX, centerY - 20, 'Congratulations!', {
      fontSize: '28px',
      color: '#ffffff',
    }).setOrigin(0.5);

    const menuButton = this.add.text(centerX, centerY + 80, 'Return to Menu', {
      fontSize: '28px',
      color: '#ffffff',
      backgroundColor: '#333333',
      padding: { x: 24, y: 12 },
    })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    menuButton.on('pointerover', () => menuButton.setStyle({ backgroundColor: '#555555' }));
    menuButton.on('pointerout', () => menuButton.setStyle({ backgroundColor: '#333333' }));
    menuButton.on('pointerdown', () => this.scene.start('Start'));
  }
}