// Player.js
export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture = 'player') {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.speed = 160;
    this.keys = scene.input.keyboard.addKeys('W,A,S,D');
  }

  update() {

  
  this.player.setVelocity(0);

  // Horizontal movement
  if (this.keys.A.isDown) {
    this.player.setVelocityX(-this.speed);
  } else if (this.keys.D.isDown) {
    this.player.setVelocityX(this.speed);
  }

  // Vertical movement
  if (this.keys.W.isDown) {
    this.player.setVelocityY(-this.speed);
  } else if (this.keys.D.isDown) {
    this.player.setVelocityY(this.speed);
  }

  // Normalize diagonal speed so moving diagonally isn't 1.41x faster
  this.player.body.velocity.normalize().scale(this.speed);
}

}