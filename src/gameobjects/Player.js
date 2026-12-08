import { computeStats } from "./upgrades.js";


export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture = 'player') {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.keys = scene.input.keyboard.addKeys('W,A,S,D');

    this.refreshStats();
  }

  refreshStats() {
    const owned = this.scene.registry.get('upgrades') ?? {};
    const oldMaxHealth = this.stats?.maxHealth;
    this.stats = computeStats(owned);

    if (this.health === undefined) {
    this.health = this.stats.maxHealth;
  } else if (oldMaxHealth !== undefined) {
    this.health += this.stats.maxHealth - oldMaxHealth;
  }
  }

  update() {

  
  this.setVelocity(0);

  // Horizontal movement
  if (this.keys.A.isDown) {
    this.setVelocityX(-this.stats.speed);
  } else if (this.keys.D.isDown) {
    this.setVelocityX(this.stats.speed);
  }

  // Vertical movement
  if (this.keys.W.isDown) {
    this.setVelocityY(-this.stats.speed);
  } else if (this.keys.S.isDown) {
    this.setVelocityY(this.stats.speed);
  }

  // Normalize diagonal speed so moving diagonally isn't 1.41x faster
  this.player.body.velocity.normalize().scale(this.stats.speed);
}

}