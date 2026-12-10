import Start from './src/scenes/Start.js';
import Level1 from './src/scenes/Level1.js';
import Level2 from './src/scenes/Level2.js';
import UpgradeScene from './src/scenes/upgradesScreen.js';
import WinScreen from './src/scenes/WinScreen.js';

const config = {
    type: Phaser.AUTO,
    title: "Swordsman's Siege",
    description: 'A top down wave survival game. Final for CMPM 120.',
    parent: 'game-container',
    width: 1280,
    height: 720,
    backgroundColor: '#000000',
    pixelArt: true,
    physics: {default: "arcade"},
    scene: [Start, Level1, Level2, UpgradeScene, WinScreen],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
}

new Phaser.Game(config);
            